import {stackBand} from './layer-control.js?v=layers3'
import {partMesh} from './solid-mesh.js'

const home=[-45,Math.atan(Math.SQRT1_2)*180/Math.PI]
const sides={iso:home,front:[0,0],back:[180,0],left:[-90,0],right:[90,0],top:[0,90],bottom:[0,-90]}
const rad=Math.PI/180
const wrap=x=>(x%360+360)%360
const mix=(a,b,t)=>a+(b-a)*t
const ease=t=>t*t*(3-2*t)

// Orthographic inspection of the original design geometry. A part always
// uses the same ID as its SVG counterpart and the right-hand hierarchy.
export function orbit(host,slug,{aligned,reset,original,quiet,projection,repaint,art}){
 const rocket=slug==='space-starship'
 const {outerMesh=[],partialMesh,panelOffsets}=art
 const car=slug.startsWith('automotive-tesla-model-')
 const section=car?['L8',0]:slug==='ai-dgx-spark'?['L8',74.8]:art.cutPlane
 let sheet
 const projected=()=>!!sheet?.projected()
 function turn(){if(projected())zoom=sheet.start(quiet())}
 const life=new AbortController(),{signal}=life
 let scene,camera,renderer,material,picker,direction,parts=[],size,animation
 let selected=null,split=false,gap=0,yaw=home[0],pitch=home[1],zoom=1
 let pendingPose,sectionMaterial,sectioned=false
 const upright=[false,false]
 let loading=false,enabled=false,disposed=false
 const panel=document.createElement('div')
 panel.className='orbit-panel'
 panel.hidden=true
 panel.innerHTML='<div class="orbit-head"><button type="button" class="kit-caption" aria-label="원래 도면으로 돌아가기"><i class="kit-icon" data-icon="arrow-left" aria-hidden="true"></i>도면</button><span class="kit-caption" role="status">입체 구조 예시</span><label class="orbit-angle"><select class="kit-caption" aria-label="입체도 보는 방향"><option value="custom" disabled>자유</option><option value="iso">기본</option><option value="front">앞</option><option value="back">뒤</option><option value="left">왼쪽</option><option value="right">오른쪽</option><option value="top">위</option><option value="bottom">아래</option></select><i class="kit-icon" data-icon="chevron-down" aria-hidden="true"></i></label></div>'
 const notice=panel.querySelector('span'),control=panel.querySelector('select')
 // A registered projection keeps its full stage. Share the header with the
 // part path and the assembly button instead of shrinking the canvas.
 const head=panel.querySelector('.orbit-head')
 if(aligned){
  head.hidden=true
  host.closest('.stage').querySelector('.stagehead').insertBefore(head,host.closest('.stage').querySelector('.drag-mode'))
 }
 host.append(panel)
 const hint=msg=>{notice.textContent=msg}
 const visible=()=>enabled&&!!renderer
 function cancel(){cancelAnimationFrame(animation);animation=0}
 function frame(){
  if(!visible())return
  host.toggleAttribute('data-upright',!sheet&&!selected&&upright[Number(split>=.5)])
  if(projected())return
  const el=renderer.domElement,W=el.clientWidth,H=el.clientHeight
  if(!W||!H)return
  if(!size||size[0]!==W||size[1]!==H){
   renderer.setSize(W,H,false);size=[W,H]
  }
  const az=yaw*rad,elv=pitch*rad
  const c=Math.cos(az),s=Math.sin(az),a=Math.cos(elv),b=Math.sin(elv)
  // The up vector stays defined even when looking straight down the Z axis.
  const right=[-c,s,0],up=[-s*b,-c*b,a]
  direction.set(s*a,c*a,b)
  if(sectionMaterial){
   for(const mesh of parts)if(mesh.userData.key.split('-')[0]===section[0])mesh.material=sectioned?sectionMaterial:material
  }
  if(sheet){
   sheet.fit({parts,right,up,direction,selected,gap,W,H,camera,zoom,yaw,pitch})
   renderer.render(scene,camera)
   return
  }
  let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity,z0=Infinity,z1=-Infinity
  for(const mesh of parts){
   const {key,delta,center,half}=mesh.userData
   const seated=!selected&&gap===0
   mesh.visible=(!selected||key===selected||key.split('-')[0]===selected)&&
    (!mesh.userData.skin||(seated&&!sectioned))&&
    (!art.replacePanels?.includes(key)||!seated||sectioned||mesh.userData.skin)&&
    (!art.solidShell||!seated||sectioned||mesh.userData.skin)&&
    (!partialMesh||mesh.userData.skin||mesh.userData.seated===seated)
   if(!mesh.visible)continue
   const d=mesh.position.copy(delta).multiplyScalar(gap)
   const offset=panelOffsets?.[key]
   if(seated&&!sectioned&&offset)d.set(-offset[0],offset[1],offset[2])
   const x=center.x+d.x,y=center.y+d.y,z=center.z+d.z
   x0=Math.min(x0,x-half.x);x1=Math.max(x1,x+half.x)
   y0=Math.min(y0,y-half.y);y1=Math.max(y1,y+half.y)
   z0=Math.min(z0,z-half.z);z1=Math.max(z1,z+half.z)
  }
  if(!Number.isFinite(x0))return
  const cx=(x0+x1)/2,cy=(y0+y1)/2,cz=(z0+z1)/2
  // Fit about the same physical pivot throughout a turn. Project the
  // bounds of each piece, avoiding the empty corners of the whole box.
  let w=.01,h=.01
  for(const mesh of parts){
   if(!mesh.visible)continue
   const {center,half}=mesh.userData
   const x=center.x+mesh.position.x-cx,y=center.y+mesh.position.y-cy,z=center.z+mesh.position.z-cz
   const extent=([i,j,k])=>Math.abs(i*x+j*y+k*z)+Math.abs(i)*half.x+Math.abs(j)*half.y+Math.abs(k)*half.z
   w=Math.max(w,extent(right));h=Math.max(h,extent(up))
  }
  const units=Math.max(w/W,h/H)*2.1/zoom
  camera.left=-units*W/2;camera.right=-camera.left
  camera.bottom=-units*H/2;camera.top=-camera.bottom
  const distance=Math.max(1,Math.hypot(x1-x0,y1-y0,z1-z0))
  camera.near=distance*.1;camera.far=distance*4
  camera.up.set(...up)
  camera.position.set(cx,cy,cz).addScaledVector(direction,distance*2)
  camera.lookAt(cx,cy,cz)
  camera.updateProjectionMatrix()
  renderer.render(scene,camera)
 }
 const observer=new ResizeObserver(frame)
 function tween(toYaw,toPitch,toGap,time,done){
  cancel()
  const start=performance.now(),y=yaw,p=pitch,g=gap
  const delta=v=>wrap(v+180)-180
  function step(now){
   const t=quiet()?1:Math.min(1,(now-start)/time),k=ease(t)
   yaw=wrap(y+delta(toYaw-y)*k);pitch=wrap(p+delta(toPitch-p)*k);gap=mix(g,toGap,k)
   if(t===1){yaw=toYaw;pitch=toPitch;gap=toGap}
   frame()
   if(t<1)animation=requestAnimationFrame(step)
   else done?.()
  }
  step(start)
 }
 function setView(key,open,moving,section=false){
  sectioned=section
  selected=key||null;split=open;zoom=1
  sheet?.center()
  if(!visible()||projected()){gap=+open;return}
  if(moving&&gap!==+open)tween(yaw,pitch,+open,540)
  else{cancel();gap=+open;frame()}
 }
 function restore(){
  cancel()
  zoom=1;gap=+split
  ;[yaw,pitch]=home
  control.value='iso'
  sheet?.home()
  frame()
 }
 function drag(x,y){
  if(!visible())return
  turn()
  cancel()
  gap=+split
  yaw=wrap(yaw+180*x/Math.max(1,renderer.domElement.clientWidth))
  pitch=wrap(pitch+180*y/Math.max(1,renderer.domElement.clientHeight))
  control.value='custom'
  frame()
 }
 function stepAngle(x,y){
  if(!visible())return
  turn()
  control.value='custom'
  cancel();yaw=wrap(yaw+x);pitch=wrap(pitch+y);gap=+split;frame()
 }
 function hit(e){
  if(!visible()||projected())return null
  const r=renderer.domElement.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)return null
  const targets=parts.filter(m=>m.visible)
  const x=e.clientX-r.left,y=e.clientY-r.top
  function sample(u,v){
   picker.setFromCamera({x:2*u/r.width-1,y:1-2*v/r.height},camera)
   const hit=picker.intersectObjects(targets,false).find(h=>
    !sectionMaterial||h.object.material!==sectionMaterial||h.point.x>=-section[1])
   const key=hit?.object.userData.key
   if(key!=='ref')return key
   if(host.dataset.view!=='assembled')return null
   const {center,half}=hit.object.userData
   return stackBand(.5-(hit.point.z-hit.object.position.z-center.z)/(2*half.z))
  }
  const key=sample(x,y)
  if(key||e.pointerType!=='touch')return key
  // Touch coordinates may be rounded to a CSS pixel. On a thin cable
  // that point can fall just outside the visibly painted pixel.
  const cx=(Math.floor(x*size[0]/r.width)+.5)*r.width/size[0]
  const cy=(Math.floor(y*size[1]/r.height)+.5)*r.height/size[1]
  for(const [dx,dy] of [[0,0],[0,1],[1,0],[0,-1],[-1,0],[1,1],[-1,1],[1,-1],[-1,-1]]){
   const neighbor=sample(cx+dx,cy+dy)
   if(neighbor)return neighbor
  }
 }
 // A visit can be restored after this product's WebGL scene was released.
 // Remember the angle in memory only, including a locked non-default view.
 function pose(){
  return visible()?{yaw,pitch,angle:control.value,sheet:projected()}:pendingPose
 }
 function applyPose(){
  if(!pendingPose||!visible())return
  cancel()
  const saved=pendingPose
  pendingPose=null
  yaw=saved.yaw;pitch=saved.pitch;control.value=saved.angle
  if(saved.sheet)sheet?.home()
  else if(projected())sheet.start(true)
  frame()
 }
 function suspend(){
  enabled=false;pendingPose=null
  panel.hidden=true;head.hidden=true
  delete host.dataset.orbit
  delete host.dataset.upright
  restore()
 }
 function restorePose(saved){
  if(!saved){
   if(enabled||!panel.hidden)suspend()
   return
  }
  pendingPose=saved
  if(visible())applyPose()
  else open()
 }
 function close(){
  suspend()
  original()
  reset()
  host.focus({preventScroll:true})
 }
 head.querySelector('button').onclick=close
 control.onchange=()=>{
  if(sheet&&control.value==='iso'){
   // Rejoin the original high-resolution layer at the matching camera
   // angle. Unlike Reset, choosing an angle keeps the current zoom.
   return tween(...home,+split,360,()=>{sheet.home();repaint()})
  }
  turn()
  const target=sides[control.value]
  if(target)tween(...target,+split,360)
 }
 function cleanup(){
  observer.disconnect()
  for(const part of parts)part.geometry.dispose()
  parts=[]
  sectionMaterial?.dispose();sectionMaterial=null
  material?.dispose()
  if(renderer){
   renderer.domElement.remove()
   renderer.dispose()
   renderer.forceContextLoss()
   renderer=null;size=null
  }
 }
 async function open(slide){
  if(visible())return
  enabled=true;panel.hidden=false;head.hidden=false
  if(rocket)host.dataset.starship='sheet'
  if(aligned)host.dataset.projection='print'
  if(loading)return
  if(renderer){
   host.dataset.orbit='ready';if(!sheet)reset();applyPose();return
  }
  loading=true;control.disabled=true;hint('입체도 준비 중')
  try{
   const [rows,,rocketView]=await Promise.all([
    sageCatalogue.solid(slug,signal),import('../../../vendor/three-r147.js'),
    rocket?import('./starship-orbit.js?v=layers3'):aligned?import('./aligned-orbit.js?v=link1'):null,
    // Fetch in parallel, but do not block the control with WebGL setup.
    slide
   ])
   if(disposed||!enabled)return
   const T=globalThis.THREE
   if(aligned){
    sheet=rocketView.alignedOrbit(T,host,projection)
    sheet.home()
   }else if(rocket){
    sheet=await rocketView.starshipOrbit(T,rows,host,projection)
    if(disposed||!enabled){sheet.material.dispose();return}
    sheet.home()
   }
   renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
   renderer.setPixelRatio(sheet?2:Math.min(2,window.devicePixelRatio||1))
   renderer.outputEncoding=T.sRGBEncoding
   renderer.domElement.setAttribute('aria-hidden','true')
   scene=new T.Scene()
   camera=new T.OrthographicCamera(-1,1,1,-1,.1,100)
   direction=new T.Vector3()
   picker=new T.Raycaster()
   material=sheet?.material||new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:28,specular:0x060707})
   if(section){
    // Match the open passenger side of the drawing without ghosting the
    // far side, or letting a hidden panel intercept a tap on the cabin.
    sectionMaterial=material.clone()
    renderer.localClippingEnabled=true
    sectionMaterial.clippingPlanes=[new T.Plane(new T.Vector3(1,0,0),section[1])]
   }
   const bounds=[new T.Box3(),new T.Box3()]
   function add(row,skin=false,seated=false){
    const mesh=partMesh(T,row,material)
    Object.assign(mesh.userData,{skin,seated})
    parts.push(mesh);scene.add(mesh)
    const box=mesh.geometry.boundingBox
    bounds[0].union(box)
    if(!skin&&!seated)bounds[1].union(box.clone().translate(mesh.userData.delta))
   }
   for(const row of rows){
    const extras=car?outerMesh.filter(([id])=>id===row[0]).flatMap(r=>r.slice(2)):[]
    add(extras.length?[...row,...extras]:row)
   }
   if(partialMesh)for(const row of partialMesh)add(row,false,true)
   if(!car)for(const row of outerMesh)add(row,true)
   // Use the product dimensions, not the current camera angle, so dragging
   // and zooming never move a control under the user's finger.
   bounds.forEach((box,i)=>{
    const {x,y,z}=box.getSize(new T.Vector3())
    upright[i]=z>Math.max(x,y)
   })
   const lamp=(x,y,z,power)=>{
    const l=new T.DirectionalLight(0xffffff,power)
    l.position.set(x,y,z);camera.add(l)
   }
   scene.add(camera,new T.AmbientLight(0xffffff,.46))
   lamp(-.6,1,1,.57);lamp(1,.4,-.5,.29);lamp(.2,-.7,.6,.16)
   panel.append(renderer.domElement)
   observer.observe(renderer.domElement)
   control.disabled=false;hint('입체 구조 예시')
   host.dataset.orbit='ready'
   if(!sheet)reset()
   applyPose()
  }catch(e){
   if(disposed||!enabled)return
   cleanup();enabled=false;pendingPose=null;head.hidden=true;delete host.dataset.projection;original()
   delete host.dataset.starship
   hint('입체도를 열 수 없습니다')
   console.warn('입체도 표시 실패',e)
  }finally{loading=false}
 }
 return {open,visible,projected,setView,restore,pose,restorePose,hit,drag,stepAngle,
  scale(n){zoom=n;frame()},
  dispose(){disposed=true;cancel();life.abort();cleanup();panel.remove();head.remove();delete host.dataset.projection;delete host.dataset.starship}
 }
}
