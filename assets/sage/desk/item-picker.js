import {profiles,refs} from './item-evidence.js?v=phone27'
import {itemCatalog,leadingFirm} from './item-catalog.js?v=phone28'
import {term} from './company-names.js'

// Remember choices by drawing AND node. A model in a generic SSD drawing
// cannot become the installed drive in a computer that links to that drawing.
const choices=new Map()


// Use the same search in both menus and the product catalogue. Each word
// must belong to the same manufacturer/model pair, in either order.
export function itemFilter(text,makers,findCompanies,companyName){
 const modelTerm=s=>term(String(s).replace(/galaxy/gi,'갤럭시').replace(/iphone/gi,'아이폰')
  .replace(/(?:제트|지)\s*(?=플립|폴드)/g,'z').replace(/flip/gi,'플립').replace(/fold/gi,'폴드').replace(/duo/gi,'듀오')
  .replace(/플러스|[+]/g,'plus').replace(/ultra/gi,'울트라').replace(/프로/g,'pro'))
 const key=modelTerm(text)
 const whole=new Set(key?findCompanies(makers,key):[])
 const terms=text.trim().split(/\s+/).map(modelTerm).filter(Boolean)
 const hits=terms.map(word=>[word,word===key?whole:new Set(findCompanies(makers,word))])
 return (firm,m)=>{
  if(!key||whole.has(firm))return true
  const names=m?[m.name,m.short,companyName(firm)+m.name].map(modelTerm):[]
  return names.some(s=>s.includes(key))||
   hits.every(([word,firms])=>firms.has(firm)||names.some(s=>s.includes(word)))
 }
}

export function itemPicker({slug,page,desk,companyName,findCompanies,logo,ic,esc,signal,onVariant}){
 const q=s=>desk.querySelector(s)
 const label=k=>observations?(k==='models'?'부품':'관련 기업'):k==='models'&&models[0]?.vessel?'선박':k==='makers'&&models[0]?.vessel?'건조사':k==='models'?'모델':'제조사'
 const rows={models:q('#models'),makers:q('#makers')}
 const pop=q('#popup'),query=q('#query'),opts=q('#options'),hide=q('#hide')
 let models=[],makers=[],profile,observations,state,kind,trigger,move,widths
 const model=id=>models.find(m=>m.id===id)
 const current=k=>k==='models'?state.model:state.firm
 const target=id=>model(state.last.get(id))||models.find(m=>m.firm===id)
 const ids=k=>k==='models'?models.map(m=>m.id):makers
 const full=m=>[companyName(m.firm),m.name].filter(Boolean).join(' ')
 const badge=id=>id?logo(id):''

 function chip(k,id){
  const m=k==='models'?model(id):null
  const on=id===current(k),title=m?full(m):companyName(id)
  const content=m?'<span class="chip-face">'+esc(m.short)+'</span>':
   badge(id)+(on?'<span class="firm-title">'+esc(title)+'</span>':'')
  return `<button type="button" class="kit-caption ${m?'model':'maker'}" data-id="${esc(id)}" aria-label="${esc(title)}" title="${esc(title)}" aria-pressed="${on&&kind!==k}">${content}</button>`
 }
 function chips(k){
  const row=rows[k],data=ids(k)
  row.hidden=!data.length
  if(data.length<2){
   row.innerHTML=data.length?(k==='models'?
    '<span class="single-model kit-caption">'+esc(models[0].name)+'</span>':
    '<span class="single-maker kit-label">'+badge(data[0])+esc(companyName(data[0]))+'</span>'):''
   return
  }
  // Keep the active item visible. Count only items that actually overflow.
  for(let n=Math.min(3,data.length);n>0;n--){
   const view=data.slice(0,n),rest=data.length-n
   if(current(k)&&!view.includes(current(k)))view[n-1]=current(k)
   const more=rest?`<button type="button" class="more kit-caption" aria-label="${label(k)} ${rest}개 더 보기" aria-haspopup="dialog" aria-controls="popup" aria-expanded="${kind===k}"><span class="chip-face">+${rest}</span></button>`:''
   row.innerHTML=view.map(id=>chip(k,id)).join('')+more
   row.classList.toggle('short-row',n===1)
   if(row.scrollWidth<=row.clientWidth)break
  }
 }
 function draw(){
  chips('models');chips('makers')
  const m=model(state.model)
  q('#model-spec').textContent=m?.spec||''
  q('#model-spec').parentElement.hidden=!m?.spec
  q('#announcement').textContent=m?full(m):state.firm?companyName(state.firm):''
 }
 function apply(k,id,matchedModel){
  const m=k==='models'?model(id):model(matchedModel)||target(id)
  close(false)
  state.firm=m?.firm|| (k==='makers'?id:'')
  state.model=m?.id||''
  if(m?.firm)state.last.set(m.firm,m.id)
  draw()
  if(m?.series)onVariant?.(m,true)
  rows[k].querySelector('[aria-pressed=true]')?.focus({preventScroll:true})
 }

 // The menu owns the selection indicator while open. Changing pressed state
 // in place also keeps the target under the pointer when toggling the menu.
 function expanded(k,on){
  rows[k].querySelector('.more')?.setAttribute('aria-expanded',String(on))
  for(const el of rows[k].querySelectorAll('[data-id]')){
   el.setAttribute('aria-pressed',String(!on&&el.dataset.id===current(k)))
  }
 }
 function close(focus=true){
  if(!kind)return
  expanded(kind,false)
  kind=null;pop.hidden=true
  query.removeAttribute('aria-activedescendant')
  if(focus)trigger.focus({preventScroll:true})
  trigger=null
 }
 function reveal(el){
  if(!el)return
  const a=el.getBoundingClientRect(),b=opts.getBoundingClientRect()
  if(a.top<b.top)opts.scrollTop+=a.top-b.top
  else if(a.bottom>b.bottom)opts.scrollTop+=a.bottom-b.bottom
 }
 function list(){
  move=-1
  query.removeAttribute('aria-activedescendant')
  const byModel=kind==='models',key=term(query.value)
  const matches=itemFilter(query.value,makers,findCompanies,companyName)
  const items=[]
  for(const id of ids(kind)){
   let m=byModel?model(id):target(id)
   const firm=byModel?m.firm:id
   if(!matches(firm,m)){
    if(byModel)continue
    // A search for a different model of this company overrides recall only
    // when the user actually chooses that result.
    m=models.find(t=>t.firm===id&&matches(id,t))
    if(!m)continue
   }
   const title=byModel?m.name:companyName(id),note=byModel?companyName(firm):m?.short
   const on=id===current(kind)&&(!m||state.model===m.id)
   items.push(`<button type="button" tabindex="-1" role="option" id="pick-${items.length}" aria-selected="${on}" data-id="${esc(id)}" data-model="${esc(m?.id)}">${badge(firm)}<span class="opt-main kit-label">${esc(title)}</span>${note?'<span class="opt-note kit-caption">'+esc(note)+'</span>':''}${on?ic('check'):''}</button>`)
  }
  opts.innerHTML=items.join('')
  q('#empty').hidden=!!items.length
  opts.scrollTop=0
  if(!key)reveal(opts.querySelector('[aria-selected=true]'))
 }
 // Use a sibling of the scrolling card so its overflow never clips a menu.
 function layout(){
  if(!kind)return
  const vv=window.visualViewport,top=vv?.offsetTop||0,height=vv?.height||innerHeight
  const r=trigger.getBoundingClientRect(),row=rows[kind].getBoundingClientRect()
  const card=q('.detail').getBoundingClientRect()
  if(r.bottom<Math.max(card.top,top)||r.top>Math.min(card.bottom,top+height))return close(false)
  const above=r.top-top-12,below=height+top-r.bottom-12
  const up=kind==='makers'?(above>=256||above>below):below<256&&above>below
  const space=Math.max(100,up?above:below)
  const width=Math.min(innerWidth-16,Math.max(288,Math.min(360,row.width+16)))
  const step=parseFloat(getComputedStyle(opts).getPropertyValue('--touch-target'))||44
  opts.style.maxHeight=Math.min(6*step,Math.max(36,Math.floor((space-72)/step)*step))+'px'
  pop.dataset.side=up?'up':'down'
  pop.style.width=width+'px'
  pop.style.left=Math.max(8,Math.min(innerWidth-width-8,row.left+(row.width-width)/2))+'px'
  pop.style.bottom=up?innerHeight-r.top+4+'px':'auto'
  pop.style.top=up?'auto':r.bottom+4+'px'
 }
 function open(k,keyboard){
  if(kind===k)return close()
  close(false)
  kind=k;trigger=rows[k].querySelector('.more')
  expanded(k,true)
  pop.hidden=false
  pop.setAttribute('aria-label',label(k)+' 선택')
  opts.setAttribute('aria-label',label(k)+' 목록')
  query.value='';query.placeholder=models[0]?.vessel?'선박·건조사 검색':models.length?'모델·기업 검색':'기업 검색';query.setAttribute('aria-label',query.placeholder)
  layout();list()
  if(keyboard)query.focus({preventScroll:true})
 }
 function navigate(y){
  const els=[...opts.children]
  if(!els.length)return
  move=(y+els.length)%els.length
  els.forEach((el,i)=>el.classList.toggle('key',i===move))
  query.setAttribute('aria-activedescendant',els[move].id)
  reveal(els[move])
 }
 for(const [k,row] of Object.entries(rows)){
  row.onclick=e=>{
   const b=e.target.closest('button')
   if(!b)return
   if(b.matches('.more'))open(k,e.detail===0)
   else apply(k,b.dataset.id)
  }
 }
 q('.picker-search').onclick=e=>{if(!e.target.closest('button'))query.focus({preventScroll:true})}
 query.oninput=list
 opts.onclick=e=>{const item=e.target.closest('[data-id]');if(item&&kind)apply(kind,item.dataset.id,item.dataset.model)}
 hide.onclick=()=>close()
 for(const type of ['pointerdown','focusin'])document.addEventListener(type,e=>{
  // Keep hit areas stable through pointerup when choosing a visible peer.
  if(kind&&!pop.contains(e.target)&&!rows[kind].contains(e.target))close(false)
 },{signal})
 document.addEventListener('keydown',e=>{
  if(!kind||e.isComposing)return
  if(e.key==='Escape'){e.stopPropagation();e.preventDefault();close();return}
  if(e.key==='Tab'&&e.target===trigger&&!e.shiftKey){e.preventDefault();query.focus({preventScroll:true});return}
  if(e.key==='Tab'&&((e.target===query&&e.shiftKey)||(e.target===hide&&!e.shiftKey))){e.preventDefault();close();return}
  if(![trigger,query].includes(e.target))return
  if(['ArrowDown','ArrowUp'].includes(e.key)){
   e.preventDefault();query.focus({preventScroll:true})
   navigate(move===-1?(e.key==='ArrowDown'?0:opts.children.length-1):move+(e.key==='ArrowDown'?1:-1))
  }else if(e.target===query&&e.key==='Enter'){
   e.preventDefault()
   const active=opts.children[Math.max(move,0)]
   if(active)apply(kind,active.dataset.id,active.dataset.model)
  }
 },{signal,capture:true})
 function resize(){
  if(!state||signal.aborted)return
  const size=rows.models.clientWidth+':'+rows.makers.clientWidth
  if(widths!==size){
   widths=size
   const prev=document.activeElement,group=prev.closest('.item-chips')
   draw()
   if(kind){
    trigger=rows[kind].querySelector('.more')
    if(!trigger)close(false)
   }
   if(group){
    const same=[...group.querySelectorAll('button')].find(b=>b.dataset.id===prev.dataset.id)
    ;(same||group.querySelector('[aria-pressed=true]'))?.focus({preventScroll:true})
   }
  }
  layout()
 }
 const observer=new ResizeObserver(resize)
 for(const row of Object.values(rows))observer.observe(row)
 signal.addEventListener('abort',()=>observer.disconnect(),{once:true})
 document.fonts.ready.then(()=>{widths=null;resize()})
 window.visualViewport?.addEventListener('resize',layout,{signal})
 window.addEventListener('scroll',layout,{passive:true,capture:true,signal})
 window.addEventListener('resize',resize,{signal})
 function show(key,preferred,records){
  close(false)
  // A model-specific empty list must not fall back to family examples.
  observations=records
  const path=slug+'/'+key
  // Phones that start with another example also remember their own choice.
  const address=records?path+'/'+preferred:[path,leadingFirm(path,preferred)].filter(Boolean).join('/')
  profile=profiles[path]
  if(records){
   models=records.map((e,i)=>({
    id:'observation-'+i, firm:e.id, short:e.code||e.part, name:e.role,
    spec:e.part+' · '+e.scope+' · '+e.kind, observation:e
   }))
   makers=[...new Set(records.map(e=>e.id))]
  }else{
   ;({models,makers}=itemCatalog({slug,key,page,companyName,variant:preferred}))
  }
  if(!choices.has(address)){
   const first=models[0]
   choices.set(address,{model:first?.id||'',firm:first?.firm||makers[0]||'',last:new Map()})
  }
  state=choices.get(address)
  const variant=model(preferred)
  if(variant?.series){
   state.model=variant.id
   state.firm=variant.firm
   state.last.set(variant.firm,variant.id)
  }
  const selected=model(state.model)
  if(selected?.series)onVariant?.(selected,false)
  q('.detail .sources').hidden=!makers.length
  q('#maker-title').textContent=records?'관련 기업':models[0]?.vessel?'건조사':slug==='semiconductor-nvme-ssd'&&key==='root'?'SSD 제조사':
   profile?.items.length?profile.items.every(x=>x.basis==='example')?'제조사 예시':
   slug==='ai-dgx-spark'&&['L5-2','L5-3'].includes(key)?'위탁 생산':'제조사':models.length?'제조사':'제조사 예시'
  const exampleOnly=slug==='electronics-phone'&&q('#maker-title').textContent==='제조사 예시'
  q('#maker-note').hidden=!exampleOnly
  q('#maker-note').textContent=exampleOnly?'이런 부품을 만드는 회사의 예시입니다. 이 기종의 납품사를 뜻하지 않습니다.':''
  draw()
 }
 function sources(){
  if(observations){
   const e=model(state.model)?.observation
   if(!e)return ''
   return '<p class="kit-caption item-reference">'+esc(e.note)+'<br>'+[e,...e.refs].map(r=>
    '<a href="'+esc(r.url)+'" target="_blank" rel="noopener noreferrer">'+esc(r.source)+'</a>'
   ).join('<br>')+'</p>'
  }
  if(!profile)return ''
  const selected=profile.items.filter(x=>x.id?x.id===state.model:x.firm===state.firm)
  const seen=new Set()
  return [...selected,...profile.documents].filter(x=>{
   if(x.variant&&x.variant!==state.model)return false
   if(seen.has(x.ref))return false
   seen.add(x.ref)
   return true
  }).map(x=>{
   const scope=x.basis==='example'?'비교 사례':x.basis==='teardown'?'분해 시료':x.scope==='service'?'정비 자료':'근거'
   return '<p class="kit-caption item-reference">'+scope+' · <a href="'+esc(refs[x.ref])+'" target="_blank" rel="noopener noreferrer">'+esc(x.source)+'</a><br>'+esc(x.reason)+'</p>'
  }).join('')
 }
 return {show,close,sources}
}
