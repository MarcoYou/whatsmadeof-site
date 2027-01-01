import {drawings,phone,modelFor,sceneScope,preferredPhone} from './families.js?v=lng34'

import {watchCloses} from './market.js'
import shell from "./shell.js?v=fold32"
import index from "../supply/index.js?v=lng34"
import {rocketProjection} from "./drawing.js?v=plates1"
import {mount} from "./mount.js?v=plates1"
import {movedRoute} from "./moved.js?v=depth2"
const aliases={phone,smartphone:phone,starlink:'space-starlink',// The Model S left the tour when its production ended. Its old links open the other Tesla, whose parts have the same numbers.
 models:'automotive-tesla-model-y','model-s':'automotive-tesla-model-y','tesla-model-s':'automotive-tesla-model-y','automotive-tesla-model-s':'automotive-tesla-model-y',ioniq5:'automotive-hyundai-ioniq5','ioniq-5':'automotive-hyundai-ioniq5','hyundai-ioniq5':'automotive-hyundai-ioniq5',starship:'space-starship',tesla:'automotive-tesla-model-y',modely:'automotive-tesla-model-y','model-y':'automotive-tesla-model-y','tesla-model-y':'automotive-tesla-model-y','dgx-spark':'ai-dgx-spark',hbm4:'semiconductor-hbm4',hbm:'semiconductor-hbm',lng:'lng-samsung-174k',lekhraib:'lng-samsung-174k','lng-carrier':'lng-samsung-174k','lng-membrane':'lng-samsung-174k'}
// One real ship took the place of two drawings of ship types. An old link opens the part that does the same work.
const ships={'lng-carrier':{L0:'L4','L0-0':'L4-0','L0-1':'L4-0',L1:'L0','L1-0':'L0','L1-1':'L0','L1-2':'L1-1'},
 'lng-membrane':{L0:'L4','L0-0':'L4-0','L0-1':'L0-1','L0-2':'L0-1',L1:'L0-1','L1-0':'L0-1','L1-1':'L0-1','L1-2':'L0-1',L2:'L0-0','L2-0':'L0-1','L2-1':'L0-0'}}
// The manufacturer is an evidence filter on a common EV platform.
const platform='automotive-platform'
const makes=['005380','000270','003620']
const memory={die:'L4',base:'L3',tsv:'L3-1',bump:'L3-0'}
const artRoot=new URL('.',import.meta.url)
const style=path=>new Promise((resolve,reject)=>{
 const link=document.createElement('link')
 link.rel='stylesheet';link.href=new URL(path,artRoot)
 link.onload=resolve;link.onerror=reject
 document.head.append(link)
})
const request=async url=>{
 const response=await fetch(new URL(url,artRoot))
 if(!response.ok)throw new Error('자료를 불러오지 못했습니다.')
 return response
}
const readJSON=async url=>(await request(url)).json()
function parse(){
 const raw=location.hash.slice(1)||'sage/starship'
 if(!/^sage(?:[/?]|$)/.test(raw))return null
 const [path,query='']=raw.split('?')
 const params=new URLSearchParams(query)
 const requested=params.get('maker')
 params.delete('maker')
 const variant=modelFor(params.get('model'))?.id
 params.delete('model')
 const via=params.get('via')
 params.delete('via')
 const [,id,...segments]=path.split('/')
 let slug=(Object.hasOwn(aliases,id)?aliases[id]:id)||'semiconductor-hbm'
 let route=segments.join('/')
 if(Object.hasOwn(memory,id)||/^die-[1-8]$/.test(id)){
  slug='semiconductor-hbm'
  route=memory[id]||'L4-'+(Number(id.slice(4))-1)
 }
 const place=movedRoute(slug,Object.hasOwn(ships,id)?route.replace(/(^|\/)(L\d+(?:-\d+)?)(?=\/|$)/,(all,start,key)=>start+(ships[id][key]||'all')):route)
 if(place!==route){
  history.replaceState(history.state,'',location.hash.replace(route,place))
  route=place
 }
 if(!drawings.has(slug)){
  history.replaceState(history.state,'','#sage/starship/catalog')
  return {slug:'space-starship',route:'catalog'}
 }
 if(!route||route==='root'||route==='all'||/^L\d+([-~]\d+)?$/.test(route))route='products/'+(route&&route!=='root'?route:'all')
 else if(params.size)route+='?'+params
 const maker=slug===platform&&makes.includes(requested)?requested:null
 return {slug,route,via,maker,variant:slug===phone?variant:null}
}
function href(slug,route='products/all',maker=mounted?.maker){
 const path=route==='products/all'?'':route.replace(/^products\//,'')
 const suffix=slug===platform&&maker?(path.includes('?')?'&':'?')+'maker='+maker:''
 return '#sage/'+(slug==='space-starship'?'starship':slug)+(path?'/'+path:'')+suffix
}
// Bound both buttons to the current visit. history.length also counts
// unrelated sites and does not tell us where the forward entries end.
let visit,tip=0
// The back stack can contain the same hash several times with different
// filters. Keep short-lived UI state per entry, outside the shared URL.
const viewsByVisit=new Map()
let renderedVisit,leavingY
function remember(y){
 if(!renderedVisit||!mounted||loading?.signal.aborted)return
 const view=mounted.snapshot()
 if(view?.catalog&&y!==undefined)view.y=y
 if(view)viewsByVisit.set(renderedVisit,view)
 if(viewsByVisit.size>100)viewsByVisit.delete(viewsByVisit.keys().next().value)
}
function trackVisit(){
 const saved=history.state?.visit
 if(saved){
  visit=saved
  try{tip=Number(sessionStorage.getItem(visit.key))||0}catch{}
  tip=Math.max(visit.at,tip)
 }else{
  // A map→product transition reloads the document. Only its explicit
  // marker proves there is a previous in-site entry on a new page.
  const fromScene=/^#scene(?:\/|$)/.test(history.state?.fromScene)
  visit=visit?{...visit,at:visit.at+1}:{key:'sage-visit-'+Date.now(),at:fromScene?1:0}
  history.replaceState({...history.state,visit},'')
  tip=visit.at
  try{sessionStorage.setItem(visit.key,String(tip))}catch{}
 }
}
function showVisits(){
 const back=document.querySelector('[data-action=back]')
 const forward=document.querySelector('[data-action=forward]')
 if(!back||!forward)return
 const label=catalogueDistance()===1?'제품 탐색으로 돌아가기':'뒤로 가기'
 back.title=label
 back.setAttribute('aria-label',label)
 back.disabled=visit.at===0
 forward.disabled=visit.at>=tip
 back.onclick=()=>history.back()
 forward.onclick=()=>history.forward()
}
// The arrows always follow individual browser entries. The cube returns to
// the last list in this visit even after several levels of part inspection.
function catalogueDistance(){
 for(let i=1;i<=Math.min(100,visit.at);i++){
  if(viewsByVisit.get(visit.key+'/'+(visit.at-i))?.catalog)return i
 }
 return 0
}
function go(slug,route){
 const hash=href(slug,route)
 const current=parse()
 if(route==='catalog'&&current?.route.startsWith('products/')){
  const distance=catalogueDistance()
  if(distance)return history.go(-distance)
 }
 if(location.hash!==hash&&(current?.slug!==slug||current?.route!==route)){
  history.pushState({from:location.hash},'',hash)
 }
 openRoute(false)
}
let checkCloses,mounted,loading,id=0,assets
async function openRoute(back=true){
 const next=parse()
 if(!next)return location.reload()
 remember(leavingY)
 leavingY=undefined
 renderedVisit=null
 const returning=!!history.state?.visit
 trackVisit()
 const entry=visit.key+'/'+visit.at
 if(!returning)viewsByVisit.delete(entry)
 const ticket=++id
 const {slug,route,maker=null}=next
 const switched=!!mounted&&(mounted.slug!==slug||mounted.maker!==maker)
 // The old navigation control is removed when the destination uses another drawing.
 const keyboardStep=switched&&document.activeElement?.matches('.catalog-tile:focus-visible, [data-variant]:focus-visible, .part-pad button:focus-visible, #tree a[data-action=inside]:focus-visible, #model:focus-visible')
 loading?.abort()
 loading=new AbortController()
 const {signal}=loading
 try{
  if(!mounted||switched){
   document.documentElement.dataset.ready='loading'
   document.body.setAttribute('aria-busy','true')
   // Load just the selected handset, including its matching rotatable mesh.
   const buildPhone=slug===phone?(await import('./phone-geometry.js?v=phone29')).phoneDrawing:null
   if(signal.aborted)return
   const variant=next.variant||viewsByVisit.get(entry)?.phoneVariant
   const [data,rocket]=await Promise.all([sageCatalogue.load(slug,signal,buildPhone?.(variant||preferredPhone())),slug==='space-starship'?rocketProjection():null])
   if(signal.aborted)return
   if(rocket)data.art=rocket
   mounted?.dispose()
   mounted=null
   document.body.innerHTML=shell
   mounted=mount({slug,maker,makes,platform,data,buildPhone,index,href,go,initialRoute:route,initialView:viewsByVisit.get(entry),...assets})
  }
  if(ticket!==id)return
  showVisits()
  mounted.render(route,back,next.via,switched,viewsByVisit.get(entry),keyboardStep,next.variant)
  renderedVisit=entry
  if(route==='home')checkCloses()
  document.documentElement.dataset.ready='yes'
 }catch(error){
  if(signal.aborted)return
  console.error(error)
  mounted?.dispose();mounted=null
  document.documentElement.dataset.ready='error'
  document.body.innerHTML='<main class="load-message kit-card"><p class="kit-heading">제품 자료를 불러오지 못했어요.</p><button class="kit-btn">다시 시도</button><a href="#sage/starship/catalog">제품 목록</a></main>'
  document.querySelector('button').onclick=()=>openRoute()
 }finally{if(!signal.aborted)document.body.removeAttribute('aria-busy')}
}
export async function start(context){
 const oldStyles=[...document.querySelectorAll('style,link[rel=stylesheet]')]
 const [geo,brands,kinds,names,markets,movers,trade]=await Promise.all([
  request('globe.svg').then(r=>r.text()),readJSON('brands/index.json').catch(()=>({})),
  readJSON('brands/kinds.json').catch(()=>({})),readJSON('company-names.ko.json').catch(()=>({})),
  readJSON('company-markets.json').catch(()=>null),readJSON('movers.json?v=close1').catch(()=>null),
  request('../../globe-data.js').then(r=>r.text()).then(t=>JSON.parse(t.replace(/^\s*const\s+atlas\s*=\s*/,'').trim().replace(/;$/,''))),
  ...['fonts','soft-sage','icons-sage','screen','pages','supply','live','starship','item-info','sizes'].map(n=>style(n+'.css'+(n==='item-info'?'?v=study2':n==='supply'?'?v=seg2':n==='pages'?'?v=poc6':n==='live'?'?v=hinge1':n==='screen'?'?v=pad1':n==='starship'?'?v=orbit1':n==='sizes'?'?v=fold32':'')))
 ])
 assets={...context,...sceneScope(context.views,context.places),geo,brands,kinds,names,markets,movers,trade}
 checkCloses=watchCloses(assets,data=>mounted?.updateMovers(data))
 oldStyles.forEach(n=>n.remove())
 if(!document.documentElement.dataset.theme)document.documentElement.dataset.theme=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'
 document.body.className='kit-app'
 document.body.innerHTML='<main class="load-message kit-heading" role="status">구조도를 불러오는 중입니다.</main>'
 document.documentElement.classList.remove('sage-start')
 history.scrollRestoration='manual'
 // WebKit may reset the outgoing catalogue scroll between these events.
 window.addEventListener('popstate',()=>{leavingY=window.scrollY})
 window.addEventListener('hashchange',()=>openRoute())
 if(!location.hash)history.replaceState(null,'','#sage/starship')
 await openRoute()
}
