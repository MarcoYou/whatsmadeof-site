// The Starship sheet is an orthographic composition of two separate
// stages, a half-height reference stack and enlarged Raptor examples.
import samples from './rocket-mesh.js?v=atlas1'

const unit=Math.sqrt(1.5)
const root2=Math.SQRT1_2, root3=Math.sqrt(1/3), root6=Math.sqrt(1/6)
const linear=(a,b,t)=>a+(b-a)*t

// Recreate the print's narrow reflected bands in the camera's frame.
// Face normals are evaluated after every turn so reflections travel
// over the steel and remain subdued on the heat shield.
function finish(T){
 return new T.ShaderMaterial({
  side:T.DoubleSide,vertexColors:true,
  vertexShader:`
   varying vec3 n, ink;
   void main() {
    n = normalMatrix * normal;
    ink = pow(color, vec3(1.0/2.2));
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec3 n,ink;
   float lobe(float x,float w) { return exp(-x*x/(w*w)); }
   void main(){
    vec3 N = normalize(n);
    if(N.z<0.) N = -N;
    float t=N.x, d=max(N.z,0.), z=dot(N,vec3(0.,.81649658,.57735027));
    bool warm=ink.r>ink.g+.12;
    bool dark=ink.r<.49;
    float bands=1.08*lobe(t+.51,.17)+.55*lobe(t-.29,.082)+.76*lobe(t-.87,.073);
    float spec=(dark?.50:.94)*(1.-.75*abs(z))*bands;
    float key=warm?.78+.34*d+.13*z:.23+.38*d+.31*z+
      .25*lobe(t+.22,.23)-.22*lobe(t-.02,.26)-.23*lobe(t-.61,.25);
    vec3 diffuse=ink*(warm?vec3(1.):vec3(.95,1.012,1.01))*max(.18,key);
    vec3 reflection=spec*(warm?.37:dark?.47:.99)*vec3(.875,.867,.827);
    vec3 rim=vec3(pow(max(0.,1.-d),3.)*(dark?.078:.216))+(1.-z)*vec3(.008,.012,.014);
    gl_FragColor=vec4(min(vec3(.989),diffuse+reflection+rim),1.);
   }`
 })
}

export async function starshipOrbit(T,rows,host,read){
 const data=Uint8Array.from(atob(samples),c=>c.charCodeAt(0))
 const extra=await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).json()
 for(const [key,,...shapes] of rows){
  for(const shape of shapes){
   const paint=shape[1]
   if(key==='L3-1'&&paint==='#c3c8cd')shape[1]='#f47832'
   if(key==='L3-2'&&paint==='#c9ced3')shape[1]='#ed6930'
   if(paint==='#aeb5bc')shape[1]='#7d898b'
   if(paint==='#3d4147')shape[1]='#303436'
   if(paint==='#33363b')shape[1]='#212529'
  }
 }
 const count=rows.length
 rows.push(...extra)
 const projected=()=>host.dataset.starship==='sheet'
 let panX=0,panY=0,blend=[]
 const home=()=>{
  for(const anim of blend)anim.cancel()
  blend=[]
  host.dataset.starship='sheet'
  host.style.removeProperty('--stack-x')
  host.style.removeProperty('--stack-y')
  panX=panY=0
 }
 function start(quiet){
  const {box,view}=read()
  const print=host.querySelector('[data-print]')
  if(!quiet&&print){
   const options={duration:125,easing:'ease-out'}
   blend=[print.animate([{opacity:1},{opacity:0}],options),
    host.querySelector('canvas').animate([{opacity:0},{opacity:1}],options)]
  }
  host.dataset.starship='solid'
  panX=view[0]+view[2]/2-box[0]-box[2]/2
  panY=view[1]+view[3]/2-box[1]-box[3]/2
  return box[2]/view[2]
 }
 // The old print uses P=(309+.866(x-y),600+.5(x+y)-z). Account
 // for the handedness change in partMesh and the unit-length WebGL basis.
 const pivot=new T.Vector3(),offset=new T.Vector3(),basis=new T.Matrix4()
 const homeToView=new T.Matrix4().set(
  -root2,-root2,0,0,
   root6,-root6,2*root6,0,
  -root3,root3,root3,0,
   0,0,0,1
 )
 const point=new T.Vector3()
 function fit({parts,right,up,direction,selected,gap,W,H,camera,zoom,yaw,pitch}){
  const {box,view,fullBoxes,mode}=read()
  const stacked=!selected&&mode==='assembled'
  const [x,y,w,h]=selected||stacked?box:fullBoxes[1].map((v,i)=>linear(v,fullBoxes[0][i],gap))
  const targetX=(x+w/2-309)/unit,targetY=(600-y-h/2)/unit
  const r=new T.Vector3(...right),u=new T.Vector3(...up)
  basis.makeBasis(r,u,direction).multiply(homeToView)
  let size=Math.max(w/W,h/H)
  let fit=size/unit,top
  // Keep the two inspection subjects and the scale reference side by
  // side, as on the sheet. Each rotates around its own longitudinal axis.
  for(const [i,mesh] of parts.entries()){
   const {key,delta,center,half}=mesh.userData
   const sample=i>=count
   const engine=key==='L0-1'||key==='L4-1'
   const swap=engine||key==='L4-0'
   mesh.visible=(!stacked||key==='ref')&&(!selected||key===selected||key.split('-')[0]===selected)&&
    (!swap||sample===(gap>.015))
   if(!mesh.visible)continue
   const loc=mesh.position.copy(delta).multiplyScalar(gap)
   let scale=1
   if(sample&&engine&&gap<1){
    // The two enlarged demonstration engines seat at their true size.
    const seat=parts.find(m=>m.userData.key===key).userData
    scale=linear(seat.half.z/half.z,1,gap)
    loc.copy(seat.center).lerp(center,gap).addScaledVector(center,-scale).addScaledVector(delta,gap)
   }
   mesh.scale.setScalar(scale)
   if(selected&&selected.includes('-'))pivot.copy(center).multiplyScalar(scale).add(loc)
   else if(key==='ref')pivot.set(0,0,150+76*gap)
   else if(sample&&engine)pivot.copy(center).multiplyScalar(scale).add(loc)
   else {
    const booster=+key[1]<4
    const shift=(booster?44:-44)+delta.x*gap
    pivot.set(shift,shift,booster?181:130)
    if(selected)pivot.z=(600-y-h/2)+pivot.x-pivot.y
   }
   loc.add(offset.copy(pivot).applyMatrix4(basis).sub(pivot))
   // At steep angles a narrow, isolated part can outgrow its original
   // silhouette. Allow room for its newly visible depth, retaining zoom.
   point.copy(center).multiplyScalar(scale).add(loc)
   if(key==='ref'){
    // A box overestimates the tip of the nose by the width of the fins.
    // Project the actual reference outline to keep the label registered.
    const vertices=mesh.geometry.attributes.position.array
    let peak=-Infinity
    for(let j=0;j<vertices.length;j+=3){
     peak=Math.max(peak,u.x*vertices[j]+u.y*vertices[j+1]+u.z*vertices[j+2])
    }
    top=loc.dot(u)+peak
   }
   const extent=(v,c)=>Math.abs(point.dot(v)-c)+scale*(
    Math.abs(v.x*half.x)+Math.abs(v.y*half.y)+Math.abs(v.z*half.z))
   fit=Math.max(fit,2.04*extent(r,targetX)/W,2.04*extent(u,targetY)/H)
  }
  const tilt=Math.min(1,Math.hypot(Math.sin((yaw+45)*Math.PI/360),Math.sin((pitch-35.26439)*Math.PI/360))*5)
  size=linear(size/unit,fit,tilt*tilt*(3-2*tilt))/zoom
  // Keep the scale note just above the reference even in a pole view.
  // All three lines share the same offset in the SVG's coordinate space.
  const last=host.querySelector('svg text:last-child')
  if(last&&top!==undefined){
   const scale=Math.min(W/view[2],H/view[3])*size
   const sx=view[0]+view[2]/2-(targetX+panX/unit)/scale
   const sy=view[1]+view[3]/2-(top-targetY+panY/unit)/scale
   host.style.setProperty('--stack-x',sx-Number(last.getAttribute('x'))+'px')
   host.style.setProperty('--stack-y',sy-Number(last.getAttribute('y'))-9+'px')
  }
  const target=r.clone().multiplyScalar(targetX+panX/unit).addScaledVector(u,targetY-panY/unit)
  camera.left=-size*W/2;camera.right=-camera.left
  camera.bottom=-size*H/2;camera.top=-camera.bottom
  camera.near=200;camera.far=2200
  camera.up.copy(u)
  camera.position.copy(target).addScaledVector(direction,1200)
  camera.lookAt(target)
  camera.updateProjectionMatrix()
 }
 return {material:finish(T),home,projected,start,fit,center(){panX=panY=0}}
}
