// Downward links point to drawings, never to another product's supplier list.
// Reverse, same-family and same-material navigation use different labels.
import db from './hierarchy-data.js?v=depth1'
import catalogue from '../supply/index.js?v=depth1'
export const {categories,types}=db
export const roleDescription=s=>db.descriptions[s]
export const kindOf=s=>types[s].map(k=>categories[k]).join(' · ')
// Keep the source catalogue unchanged. Every display path, including saved
// items and cross-drawing links, uses the same names keyed by drawing + node.
export const products={}
const labels=new Map(),down=new Map(),reverse=new Map(),siblings=new Map(),materials=new Map()
const id=(s,k)=>s+'/'+k
const append=(map,key,v)=>{
 if(!map.has(key))map.set(key,[])
 map.get(key).push(v)
}
const relNames={detail:'내부 구조',system:'하위 구조',example:'구조 예시',stage:'공정 도면',part:'같은 부품군',material:'같은 소재 분류',parent:'연결된 도면'}
for(const [s,[title,sector,rows]] of Object.entries(catalogue.products)){
 products[s]=[title,sector,rows.map(row=>{
  const [key,caption,...data]=row,address=id(s,key)
  const item=db.quantities[address]
  labels.set(address,item?.name??caption)
  return item?[key,item.name,...data]:row
 })]
}
export const countsFor=(slug,key)=>db.quantities[id(slug,key)]?.counts??[]
export const quantityLabel=(slug,key)=>countsFor(slug,key).map(({subject,value,unit})=>
 (subject?subject+' ':'')+value.toLocaleString('ko-KR')+unit
).join(' · ')
export const nodeLabel=(s,k)=>labels.get(id(s,k))
export const materialLabel=m=>db.materials[m]
export const directMaterials=(s,k)=>(db.direct[id(s,k)]||[]).map(mid=>({id:mid,name:db.materials[mid],basis:'direct'}))
function noteFor(slug,key,product,layer,relation,reason){
 const via=id(slug,key)
 const label=nodeLabel(product,layer)
 const result={slug,key,product,layer,relation,reason,via,label,example:relNames[relation],back:nodeLabel(slug,key)+' 복귀'}
 // Preserve the precise labels and related samples of the existing memory views.
 if(product==='semiconductor-socamm'&&layer==='L7'&&via==='ai-dgx-spark/L5-4'){
  Object.assign(result,{label:'LPDDR5X 내부 보기',example:'SOCAMM2 구조 예시',back:'DGX 스파크 메모리로',
   samples:['L7-0','L7-1','L8-0','L6-1','L6-0','L4-0']})
 }else if(slug==='semiconductor-ddr5-rdimm'&&product===slug&&layer==='L5'){
  Object.assign(result,{label:'D램 내부 보기',example:'RDIMM 패키지 구조',back:'선택한 D램으로',samples:['L5-0','L5-1','L5-2']})
 }else if(slug==='semiconductor-cowos'&&product==='semiconductor-hbm'&&layer==='L4'){
  Object.assign(result,{label:'HBM3E 내부 보기',example:'8단 적층 구조 예시',back:'가속기 메모리로',samples:['L4-0','L4-1','L3','L2','L1','L0']})
 }else if(product==='ai-nand'&&layer==='L1'&&['ai-enterprise-ssd','semiconductor-nvme-ssd'].includes(slug)){
  Object.assign(result,{label:'낸드 내부 보기',example:'적층 낸드 구조 예시',back:'SSD의 낸드로'})
 }
 return result
}
for(const row of db.references){
 const v=noteFor(...row)
 append(down,v.via,v)
 if(v.slug!==v.product)append(reverse,v.product,v)
}
for(const rows of down.values()){
 for(const v of rows){
  if(rows.some(x=>x!==v&&x.product===v.product))v.via+='!'+v.layer
 }
}
for(const group of Object.values(db.parts)){
 for(const addr of group)append(siblings,addr,group)
}
for(const [mid,group] of Object.entries(db.uses)){
 for(const addr of group)append(materials,addr,mid)
}
export const structuresFor=(s,k)=>down.get(id(s,k))||[]
export const structureFor=(s,k)=>structuresFor(s,k)[0]
export function peersFor(s,k){
 const matches=new Set()
 for(const group of siblings.get(id(s,k))||[]){
  for(const addr of group)if(!addr.startsWith(s+'/'))matches.add(addr)
 }
 return [...matches]
}
export function parentsFor(s){
 return [...new Set((reverse.get(s)||[]).map(x=>x.slug+'/'+x.key))]
}
export function usesFor(s,mid){
 return (db.uses[mid]||[]).filter(addr=>!addr.startsWith(s+'/'))
}
// A portable path stores only local source keys. Rebuild links from trusted
// lookups after a reload, never accepting labels or arbitrary URLs from a hash.
function cross(slug,key,product,layer,relation){
 const dest=id(product,layer)
 if(!labels.has(dest)||slug===product)return null
 if(relation==='parent'&&key==='root'&&parentsFor(slug).includes(dest))return '연결된 도면에서 이 구조를 참조하는 위치입니다.'
 if(relation==='part'&&peersFor(slug,key).includes(dest))return '같은 부품군으로 분류된 사례입니다. 규격과 제조사는 다를 수 있습니다.'
 if(relation==='material'){
  const mid=materials.get(id(slug,key))?.find(m=>db.uses[m].includes(dest))
  if(mid)return '같은 소재 분류를 쓰는 다른 도면입니다. 조성과 등급은 다를 수 있습니다.'
 }
 return null
}
export function originFor(current,via){
 if(!via||via.length>8192)return null
 const steps=via.split('~')
 const visited=new Set()
 let link
 for(let i=0;i<steps.length;i++){
  const m=/^([a-z0-9-]+)\/(root|L\d+(?:-\d+)?)(?:!(root|L\d+(?:-\d+)?)(?:!(parent|part|material))?)?$/.exec(steps[i])
  if(!m||visited.has(steps[i]))return null
  visited.add(steps[i])
  const [,slug,key,layer,relation]=m
  const product=i+1===steps.length?current:steps[i+1].split('/')[0]
  if(relation){
   const why=cross(slug,key,product,layer,relation)
   if(!why)return null
   link=noteFor(slug,key,product,layer,relation,why)
  }else{
   link=structuresFor(slug,key).find(x=>x.product===product&&x.via===steps[i])
   if(!link)return null
  }
 }
 if(steps.length===1&&!link.relation.match(/^(parent|part|material)$/))return link
 return {...link,via,prior:steps.slice(0,-1).join('~')}
}
export function descend(origin,token){
 const crumbs=origin?.via.split('~')||[]
 const at=crumbs.findIndex(v=>v.split('!')[0]===token.split('!')[0])
 return [...(at<0?crumbs:crumbs.slice(0,at)),token].join('~')
}
