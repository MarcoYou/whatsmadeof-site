import {categories,types,kindOf,directMaterials,materialLabel,nodeLabel,parentsFor,peersFor,usesFor,structuresFor,descend} from './structures.js?v=qty1'

export const typePicker=()=>`<select class="kit-label" id="kind" aria-label="품목 유형"><option value="">전체 유형</option>${Object.entries(categories).map(([id,t])=>`<option value="${id}">${t}</option>`).join('')}</select>`
export const inType=(slug,kind)=>!kind||types[slug].includes(kind)
export const locationRoute=(key,via)=>
 'products/'+(key==='root'?'all':key)+(via?'?via='+via:'')
export function hierarchy({slug,nodes,products,esc,ic,href}){
 const label=key=>nodeLabel(slug,key)
 const title=s=>products[s][0]
 const refs=key=>structuresFor(slug,key)
 const materials=key=>{
  const all=[...directMaterials(slug,key),...nodes[key].materials]
  return all.filter((m,i)=>all.findIndex(x=>x.id===m.id)===i)
 }
 const hasMore=k=>refs(k).length>0
 const indicator=k=>hasMore(k)?`<i class="kit-icon deep-mark" data-icon="layers" aria-hidden="true"></i><span class="kit-hide">상세 도면 있음</span>`:''
 function target(link){
  return link.layer==='root'||link.samples?link.label:title(link.product)+' · '+link.label
 }
 function linkHTML(link,origin,short=false){
  const route=locationRoute(link.layer,descend(origin,link.via))
  const full=target(link)
  return `<a class="${short?'pill kit-label':'inside-tree kit-caption'}" data-action="inside" data-target="${link.product}" data-route="${route}"
   href="${esc(href(link.product,route))}" aria-label="${esc(link.example+' · '+full)}" title="${esc(link.reason)}">
   ${short?'':ic('layers')}<span>${esc(short?link.label:full)}</span>${ic('chevron-right')}</a>`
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
  const parent=k==='root'
  const matches=parent?parentsFor(slug):peersFor(slug,k)
  if(!matches.length)return ''
  const count=new Set(matches.map(id=>id.split('/')[0])).size
  const label=parent?'이 구조를 참조한 도면':'같은 부품군의 다른 도면'
  const note=parent?'구조를 비교하는 사례도 포함합니다.':'세부 규격과 제조사는 다를 수 있어요.'
  return `<details class="peer-links"><summary class="kit-caption">${label} ${count}개</summary>
   <p class="kit-caption">${note}</p>${related(k,matches,parent?'parent':'part',origin)}</details>`
 }
 function subtree(k,origin){
  return refs(k).map(link=>`<div class="next-drawing">${linkHTML(link,origin)}
    <p class="kit-caption">${esc(link.example)} · ${esc(link.reason)}</p></div>`).join('')+others(k,origin)
 }
 function historyPath(origin){
  if(!origin)return ''
  const steps=origin.via.split('~')
  const links=steps.map((step,i)=>{
   const [product,key]=step.split('!')[0].split('/')
   const route=locationRoute(key,steps.slice(0,i).join('~'))
   const part=key==='root'?'':' · '+nodeLabel(product,key)
   return `<a class="connection kit-caption" data-action="inside" data-target="${product}" data-route="${route}" href="${esc(href(product,route))}">
    <span>${i+1}. ${esc(title(product)+part)}</span>${ic('chevron-right')}</a>`
  })
  return `<details class="peer-links path-trail"><summary class="kit-caption">탐색 경로 · ${steps.length}단계</summary>
   ${links.join('')}<p class="kit-caption">${esc(origin.example)} · ${esc(origin.reason)}</p></details>`
 }
 function controls(key,origin){
  const links=refs(key)
  const first=links[0]
  const back=origin?`<a class="pill kit-label" data-action="return-part"
   href="${esc(href(origin.slug,locationRoute(origin.key,origin.prior)))}"
   aria-label="${esc(title(origin.slug)+' · '+origin.back)}" title="${esc(title(origin.slug)+' · '+origin.back)}">${ic('chevron-left')}<span>${esc(first?'이전 구조':origin.back)}</span></a>`:''
  if(!first)return origin?back+`<span class="kit-caption">${esc(origin.example)}</span>`:''
  const more=links.length>1?`<button class="pill kit-label" data-action="more-drawings" aria-label="연결된 도면 ${links.length}개 모두 보기">+${links.length-1}</button>`:''
  return back+`<span class="kit-caption">${esc(first.example)}</span>`+linkHTML(first,origin,true)+more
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
   const matches=usesFor(slug,mid)
   const across=materialLinks(entries[0][0],matches,origin)
   return `<details${groups.size===1?' open':''}><summary class="kit-label">${esc(materialLabel(mid))}</summary>${slots}${across}</details>`
  }).join('')
 }
 return {historyPath,indicator,subtree,controls,materials,materialList,refs}
}
