// Native geometry and its SVG share the same orthographic camera and drawing units.
// Arming a turn keeps the print visible until a gesture changes its orientation.
export function alignedOrbit(T,host,read){
 const home=()=>{host.dataset.projection='print'}
 function start(){
  host.dataset.projection='mesh'
  const {box,view}=read()
  return box[2]/view[2]
 }
 const vertices=new WeakMap()
 // A vertex participates in several triangles. Retain just one copy for camera fitting.
 function positions(mesh){
  if(!vertices.has(mesh)){
   const a=mesh.geometry.getAttribute('position').array,p=[],seen=new Set()
   for(let i=0;i<a.length;i+=3){
    const id=a[i]+','+a[i+1]+','+a[i+2]
    if(seen.has(id))continue
    seen.add(id)
    p.push(a[i],a[i+1],a[i+2])
   }
   vertices.set(mesh,new Float32Array(p))
  }
  return vertices.get(mesh)
 }
 const target=new T.Vector3()
 function fit({parts,right,up,direction,selected,lead,gap,W,H,camera,zoom,hinge,fold}){
  let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity,z0=Infinity,z1=-Infinity
  for(const mesh of parts){
   const {key,delta,bend}=mesh.userData
   if(bend) bend(fold)
   else mesh.visible=!selected||key===selected||key.split('-')[0]===selected
   if(!mesh.visible)continue
   const a=bend?mesh.geometry.attributes.position.array:positions(mesh)
   if(hinge&&!bend)hinge.articulate(mesh,hinge,fold)
   if(!bend&&!fold)mesh.position.copy(lead||delta).multiplyScalar(gap)
   const d=mesh.position
   const rotated=fold&&!bend
   if(rotated)mesh.updateMatrix()
   const m=mesh.matrix.elements
   for(let i=0;i<a.length;i+=3){
    const X=a[i],Y=a[i+1],Z=a[i+2]
    const x=(rotated?m[0]*X+m[8]*Z:X)+d.x
    const y=(rotated?m[5]*Y+m[9]*Z:Y)+d.y
    const z=(rotated?m[2]*X+m[6]*Y+m[10]*Z:Z)+d.z
    const u=x*right[0]+y*right[1]+z*right[2],v=x*up[0]+y*up[1]+z*up[2]
    const depth=x*direction.x+y*direction.y+z*direction.z
    x0=Math.min(x0,u);x1=Math.max(x1,u);y0=Math.min(y0,v);y1=Math.max(y1,v)
    z0=Math.min(z0,depth);z1=Math.max(z1,depth)
   }
  }
  if(!Number.isFinite(x0))return
  const w=x1-x0,h=y1-y0,pad=Math.max(w,h)*(selected?.05:.022)+.75
  // Keep the same physical scale as the open print while closing. Only
  // pull back when the raised edges would otherwise cross the viewport.
  const flat=fold&&read().fullBoxes[1]
  const units=Math.max((w+2*pad)/W,(h+2*pad)/H,flat?flat[2]/W:0,flat?flat[3]/H:0)/zoom
  camera.left=-units*W/2;camera.right=-camera.left
  camera.bottom=-units*H/2;camera.top=-camera.bottom
  camera.near=.1;camera.far=z1-z0+4
  camera.up.set(...up)
  target.set(...right).multiplyScalar((x0+x1)/2).addScaledVector(camera.up,(y0+y1)/2)
  camera.position.copy(target).addScaledVector(direction,z1+2)
  camera.lookAt(target.addScaledVector(direction,z0))
  camera.updateProjectionMatrix()
 }
 return {home,start,projected:()=>host.dataset.projection==='print',center(){},fit}
}
