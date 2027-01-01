'use strict'
// The product renderer remains the owner of selection and art. Retain its
// native tree for its keyboard shortcuts, search, and other explorer modules.
;(() => {
  const api=window.wmoParts, original=document.querySelector('#tree'), host=original?.closest('.side.left')
  if (!api?.LAYERS.length || !host || typeof sagePartsView!=='function') return
  const {LAYERS,state,select}=api
  // The classic renderers classify raw labels (including numbered layers)
  // and draw hover overlays in their own SVG coordinate systems.
  const {lvB,hoverBox,tip,resetTip}=window
  const icon=name=>`<i aria-hidden="true" class="sg-icon" style="--glyph:var(--icon-${name})"></i>`
  const clean=name=>String(name).replace(/^[①-⑳]\s*/,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')
  const parts=LAYERS.map((layer,i)=>({
    id:'L'+i, name:clean(layer.name), badge:lvB?.(layer.name), stage:'제품 구조', eng:'하위 부품 '+layer.subs.length+'개',
    material:'',role:'', children:layer.subs.map((s,j)=>({id:'L'+i+'-'+j,name:clean(s.name),badge:lvB?.(s.name)}))
  }))
  const tray=document.createElement('section')
  tray.className='sg-tray'
  tray.setAttribute('aria-label','구성 부품')
  const board=document.createElement('div')
  board.id='sageBoard'
  board.append(tray)
  host.append(board)
  let mode=new URLSearchParams(location.search).get('view')==='tree'?'tree':'preview'
  function selectID(id) {
    const [layer,sub=-1]=id.slice(1).split('-').map(Number)
    document.querySelector('#cv[data-euv]:not([data-euv="2"]) [data-view="2"]')?.click()
    select(layer+1,sub)
  }
  function setMode(next) {
    mode=next
    panel.setMode(mode)
    const url=new URL(location.href)
    if (mode==='tree') url.searchParams.set('view','tree')
    else url.searchParams.delete('view')
    history.replaceState(history.state,'',url)
  }
  const panel=sagePartsView(tray,parts,icon,selectID,setMode)
  // Some older diagrams place a wide layer's hover label outside the SVG.
  // Move only the transient label and its background, leaving the art intact.
  function fitLabel(){
    const text=document.querySelector('#ov > g:last-child > rect[fill="#1e1e1e"] + text')
    if(!text)return
    const box=text.previousElementSibling, view=text.ownerSVGElement.viewBox.baseVal
    const x=box.x.baseVal.value, width=box.width.baseVal.value
    const shift=Math.max(view.x+4,Math.min(x,view.x+view.width-width-4))-x
    if(shift)for(const el of [box,text])el.setAttribute('transform','translate('+shift+' 0)')
  }
  for(const button of tray.querySelectorAll('[data-key],[data-part]')){
    const [i,j]=(button.dataset.key||button.dataset.part).slice(1).split('-').map(Number)
    const layer=LAYERS[i], child=layer.subs[j]
    const show=()=>{
      if(child){
        hoverBox?.(child.g,child.name)
        tip?.(child.name,child.spec)
      }else{
        hoverBox?.(layer.g||layer,layer.name)
        tip?.(layer.name,layer.tip)
      }
      fitLabel()
    }
    const hide=()=>{hoverBox?.(null);resetTip?.()}
    button.addEventListener('mouseenter',show)
    button.addEventListener('mouseleave',hide)
    button.addEventListener('focus',()=>{if(button.matches(':focus-visible'))show()})
    button.addEventListener('blur',hide)
    button.addEventListener('click',hide)
  }
  const reset=document.createElement('button')
  reset.type='button'
  reset.className='sg-overview'
  reset.innerHTML=icon('cube')+'제품 전체'
  reset.onclick=()=>select(0,-1)
  tray.append(reset)
  function sync(){
    const main=parts[state.sel-1]
    const current=main?.children[state.sub]||main
    if(main) panel.select(main,current,mode)
    else panel.clear(mode)
    reset.setAttribute('aria-pressed',String(!main))
  }
  // Reuse only visible layers. Fragments follow their original paint order.
  // Clones have no document IDs, handlers, active transforms, or selection UI.
  let artThumbnail
  function thumbnail(slot,i) {
    const layer=LAYERS[i]
    const vector=document.createElementNS('http://www.w3.org/2000/svg','svg')
    vector.setAttribute('aria-hidden','true')
    if(artThumbnail){
      artThumbnail(vector,i)
      slot.replaceChildren(vector)
      return
    }
    const nodes=layer.gs?.length ? layer.gs.filter(g=>!g.classList.contains('o-asm')).map(g=>g.firstElementChild) :
      layer.g instanceof SVGElement ? [layer.g] : layer.subs.flatMap(s=>s.frags||s.g?.frags||[s.g])
    for(const n of nodes) {
      if(!(n instanceof SVGElement))continue
      const copy=n.cloneNode(true)
      copy.removeAttribute('id')
      copy.removeAttribute('class')
      copy.style.cssText=''
      copy.querySelectorAll('.oa,.shell-op,.selbox').forEach(x=>x.remove())
      copy.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'))
      copy.querySelectorAll('.sub').forEach(x=>{x.removeAttribute('class');x.style.cssText=''})
      vector.append(copy)
    }
    slot.append(vector)
    const b=vector.getBBox()
    const pad=Math.max(b.width,b.height)*.035+1
    if(b.width&&b.height) vector.setAttribute('viewBox',[b.x-pad,b.y-pad,b.width+2*pad,b.height+2*pad].join(' '))
    else slot.textContent=layer.subs.map(s=>s.name).join(' · ')
  }
  const lazy=new IntersectionObserver(entries=>{
    for(const entry of entries) if(entry.isIntersecting){
      lazy.unobserve(entry.target)
      thumbnail(entry.target,panel.slots.indexOf(entry.target))
    }
  },{rootMargin:'100px'})
  panel.slots.forEach(slot=>lazy.observe(slot))
  new MutationObserver(sync).observe(original,{childList:true})
  if(!document.documentElement.dataset.theme) document.documentElement.dataset.theme=matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'
  document.body.classList.add('sage-product','sage-shell')
  const bar=document.querySelector('body>header>div')
  if(bar){
    const home=document.createElement('a')
    home.href='explore.html#sage/starship'
    home.className='sg-home'
    home.setAttribute('aria-label','WhatsMadeOf 첫 화면')
    home.innerHTML='<svg width="24" height="24" viewBox="0 0 32 32" aria-hidden="true"><path fill="#ed7846" d="M16 1 31 9 16 17 1 9Z"/><path fill="#cb4f20" d="M1 12 14.5 19.3V31L1 23.5Z"/><path fill="#913318" d="M17.5 19.3 31 12V23.5L17.5 31Z"/></svg>'
    bar.prepend(home)
  }
  sync()
  if(api.installProjection&&/^https?:$/.test(location.protocol)){
    const slug=location.pathname.split('/').pop().replace(/\.html$/,'')
    import('./archive-art.js?v=plates1').then(m=>m.archiveArt(slug,api)).then(render=>{
      if(!render)return
      artThumbnail=render
      panel.slots.forEach((slot,i)=>{if(slot.hasChildNodes())thumbnail(slot,i)})
    }).catch(()=>{/* Keep the local preview on an unavailable connection. */})
  }
})()
