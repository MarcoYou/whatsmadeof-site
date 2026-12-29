// Merge the original drawing primitives into one pickable mesh per part.
// The drawing coordinates are Z-up. No geometry or material is shared
// across product visits, only the locally bundled Three.js module.
export function partMesh(T,[key,offset,...shapes],material){
 const positions=[],colors=[],color=new T.Color()
 const point=(x,y,z)=>{
  // SVG drawings use a left-handed basis. Convert to Three.js once.
  positions.push(-x,y,z)
  colors.push(color.r,color.g,color.b)
 }
 const tri=(a,b,c)=>{point(...a);point(...b);point(...c)}
 const quad=(a,b,c,d)=>{tri(a,b,c);tri(a,c,d)}
 const xyz=(v,i)=>[v[i],v[i+1],v[i+2]]
 const segments=shapes.length>1200?8:shapes.length>180?14:28
 function ring(fn,n=segments){
  let prev=fn(0)
  for(let i=1;i<=n;i++){
   const row=fn(i*2*Math.PI/n)
   quad(prev[0],row[0],row[1],prev[1])
   prev=row
  }
 }
 for(const [kind,paint,...v] of shapes){
  color.set(paint).convertSRGBToLinear()
  const [x,y,z,w,d,h]=v
  if(kind==='p'){
   for(let i=6;i<v.length;i+=3)tri(xyz(v,0),xyz(v,i-3),xyz(v,i))
  }else if(kind==='b'){
   const a=[x,y,z],b=[x+w,y,z],c=[x+w,y+d,z],e=[x,y+d,z]
   const A=[x,y,z+h],B=[x+w,y,z+h],C=[x+w,y+d,z+h],E=[x,y+d,z+h]
   quad(a,e,c,b);quad(A,B,C,E)
   quad(a,b,B,A);quad(b,c,C,B);quad(c,e,E,C);quad(e,a,A,E)
  }else if(kind==='c'){
   const low=[x,y,z],high=[x,y,z+h]
   let a=[x+w,y,z],b=[x+w,y,z+h]
   for(let i=1;i<=segments;i++){
    const t=i*2*Math.PI/segments,u=x+w*Math.cos(t),v=y+d*Math.sin(t)
    const A=[u,v,z],B=[u,v,z+h]
    tri(low,A,a);tri(high,b,B);quad(a,A,B,b)
    a=A;b=B
   }
  }else if(kind==='s'){
   const n=Math.min(segments,14),polar=(t,f)=>[x+w*Math.cos(t)*Math.cos(f),y+w*Math.sin(t)*Math.cos(f),z+w*Math.sin(f)]
   for(let j=0;j<n/2;j++){
    const f=j*2*Math.PI/n-Math.PI/2
    ring(t=>[polar(t,f),polar(t,f+2*Math.PI/n)],n)
   }
  }else if(kind==='l'){
   for(let i=4;i<v.length;i+=3){
    const a=new T.Vector3(...xyz(v,i-3)),b=new T.Vector3(...xyz(v,i))
    const dir=b.clone().sub(a).normalize()
    const u=new T.Vector3().crossVectors(dir,Math.abs(dir.z)>.9?new T.Vector3(1,0,0):new T.Vector3(0,0,1)).normalize()
    const normal=new T.Vector3().crossVectors(dir,u)
    ring(t=>{
     const r=u.clone().multiplyScalar(x*Math.cos(t)).addScaledVector(normal,x*Math.sin(t))
     return [a.clone().add(r).toArray(),b.clone().add(r).toArray()]
    },6)
   }
  }
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geometry.computeVertexNormals()
 geometry.computeBoundingBox()
 const mesh=new T.Mesh(geometry,material)
 const box=geometry.boundingBox
 // The Starship also names the piece itself (was) and where it stands in a view of its entry only.
 mesh.userData={key,was:offset[3]||key,alone:offset.slice(4),delta:new T.Vector3(-offset[0],offset[1],offset[2]),center:box.getCenter(new T.Vector3()),half:box.getSize(new T.Vector3()).multiplyScalar(.5)}
 return mesh
}
