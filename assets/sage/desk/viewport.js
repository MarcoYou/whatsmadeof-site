// Map screen gestures to the drawing's coordinate system. The same camera
// works for SVG viewBoxes and for the single HTML process diagram.
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
export function viewport(host,{paint,tap,interrupt,precise=false,limits=[.6,5]}){
  const pointers=new Map()
  let frame,scale=1,dx=0,dy=0,press
  const base=()=>frame||[0,0,host.clientWidth,host.clientHeight]
  function update(){
    const [x,y,w,h]=base()
    if(!w||!h)return
    // Keep a piece of the drawing within reach at either zoom limit.
    const limit=Math.min(.65,.5+.35/scale)
    dx=clamp(dx,-limit*w,limit*w)
    dy=clamp(dy,-limit*h,limit*h)
    paint([x+w*(1-1/scale)/2-dx,y+h*(1-1/scale)/2-dy,w/scale,h/scale],scale)
  }
  function fit(box){
    frame=box;scale=1;dx=dy=0
    pointers.clear();press=null
  }
  function reset(){
    interrupt()
    fit(frame)
    update()
  }
  function change(factor,from,to=from){
    const next=clamp(scale*factor,...limits)
    if(from){
      const rect=host.getBoundingClientRect(),[,,w,h]=base()
      const unit=Math.min(rect.width/w,rect.height/h)
      if(!unit)return
      const cx=rect.left+rect.width/2,cy=rect.top+rect.height/2
      // The world point under the old midpoint follows the new midpoint.
      dx+=((to.x-cx)/next-(from.x-cx)/scale)/unit
      dy+=((to.y-cy)/next-(from.y-cy)/scale)/unit
    }
    scale=next
    update()
  }
  function zoom(factor,at){
    interrupt()
    change(factor,at)
  }
  function midpoint(){
    const [a,b]=pointers.values()
    if(!b)return {x:a.clientX,y:a.clientY,d:1}
    return {x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2,
      d:Math.max(8,Math.hypot(b.clientX-a.clientX,b.clientY-a.clientY))}
  }
  const life=new AbortController()
  const on=(event,fn,opts)=>host.addEventListener(event,fn,{...opts,signal:life.signal})
  const near=e=>press&&Math.hypot(e.clientX-press.clientX,e.clientY-press.clientY)<5
  on('pointerdown',e=>{
    if(e.button!==0||pointers.size>=2)return
    // Browsers can retarget touches on narrow foil edges to adjacent shapes.
    const under=precise&&e.pointerType==='touch'?host.ownerDocument.elementFromPoint(e.clientX,e.clientY):null
    const fragment=(under&&host.contains(under)?under:e.target).closest('[data-piece]')
    const piece=fragment?.dataset.piece
    const moving=interrupt()
    press=!moving&&!pointers.size&&piece&&piece!=='ref'?{clientX:e.clientX,clientY:e.clientY,piece,shape:Number(fragment.dataset.shape)}:null
    pointers.set(e.pointerId,e)
    host.setPointerCapture(e.pointerId)
  })
  on('pointermove',e=>{
    if(!pointers.has(e.pointerId)||near(e))return
    press=null
    const before=midpoint()
    pointers.set(e.pointerId,e)
    const after=midpoint()
    change(after.d/before.d,before,after)
  })
  function end(e){
    if(!pointers.delete(e.pointerId))return
    const hit=e.type==='pointerup'&&near(e)&&press
    press=null
    if(hit)tap(hit.piece,{x:e.clientX,y:e.clientY},hit.shape)
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])on(name,end)
  // Chromium and Firefox report precision trackpad pinches as Ctrl + wheel.
  on('wheel',e=>{
    if(!e.ctrlKey||pointers.size||!e.cancelable)return
    e.preventDefault()
    zoom(Math.exp(-e.deltaY*.01),{x:e.clientX,y:e.clientY})
  },{passive:false})
  on('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return
    if(e.key==='+'||e.key==='=')zoom(1.18)
    else if(e.key==='-')zoom(1/1.18)
    else if(e.key==='Home'||e.key==='0')reset()
    else if(e.key.startsWith('Arrow')){
      interrupt()
      const [,,w,h]=base()
      dx+=({'ArrowRight':1,'ArrowLeft':-1}[e.key]||0)*w/(9*scale)
      dy+=({'ArrowDown':1,'ArrowUp':-1}[e.key]||0)*h/(9*scale)
      update()
    }else return
    e.preventDefault()
  })
  return {fit,reset,zoom,dispose(){life.abort();pointers.clear();press=null}}
}
