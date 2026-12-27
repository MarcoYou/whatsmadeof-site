// Keep the touch targets in place. A short-lived clipped surface curves
// through the throat of the dock and the actual links follow its centre.
const clamp=t=>Math.max(0,Math.min(1,t))
function ease(t){t=clamp(t);return t*t*(3-2*t)}
const mix=(a,b,t)=>a+(b-a)*t

// Red and green encode horizontal and vertical offsets in the backdrop.
// The centre magnifies slightly, the rounded rim bends the other way.
function lensMap(w,h){
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 const ctx=canvas.getContext('2d')
 const map=ctx.createImageData(w,h),r=h/2
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=x+.5,v=y+.5
  const dx=(u-Math.max(r,Math.min(w-r,u)))/r,dy=(v-r)/r
  const d=Math.min(1,Math.hypot(dx,dy))
  const bend=(1.55*d**3-.52)*(1+.3*dy)
  const i=(y*w+x)*4
  map.data[i]=128+118*dx*bend
  map.data[i+1]=128+118*dy*bend
  map.data[i+3]=255
 }
 ctx.putImageData(map,0,0)
 return canvas.toDataURL()
}

export function dockMotion(nav,links,mobile,signal){
 const quiet=matchMedia('(prefers-reduced-motion: reduce)')
 const skin=document.createElement('div'),glass=document.createElement('div')
 skin.className='dock-skin'
 skin.innerHTML='<div></div>'
 glass.className='dock-glass'
 skin.setAttribute('aria-hidden','true')
 glass.setAttribute('aria-hidden','true')
 nav.append(skin,glass)
 let frame=0,progress=0,goal=0,last=0,rate,geometry,filter
 function prepareGlass(){
  if(filter||!CSS.supports('backdrop-filter','url("#dock-lens")'))return
  const ns='http://www.w3.org/2000/svg'
  filter=document.createElementNS(ns,'svg')
  filter.setAttribute('width','0')
  filter.setAttribute('height','0')
  filter.setAttribute('aria-hidden','true')
  filter.style.position='absolute'
  filter.innerHTML='<defs><filter id="dock-lens" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feImage preserveAspectRatio="none" x="0" y="0" width="100%" height="100%" result="map"/><feDisplacementMap in="SourceGraphic" in2="map" scale="10" xChannelSelector="R" yChannelSelector="G"/></filter></defs>'
  filter.querySelector('feImage').setAttribute('href',lensMap(240,16))
  nav.append(filter)
  glass.style.backdropFilter='url("#dock-lens") blur(.65px) saturate(1.16)'
 }
 function measure(){
  const style=getComputedStyle(nav)
  const w=nav.offsetWidth,h=nav.offsetHeight
  const radius=Math.min(h/2,parseFloat(style.borderTopLeftRadius)||h/2)
  const offsets=links.map(a=>w/2-a.offsetLeft-a.offsetWidth/2)
  const speed=parseFloat(style.getPropertyValue('--speed'))
  rate=Number.isFinite(speed)?speed:1
  geometry={w,h,radius,offsets}
 }
 function draw(t){
  const {w,h,radius,offsets}=geometry
  const sink=ease((t-.25)/.56),mouth=ease(t/.38)
  const top=(h+5)*sink-3*Math.sin(Math.PI*mouth)
  const bottom=h+7*mouth
  const left=[],right=[]
  // The lower edge narrows first. Let the upper lip linger until the
  // buttons have begun to flow inward, then pull it through the neck.
  for(let i=0;i<=24;i++){
   const v=(1-Math.cos(Math.PI*i/24))/2
   const arc=Math.max(0,radius-h*Math.min(v,1-v))
   const half=w/2-radius+Math.sqrt(Math.max(0,radius*radius-arc*arc))
   const pinch=ease((t+.42*v-.24)/.5)
   const x=mix(half,7,pinch),y=mix(top,bottom,v)
   left.push((w/2-x).toFixed(2)+'px '+y.toFixed(2)+'px')
   right.unshift((w/2+x).toFixed(2)+'px '+y.toFixed(2)+'px')
  }
  skin.firstChild.style.clipPath='polygon('+left.concat(right).join(',')+')'
  skin.style.opacity=1-ease((t-.61)/.18)
  links.forEach((a,i)=>{
   const dx=offsets[i],edge=dx/(w/2)
   const local=t+.034*(1-Math.abs(edge))
   const inward=ease((local-.025)/.48)
   const down=ease((local-.19)/.54)
   const stretch=Math.sin(Math.PI*inward)
   const y=(h/2+6)*down-3*stretch
   a.style.transform='translate('+dx*inward+'px,'+y+'px) skewX('+edge*stretch*29+'deg) scale('+
    (1-.94*inward)+','+(1+.08*stretch-.96*down)+')'
   a.style.opacity=1-ease((local-.27)/.25)
  })
  const spread=clamp((t-.53)/.47)
  const length=1-(1-spread)**3+Math.sin(Math.PI*spread)*.11
  glass.style.opacity=ease(spread*3.6)
  glass.style.transform='scale('+(.05+.95*length)+','+(.35+.65*length)+')'
 }
 function settle(){
  cancelAnimationFrame(frame)
  frame=0;progress=goal
  delete nav.dataset.flow
  for(const link of links){
   link.style.removeProperty('opacity')
   link.style.removeProperty('transform')
  }
  glass.style.removeProperty('opacity')
  glass.style.removeProperty('transform')
 }
 function tick(now){
  // Decoding a large diagram can delay a frame on first scroll. Never
  // jump from an open island to the end of the effect in one tick.
  const delta=Math.min(.14,Math.max(0,now-last)/((goal?470:510)*rate))
  last=now
  progress=clamp(progress+(goal?delta:-delta))
  if(progress===goal){settle();return}
  draw(progress)
  frame=requestAnimationFrame(tick)
 }
 function update(folded){
  goal=Number(folded)
  if(!mobile.matches){settle();return}
  if(goal)prepareGlass()
  measure()
  if(!rate||quiet.matches||nav.closest('[data-motion="none"]')){settle();return}
  if(frame)return
  last=performance.now()
  nav.dataset.flow='moving'
  draw(progress)
  frame=requestAnimationFrame(tick)
 }
 quiet.addEventListener('change',settle,{signal})
 mobile.addEventListener('change',settle,{signal})
 signal.addEventListener('abort',()=>cancelAnimationFrame(frame),{once:true})
 return update
}
