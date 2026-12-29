import {categories,types,kindOf,directMaterials,materialLabel,nodeLabel,parentsFor,peersFor,usesFor,structuresFor,descend} from './structures.js?v=depth1'

export const typePicker=available=>`<select class="kit-label" id="kind" aria-label="품목 유형"><option value="">전체 유형</option>${Object.entries(categories).filter(([id])=>!available||available.has(id)).map(([id,t])=>`<option value="${id}">${t}</option>`).join('')}</select>`
export const inType=(slug,kind)=>!kind||types[slug].includes(kind)
export const locationRoute=(key,via)=>
 'products/'+(key==='root'?'all':key)+(via?'?via='+via:'')
export function hierarchy({slug,nodes,products,esc,ic,href}){
 const label=key=>nodeLabel(slug,key)
 const title=s=>products[s][0]
 const allowed=address=>Object.hasOwn(products,address.split('/')[0])
 const refs=key=>structuresFor(slug,key).filter(r=>Object.hasOwn(products,r.product))
 const materials=key=>{
  const all=[...directMaterials(slug,key),...nodes[key].materials]
  return all.filter((m,i)=>all.findIndex(x=>x.id===m.id)===i)
 }
 const hasMore=k=>refs(k).length>0
 const indicator=k=>hasMore(k)?`<i class="kit-icon deep-mark" data-icon="layers" aria-hidden="true"></i><span class="kit-hide">상세 도면 있음</span>`:''
 function target(link){
  return link.layer==='root'||link.samples?link.label:title(link.product)+' · '+link.label
 }
 const routeFor=(link,origin)=>locationRoute(link.layer,descend(origin,link.via))
 function linkHTML(link,origin){
  const route=routeFor(link,origin)
  const full=target(link)
  return `<a class="inside-tree kit-caption" data-action="inside" data-target="${link.product}" data-route="${route}"
   href="${esc(href(link.product,route))}" aria-label="${esc(link.example+' · '+full)}" title="${esc(link.reason)}">
   ${ic('layers')}<span>${esc(full)}</span>${ic('chevron-right')}</a>`
 }
 // Disclose alternate drawings separately from physical containment.
 function related(src,addresses,relation,origin,compact=false){
  return addresses.map(addr=>{
   const [product,layer]=addr.split('/')
   const via=descend(origin,slug+'/'+src+'!'+layer+'!'+relation)
   const route=locationRoute(layer,via)
   return `<a class="connection kit-caption" data-action="inside" data-target="${product}" data-route="${route}" href="${esc(href(product,route))}">
    <span>${compact?esc(nodeLabel(product,layer)):esc(title(product))}${compact||layer==='root'?'':`<small class="kit-caption">${esc(nodeLabel(product,layer))}</small>`}</span>${ic('chevron-right')}</a>`
  }).join('')
 }
 function others(k,origin){
  // A drawing's incoming links live in the breadcrumb. Peer parts stay
  // with the selected component, separate from physical containment.
  if(k==='root')return ''
  const matches=peersFor(slug,k).filter(allowed)
  if(!matches.length)return ''
  const count=new Set(matches.map(id=>id.split('/')[0])).size
  return `<details class="peer-links"><summary class="kit-caption">같은 부품군의 다른 도면 ${count}개</summary>
   <p class="kit-caption">세부 규격과 제조사는 다를 수 있어요.</p>${related(k,matches,'part',origin)}</details>`
 }
 function subtree(k,origin){
  return refs(k).map(link=>`<div class="next-drawing">${linkHTML(link,origin)}
    <p class="kit-caption">${esc(link.example)} · ${esc(link.reason)}</p></div>`).join('')+others(k,origin)
 }
 function historyPath(origin){
  const steps=origin?.via.split('~')||[]
  const addresses=steps.map(s=>s.split('!')[0])
  const parents=parentsFor(slug).filter(addr=>allowed(addr)&&!addresses.includes(addr))
  if(!origin&&!parents.length)return ''

  // A single known reference can be shown directly even on a fresh visit.
  // With several sources, let the reader choose without guessing an origin.
  const single=!origin&&parents.length===1
  const source=single?structuresFor(...parents[0].split('/')).find(v=>v.product===slug):origin
  const alternates=single?[]:parents
  const earlier=addresses.slice(0,-1)
  const sep=ic('chevron-right')
  function link(product,route,caption,description){
   return `<a class="path-back" data-action="inside" data-target="${product}" data-route="${route}" href="${esc(href(product,route))}"
    title="${esc(description)}" aria-label="${esc(description)}"><span>${esc(caption)}</span></a>`
  }
  const prior=earlier.map((address,i)=>{
   const [product,key]=address.split('/')
   const name=title(product)+(key==='root'?'':' · '+nodeLabel(product,key))
   return link(product,locationRoute(key,steps.slice(0,i).join('~')),name,name)
  }).join('')
  const more=earlier.length||alternates.length
  const options=[earlier.length?'이전 경로':'',alternates.length?'참조 도면':''].filter(Boolean).join(' 및 ')
  const picker=more?`<button class="path-options kit-caption" data-action="path-options" aria-expanded="false" aria-controls="path-list"
   title="${options}" aria-label="${options}">${source?ic('more'):'참조 도면'+ic('chevron-down')}</button>`:''
  let links='',current=title(slug)
  if(source){
   const {slug:product,key,relation,example,layer}=source
   const name=title(product),part=nodeLabel(product,key)
   const route=single?locationRoute(key,slug+'/root!'+key+'!parent'):locationRoute(key,origin.prior)
   const productRoute=key==='root'?route:locationRoute('root',origin?.prior)
   links=link(product,productRoute,name,name+' 전체 보기')+sep
   // The Spark's fitted drive and the illustrated 990 PRO differ in length.
   const drive=product==='ai-dgx-spark'&&key==='L1-2'&&slug==='semiconductor-nvme-ssd'
   if(key!=='root')links+=link(product,route,drive?'SSD 2242':part,name+' · '+part)+sep
   if(drive)current='2280 예시'
   else if(product===slug)current=nodeLabel(slug,layer)
   else if(relation==='example')current='구조 예시'
   else if(relation==='detail'&&key!=='root')current='내부 구조'
   else if(relation==='material'||relation==='part')current=example
  }
  const context=source?[title(slug),source.example,source.reason].join(' · '):title(slug)
  const list=more?`<div id="path-list" hidden>
   ${prior?'<p>이전 경로</p>'+prior:''}
   ${alternates.length?(source?'<p>다른 참조 위치</p>':'')+related('root',alternates,'parent',origin):''}</div>`:''
  return `<nav class="drawing-path kit-caption" aria-label="도면 경로">
   <div class="path-line">${picker}${source?links:sep}<span class="path-current" aria-current="page" title="${esc(context)}" aria-label="${esc(context)}">${esc(current)}</span></div>
   ${list}</nav>`
 }
 // Common materials can occur at hundreds of positions. Keep a short list
 // flat and group longer results by industry and drawing.
 function materialLinks(src,matches,origin){
  const count=new Set(matches.map(a=>a.split('/')[0])).size
  if(!count)return ''
  const groupBy=(rows,by)=>{
   const groups=new Map()
   for(const row of rows){
    const key=by(row.split('/')[0])
    if(!groups.has(key))groups.set(key,[])
    groups.get(key).push(row)
   }
   return [...groups]
  }
  const fold=(caption,contents)=>`<details class="material-fold"><summary class="kit-caption">${esc(caption)}</summary>${contents}</details>`
  const link=(addresses,short)=>related(src,addresses,'material',origin,short)
  const byIndustry=()=>groupBy(matches,p=>products[p][1]).map(([sector,rows])=>{
   const drawings=groupBy(rows,p=>p)
   return fold(sector+' · '+drawings.length+'개',drawings.map(([p,keys])=>
    keys.length===1?link(keys):fold(title(p)+' · '+keys.length+'곳',link(keys,true))
   ).join(''))
  }).join('')
  return `<details class="peer-links"><summary class="kit-caption">같은 소재 분류의 다른 도면 ${count}개</summary>
   <p class="kit-caption">조성과 등급은 다를 수 있어요. 도면별로 표기한 소재와 일반적인 예시를 구분해 주세요.</p>
   ${count>24||matches.length>50?byIndustry():link(matches)}</details>`
 }
 function materialList(keys,origin){
  const groups=new Map()
  for(const k of keys)for(const m of materials(k)){
   if(!groups.has(m.id))groups.set(m.id,[])
   groups.get(m.id).push([k,m])
  }
  const basis={direct:'도면 소재',typical:'일반적인 소재 예시',page:'제품 자료',diagram:'도면 표기'}
  return [...groups].map(([mid,entries])=>{
   const slots=entries.map(([k,m])=>`<button class="row kit-label" data-key="${k}"><span>${esc(label(k))}</span>${ic('chevron-right')}</button>
    <p class="kit-caption quote">${esc(basis[m.basis])}${m.quote?' · '+esc(m.quote):''}</p>`).join('')
   const matches=usesFor(slug,mid).filter(allowed)
   const across=materialLinks(entries[0][0],matches,origin)
   return `<details${groups.size===1?' open':''}><summary class="kit-label">${esc(materialLabel(mid))}</summary>${slots}${across}</details>`
  }).join('')
 }
 return {historyPath,indicator,subtree,routeFor,materials,materialList,refs}
}
