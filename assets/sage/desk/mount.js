import {families,roots,drawings,handsets,phone,modelFor,preferredPhone,inFamily,pickProducts,lines} from './families.js?v=lng34'
import {profiles,extraMarkets,firms as comparisonFirms,aliases as comparisonNames} from './item-evidence.js?v=lng34'

import {phoneRows,phoneFirms,phoneNames,phoneMarkets} from './phone-supply.js?v=ch1'
import {foldables} from './foldables.js'
import {modelIndex} from './item-catalog.js?v=lng34'
import {itemFilter,itemPicker} from './item-picker.js?v=lng34'
import {storyCard} from './item-story.js?v=phone28'
import {partNav} from './part-nav.js'
import {segment,selectSegment} from './segments.js?v=seg1'
import {draw,processDiagram,productPreview} from './drawing.js?v=plates1'
import {showLayer,layerName,nextLayer} from './layer-control.js?v=depth2'
import {viewDefaults} from './view-defaults.js?v=study1'
import {supplyPage} from './supply.js?v=wide31'
import {marketView} from './market-view.js?v=study1'
import {companyDirectory} from './company-names.js'
import {homePanels,retainVisits} from './home.js?v=lng34'
import {favorites} from './favorites.js?v=depth2'
import {products as archive,types,nodeLabel,quantityLabel,kindOf,roleDescription,materialLabel,originFor,directMaterials} from './structures.js?v=lng34'
import {hierarchy,inType,typePicker,locationRoute} from './hierarchy.js?v=lng34'
import {mobileNav} from './mobile-nav.js?v=fold32'
import {makerPicker,modelPicker} from './model-picker.js?v=car30'
import tesla from './tesla.js'
const products=pickProducts(archive)
const indexedModels=modelIndex(products)
const examplesByFirm=new Map()
for(const [path,{items}] of Object.entries(profiles)){
 if(!drawings.has(path.split("/")[0]))continue
 for(const {firm} of items){
  if(!firm)continue
  if(!examplesByFirm.has(firm))examplesByFirm.set(firm,new Set())
  examplesByFirm.get(firm).add(path)
 }
}
const byHandset=new Map()
for(const row of phoneRows){
 if(!byHandset.has(row.variant))byHandset.set(row.variant,[])
 byHandset.get(row.variant).push(row)
}
const indexedMakers=[...new Set([
 ...[...indexedModels.values()].flat().map(m=>m.firm).filter(Boolean),
 ...examplesByFirm.keys(),...phoneRows.map(e=>e.id)
])]
const companyIDs=new Set([...indexedMakers,...Object.values(products).flatMap(p=>p[2].flatMap(row=>row[3].map(e=>e[0])))])
const q=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)]
const ic=k=>`<i class="kit-icon" data-icon="${k}" aria-hidden="true"></i>`
// Keep the device picker and give its closed state the same inset in every browser.
const filterPicker=select=>`<span class="filter-picker">${select}${ic('chevron-down')}</span>`
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]))

const norm=s=>String(s).toLowerCase().replace(/[\s·.()_-]/g,'').replaceAll('스타쉽','스타십')
const highlight={'automotive-tesla-model-y':'Tesla','space-starship':'SpaceX','semiconductor-hbm':'SK hynix','ai-dgx-spark':'NVIDIA','semiconductor-cowos':'NVIDIA','semiconductor-npu-card':'FuriosaAI'}
const carItems={'automotive-tesla-model-y':{'L0':'배터리 팩','L3-5':'타이어','L1':'구동 장치','L7-5':'시트','L4-0':'라디에이터','L7-3':'스티어링 휠'},
 'automotive-hyundai-ioniq5':{'L0':'고전압 배터리','L2-3':'타이어','L1':'구동 장치','L6-0':'좌석','L3-0':'라디에이터','L6-2':'운전대'}}
const stored=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
const save=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value))}catch{}}
// Kept from product to product until the page loads again.
let lowerFolded=false
export function mount({slug,maker,makes,platform,data,buildPhone,index,href,go,geo,brands,kinds,names,markets,movers,views,places,sceneAtlas,trade,initialRoute='',initialView}){
let phoneVariant=data.art?.variant
const thumb=(s,variant)=>s===phone?'assets/sage/phones/'+(variant||phoneVariant||preferredPhone())+'.webp?v=duo2':productPreview(s)
const {companies,page}=data.data,{nodes,title,sector}=page
const localFirms=all=>Object.fromEntries(Object.entries(all).filter(([id])=>companyIDs.has(id)))
const originals=localFirms({...index.companies,...comparisonFirms,...phoneFirms})
markets={...markets,companies:localFirms({...markets?.companies,...extraMarkets,...phoneMarkets})}
const {labels:directory,find:findCompanies}=companyDirectory(originals,{...names,...comparisonNames,...phoneNames},markets)
const market=marketView({markets,esc,ic})
let firmState={query:'',country:'',exchange:''}
const companyName=id=>directory[id]?.[0]||companies[id]?.name||''
// Both the drawing and its supplier list must use the same handset.
const phoneMatch=(match,e)=>match(e.id,{name:e.role,short:modelFor(e.variant).name})
function modelHits(text){
 const hits=new Set()
 if(!norm(text))return hits
 const matches=itemFilter(text,indexedMakers,findCompanies,companyName)
 for(const [path,models] of indexedModels){
  if(models.some(m=>matches(m.firm,m))){
   hits.add(path)
   hits.add(path.split('/')[0])
  }
 }
 for(const [id,paths] of examplesByFirm){
  if(matches(id,null))for(const path of paths){hits.add(path);hits.add(path.split('/')[0])}
 }
 for(const e of phoneRows)if(phoneMatch(matches,e)){
  hits.add(phone)
  if(e.variant===phoneVariant)hits.add(phone+'/'+e.key)
 }
 return hits
}
const originalName=id=>originals[id]?.[0]||companyName(id)
const alternate=id=>originalName(id)===companyName(id)?'':originalName(id)
const companyLabel=id=>[companyName(id),alternate(id)].filter(Boolean).join(' · ')
const ids=Object.keys(nodes),groups=ids.filter(k=>k!=='root'&&!k.includes('-'))
// Parts that touch each other, such as a chip and its memory, are first seen together.
const clusters=phoneVariant?{}:page.clusters||{}
for(const [k,{name,spec}] of Object.entries(clusters))Object.defineProperty(nodes,k,{configurable:true,value:{name,spec,parts:[],materials:[],links:[],edges:[]}})
const clusterOf=k=>Object.keys(clusters).find(c=>clusters[c].items.includes(k))
const unique=a=>[...new Set(a)],children=k=>clusters[k]?.items||ids.filter(t=>t.startsWith(k+'-'))
const family=k=>k==='root'?ids:[k,...children(k)]
// An unverified part in a reviewed model stays empty. Never merge in
// manufacturer examples from the generic smartphone diagram.
const handsetRows=()=>byHandset.get(phoneVariant)
const edges=k=>{
 const rows=handsetRows(),keys=family(k)
 return rows?rows.filter(e=>keys.includes(e.key)):keys.flatMap(t=>nodes[t].edges.map(e=>({...e,key:t})))
}
const firms=k=>unique(edges(k).map(e=>e.id))
const graph=hierarchy({slug,nodes,products,esc,ic,href})
const graphNames=(s,k)=>directMaterials(s,k).map(m=>m.name)
const recipes=k=>unique(family(k).flatMap(t=>graph.materials(t).map(m=>materialLabel(m.id))))
const name=k=>clusters[k]?.name||data.art?.labelsByKey?.[k]||nodeLabel(slug,k)

// One drawn car for each maker. Other makers share the common platform drawing.
const cars={'co-1156dec907':'automotive-tesla-model-y','005380':'automotive-hyundai-ioniq5'}
const modelY=slug===cars['co-1156dec907'],carMaker=Object.keys(cars).find(id=>cars[id]===slug)
const stage=data.stages,isCar=!!carMaker,label=stage?'공정':'부품'
const desk=q('.desk'),workspace=q('#explorer'),panel=q('#page'),menus=qa('.kit-nav a')
const dialog=q('dialog'),inside=q('#inside'),treePanel=q('#tree'),host=q('#model')
const treeView=document.createElement('div')
treeView.className='tree-scroll'
treePanel.append(treeView)
const life=new AbortController(),signal=life.signal
const dock=mobileNav(q('.kit-nav'),signal)
const saved=favorites(products,signal,syncFavorites)
function star(product,key,caption){
 const value=product+'/'+key,on=saved.has(value)
 return `<button type="button" class="favorite" data-favorite="${esc(value)}" aria-pressed="${on}" aria-label="${esc(caption)} 즐겨찾기" title="즐겨찾기 ${on?'해제':'추가'}">${ic('star')}</button>`
}
function savedLink(active=false){
 return `<a class="saved-link kit-label" data-go="${active?'catalog':'catalog/saved'}" ${active?'aria-current="page"':''}>${ic('star')}즐겨찾기 <span data-total>${saved.count()}</span></a>`
}
function syncFavorites(){
 for(const b of qa('[data-favorite]')){
  const on=saved.has(b.dataset.favorite)
  b.setAttribute('aria-pressed',String(on))
  b.title=on?'즐겨찾기 해제':'즐겨찾기 추가'
 }
 for(const count of qa('.saved-link [data-total]'))count.textContent=saved.count()
 if(q('.saved-link[aria-current]'))q('#findProduct').oninput()
}
function toggleFavorite(button){
 const controls=qa('#catalogResults [data-favorite]')
 const position=controls.indexOf(button)
 const persisted=saved.toggle(button.dataset.favorite)
 if(position>=0){
  const next=qa('#catalogResults [data-favorite]')
  ;(next[Math.min(position,next.length-1)]||q('.saved-link')).focus()
 }
 if(!persisted){
  const status=q('#storage-note')
  status.textContent='저장 공간을 사용할 수 없어 이 화면을 닫으면 변경 사항이 사라져요.'
  clearTimeout(status.timer)
  status.timer=setTimeout(()=>{status.textContent=''},4500)
 }
}
function savedRows(list){
 return list.map(({slug:s,id,name:n,title:t,sector})=>`<div class="saved-row">
   <a class="kit-label" href="${esc(href(s,id==='root'?'products/all':'products/'+id))}">
   ${ic(id==='root'?'cube':'layers')}<span>${esc(n)}<small class="kit-caption">${esc(id==='root'?sector:t)}</small></span></a>
   ${star(s,id,n)}
  </div>`).join('')
}
desk.insertAdjacentHTML('beforeend','<div role="status" id="storage-note" class="kit-label"></div>')
const seen=stored('wmo-recent-products',[])
let visits=unique((Array.isArray(seen)?seen:[]).filter(k=>typeof k==='string'&&Object.hasOwn(products,k)))
let recent=visits.slice(0,18)
let stopHome
desk.dataset.slug=slug
const logo=id=>{
 const first=Array.from(String(originalName(id)).trim())[0]||'·'
 const path=brands[id]
 if(!Object.hasOwn(brands,id)||!/^[a-z0-9]+\.png$/.test(path)){
  return `<span class="badge" aria-hidden="true">${esc(first.toUpperCase())}</span>`
 }
 const kind=kinds[path]||'full'
 return `<span class="badge" data-mark="${esc(kind)}" aria-hidden="true"><img src="assets/sage/desk/brands/${path}" alt="" loading="lazy" decoding="async"></span>`
}
const auto=isCar||slug===platform
const makerTitle=maker?companyName(maker):page.brand||highlight[slug]
const phoneTitle=()=>companyName(modelFor(phoneVariant).firm)+' · '+modelFor(phoneVariant).name
const sub=slug===phone?phoneTitle():page.brand?page.model:modelY?'2025년형 · 상하이 생산 · 사륜구동':slug==='space-starship'?'스타십 V3 · 부스터와 우주선':highlight[slug]?sector:''
const modelTitle=isCar?`<button type="button" class="choose-model" aria-label="차종 선택 · ${esc(title)}" aria-expanded="false" aria-controls="model-choices">${esc(title)}${ic('chevron-down')}</button>`:esc(title)
const id=q('.identity')
id.classList.toggle('long-title',title.length>17)
id.innerHTML=`<button class="choose-product" ${auto?'':'data-go="catalog"'} aria-label="제품 바꾸기 · ${esc(title)}"><span class="${makerTitle?'kit-display':'kit-label'}">${esc(makerTitle||sector)}</span>${ic('chevron-down')}</button><div class="origin"><div class="marked-name"><h1 class="kit-heading">${modelTitle}</h1>${star(slug,'root',title)}</div>${sub?`<p class="kit-caption">${esc(sub)}</p>`:''}</div>`
// Keep the specification line intact at the edge of the sticky header.
// IntersectionObserver can lag a scroll reversal in mobile WebKit.
const spec=id.querySelector('.origin>p')
if(spec){
 const header=q('header')
 const syncSpec=()=>{
  if(innerWidth>720||innerHeight<540||desk.classList.contains('route-open'))return
  const edge=header.getBoundingClientRect().bottom
  spec.classList.toggle('under-header',spec.getBoundingClientRect().top<edge+8)
 }
 window.addEventListener('scroll',syncSpec,{passive:true,signal})
 window.addEventListener('resize',syncSpec,{signal})
}
if(auto){
 const options=[...Object.entries(cars).map(([id,s])=>({id,label:companyName(id),caption:products[s][0].split(' ').slice(1).join(' '),logo:logo(id),href:href(s)})),
  ...makes.filter(code=>!cars[code]).map(code=>{
   const roles=products[platform][2].flatMap(row=>row[3].filter(edge=>edge[0]===code))
   return {id:code,label:companyName(code),caption:roles.length>1?'전기 승용차 · RV 조립':roles[0][2],logo:logo(code),href:href(platform,'products/all',code)}
  })]
 makerPicker(id,carMaker||maker,options,signal)
 if(isCar)modelPicker(id,slug,products,href,signal)
 if(maker){
  const note=document.createElement('a')
  note.className='maker-source kit-caption'
  note.dataset.go='supply/root/cards?firm='+maker
  note.setAttribute('aria-label',companyName(maker)+' 전기차 조립 근거 보기')
  note.innerHTML='공통 도면 · 조립 근거'+ic('chevron-right')
  id.querySelector('.origin').append(note)
 }
}
const sectionName=data.art?.sectionName
q('.tray h2').innerHTML=ic('layers')+(stage?'제조 순서':sectionName?esc(sectionName)+' 구성':'구성 부품')+`<span class="kit-caption">${groups.length}</span>`
q('#all').hidden=stage
if(stage){
 q('.stage').setAttribute('aria-label','제조 공정도')
 treePanel.setAttribute('aria-label','제조 순서')
}
q('.earth').innerHTML=geo
const globe='<div class="route-art">'+geo.replaceAll('sgGeo','sgLargeGeo')+'</div>'
const stable=id=>Object.hasOwn(clusters,id)||ids.includes(id)&&id!=='root'
const defaults=viewDefaults(slug,data),{movable}=defaults
const keyAtEntry=initialRoute.startsWith('products/')?initialRoute.split('/')[1]:null
const initialPart=stable(keyAtEntry)?keyAtEntry:null
let modeAtRoot=initialView?.modeAtRoot??defaults.mode
const mode=q('.drag-mode')
mode.hidden=stage
function setDrag(value){
 host.dataset.drag=value
 const rotating=value==='rotate'
 mode.setAttribute('aria-pressed',String(rotating))
 mode.title=rotating?'회전 켜짐 · 원래 도면으로 고정':'고정 중 · 회전 켜기'
 mode.setAttribute('aria-label',mode.title)
 mode.firstElementChild.dataset.icon=rotating?'refresh':'lock'
 drawingView.setRotation?.(rotating)
}
// A whole ship shows the location of the hold. Its silhouette is not a
// physical part such as a double bottom or a membrane.
function pickDrawing(key,tap){
 if(sectionName&&!focused&&modeAtRoot==='assembled')return split.click()
 // One press goes one step down: product, module, parts that touch each other, part.
 const group=parent(key),way=[groups.length>1&&children(group).length>1&&group,clusterOf(key),key].filter(Boolean)
 select(current.includes('-')?key:way[way.indexOf(current)+1]||key,tap)
}
function drawSheet(key){
 if(phoneVariant)host.dataset.variant=phoneVariant
 return draw(data.art,host,pickDrawing,slug,{lumps:Object.fromEntries(Object.entries(clusters).map(([k,c])=>[k,c.items])),movable,modeAtRoot,initialPart:key,onFixed(){setDrag('fixed');describeDiagram()}})
}
let drawingView=stage?processDiagram(host,nodes,select,initialPart):drawSheet(initialPart)
// Story and supply thumbnails always sample the currently mounted sheet.
const samples={sample:(el,key)=>drawingView.sample(el,key)}
setDrag(initialView?.drag??defaults.drag)
function describeDiagram(){
 const flip=data.art?.hinge?.axis===1
 const bend=data.art?.hinge&&!focused&&modeAtRoot!=='exploded'&&host.dataset.drag==='fixed'
 const gesture=(bend?(flip?' 위아래로 끌어 접고 펴기. 위쪽 키로 접기, 아래쪽 키로 펼치기.':' 좌우로 끌어 접고 펴기. 왼쪽 키로 접기, 오른쪽 키로 펼치기.'):'')+
  (host.dataset.drag==='rotate'?' 상하좌우로 끌거나 방향키로 회전.':'')+
  (sectionName&&!focused&&modeAtRoot==='assembled'?' 선박을 누르면 '+sectionName+' 위치를 반투명 선체 안에서 봅니다.':'')
 host.setAttribute('aria-label',(focused?name(current)+' 확대도':(phoneVariant?phoneTitle():title)+' '+(movable?layerName[modeAtRoot]:'전체')+' 구조도')+'.'+gesture+' 두 손가락 또는 더하기와 빼기로 확대와 축소. 0으로 초기화.')
}
const parent=k=>k.split(/[-~]/)[0]
const links=k=>unique(family(k).flatMap(key=>[...(nodes[key].links||[]),...(nodes[key].peers||[]).map(x=>x.slug)])).filter(s=>s!==slug&&Object.hasOwn(products,s))
const related=isCar?Object.keys(carItems[slug]):[...groups,...ids.filter(k=>k.includes('-'))].slice(0,6)
let displayed,origin=null
function relatedItems(keys){
 if(displayed===keys)return
 displayed=keys
 const items=q('.items')
 items.innerHTML=keys.map(k=>`<button class="item kit-caption" data-related="${k}" aria-label="${esc(name(k))} 확대"><span class="asset"></span><span class="part-caption">${esc(isCar?carItems[slug][k]:name(k))}</span></button>`).join('')
 items.style.setProperty('--columns',keys.length===3?3:Math.min(3,Math.ceil(keys.length/2)))
 for(const b of items.children)drawingView.sample(b.querySelector('.asset'),b.dataset.related)
}
relatedItems(related)
let current='root',focused=false,screen='',folders=new Set([groups[0]]),opener=null
const path=q('#path'),full=q('[data-action=overview]'),split=q('#sgSplit')
function withOrigin(route){
 const screen=route.split(/[/?]/)[0]
 if(phoneVariant&&['products','supply','firms'].includes(screen)){
  route+= (route.includes('?')?'&':'?')+'model='+phoneVariant
 }
 if(!origin)return route
 if(screen==='supply'||screen==='products'){
  return route+(route.includes('?')?'&':'?')+'via='+origin.via
 }
 return route
}
const renderRoute=route=>go(slug,withOrigin(route))
const deeper=()=>graph.refs(current)[0]
function returnPart(){
 if(!origin)return
 const route=locationRoute(origin.key,origin.prior)
 if(history.state?.from===href(origin.slug,route))history.back()
 else go(origin.slug,route)
}
const attachLinks=(root=document)=>root.querySelectorAll('a[data-go]').forEach(a=>a.href=href(slug,withOrigin(a.dataset.go)))
const row=(attr,text,after=ic('chevron-right'))=>`<button class="row kit-label" ${attr}><span>${esc(text)}</span>${after}</button>`
const partRow=k=>row(`data-key="${k}" aria-pressed="${k===current}"`,name(k))
const note=t=>`<p class="kit-caption quote">${esc(t)}</p>`
const linkTo=(pageId,text,icon='chevron-right',active=false)=>`<a class="page-row kit-label" href="#${esc(pageId)}" data-go="${esc(pageId)}" ${active?'aria-current="true"':''}><span>${esc(text)}</span>${ic(icon)}</a>`
const block=(title,contents,extra='')=>`<section class="kit-card page-card ${extra}"><h2 class="kit-heading">${esc(title)}</h2>${contents}</section>`
const openPart=k=>linkTo('products/'+k,name(k)+' 확대 보기','cube')
const navigation=partNav({
 path,pad:q('.part-pad'),groups,children,owner:parent,clusterOf,name,ic,esc,stage,select,
 rootName:stage?'제조 공정':kindOf(slug).split(' · ')[0],
 line:productLine(),
 open(id){
  const [next,variant]=id.split('?')
  if(variant)location.hash=href(next)+'?model='+variant
  else go(next,'products/all')
 },
 overview:()=>renderRoute('products/all'),back:returnPart,
 inside:()=>{
  const link=deeper()
  if(link)go(link.product,graph.routeFor(link,origin))
 }
})
function productLine(){
 const line=lines.find(l=>l.products.some(([s])=>s===slug))
 return line&&{name:line.name,products:line.products.map(([s,label,variant])=>({id:variant?s+'?'+variant:s,name:label,get current(){return s===slug&&(!variant||variant===phoneVariant)}}))}
}
// The cards below the drawing stay open until the reader folds them to bars.
function showLower(){
 const button=q('.fold-lower'),text=lowerFolded?'아래 칸 펼치기':'아래 칸 접고 그림 크게 보기'
 q('.desk').classList.toggle('wide-stage',lowerFolded)
 button.setAttribute('aria-expanded',String(!lowerFolded))
 button.setAttribute('aria-label',text)
 button.title=text
 button.innerHTML=ic(lowerFolded?'chevron-up':'chevron-down')
}
function syncPath(){
 navigation.render(current,origin,deeper())
 full.hidden=!focused;split.hidden=focused||!movable
 if(movable)showLayer(split,modeAtRoot)
 describeDiagram()
 q('.desk').classList.toggle('part-focus',focused)
 showLower()
}
function tree(){
 q("#all").textContent=groups.every(k=>folders.has(k))?"모두 접기":"모두 펼치기"
 const a=treeView.contains(document.activeElement)?document.activeElement.dataset:null
 const restore=a?.key?'[data-key="'+a.key+'"]':a?.fold?'[data-fold="'+a.fold+'"]':null
 const owner=parent(current)
 // Keep the return path in view while revealing a selected part far down the tree.
 treePanel.querySelector('.drawing-path')?.remove()
 treeView.insertAdjacentHTML('beforebegin',graph.historyPath(origin))
 treeView.innerHTML=(focused?'':graph.subtree('root',origin))+groups.map(k=>{
  const open=folders.has(k),root=owner===k
  const sub=children(k)
  const leaf=t=>{
   return `<div class="leaf-line"><button class="leaf row kit-label${clusters[current]?.items.includes(t)?' leaf-near':''}" data-key="${t}" aria-pressed="${current===t}"><span>${esc(name(t))}</span>${current===t?ic('check'):graph.indicator(t)}</button>${star(slug,t,name(t))}</div>${focused&&current===t?graph.subtree(t,origin):''}`
  }
  return `<div class="branch${root?' branch-active':''}">
  <div class="parent${k===current?' chosen':''}">
  ${sub.length?`<button class="fold" data-fold="${k}" aria-label="${esc(name(k))} ${open?'접기':'펼치기'}" aria-expanded="${open}" aria-controls="sub-${k}">${ic(open?'chevron-down':'chevron-right')}</button>`:`<span class="order kit-caption">${groups.indexOf(k)+1}</span>`}
  <button class="root-label kit-label" data-key="${k}" aria-pressed="${current===k}"><span>${esc(name(k))}</span>${current===k?'':graph.indicator(k)}<span class="kit-caption">${sub.length||''}</span></button>${star(slug,k,name(k))}</div>
  ${current===k?graph.subtree(k,origin):''}
  <div id="sub-${k}" class="leaves"  ${open?'':'hidden'}>${sub.map(leaf).join('')}</div></div>`
 }).join('')
 if(restore)treeView.querySelector(restore)?.focus({preventScroll:true})
}
function scrollIn(scroller,el,top=false){
 if(!el||scroller.hidden)return
 const p=scroller.getBoundingClientRect(),r=el.getBoundingClientRect()
 if(top||r.top<p.top||r.height>p.height)scroller.scrollTop+=r.top-p.top-8
 else if(r.bottom>p.bottom)scroller.scrollTop+=r.bottom-p.bottom+8
}
function reveal(){

 if(!focused){treeView.scrollTop=0;return}
 const branch=treeView.querySelector('.branch-active')
 if(!branch)return
 scrollIn(treeView,branch)
 scrollIn(treeView,branch.querySelector('[data-key][aria-pressed=true]'))
 scrollIn(treeView,branch.querySelector('.inside-tree'))
}
function switchPhone(id){
 if(!buildPhone||phoneVariant===id||!modelFor(id))return
 const rotating=host.dataset.drag,pose=drawingView.pose?.()
 const art=buildPhone(id)
 drawingView.dispose()
 host.replaceChildren()
 data.art=art
 phoneVariant=id
 supply.reset()
 spec.textContent=phoneTitle()
 drawingView=drawSheet(focused?current:null)
 setDrag(rotating)
 if(pose)drawingView.restorePose(pose)
 displayed=null
}
function rememberPhone(){
 const [path,query]=location.hash.split('?')
 const params=new URLSearchParams(query)
 if(params.get('model')!==phoneVariant){
  params.set('model',phoneVariant)
  history.replaceState(history.state,'',path+'?'+params)
 }
 try{sessionStorage.setItem('wmo-phone',phoneVariant)}catch{}
 document.title=phoneTitle()+' · WhatsMadeOf'
}
function onVariant(m,edited){
 if(slug!==phone||current!=='root')return
 if(!edited)return
 switchPhone(m.id)
 rememberPhone()
 attachLinks()
 q('#spec').textContent=data.art.description
 tree()
 relatedItems(related)
 story('root')
 describeDiagram()
}
const picker=itemPicker({slug,page,desk,companyName,findCompanies,logo,ic,esc,signal,onVariant})
const partSpec=k=>data.art?.notesByKey?.[k]||nodes[k].spec
const story=storyCard({slug,nodes,name,partSpec,stage,groups,children,thumb,drawingView:samples,esc,ic})
function refreshInfo(k){
 q('.detail').scrollTop=0
 const ms=recipes(k)
 const whole=k==='root',section=(stage?'공정':whole?kindOf(slug).split(' · ')[0]:nodes[k].parts.length||!k.includes('-')?'부품':'소재')+' 정보'
 q('.detail h2').innerHTML=ic(whole&&!stage?'cube':'flow')+section
 for(const attr of ['title','aria-label'])q('[data-action=detail]').setAttribute(attr,section+' 확대')
 const qty=q('#quantity')
 qty.textContent=quantityLabel(slug,k)
 qty.parentElement.hidden=!qty.textContent
 q('#part').textContent=name(k)
 q('#part').parentElement.hidden=whole
 // A named place in the product leads there. A place in the car or a process step is only told.
 const place=q('#location').parentElement,reachable=!whole&&!stage&&!(modelY&&tesla[k]?.location)
 place.disabled=!reachable
 delete place.dataset.key;delete place.dataset.action
 if(reachable){
  if(parent(k)===k)place.dataset.action='vehicle'
  else place.dataset.key=parent(k)
 }
 q('#location').previousElementSibling.innerHTML=ic('pin')+(whole?'산업 분야':'구조 위치')+(reachable?' '+ic('chevron-right'):'')
 q('.reading .favorite')?.remove()
 if(!whole&&!k.includes('~'))q('#part').insertAdjacentHTML('afterend',star(slug,k,name(k)))
 const spec=(modelY&&tesla[k]?.role)||partSpec(k)
 q('#spec').textContent=whole?(slug==='semiconductor-nvme-ssd'?'전원을 꺼도 데이터가 남는 반도체 저장장치입니다.':roleDescription(slug)):spec||name(k)
 const showsPath=story(k)
 if(whole&&slug===phone)q('#spec').textContent=data.art.description
 picker.show(k,phoneVariant,k==='root'?undefined:handsetRows()?.filter(e=>e.key===k))
 q('#location').parentElement.hidden=whole||showsPath&&!(modelY&&tesla[k]?.location)
 q('#location').textContent=whole?sector+' · '+kindOf(slug):(modelY&&tesla[k]?.location)||(stage?(groups.indexOf(k)+1)+'번째 공정':parent(k)===k?title:name(parent(k)))
 q('#mats').textContent=ms.slice(0,3).map(m=>m.replace(/ [(][^)]*미기재[)]$/,'')).join(' · ')+(ms.length>3?' 외 '+(ms.length-3)+'종':'')
 q('#mats').parentElement.hidden=!ms.length
}

const supply=supplyPage({q,qa,ic,esc,unique,edges,firms,companyName,companyLabel,children,groups,name,stable,renderRoute,block,linkTo,openPart,globe,panel,drawingView:samples,slug,logo,stage,label,publicTitle:()=>phoneVariant?modelFor(phoneVariant).name:title,reviewed:()=>!!handsetRows()})
function show(t,content){
 q('#heading').textContent=t
 inside.innerHTML=content;attachLinks(inside);inside.scrollTop=0
 if(!dialog.open){opener=document.activeElement;dialog.showModal()}
}
// A route change must not pull focus back to the button behind the dialog.
dialog.onclose=()=>{
 if(dialog.open)return
 if(opener?.isConnected&&opener.getClientRects().length)opener.focus({preventScroll:true})
 opener=null
}
function outside(e){
 const b=dialog.getBoundingClientRect()
 return e.target===dialog&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)
}
let onBackdrop=false
dialog.onpointerdown=e=>{onBackdrop=outside(e)}
dialog.onclick=e=>{if(onBackdrop&&outside(e))dialog.close()}
let pendingTap
function select(k,tap){if(stable(k)){pendingTap=tap;renderRoute('products/'+k)}}
function refresh(){
 tree()
 syncPath()
 relatedItems(origin?.samples||related)
 refreshInfo(current)
 for(const item of qa('[data-related]')){
  const chosen=focused&&item.dataset.related===current
  item.classList.toggle('selected',chosen)
  item.setAttribute('aria-pressed',String(chosen))
 }
 q('#all').textContent=groups.every(k=>folders.has(k))?'모두 접기':'모두 펼치기'
 reveal()
}
function details(){
 const k=current,targets=links(k),qty=quantityLabel(slug,k)
 const description=(modelY&&tesla[k]?.role)||partSpec(k)
 const selection=q('#announcement').textContent,spec=q('#model-spec').textContent
 show(name(k),`<p class="kit-body">${esc(q('#spec').textContent)}</p>${selection?note('선택 · '+selection):''}${spec?note('사양 · '+spec):''}${picker.sources()}${description&&description!==q('#spec').textContent?note(description):''}${qty?note('수량 · '+qty):''}${note((k==='root'?'산업 분야':'구조 위치')+' · '+q('#location').textContent)}${note('소재 · '+(recipes(k).join(' · ')||'미기재'))}${linkTo('supply/'+k+'/cards','관련 기업 '+firms(k).length+'곳','flow')}${(k==='root'?groups:children(k)).map(partRow).join('')}${targets.length?productList(targets):''}`)
}
function materials(){
 show(name(current)+' 소재',graph.materialList(family(current),origin)||note('이 항목의 소재는 확인되지 않았습니다.'))
}

// A product switch always goes through the same in-page router.
const productLink=(s,route='products/all',caption='',variant)=>`<a class="catalog-tile kit-label" href="${esc(href(s,route)+(variant?(route.includes('?')?'&':'?')+'model='+variant.id:''))}"><img loading="lazy" src="${thumb(s,variant?.id)}" alt=""><span>${esc(variant?.name||products[s][0])}<small class="kit-caption">${esc(caption||kindOf(s)+' · '+products[s][1])}</small></span></a>`
function productList(keys,query=''){
 const match=query&&itemFilter(query,indexedMakers,findCompanies,companyName)
 const model=match&&(handsets.find(m=>match(m.firm,m))||modelFor(phoneRows.find(e=>phoneMatch(match,e))?.variant))
 return `<div class="catalog-tiles">${keys.filter(s=>products[s]).map(s=>s===phone&&model?
  productLink(s,'products/all',companyName(model.firm)+' · '+model.series,model):productLink(s)).join('')}</div>`
}
const allKeys=Object.keys(products)
const familyName=s=>families.find(f=>f.roots.includes(s))?.name||''
function familyCard({name,id,roots:group,caption}){
 const first=group[0]
 const variants=first===phone?unique(handsets.map(m=>m.firm)).map(firm=>{
  const series=handsets.filter(m=>m.firm===firm)
  return `<optgroup label="${esc(companyName(firm)+' · '+series[0].series)}">${series.map(m=>`<option value="${m.id}">${esc(m.name)}</option>`).join('')}</optgroup>`
 }).join(''):group.length>1?group.map(s=>`<option value="${s}">${esc(products[s][0])}</option>`).join(''):''
 const label=id==='lng'?'유형 선택':'모델 선택'
 const subtitle=variants?`<label class="family-variants">${esc(caption)}${ic('chevron-down')}
  <select data-variant="${id}" aria-label="${esc(name)} ${label}"><option value="">${label}</option>${variants}</select></label>`:esc(caption)
 return `<div class="family-card" data-family="${id}">
  <a class="catalog-tile kit-label" href="${esc(href(first))}"><img src="${thumb(first)}" alt="">${esc(name)}</a>
  <div class="family-sub kit-caption">${subtitle}</div></div>`
}
const priority=id=>({KR:0,US:1}[markets?.companies?.[id]?.country]??2)
const allFirms=Object.keys(directory).sort((a,b)=>priority(a)-priority(b)||directory[a][0].localeCompare(directory[b][0],'ko'))
const firmRow=(k,active=false)=>{
 const sub=[alternate(k),market.symbols(k)].filter(Boolean).join(' · ')
 return `<a class="page-row kit-label" data-go="firms/${esc(k)}" ${active?'aria-current="true"':''}>${logo(k)}<span class="firm-label">${esc(companyName(k))}${sub?`<span class="kit-caption">${esc(sub)}</span>`:''}</span>${ic('chevron-right')}</a>`
}
const matches=(s,firm)=>products[s][2].filter(row=>row[3].some(e=>e[0]===firm))
const firmRoute=(f,k='root')=>`supply/${k}/cards?firm=${encodeURIComponent(f)}`
const defaultScene=Object.keys(views).find(v=>views[v][1].some(([key])=>places[key]?.[3].split(' ').includes(slug)))||Object.keys(views)[0]
const placeHref=(v,key)=>'scenes/'+v+(key?'/'+key:'')
const topics={memory:['ai-nand','semiconductor-socamm'],battery:['battery-ncm-pouch','battery-lfp-pouch','automotive-pack'],phone:[phone],tire:['automotive-platform','automotive-tesla-model-y'],dram:['semiconductor-socamm']}
const tradeKeys=Object.keys(trade.products).filter(t=>topics[t]?.some(s=>drawings.has(s)))
const titleOf={products:'제품 구조',catalog:'제품 탐색',home:'홈',firms:'기업 탐색',scenes:'산업 전경',supply:'공급망',world:'세계 교역'}
const activeProduct=()=>focused?'products/'+current:'products/all'
function otherPage(which,arg,subkey){
 const input=(id,text)=>`<input class="kit-label" type="search" aria-label="${text}" placeholder="${text}" id="${id}">`
 if(which==='catalog'){
  const selector=`<select class="kit-label" id="sector" aria-label="제품군"><option value="">전체 제품군</option>${families.map(f=>`<option value="${f.id}">${esc(f.name)}</option>`).join('')}</select>`
  const available=new Set(allKeys.flatMap(k=>types[k]))
  return block('검색과 필터',input('findProduct','제품, 부품, 소재, 기업 검색')+filterPicker(selector)+filterPicker(typePicker(available))+savedLink(arg==='saved'),'catalog-controls')+block('제품군','<div id="catalogResults"></div>','catalog-results')
 }
 if(which==='home')return ['recent','trends'].map(key=>`<section class="kit-card page-card home-${key}"></section>`).join('')
 if(which==='firms'){
  const first=firms(focused?current:'root')
  const firm=Object.hasOwn(directory,arg)?arg:first[0]||firms('root')[0]||allFirms[0]
  const relatedKeys=allKeys.filter(s=>matches(s,firm).length)
  const info=directory[firm]
  const examples=[...(examplesByFirm.get(firm)||[])].map(path=>path.split('/')).filter(([s,key])=>!matches(s,firm).some(row=>row[0]===key))
  const additional=examples.length?'<h3 class="kit-label">모델·제조 사례</h3><div class="catalog-tiles">'+examples.map(([s,k])=>
   productLink(s,k==='root'?'products/all':'products/'+k,k==='root'?products[s][0]:nodeLabel(s,k))).join('')+'</div>':''
  const phones=[...byHandset].filter(([,rows])=>rows.some(e=>e.id===firm))
  const phoneLinks=phones.map(([variant,rows])=>{
   const records=rows.filter(e=>e.id===firm)
   const parts=unique(records.map(e=>e.key))
   return `<div class="cross-firm">${productLink(phone,firmRoute(firm),'근거 '+records.length+'건',modelFor(variant))}<div>${parts.map(k=>{
    const caption=k==='root'?'본체':foldables[variant].labelsByKey[k]||nodeLabel(phone,k)
    return `<a class="kit-label" href="${esc(href(phone,firmRoute(firm,k)+'&model='+variant))}">${esc(caption)}${ic('chevron-right')}</a>`
   }).join('')}</div></div>`
  }).join('')
  const total=phones.length+new Set([...relatedKeys,...examples.map(([s])=>s)]).size
  const ordered=unique([slug,...relatedKeys]).filter(s=>relatedKeys.includes(s))
  const listing=ordered.map(s=>{
   const found=matches(s,firm)
   // Common smartphone examples belong to the older, unscoped drawings.
   const fallback=s===phone&&handsets.filter(m=>!byHandset.has(m.id))
   const generic=fallback&&(fallback.find(m=>m.firm===firm)||fallback[0])
   const route=k=>firmRoute(firm,k)+(generic?'&model='+generic.id:'')
   return `<div class="cross-firm">${productLink(s,route(),`${generic?'제품군 예시 · ':''}근거 ${found.flatMap(r=>r[3].filter(e=>e[0]===firm)).length}건`)}<div>${found.map(([k,n])=>`<a class="kit-label" href="${esc(href(s,route(k)))}">${esc(n)}${ic('chevron-right')}</a>`).join('')}</div></div>`
  }).join('')
  return block('기업 '+allFirms.length+'곳',input('firmSearch','기업명, 티커, 종목코드 검색')+market.controls(filterPicker)+'<div class="firm-list"></div>','firm-choices')+block(info[0],`<div class="company-summary kit-label">${logo(firm)}<div class="firm-label">${alternate(firm)?`<div class="original-name" lang="en">${esc(alternate(firm))}</div>`:''}<span class="kit-caption">관련 제품 ${total}종</span></div></div>${market.details(firm)}${phoneLinks}${listing}${additional}`,'firm-detail')
 }
 if(which==='scenes'){
  const v=Object.hasOwn(views,arg)?arg:defaultScene
  const [caption,pins]=views[v]
  const keys=pins.map(([k])=>k).filter(k=>places[k])
  const key=keys.includes(subkey)?subkey:keys.find(k=>places[k][3].split(' ').includes(slug))||keys[0]
  const list=keys.map(k=>places[k][4]
    ?`<a class="page-row kit-label" data-location="${esc(k)}" href="${href(places[k][3])}"><span>${esc(places[k][0])}</span>${ic('cube')}</a>`
    :linkTo(placeHref(v,k),places[k][0],'chevron-right',k===key)).join('')
  const zoom=`<button type="button" class="scene-zoom" data-action="scene-zoom" data-scene="${esc(v)}" data-location="${esc(key)}" aria-label="${esc(caption)} 전경 크게 보기">
    ${illustration(v,key)}<span class="tool flat">${ic('expand')}</span></button>`
  const targets=sceneTargets(v)
  const scene=targets?`<div class="scene-figure">${zoom}${targets}</div>`:zoom
  const sel=`<select id="scene-select" class="kit-label" aria-label="전경 선택">${Object.entries(views).map(([id,[n]])=>`<option value="${esc(id)}"${id===v?' selected':''}>${esc(n)}</option>`).join('')}</select>`
  const productsHere=places[key][3].split(' ').filter(s=>Object.hasOwn(products,s))
  const examples=key==='booster'
    ?`<div class="catalog-tiles">${productLink('space-starship','products/L0-3','랩터 3 엔진')}</div>`
    :productList(productsHere)
  return block('산업 분야',filterPicker(sel)+scene+list)+block(places[key][0],`<p class="kit-body">${esc(places[key][2])}</p>`+examples)
 }
 const topic=tradeKeys.includes(arg)?arg:tradeKeys.find(t=>topics[t]?.includes(slug))||tradeKeys[0]
 const group=trade.products[topic],yr=trade.years.includes(subkey)?subkey:trade.years.at(-1)
 const names=new Intl.DisplayNames('ko',{type:'region'})
 const country=code=>code==='KURE'?'일본 구레':/^[A-Z]{2}$/.test(code)?names.of(code):code
 const ref={kr:'한국 관세청 · 수출 FOB',jp:'일본 구레 세관 · 수출 개수',psa:'필리핀 PSA · 가공 후 IC 수출 FOB',un:'UN Comtrade · 수입 CIF'}
 const rows=group.rows.map(({values,unit,kind,start,end,code,months})=>{
  const i=trade.years.indexOf(yr),n=values[i]
  return `<tr><td>${esc(country(start))} → ${esc(country(end))}<small class="kit-caption">${esc(ref[kind]||kind)} · ${esc(code)}${months?' · '+esc(months[i])+'개월':''}</small></td><td>${n==null?'미수록':esc(n.toLocaleString('ko-KR',{maximumFractionDigits:2}))+(unit==='NO'?'개':' USD')}</td></tr>`
 }).join('')
 return block('교역 품목',tradeKeys.map(k=>linkTo('world/'+k+'/'+yr,trade.products[k].title,'globe',k===topic)).join(''))+block(group.title,filterPicker(`<select class="kit-label" id="trade-year" data-topic="${topic}" aria-label="교역 연도">${trade.years.map(y=>`<option value="${y}" ${yr===y?'selected':''}>${y}년</option>`).join('')}</select>`)+note(group.note)+`<table class="trade-list"><thead><tr><th>수출국 → 수입국</th><th>교역 규모</th></tr></thead><tbody>${rows}</tbody></table>`+note('품목별 국가 통계로 개별 기업의 거래를 확인할 수 없습니다.')+productList(topics[topic]||[]))
}
function setupPage(which,arg,view){
 if(which==='catalog'){
  const selector=q('#sector'),kind=q('#kind'),search=q('#findProduct'),display=q('#catalogResults')
  if(arg!=='saved'){
   const layout=(view?.catalog?.layout||stored('wmo-catalog-view','cards'))==='list'?'list':'cards'
   const head=q('.catalog-results h2')
   const line=document.createElement('div')
   line.className='catalog-head'
   head.replaceWith(line)
   line.append(head)
   line.insertAdjacentHTML('beforeend',segment({
    className:'catalog-switch',label:'제품 탐색 보기 방식',name:'catalogView',iconOnly:true,
    options:[{value:'list',label:'리스트 보기',icon:'menu'},{value:'cards',label:'카드 보기',icon:'grid'}],selected:layout
   }))
   display.dataset.layout=layout
   line.querySelector('.catalog-switch').onchange=e=>{
    display.dataset.layout=e.target.value
    save('wmo-catalog-view',e.target.value)
    q('.catalog-results').scrollTop=0
   }
  }
  if(view?.catalog){
   selector.value=view.catalog.sector
   kind.value=view.catalog.kind||''
   search.value=view.catalog.query
  }
  const run=()=>{
   const word=norm(search.value)
   if(arg!=='saved'&&!word&&!selector.value&&!kind.value){
    q('.catalog-results h2').textContent='제품군 '+families.length+'개'
    display.innerHTML=`<div class="catalog-tiles family-grid">${families.map(familyCard).join('')}</div>`
    for(const select of display.querySelectorAll('[data-variant]'))select.onchange=()=>{
     const value=select.value
     if(!value)return
     sceneSource=select
     select.value=''
     location.hash=select.dataset.variant==='phone'?href(phone)+'?model='+value:href(value)
    }
    return
   }
   const models=modelHits(search.value)
   const companyHits=new Set(word?findCompanies(allFirms,search.value):[])
   const relatedFirm=row=>row[3].some(([id])=>companyHits.has(id))
   if(arg==='saved'){
    const hits=saved.list().filter(({slug:s,id,title,sector,name})=>
     inType(s,kind.value)&&inFamily(s,selector.value)&&
     (!word||models.has(id==='root'?s:s+'/'+id)||products[s][2].some(row=>(id==='root'||row[0]===id)&&relatedFirm(row))||norm([s,title,name,sector,...(products[s][2].find(row=>row[0]===id)?.[2]||[])].join(' ')).includes(word)))
    q('.catalog-results h2').textContent='즐겨찾기 '+hits.length+'개'
    display.innerHTML=hits.length?savedRows(hits):note(saved.count()?'검색 결과가 없습니다.':'제품명이나 부품명 옆의 별표를 누르면 여기에 저장돼요.')
    return
   }
   const hits=allKeys.filter(k=>{
    const [n,s,items]=products[k]
    if(!inType(k,kind.value)||!inFamily(k,selector.value))return false
    return !word||models.has(k)||items.some(relatedFirm)||norm([n,s,k,familyName(k),highlight[k],kindOf(k),...items.flatMap(v=>[v[1],...v[2],...graphNames(k,v[0])])].join(' ')).includes(word)
   })
   q('.catalog-results h2').textContent='도면 '+hits.length+'개'
   display.innerHTML=hits.length?productList(hits,search.value):note('검색 결과가 없습니다.')
  }
  selector.onchange=kind.onchange=search.oninput=()=>{
   run()
   q('.catalog-results').scrollTop=0
  }
  run()
 }else if(which==='firms'){
  const search=q('#firmSearch'),list=q('.firm-list'),country=q('#firmCountry'),exchange=q('#firmMarket')
  search.value=firmState.query
  if(country)country.value=firmState.country
  if(exchange)exchange.value=firmState.exchange
  const local=firms(focused?current:'root'),ids=unique([...local,...firms('root'),...allFirms])
  const run=()=>{
   const hits=market.filter(findCompanies(ids,search.value),country?.value,exchange?.value)
   firmState={query:search.value,country:country?.value||'',exchange:exchange?.value||''}
   history.replaceState({...history.state,firmFilters:{...firmState,slug}},'')
   q('.firm-choices h2').textContent='기업 '+hits.length+'곳'
   list.innerHTML=hits.map(k=>firmRow(k,k===(arg||ids[0]))).join('')||note('검색 결과가 없습니다.')
   attachLinks(list)
   const selected=list.querySelector('[aria-current]')
   if(selected)scrollIn(list,selected)
   else list.scrollTop=0
  }
  if(country)country.onchange=run
  if(exchange)exchange.onchange=run
  search.oninput=run;run()
 }else if(which==='scenes'||which==='world'){
  const picker=q(which==='scenes'?'#scene-select':'#trade-year')
  picker.onchange=()=>{
   picker.focus({preventScroll:true})
   renderRoute(which==='scenes'?placeHref(picker.value):'world/'+picker.dataset.topic+'/'+picker.value)
  }
 }
}
function search(){
 show('제품, 부품, 소재, 기업 찾기','<input type="search" aria-label="제품, 부품, 소재, 기업 검색" placeholder="제품, 부품, 소재, 기업 검색"><div id="matches"></div>')
 const field=inside.querySelector('input'),out=q('#matches')
 function update(){
  const word=norm(field.value),models=modelHits(field.value)
  const matches=ids.filter(k=>stable(k)&&(!word?groups.includes(k):models.has(slug+'/'+k)||norm([name(k),...recipes(k)].join(' ')).includes(word)))
  const keys=allKeys.filter(k=>models.has(k)||norm([products[k][0],k,products[k][1],familyName(k),kindOf(k),highlight[k]||''].join(' ')).includes(word))
  const firms=word?findCompanies(allFirms,field.value):[]
  const outside=word?allKeys.filter(k=>k!==slug&&products[k][2].some(([t,n,m])=>norm([n,...m,...graphNames(k,t)].join(' ')).includes(word))):[]
  out.innerHTML=(matches.length?note(title)+matches.map(partRow).join(''):'')+(firms.length?note('기업')+firms.map(k=>firmRow(k)).join(''):'')+note('도면 '+unique([...keys,...outside]).length+'개')+productList(unique([...keys,...outside]),field.value)
  attachLinks(out)
 }
 field.oninput=update;update();field.focus()
}


function revealStage(){
 const diagram=q('.stage')
 // On a tablet the diagram and the tree share a row. Keep the tree
 // heading and product visible whenever the whole diagram fits below them.
 const footer=parseFloat(getComputedStyle(document.documentElement).scrollPaddingBottom)||0
 if(innerWidth>720&&diagram.getBoundingClientRect().bottom+scrollY<=innerHeight-footer)window.scrollTo(0,0)
 else diagram.scrollIntoView({block:'start'})
}
// Save positions on the history entry that owns them. A new search starts
// clean even if a different entry has the same catalogue address.
let sceneSource,restoredTarget
function snapshot(){
 if(!screen)return
 const productView={phoneVariant,modeAtRoot,drag:host.dataset.drag,pose:drawingView.pose?.(),folders:[...folders],focused,current}
 if(screen==='products')return productView
 if(screen==='supply')return {...productView,supply:supply.snapshot()}
 const catalog=screen==='catalog'?{query:q('#findProduct').value,sector:q('#sector').value,kind:q('#kind').value,layout:q('#catalogResults').dataset.layout}:null
 const cards=qa('.page-layout>section,.firm-list').map(el=>el.scrollTop)
 // One scene may offer a hotspot, list row and tile with the same URL.
 // Capture the actual link, including touch browsers that don't focus it.
 // Header Forward takes focus out of the list. Remember the control on a repeated Back.
 const source=sceneSource||(panel.contains(document.activeElement)?document.activeElement.closest('a,[data-variant]'):null)||
  (restoredTarget?.isConnected?restoredTarget:null)
 sceneSource=null
 const anchor=source?.hash
 const anchorIndex=source?qa('.page-layout a').filter(a=>a.hash===anchor).indexOf(source):-1
 return {...productView,catalog,cards,anchor,anchorIndex,variantSource:source?.dataset.variant,y:scrollY,trends:stopHome?.snapshot()}
}
function render(route,back,via,switched,view,keyboardStep,variant){
 restoredTarget=null
 if(slug===phone)switchPhone(variant||view?.phoneVariant||phoneVariant)
 picker.close(false)
 stopHome?.()
 stopHome=null
 const [id,arg='',more='']=route.split('/')
 const next=Object.hasOwn(titleOf,id)?id:'products'
 const viaSearch=dialog.open
 const control=document.activeElement?.id
 const viaPath=path.contains(document.activeElement)
 const viaPad=document.activeElement?.closest('.part-pad')
 const prev=screen,hadTree=treeView.contains(document.activeElement)
 const wasInside=!!origin,viaTree=document.activeElement?.matches('.inside-tree,.connection,.path-back')
 const keyboard=document.activeElement?.matches(':focus-visible')
 if(dialog.open){opener=null;dialog.close()}
 if(view){
  modeAtRoot=view.modeAtRoot
  folders=new Set(view.folders)
  focused=view.focused
  current=view.current
 }
 screen=next
 const product=next==='products'
 const allowedOrigin=via&&via.split('~').every(segment=>drawings.has(segment.split('/')[0]))
 origin=(product||next==='supply')&&allowedOrigin?originFor(slug,via):null
 desk.classList.toggle('route-open',!product);desk.dataset.screen=next
 workspace.hidden=!product;panel.hidden=product
 document.title=(product?(maker?makerTitle+' · '+title:title):titleOf[next]+' · '+title)+' · WhatsMadeOf'
 if(product){
  if(slug===phone)rememberPhone()
  if(prev!=='products'){
   visits=retainVisits(unique([slug,...visits]))
   recent=visits.slice(0,18)
   const hidden=Array.isArray(seen)?seen.filter(s=>Object.hasOwn(archive,s)&&!drawings.has(s)):[]
   save('wmo-recent-products',[...visits,...hidden])
  }
  panel.replaceChildren()
  focused=stable(arg);current=focused?arg:'root'
  // Selecting a new product from any page, even one rendered with the
  // same slug, starts a clean visit. Drilling into a part stays in context.
  const fresh=!view&&prev!=='products'&&!focused
  if(fresh){modeAtRoot=defaults.mode;folders=new Set([groups[0]])}
  if(view||fresh)setDrag(view?.drag??defaults.drag)
  if(focused)folders.add(parent(current))
  const tap=pendingTap
  pendingTap=null
  const animate=prev==='products'&&!viaSearch
  refresh()
  // Back from a part must put the two chassis halves back in place
  // before re-applying their hinge angle.
  const folded=!focused&&view?.pose?.fold
  if(!folded&&(view||fresh))drawingView.restorePose?.(view?.pose)
  if(focused)drawingView.select(current,tap,animate)
  else drawingView.separate(modeAtRoot,false,animate&&!folded)
  if(folded)drawingView.restorePose(view.pose)
  if(viaPath&&control&&!back){
   const picker=document.getElementById(control)||q('#part-choice')
   ;(picker&&!picker.disabled?picker:host).focus({preventScroll:true})
  }else if(viaPad&&!back&&!switched){
   if(!viaPad.contains(document.activeElement)||document.activeElement.disabled){
    viaPad.querySelector('button:not(:disabled)')?.focus({preventScroll:true})
   }
  }else if(!hadTree||viaTree||(wasInside&&deeper())){
   // A pointer pick is already inside the handset. Let the browser handle
   // its focus instead of converting a tap into a keyboard focus ring.
   if(!(phoneVariant&&tap)&&(prev||keyboardStep||switched&&origin))host.focus({preventScroll:true})
   if(!tap){
    if(innerWidth<1180&&(focused||origin))revealStage()
    else window.scrollTo(0,0)
   }
  }else if(hadTree&&innerWidth<1180&&!keyboard)revealStage()
 }else if(next==='supply'){
  if(phoneVariant){
   rememberPhone()
   document.title='공급망 · '+phoneTitle()+' · WhatsMadeOf'
  }
  if(stable(arg))current=arg
  supply.showSupply(route,prev===next&&!back,view?.supply)
 }else{
  const from=history.state?.from
  const backLink=next==='firms'&&typeof from==='string'&&from.startsWith('#sage/')&&from.includes('/supply/')?`<a class="kit-label pill" data-action="return-supply" href="${esc(from)}">${ic('arrow-left')}공급망</a>`:`<a class="kit-label pill" data-go="${activeProduct()}">${ic('cube')}제품 구조</a>`
  panel.innerHTML=`<div class="line subhead"><h1 tabindex="-1" class="kit-title">${titleOf[next]}</h1>${backLink}</div><div class="page-layout ${next}">${otherPage(next,arg,more)}</div>`
  if(next==='firms'){
   const saved=history.state?.firmFilters
   if(back&&saved?.slug===slug)firmState=saved
   else if(back||prev!==next||viaSearch)firmState={query:'',country:'',exchange:''}
  }
  setupPage(next,arg,view)
  if(next==='home')stopHome=homePanels(panel,{
   data:movers,expanded:view?.trends,products:pickProducts(products,roots),markets,companyName,logo,href,esc,ic,thumb,star,recent:visits.filter(s=>roots.has(s)),stored,save,attachLinks,
   actions:'<div class="recent-actions">'+savedLink()+linkTo('catalog','제품 탐색','cube')+'</div>'
  })
  const picker=!back&&prev===next&&['scene-select','trade-year'].includes(control)?document.getElementById(control):null
  const detail=q('.page-layout>section:last-child')
  const selected=q('.page-layout>section:first-child .page-row[aria-current]')
  const showDetail=innerWidth<=800&&!picker&&(next==='firms'&&Object.hasOwn(directory,arg)||
    next==='scenes'&&more||next==='world'&&prev===next)
  if(view?.cards){
   const anchors=qa('.page-layout a').filter(a=>a.hash===view.anchor)
   const source=view.variantSource&&q(`[data-variant="${view.variantSource}"]`)
   const target=source||anchors[view.anchorIndex]||anchors.find(a=>a.closest('.catalog-results'))||anchors[0]||q('.subhead h1')
   if(next==='catalog')restoredTarget=target
   target.focus({preventScroll:true})
   qa('.page-layout>section,.firm-list').forEach((el,i)=>el.scrollTop=view.cards[i]||0)
   window.scrollTo(0,view.y)
  }else if(picker){
   picker.focus({preventScroll:true})
   picker.scrollIntoView({block:'nearest'})
  }else if(showDetail){
   const heading=detail.querySelector('h2')
   heading.tabIndex=-1
   heading.focus({preventScroll:true})
   detail.scrollIntoView({block:'start'})
  }else{
   q('.subhead h1').focus({preventScroll:true})
   window.scrollTo(0,0)
   if(selected&&['world','scenes'].includes(next))scrollIn(selected.closest('section'),selected)
  }
 }
 for(const a of menus){
  const k=a.dataset.action
  const active=k===next||k==='products'&&next==='catalog'
  if(active)a.setAttribute('aria-current','page')
  else a.removeAttribute('aria-current')
  const part=focused?current:'root'
  a.dataset.go=k==='products'?'catalog':k==='supply'?(product&&part!==supply.state().part?'supply/'+part+'/'+supply.state().view:supply.link()):k
 }
 attachLinks()
 dock.reset()
}
function sceneTargets(v){
 return views[v][1].map(([id])=>{
  const [title,,,product,area]=places[id]||[]
  if(!area||!Object.hasOwn(products,product))return ''
  const [x,y,w,h]=area
  return `<a class="scene-product" data-location="${esc(id)}" href="${href(product)}" aria-label="${esc(title)} 제품 구조 열기" title="${esc(title)}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"></a>`
 }).join('')
}
function illustration(v,key,large=false){
 const [x,y]=sceneAtlas[v][key]
 return `<span class="scene-art" style="--pin-x:${x}%;--pin-y:${y}%">
  <img class="photo" width="1440" height="950" src="assets/scenes/${v}.webp?v=atlas1" alt="${esc(views[v][0])} 전경 · ${esc(places[key][0])} 위치">${large?sceneTargets(v):''}
 </span>`
}
function enlargeScene(){
 const {scene:v,location:key}=q('.scene-zoom').dataset
 show(views[v][0],`<div class="scene-large" tabindex="0" role="region" aria-label="전경 도면">${illustration(v,key,true)}</div>
  <div class="line"><span class="kit-label">${esc(places[key][0])}</span>
  <button class="pill kit-label" type="button" data-magnify aria-pressed="false">${ic('plus')}확대</button></div>`)
 const frame=inside.querySelector('.scene-large'),art=frame.firstElementChild,button=inside.querySelector('[data-magnify]')
 button.onclick=()=>{
  const zoom=frame.classList.toggle('magnified')
  button.setAttribute('aria-pressed',String(zoom))
  button.innerHTML=zoom?ic('minus')+'전체 보기':ic('plus')+'확대'
  const [x,y]=sceneAtlas[v][key]
  frame.scrollLeft=zoom?art.offsetWidth*x/100-frame.clientWidth/2:0
  frame.scrollTop=zoom?art.offsetHeight*y/100-frame.clientHeight/2:0
 }
}
function act(a,control){
 if(a==='scene-zoom')return enlargeScene()
 if(a==='return-supply')return history.back()
 if(a==='path-options'){
  const list=q('#path-list')
  list.hidden=!list.hidden
  control.setAttribute('aria-expanded',String(!list.hidden))
  return
 }
 if(a==='inside'&&control)return go(control.dataset.target,control.dataset.route)
 if(a==='search')return search()
 if(a==='home')return renderRoute('home')
 if(a==='close')return dialog.close()
 if(a==='overview'||a==='vehicle')return renderRoute('products/all')
 if(a==='fold-lower'){
  lowerFolded=!lowerFolded
  showLower()
  // On a phone the page moves up, so that the drawing and its bars fill the screen.
  if(lowerFolded&&innerWidth<=720){
   dock.tuck()
   q('.stage').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})
  }
  return
 }
 if(a==='drag'&&!stage){
  setDrag(host.dataset.drag==='fixed'?'rotate':'fixed')
  describeDiagram()
  return
 }
 if(a==='reset')return drawingView.reset()
 if(a==='in'||a==='out')return drawingView.zoom(a==='in'?1.18:1/1.18)
 if(['prev','next','up','down'].includes(a))return navigation.move(a)
 if(a==='detail')return details()
 if(a==='materials')return materials()
 if(a==='parts'){
  folders=folders.size===groups.length?new Set():new Set(groups)
  tree();reveal();return
 }
 if(a==='related'){
  const targets=links('root')
  return show('연관 품목',(targets.length?productList(targets):'')+note(title+' · '+label)+groups.map(partRow).join(''))
 }
 if(a==='route')return renderRoute('supply/'+(focused?current:'root')+'/map')
 if(a==='help'){
  const citations=handsetRows()?.flatMap(e=>[e,...e.refs])
  const sources=citations?[...new Map(citations.map(e=>[e.url,e.source]))].map(([url,t])=>[t,url]):page.refs
  const refs=(sources||[]).filter(([,url])=>/^https?:\/\//.test(url)).map(([t,url])=>`<a class="origin-link kit-label" target="_blank" rel="noopener noreferrer" href="${esc(url)}">${esc(t)} ↗</a>`).join('')
  show('사용 방법',note('제품명을 눌러 제품을 바꾸세요. 제품명이나 부품명 옆의 별표를 누르면 이 브라우저에 저장됩니다. 제품 탐색에서 즐겨찾기를 확인하세요. 상단 화살표로 이전 화면과 다음 화면을 오갈 수 있습니다. 그림이나 계층에서 항목을 누르면 확대됩니다. 아래쪽 방향 버튼으로 상하위 단계와 같은 단계의 부품을 오갈 수 있습니다. 경로의 이름을 누르면 같은 단계의 목록이 열립니다. Esc를 누르면 전체로 돌아옵니다.')+note('자물쇠를 눌러 회전을 켠 다음 도면을 끌거나 방향키를 누르세요. 방향 목록에서 앞·뒤·왼쪽·오른쪽·위·아래를 고를 수도 있습니다. 기본을 선택하거나 회전을 끄면 확대 비율과 선택한 부품을 유지한 채 원래 도면으로 돌아갑니다. 부품 배치와 두께는 설명을 위해 단순화했습니다. 두 손가락이나 +와 −로 확대·축소하고, 초기화 버튼이나 0으로 크기와 방향을 되돌리세요.')+note('지도·카드·표는 같은 부품과 기업을 보여 줍니다. 근거를 펼쳐 자료의 범위를 확인하세요.')+note(phoneVariant?phoneTitle():page.model||title)+refs)
 }
}
split.onclick=()=>{
 if(focused||!movable)return
 modeAtRoot=nextLayer(modeAtRoot)
 drawingView.separate(modeAtRoot,true)
 syncPath()
}
selectSegment(q('.theme'),document.documentElement.dataset.theme==='dark'?'moon':'sun')
desk.addEventListener('change',e=>{
 const x=e.target
 if(x.name==='theme'){
  const t=x.value==='sun'?'light':'dark'
  document.documentElement.dataset.theme=t
  try{localStorage.setItem('pxTheme',t)}catch{}
 }
},{signal})
desk.addEventListener('click',e=>{
 if(e.altKey||e.ctrlKey||e.shiftKey||e.metaKey)return
 if(e.defaultPrevented)return
 const anchor=e.target.closest('a[href]')
 sceneSource=['scenes','catalog'].includes(screen)&&anchor?.hash&&anchor.closest('.page-layout, .scene-large')?anchor:null
 if(dialog.open&&anchor?.hash===location.hash&&!anchor.target){
  e.preventDefault();dialog.close();return
 }
 const favorite=e.target.closest('[data-favorite]')
 if(favorite)return toggleFavorite(favorite)
 const b=e.target.closest('[data-go],[data-action],[data-key],[data-related],[data-fold],[data-firm]')
 if(!b)return
 e.preventDefault()
 const {go:route,action,key,related,fold,firm}=b.dataset
 if(route)return renderRoute(route)
 if(action)return act(action,b)
 if(firm)return renderRoute(firmRoute(firm,current))
 if(key||related)return select(key||related)
 if(fold){
  if(folders.has(fold))folders.delete(fold)
  else folders.add(fold)
  tree()
  const control=treeView.querySelector(`[data-fold="${fold}"]`)
  control.focus({preventScroll:true})
  if(folders.has(fold))scrollIn(treeView,control)
 }
},{signal})
document.addEventListener('keydown',e=>{
 if(dialog.open||e.isComposing||e.ctrlKey||e.altKey||e.metaKey||e.target.closest('input,textarea,select'))return
 if(e.key==='Escape'&&screen==='products'&&q('#path-list:not([hidden])')){
  e.preventDefault()
  const trigger=q('.path-options')
  act('path-options',trigger)
  trigger.focus({preventScroll:true})
  return
 }
 if(e.key==='Escape'&&screen==='products'&&focused){e.preventDefault();navigation.move('up')}
 if(e.key==='/'){e.preventDefault();search()}
},{signal})
window.addEventListener('resize',()=>{
 if(screen==='products')reveal()
 if(screen==='firms'){
  const list=q('.firm-list')
  if(list)scrollIn(list,list.querySelector('[aria-current]'))
 }
},{signal})
return {slug,maker,render,snapshot,updateMovers(data){movers=data;stopHome?.refresh(data)},dispose(){stopHome?.();life.abort();drawingView.dispose();supply.dispose()}}

}
