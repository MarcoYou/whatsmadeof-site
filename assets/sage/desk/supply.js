import {segment,selectSegment} from './segments.js?v=seg1'

export function supplyPage({q,qa,ic,esc,unique,edges,firms,companyName,companyLabel,children,groups,name,stable,renderRoute,block,linkTo,openPart,globe,routeInfo,panel,drawingView,slug,logo,stage,label,publicTitle,reviewed}){

// Scope, company and sort travel with the view, including browser history.
const views=[
 {value:'map',label:'지도',icon:'globe'},
 {value:'cards',label:'카드',icon:'grid'},
 {value:'table',label:'표',icon:'table'}
]
let supply={part:'root',view:'cards',firm:'',sort:'',p:1}
const friendlyName=id=>esc(companyName(id))
 .replace('에스케이아이이테크놀로지','에스케이<wbr>아이이테크놀로지')
 .replace('SK아이이테크놀로지','SK아이이<wbr>테크놀로지')
 .replace('한국타이어앤테크놀로지','한국타이어<wbr>앤테크놀로지')
 .replace('SIMPAC인더스트리','SIMPAC<wbr>인더스트리')
 .replace('LG에너지솔루션','LG에너지<wbr>솔루션')
 .replace('레인보우로보틱스','레인보우<wbr>로보틱스')
 .replace('LyondellBasell','Lyondell<wbr>Basell')
 .replace('HS효성첨단소재','HS효성<wbr>첨단소재')
const byName=(a,b)=>companyName(a).localeCompare(companyName(b),'ko',{numeric:true})
const partRoute=k=>'products/'+(k==='root'?'all':k)
const partAnchor=(k,str,cls='')=>`<a class="${cls}" data-go="${partRoute(k)}" href="#${partRoute(k)}" aria-label="${esc(name(k))} ${k==='root'?'전체':'확대'} 보기">${str}</a>`
const thumb=k=>`<span aria-hidden="true" data-img="${k==='root'?'all':k}"></span>`
const reference=(url,label)=>/^https?:\/\//.test(url)?
 `<a class="origin-link kit-label" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${ic('link')}${esc(label)}<span class="kit-hide"> (새 탭)</span> ↗</a>`:''
const original=e=>e.url===slug+'.html'
 ?partAnchor('root',ic('cube')+'제품 구조 보기','kit-label source-part')
 :e.variant?[e,...e.refs].map(r=>reference(r.url,r.source)).join(''):reference(e.url,'원문 보기')
const sortBy={firm:(a,b)=>byName(a.id,b.id),piece:(a,b)=>name(a.key).localeCompare(name(b.key),'ko'),kind:(a,b)=>a.kind.localeCompare(b.kind,'ko')}
function encodeSupply({part,view,firm,sort,p}){
 const query=new URLSearchParams()
 if(firm)query.set('firm',firm)
 if(sort)query.set('sort',sort)
 if(p>1)query.set('p',p)
 return `supply/${part}/${view}`+(query.size?'?'+query:'')
}
function decodeSupply(route){
 const [path,query]=route.split('?'),[,part,view]=path.split('/'),args=new URLSearchParams(query)
 const k=stable(part)?part:'root',f=args.get('firm'),s=args.get('sort')||''
 return {part:k,view:views.some(v=>v.value===view)?view:'map',firm:firms(k).includes(f)?f:'',sort:Object.hasOwn(sortBy,s.replace(/^-/ ,''))?s:'',p:Math.max(1,parseInt(args.get('p'),10)||1)}
}
function changeSupply(control,changes){
 control.focus({preventScroll:true})
 renderRoute(encodeSupply({...supply,p:1,...changes}))
}
function records({part,firm,sort}){
 const data=edges(part).filter(e=>!firm||e.id===firm)
 // Start the whole-vehicle overview with examples from different systems.
 const gallery=slug==='automotive-tesla-model-y'?['root','L0-1','L3-5','L1-1','L4-1','L7-3']:['root',...groups.map(g=>data.find(e=>e.key.split('-')[0]===g)?.key)]
 if(part==='root'&&!firm){
  const examples=gallery.map(key=>data.find(e=>e.key===key))
  data.sort((a,b)=>(examples.indexOf(a)+1||100)-(examples.indexOf(b)+1||100))
 }
 if(sort){
  const compare=sortBy[sort.replace(/^-/,'')]
  data.sort((a,b)=>(sort.startsWith('-')?-1:1)*compare(a,b))
 }
 return data
}
function selectField(id,label,icon,options,value){
 return `<label class="scope-field kit-label">${ic(icon)}<span class="scope-choice" aria-hidden="true">${value}</span><select id="${id}" aria-label="${label}">${options}</select>${ic('chevron-down')}</label>`
}
function updateHeader(){
 const {part,view}=supply
 const back=part==='root'?'제품 구조':stage?'공정 보기':'부품 확대'
 const link=partAnchor(part,ic('cube')+back,'kit-label pill')
 const head=panel.querySelector('.supply-head')
 if(!head){
  const seg=segment({className:'supply-views',label:'공급망 보기 방식',name:'supplyView',iconOnly:true,options:views,selected:view})
  panel.innerHTML=`<div class="subhead supply-head"><h1 class="kit-title" tabindex="-1">공급망</h1>${seg}${link}</div>`
  q('.supply-views').onchange=e=>changeSupply(e.target,{view:e.target.value})
  return
 }
 // Keep the same track and radio nodes across route changes, including
 // back/forward. Only the return link and the results depend on the scope.
 selectSegment(q('.supply-views'),view)
 head.querySelector('a').outerHTML=link
 while(head.nextElementSibling)head.nextElementSibling.remove()
}
function supplyTools(all,n,count,total){
 const {part,firm,p}=supply
 const option=(key,text,selected)=>`<option value="${esc(key)}"${selected?' selected':''}>${esc(text)}</option>`
 const parts=option('root',stage?'전체 공정':'전체 부품',part==='root')+(stage?groups.map(k=>option(k,name(k),part===k)).join(''):groups.map(k=>`<optgroup label="${esc(name(k))}">${option(k,name(k)+' 전체',part===k)}${children(k).map(key=>option(key,name(key),part===key)).join('')}</optgroup>`).join(''))
 const allLabel=all.length?'전체 기업':'관련 기업 없음'
 const cos=option('',allLabel,!firm)+all.map(f=>option(f,companyName(f),f===firm)).join('')
 const pager=total>1?`<div class="supply-pager"><button type="button" class="tool" aria-label="이전 페이지" id="prevPage" ${p===1?'disabled':''}>${ic('chevron-left')}</button><span class="kit-label" aria-label="${total}페이지 중 ${p}페이지">${p} <span>/ ${total}</span></span><button type="button" class="tool" aria-label="다음 페이지" id="nextPage" ${p===total?'disabled':''}>${ic('chevron-right')}</button></div>`:''
 return `<div class="supply-tools">
  <div class="supply-filters">${selectField('scopes',label+' 선택','layers',parts,part==='root'?(stage?'전체 공정':'전체 부품'):esc(name(part))+(!stage&&groups.includes(part)?' 전체':''))}${selectField('supplyFirm','기업 선택','building',cos,firm?friendlyName(firm):allLabel)}</div>
  <div class="supply-totals" role="status"><span class="kit-label">관련 기업 <b>${n}</b>곳</span><span class="kit-label">근거 <b>${count}</b>건</span></div>${pager}
 </div>`
}
const companyTitle=(id,cls='kit-label')=>`<a class="supplier-name ${cls}" href="#firms/${esc(id)}" data-go="firms/${esc(id)}" title="${esc(companyLabel(id))}" aria-label="${esc(companyLabel(id))} 기업 탐색">${logo(id)}<span>${friendlyName(id)}</span>${ic('chevron-right')}</a>`
const evidenceKind=e=>`<span class="kind kit-caption">${ic('file')}${esc(e.kind)}</span>`
function evidenceList(rows){
 return rows.map(e=>`<div class="source-item">${partAnchor(e.key,esc(name(e.key))+ic('chevron-right'),'kit-label source-part')}${evidenceKind(e)}<p class="kit-label">${esc(e.role)}</p><p class="kit-caption">${esc(e.note)}</p>${original(e)}</div>`).join('')
}
function companyCard([id,rows]){
 const e=rows[0],extra=unique(rows.map(r=>r.key)).length-1
 const suffix=e.key!=='root'&&extra?`<span class="kit-caption"> 외 ${extra}개</span>`:''
 return `<section class="kit-card supplier" data-company="${esc(id)}">
  <h2>${companyTitle(id,'kit-heading')}</h2>
  ${partAnchor(e.key,`<span class="supplier-copy"><span class="kit-label">${esc(name(e.key))}${suffix}</span><span class="kit-caption">${esc(e.role)}${e.key==='root'&&extra?' · 관련 '+label+' '+extra+'종':''}</span></span>${thumb(e.key)}`,'part-preview')}
  <div class="proof-line">${evidenceKind(e)}<button class="kit-label disclosure" aria-expanded="false" aria-controls="proof-${esc(id)}" aria-label="${esc(companyName(id))} 근거 ${rows.length}건">근거 ${rows.length}건${ic('chevron-down')}</button></div>
  <div class="source-list" hidden id="proof-${esc(id)}">${evidenceList(rows)}</div>
 </section>`
}
function mapPanel(grouped){
 const k=supply.part
 const statistic=slug==='automotive-tesla-model-y'&&k==='L3-5'?'tire':/^(automotive-pack|battery-)/.test(slug)?'battery':slug.startsWith('semiconductor-hbm')?'memory':''
 return `<div class="page-layout supply">${block(name(k),globe+routeInfo+(k==='root'?linkTo('products/all','전체 구조 보기','cube'):openPart(k))+(statistic?linkTo('world/'+statistic,'품목별 교역 통계','globe'):'') ,'geo-card')}
 ${block('관련 기업 '+grouped.length+'곳',grouped.map(([id,rows])=>`<details class="map-company" data-company="${esc(id)}"><summary class="kit-label" title="${esc(companyLabel(id))}">${logo(id)}<span>${friendlyName(id)}</span><span class="kit-caption">근거 ${rows.length}건</span>${ic('chevron-down')}</summary>${companyTitle(id)}${evidenceList(rows)}</details>`).join(''),'geo-firms')}</div>`
}
// Hidden header cells no longer take part in the native table layout.
const compactSheet=matchMedia('(max-width:720px)'),tabletSheet=matchMedia('(max-width:979px)')
const visibleColumns=()=>compactSheet.matches?3:tabletSheet.matches?4:5
const syncColumns=()=>{
 for(const cell of qa('.proof-row td'))cell.colSpan=visibleColumns()
}
for(const media of [compactSheet,tabletSheet])media.addEventListener('change',syncColumns)
function evidenceTable(rows){
 const sortHead=(key,label)=>{
  const active=supply.sort.replace(/^-/,'')===key,down=active&&supply.sort.startsWith('-')
  return `<th scope="col" class="col-${key}" aria-sort="${active?(down?'descending':'ascending'):'none'}"><button data-sort="${key}" aria-label="${label} 정렬">${label}${ic(active?(down?'arrow-down':'arrow-up'):'sort')}</button></th>`
 }
 return `<section class="kit-card supply-sheet"><table class="kit-table"><caption class="kit-hide">${esc(name(supply.part))} 관련 기업과 근거</caption>
 <thead><tr>${sortHead('firm','기업명')}${sortHead('piece',stage?'관련 공정':'관련 부품')}<th class="col-role" scope="col">제품·역할</th>${sortHead('kind','근거 유형')}<th class="col-more" scope="col">상세</th></tr></thead>
 <tbody>${rows.map((e,i)=>`<tr class="record" data-company="${esc(e.id)}">
  <th scope="row">${companyTitle(e.id)}<span class="mobile-kind kit-caption">${esc(e.variant?e.scope+' · '+e.kind:e.kind)}</span></th>
  <td>${partAnchor(e.key,thumb(e.key)+`<span>${esc(name(e.key))}</span>`,'table-part kit-label')}</td>
  <td class="col-role">${esc(e.role)}</td><td class="col-kind">${evidenceKind(e)}</td>
  <td class="col-more"><button aria-label="${esc(companyName(e.id)+' '+name(e.key))} 근거 상세" class="disclosure" aria-expanded="false" aria-controls="proof-row-${i}">${ic('chevron-down')}</button></td>
 </tr><tr class="proof-row" id="proof-row-${i}" hidden><td colspan="${visibleColumns()}"><div class="source-item"><p class="kit-label">${esc(e.role)} · ${esc(e.kind)}</p><p class="kit-body">${esc(e.note)}</p>${original(e)}</div></td></tr>`).join('')}
 </tbody></table></section>`
}
// The same URL can be visited with different disclosures and scroll
// positions. The router keeps this snapshot on the originating visit.
const controls=()=>qa('#page :is(a,button,input,select,summary)')
const scrollAreas=()=>qa('#page :is(.supply-body,.source-list,.page-card)')
let lastControl
function snapshot(){
 const target=panel.contains(document.activeElement)?document.activeElement:lastControl
 return {
  open:qa('#page .disclosure[aria-expanded=true]').map(b=>b.getAttribute('aria-controls')),
  companies:qa('#page .map-company[open]').map(d=>d.dataset.company),
  focus:controls().indexOf(target),scroll:scrollAreas().map(el=>el.scrollTop),y:scrollY
 }
}
function showSupply(route,keepFocus,saved){
 const focus=keepFocus?document.activeElement:null
 // A sticky sort button should stay under the finger as the first result
 // comes back into view, including when the table was scrolled to its end.
 const sortTop=focus?.dataset.sort&&tabletSheet.matches?focus.getBoundingClientRect().top:null
 supply=decodeSupply(route)
 const all=firms(supply.part).sort(byName),data=records(supply)
 const grouped=new Map()
 for(const e of data){
  if(!grouped.has(e.id))grouped.set(e.id,[])
  grouped.get(e.id).push(e)
 }
 const groups=Array.from(grouped),isTable=supply.view==='table',isMap=supply.view==='map'
 const source=isTable?data:groups
 const size=isMap?Math.max(1,source.length):isTable?8:6,total=Math.max(1,Math.ceil(source.length/size))
 supply.p=Math.min(supply.p,total)
 const slice=source.slice((supply.p-1)*size,supply.p*size)
 const body=!groups.length?`<section class="kit-card no-evidence"><h2 class="kit-heading">${esc(name(supply.part))}</h2><p class="kit-body">이 항목에 연결된 기업 자료가 없습니다.</p>${linkTo('supply/root/'+supply.view,'제품 전체 공급망 보기','flow')}${openPart(supply.part)}</section>`:isMap?mapPanel(groups):isTable?evidenceTable(slice):`<div class="supplier-grid">${slice.map(companyCard).join('')}</div>`
 updateHeader()
 panel.insertAdjacentHTML('beforeend',supplyTools(all,groups.length,data.length,total)+`<p class="scope-note kit-caption">${ic('info')}<span>${esc(publicTitle())} · ${reviewed()?'판매 지역과 분해한 기기에 따라 부품이 다를 수 있습니다.':'소재·공정 예시와 공시 제품군만으로는 실제 납품 여부를 확인할 수 없습니다.'}</span></p><div class="supply-body" data-view="${supply.view}">${body}</div>`)
 // Safari doesn't always focus a tapped link before the page changes.
 lastControl=null
 q('.supply-body').addEventListener('click',e=>{
  lastControl=e.target.closest('a,button,summary')
 },true)
 for(const n of qa('#page [data-img]'))drawingView.sample(n,n.dataset.img==='all'?null:n.dataset.img)
 q('#scopes').onchange=e=>{
  const part=e.target.value
  changeSupply(e.target,{part,firm:firms(part).includes(supply.firm)?supply.firm:''})
 }
 q('#supplyFirm').disabled=!all.length
 q('#supplyFirm').onchange=e=>changeSupply(e.target,{firm:e.target.value})
 if(total>1){
  q('#prevPage').onclick=e=>changeSupply(e.currentTarget,{p:supply.p-1})
  q('#nextPage').onclick=e=>changeSupply(e.currentTarget,{p:supply.p+1})
 }
 for(const btn of qa('#page [data-sort]')){
  const key=btn.dataset.sort
  btn.onclick=()=>changeSupply(btn,{sort:supply.sort===key?'-'+key:supply.sort==='-'+key?'':key})
 }
 for(const btn of qa('#page .disclosure')){
  const info=document.getElementById(btn.getAttribute('aria-controls'))
  const setOpen=expand=>{
   info.hidden=!expand
   btn.setAttribute('aria-expanded',String(expand))
  }
  if(saved?.open.includes(info.id))setOpen(true)
  btn.onclick=()=>{
   const expand=info.hidden
   setOpen(expand)
   if(expand){
    const card=btn.closest('.supplier')||btn.closest('tr')
    const body=q('.supply-body')
    if(info.getBoundingClientRect().bottom>Math.min(innerHeight-(innerWidth<980?100:0),body.getBoundingClientRect().bottom)){
     if(innerWidth>=980)body.scrollTop+=card.getBoundingClientRect().top-body.getBoundingClientRect().top-(isTable?56:8)
     else card.scrollIntoView({block:'start'})
    }
   }
  }
 }
 for(const item of qa('#page .map-company')){
  if(saved?.companies.includes(item.dataset.company))item.open=true
  item.querySelector('summary').onclick=()=>requestAnimationFrame(()=>{
   if(!item.open||!item.isConnected)return
   const first=item.querySelector('.source-item'),list=item.closest('.geo-firms')
   if(first.getBoundingClientRect().bottom>Math.min(innerHeight-(tabletSheet.matches?100:0),list.getBoundingClientRect().bottom)){
    if(tabletSheet.matches)item.scrollIntoView({block:'start'})
    else list.scrollTop+=item.getBoundingClientRect().top-list.getBoundingClientRect().top
   }
  })
 }
 let next
 if(saved)next=controls()[saved.focus]
 else if(focus?.name==='supplyView')next=focus
 else if(focus?.dataset.sort)next=q(`[data-sort="${focus.dataset.sort}"]`)
 else if(focus?.id)next=document.getElementById(focus.id)
 if(next?.name==='supplyView')next=q('[name=supplyView]:checked')
 if(next?.disabled)next=q('.supply-pager button:enabled')
 ;(next||q('.subhead h1')).focus({preventScroll:true})
 if(saved)scrollAreas().forEach((el,i)=>el.scrollTop=saved.scroll[i]||0)
 if(!saved&&sortTop!=null&&next)window.scrollBy(0,next.closest('table').getBoundingClientRect().top-sortTop)
 else window.scrollTo(0,saved?.y||0)
}


return {showSupply,snapshot,reset(){supply={part:'root',view:supply.view,firm:'',sort:'',p:1}},link:()=>encodeSupply(supply),state:()=>supply,
 dispose(){for(const media of [compactSheet,tabletSheet])media.removeEventListener('change',syncColumns)}}
}
