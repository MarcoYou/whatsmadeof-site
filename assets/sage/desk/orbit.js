import {stackBand} from './layer-control.js?v=depth2'
import {partMesh} from './solid-mesh.js?v=depth2'

const home=[-45,Math.atan(Math.SQRT1_2)*180/Math.PI]
const sides={iso:home,front:[0,0],back:[180,0],left:[-90,0],right:[90,0],top:[0,90],bottom:[0,-90]}
const rad=Math.PI/180
const wrap=x=>(x%360+360)%360
const mix=(a,b,t)=>a+(b-a)*t
const ease=t=>t*t*(3-2*t)

// Orthographic inspection of the original design geometry. A part always
// uses the same ID as its SVG counterpart and the right-hand hierarchy.
export function orbit(host,slug,{aligned,interrupt,original,quiet,projection,repaint,art,ghostKeys,holds}){
 const rocket=slug==='space-starship'
 const {outerMesh=[],partialMesh,panelOffsets,hinge}=art
 const car=slug.startsWith('automotive-tesla-model-')
 const spark=slug==='ai-dgx-spark'
 let sheet
 const life=new AbortController(),{signal}=life
 let scene,camera,renderer,material,picker,direction,parts=[],size,animation
 let selected=null,split=false,gap=0,yaw=home[0],pitch=home[1],zoom=1
 // A part whose face looks away from the reader is printed from another side.
 const start=()=>art.turns?.[selected]||home
 let fold=0,pendingPose,shellDepth,shellMaterial,outline,sectioned=false
 const upright=[false,false]
 let loading=false,disposed=false
 const panel=document.createElement('div')
 panel.className='orbit-panel'
 panel.hidden=true
 const angle=document.createElement('label')
 angle.className='orbit-angle pill'
 angle.hidden=true
 angle.innerHTML='<select class="kit-caption" aria-label="회전 방향"><option value="custom" disabled>자유</option><option value="iso" selected>기본</option><option value="front">앞</option><option value="back">뒤</option><option value="left">왼쪽</option><option value="right">오른쪽</option><option value="top">위</option><option value="bottom">아래</option></select><i class="kit-icon" data-icon="chevron-down" aria-hidden="true"></i>'
 const control=angle.querySelector('select')
 host.closest('.stage').querySelector('.drag-mode').before(angle)
 host.append(panel)
 const visible=()=>!panel.hidden
 function cancel(){cancelAnimationFrame(animation);animation=0}
 const shell=mesh=>mesh.userData.skin||ghostKeys.has(mesh.userData.was)
 function paint(){
  if(!sectioned||selected||gap!==0)return renderer.render(scene,camera)
  const outside=[],inside=[]
  for(const mesh of parts)if(mesh.visible)(shell(mesh)?outside:inside).push(mesh)
  if(!outside.length)return renderer.render(scene,camera)
  // Paint the interior first, then find the nearest surface of the casing.
  // Applying alpha to that surface only prevents stacked backfaces from
  // darkening the interior when the camera turns.
  const edges=[]
  try{
   for(const mesh of outside)mesh.visible=false
   renderer.render(scene,camera)
   renderer.autoClear=false
   for(const mesh of inside)mesh.visible=false
   for(const mesh of outside){
    mesh.visible=true
    mesh.material=shellDepth
    for(const edge of mesh.children)if(edge.visible){edge.visible=false;edges.push(edge)}
   }
   renderer.render(scene,camera)
   for(const mesh of outside)mesh.material=shellMaterial
   renderer.render(scene,camera)
  }finally{
   renderer.autoClear=true
   for(const mesh of inside)mesh.visible=true
   for(const mesh of outside){mesh.material=material;mesh.visible=true}
   for(const edge of edges)edge.visible=true
  }
 }
 function frame(){
  if(!visible())return
  host.toggleAttribute('data-upright',!sheet&&!selected&&upright[Number(split>=.5)])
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
  // Pieces of several layers that form one entry stand as they are fitted.
  const lead=art.together&&!art.apart?.includes(selected)&&selected?.includes('-')&&parts.find(m=>m.userData.key===selected)?.userData.delta
  if(sheet){
   sheet.fit({parts,holds,right,up,direction,selected,lead,gap,W,H,camera,zoom,yaw,pitch,hinge,fold})
   paint()
   return
  }
  let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity,z0=Infinity,z1=-Infinity
  const seated=!selected&&gap===0
  // The closed Spark exposes the bottom plate, rear connectors and outer casing.
  // Keep subpixel cooling fins from bleeding through its opaque lid at a tilt.
  const closedSpark=spark&&seated&&!sectioned
  const detail=!!art.soloMesh?.[selected]
  for(const mesh of parts){
   const {key,delta,center,half}=mesh.userData
   mesh.visible=(!selected||holds(selected,key))&&
    (mesh.userData.focusOnly?selected===key:!detail)&&
    (!closedSpark||/^(L4-3|L8-[03])$/.test(key)||key==='L8-4'&&center.z-half.z<5)&&
    (!mesh.userData.skin||seated)&&
    (!art.replacePanels?.includes(key)||!seated||mesh.userData.skin)&&
    (!art.solidShell||!seated||sectioned||mesh.userData.skin)&&
    (!partialMesh||mesh.userData.skin||mesh.userData.seated===seated)
   if(!mesh.visible)continue
   const d=mesh.position.copy(lead||delta).multiplyScalar(gap)
   const offset=panelOffsets?.[key]
   if(seated&&offset)d.set(-offset[0],offset[1],offset[2])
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
  paint()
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
 // Where the camera and every piece stand now.
 const place=()=>({position:camera.position.clone(),wide:camera.right,tall:camera.top,far:camera.far,
  shown:new Set(parts.filter(m=>m.visible)),at:new Map(parts.map(m=>[m,m.position.clone()]))})
 // Move to the pressed part as one motion. What is left behind fades while the camera
 // travels, and comes back the same way.
 let veil
 function travel(from){
  const to=place(),both=parts.filter(m=>from.shown.has(m)&&to.shown.has(m)),other=parts.filter(m=>from.shown.has(m)!==to.shown.has(m))
  if(!both.length)return
  const T=globalThis.THREE,leaving=from.shown.size>to.shown.size
  if(!veil){
   const material=new T.MeshBasicMaterial({transparent:true,depthTest:false,depthWrite:false,blending:T.CustomBlending,
    blendSrc:T.ZeroFactor,blendDst:T.SrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.SrcAlphaFactor})
   veil={scene:new T.Scene(),camera:new T.OrthographicCamera(-1,1,1,-1,0,1),material,mesh:new T.Mesh(new T.PlaneGeometry(2,2),material)}
   veil.scene.add(veil.mesh)
  }
  const ratio=to.wide/from.wide,straight=Math.abs(ratio-1)<.001,began=performance.now()
  const back=direction.clone().multiplyScalar(Math.max(from.far,to.far))
  function step(now){
   const t=Math.min(1,(now-began)/480),k=ease(t)
   if(t===1){animation=0;for(const [m,at] of to.at)m.position.copy(at);frame();return}
   // The point under the finger keeps a straight way to its new place.
   const scale=Math.pow(ratio,k),rest=straight?1-k:(scale-ratio)/(1-ratio)
   camera.right=from.wide*scale;camera.left=-camera.right
   camera.top=from.tall*scale;camera.bottom=-camera.top
   camera.position.copy(to.position).lerp(from.position,rest).add(back)
   camera.near=.1;camera.far=(from.far+to.far)*4
   camera.updateProjectionMatrix()
   for(const m of parts)m.position.copy(from.at.get(m)).lerp(to.at.get(m),k)
   for(const m of parts)m.visible=other.includes(m)
   renderer.autoClear=true
   renderer.render(scene,camera)
   renderer.autoClear=false
   veil.material.opacity=leaving?1-k:k
   renderer.render(veil.scene,veil.camera)
   renderer.clearDepth()
   for(const m of parts)m.visible=both.includes(m)
   renderer.render(scene,camera)
   renderer.autoClear=true
   for(const m of parts)m.visible=to.shown.has(m)
   animation=requestAnimationFrame(step)
  }
  step(began)
 }
 function setView(key,open,moving,section=false){
  if(hinge){
   if(key||open){
    if(fold&&angle.hidden)restore()
    fold=0
    delete host.dataset.hingeAngle
    delete host.dataset.hinge
   }else{
    host.dataset.hinge=hinge.axis?'horizontal':'vertical'
    host.dataset.hingeAngle=fold
   }
  }
  const seat=visible()&&camera&&!fold&&!quiet()&&selected!==(key||null)&&place()
  sectioned=section
  selected=key||null;split=open;zoom=1
  sheet?.center()
  if(!visible()){[yaw,pitch]=start();gap=+open;return}
  if(moving&&gap!==+open)tween(yaw,pitch,+open,540)
  else{cancel();gap=+open;frame();if(seat)travel(seat)}
 }
 // Unlocking only enables input. The SVG remains visible and pickable
 // until a real turn has an angle and a ready renderer.
 function restore(){
  fold=0
  if(hinge&&!selected&&!split)host.dataset.hingeAngle=0
  pendingPose=null
  cancel()
  control.value='iso'
  angle.removeAttribute('aria-busy')
  ;[yaw,pitch]=start()
  gap=+split
  if(!visible())return
  panel.hidden=true
  sheet?.home()
  delete host.dataset.orbit
  delete host.dataset.upright
  delete host.dataset.projection
  delete host.dataset.starship
  repaint()
 }
 function setRotation(active){
  angle.hidden=!active
  if(!active){
   if(fold)request({yaw:home[0],pitch:home[1],angle:'iso'})
   else restore()
  }
 }
 function bend(value){
  if(!hinge||selected||split||!angle.hidden)return
  const next=Math.round(Math.min(180,Math.max(0,value))*10)/10
  if(next===fold&&visible())return
  fold=next
  host.dataset.hingeAngle=fold
  if(!fold)return restore()
  if(!visible())return request({yaw:home[0],pitch:home[1],angle:'iso'})
  // High-frequency pointer streams may deliver multiple positions per paint.
  if(!animation)animation=requestAnimationFrame(()=>{animation=0;frame()})
 }
 function drag(x,y){
  stepAngle(180*x/Math.max(1,host.clientWidth),180*y/Math.max(1,host.clientHeight))
 }
 function stepAngle(x,y){
  // Keep the entire first gesture, even while geometry is decompressing.
  const from=pendingPose||{yaw,pitch}
  request({yaw:wrap(from.yaw+x),pitch:wrap(from.pitch+y),angle:'custom'})
 }
 function hit(e){
  if(!visible())return null
  const r=renderer.domElement.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)return null
  const targets=parts.filter(m=>m.visible)
  const x=e.clientX-r.left,y=e.clientY-r.top
  function sample(u,v){
   picker.setFromCamera({x:2*u/r.width-1,y:1-2*v/r.height},camera)
   const hits=picker.intersectObjects(targets,false)
   const hit=sectioned&&!gap?hits.find(h=>!shell(h.object))||hits[0]:hits[0]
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
 function pose(){
  const p=pendingPose||(visible()?{yaw,pitch,angle:control.value}:null)
  return fold?{...p,fold,variant:art.variant}:p
 }
 function restorePose(saved){
  if(!saved)return restore()
  const savedFold=hinge&&saved.variant===art.variant?saved.fold||0:0
  if(angle.hidden)return savedFold?bend(savedFold):restore()
  fold=savedFold
  if(hinge&&!selected&&!split)host.dataset.hingeAngle=fold
  request(saved)
 }
 function request(next){
  if(disposed||angle.hidden&&!fold)return
  pendingPose=next
  control.value=next.angle
  if(renderer)applyPose()
  else if(!loading)open()
 }
 function applyPose(){
  if(!pendingPose)return
  const target=pendingPose
  const moving=visible()&&!angle.hidden&&target.angle!=='custom'
  pendingPose=null
  angle.removeAttribute('aria-busy')
  cancel()
  if(!visible()){
   interrupt()
   panel.hidden=false
   const {box,view}=projection()
   zoom=sheet?sheet.start(quiet()):box[2]/view[2]
   host.dataset.orbit='ready'
  }
  gap=+split
  if(moving)tween(target.yaw,target.pitch,gap,360)
  else{yaw=target.yaw;pitch=target.pitch;frame()}
 }
 control.onchange=()=>{
  const key=control.value
  if(key==='iso'&&!fold)return restore()
  const target=sides[key]
  if(target)request({yaw:target[0],pitch:target[1],angle:key})
 }
 function cleanup(){
  observer.disconnect()
  for(const part of parts)part.traverse(object=>object.geometry.dispose())
  parts=[]
  outline?.dispose();outline=null
  shellMaterial?.dispose();shellDepth?.dispose()
  veil?.material.dispose();veil?.mesh.geometry.dispose();veil=null
  material?.dispose()
  if(renderer){
   renderer.domElement.remove()
   renderer.dispose()
   renderer.forceContextLoss()
   renderer=null;size=null
  }
 }
 // Prepare the two leaves only on a visible foldable. The original print
 // stays on screen until the user actually moves a finger.
 if(hinge&&window.requestIdleCallback){
  const idle=requestIdleCallback(()=>{
   if(!disposed&&!loading&&!renderer&&host.clientWidth&&!selected&&!split)open(true)
  })
  signal.addEventListener('abort',()=>cancelIdleCallback(idle),{once:true})
 }
 async function open(warm=false){
  loading=true
  if(!warm)angle.setAttribute('aria-busy','true')
  try{
   const [rows,,rocketView]=await Promise.all([
    art.solidRows||sageCatalogue.solid(slug,signal),import('../../../vendor/three-r147.js'),
    rocket?import('./starship-orbit.js?v=line1'):aligned?import('./aligned-orbit.js?v=line1'):null
   ])
   if(disposed||!pendingPose&&!warm)return
   const T=globalThis.THREE
   if(aligned){
    sheet=rocketView.alignedOrbit(T,host,projection)
   }else if(rocket){
    sheet=await rocketView.starshipOrbit(T,rows,host,projection)
    if(disposed||!pendingPose){sheet.material.dispose();sheet=null;return}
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
   shellDepth=material.clone()
   shellDepth.colorWrite=false
   shellMaterial=material.clone()
   Object.assign(shellMaterial,{transparent:true,opacity:.5,depthWrite:false,depthFunc:T.EqualDepth,forceSinglePass:true})
   if(rocket)shellMaterial.uniforms.alpha.value=.5
   const bounds=[new T.Box3(),new T.Box3()]
   function add(row,skin=false,seated=false,leaf=0,focusOnly=false){
    const mesh=partMesh(T,row,material)
    Object.assign(mesh.userData,{skin,seated,leaf,focusOnly})
    parts.push(mesh);scene.add(mesh)
    if(focusOnly)return
    const box=mesh.geometry.boundingBox
    bounds[0].union(box)
    if(!skin&&!seated)bounds[1].union(box.clone().translate(mesh.userData.delta))
   }
   for(const row of rows){
    if(hinge){
     const [first,second]=hinge.splitLeaves(row,hinge)
     if(first.length>2)add(first,false,false,1)
     if(second.length>2)add(second,false,false,-1)
     continue
    }
    const first=row===rows.find(r=>r[0]===row[0])
    const extras=car&&first?outerMesh.filter(([id])=>id===row[0]).flatMap(r=>r.slice(2)):[]
    add(extras.length?[...row,...extras]:row)
   }
   if(partialMesh)for(const row of partialMesh)add(row,false,true)
   if(!car)for(const row of outerMesh)add(row,true)
   // Only the single-part inspection sheet uses these local coordinates.
   // Keep the parent assembly bounds and the original picking key.
   for(const row of Object.values(art.soloMesh||{}))add(row,false,false,0,true)
   for(const [key,bed] of Object.entries(art.soloSupport||{})){
    const offset=rows.find(r=>r[0]===key)[1]
    add([key,offset,...bed],false,false,0,true)
   }
   // Use the print's muted contour on structural edges. Skip tiny hardware
   // and dense meshes where linework would obscure the drawing's colours.
   if(!rocket){
    outline=new T.LineBasicMaterial({color:0x23262b,transparent:true,opacity:.35,depthWrite:false})
    const detail=bounds[0].getSize(new T.Vector3()).length()*.08
    for(const mesh of parts){
     if(spark&&mesh.userData.key==='L8-0')continue
     if(mesh.userData.half.length()*2<detail||mesh.geometry.attributes.position.count>9000)continue
     const edges=new T.EdgesGeometry(mesh.geometry,45)
     mesh.add(new T.LineSegments(edges,outline))
    }
   }
   if(hinge){
    const spine=hinge.spine(T,hinge,material)
    spine.mesh.userData.bend=spine.bend
    scene.add(spine.mesh)
    parts.push(spine.mesh)
   }
   // Use the product dimensions, not the current camera angle, so dragging
   // and zooming never move a control under the user's finger.
   bounds.forEach((box,i)=>{
    const {x,y,z}=box.getSize(new T.Vector3())
    upright[i]=z>Math.max(x,y)
   })
   const lamp=(x,y,z,power)=>{
    const l=new T.DirectionalLight(0xffffff,power)
    // Aim in camera space too. A world-origin target would turn all three
    // sources into one headlight on large assemblies, flattening the sides.
    l.position.set(x,y,z);camera.add(l,l.target)
   }
   scene.add(camera,new T.AmbientLight(0xffffff,.35))
   lamp(-.55,1,.75,.7);lamp(.8,.5,-.6,.18);lamp(-.2,-.7,.6,.12)
   panel.append(renderer.domElement)
   observer.observe(renderer.domElement)
   applyPose()
  }catch(e){
   if(disposed)return
   const requested=!!pendingPose||visible()
   restore()
   cleanup()
   if(!requested)return
   original()
   console.warn('입체도 표시 실패',e)
  }finally{loading=false}
 }
 return {hinge,setRotation,visible,bend,setView,restore,pose,restorePose,hit,drag,stepAngle,
  scale(n){zoom=n;frame()},
  dispose(){
   disposed=true;cancel();life.abort();cleanup();panel.remove();angle.remove()
   // A replacement sheet can reuse this host before its first WebGL frame.
   delete host.dataset.orbit;delete host.dataset.upright
   delete host.dataset.projection;delete host.dataset.starship
   delete host.dataset.hinge;delete host.dataset.hingeAngle
  }
 }
}
