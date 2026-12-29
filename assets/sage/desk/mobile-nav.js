import {dockMotion} from './dock-motion.js'
// The same navigation rail becomes a floating island on narrow screens.
export function mobileNav(nav,signal){
 const mobile=matchMedia('(max-width:979px)')
 const links=[...nav.querySelectorAll('a')]
 const handle=document.createElement('button')
 handle.className='nav-handle'
 handle.type='button'
 handle.setAttribute('aria-label','기본 메뉴 펼치기')
 nav.prepend(handle)
 const animate=dockMotion(nav,links,mobile,signal)

 let folded=false,travel=0,hold=0
 const positions=new WeakMap()
 const page=document.scrollingElement
 const lists='#tree,.firm-list,.source-list'
 // Clamp elastic overscroll at both ends, including Safari's bounce.
 const position=el=>Math.max(0,Math.min(el.scrollTop,el.scrollHeight-el.clientHeight))
 function fold(next){
  travel=0
  if(folded===next)return
  const restore=!next&&handle.matches(':focus-visible')
  folded=next
  nav.classList.toggle('is-folded',folded)
  animate(folded)
  for(const link of links)link.inert=folded
  if(restore)(nav.querySelector('[aria-current]')||links[0]).focus({preventScroll:true})
 }
 function reset(){
  fold(false)
  if(!mobile.matches)return
  // Navigation may scroll a diagram into view or restore a list selection.
  for(const el of [page,...document.querySelectorAll(lists)])positions.set(el,position(el))
 }
 function scroll(event){
  if(!mobile.matches)return
  const el=event.target===document?page:event.target
  if(el!==page&&!el.matches(lists))return
  const y=position(el),dy=y-(positions.get(el)??0)
  positions.set(el,y)
  if(!dy||event.timeStamp<hold)return
  if((el===page&&y<=4)||nav.querySelector('a:focus-visible'))return fold(false)
  // Require deliberate travel down. Reveal sooner on the way back up.
  travel=Math.max(0,travel+(folded?-dy:dy))
  if(travel>=(folded?12:28))fold(!folded)
 }
 handle.addEventListener('click',()=>fold(false),{signal})
 document.addEventListener('scroll',scroll,{signal,capture:true,passive:true})
 mobile.addEventListener('change',reset,{signal})
 // The page glides to the drawing. That movement is not the reader's, so it does not bring the menu back.
 return {reset,tuck(){if(mobile.matches){hold=performance.now()+800;fold(true)}}}
}
