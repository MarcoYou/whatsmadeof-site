// Phone drawings use millimetres, with the continuous inner display at z=0.
// Fold both rigid leaves about the inside of that display. Positive z is the
// camera / cover side. A small clearance keeps the two screens from crossing.
const pivotZ=-.24
export function phoneHinge({hinge,size:[width,height,depth],finish}){
 const axis=hinge==='horizontal'?1:0
 return {axis,mid:(axis?height:width)/2,span:axis?width:height,depth,finish}
}

// Cut through the shared OLED, glass and hinge *before* triangulation.
// Keep the original part ids and disassembly offsets on both leaves.
export function splitLeaves([key,delta,...shapes],{axis,mid}){
 const halves=[[key,delta],[key,delta]]
 for(const shape of shapes){
  const line=shape[0]==='l',start=line?3:2
  let lo=Infinity,hi=-Infinity
  for(let i=start+axis;i<shape.length;i+=3){
   lo=Math.min(lo,shape[i]);hi=Math.max(hi,shape[i])
  }
  if(lo>=mid||hi<=mid){
   halves[lo>=mid?1:0].push(shape)
   continue
  }
  // Phone solids are convex faces and wire segments. Put an intersection
  // on the pivot in each path, without connecting disjoint wire segments.
  const cuts=[shape.slice(0,start),shape.slice(0,start)]
  let a=line?start:shape.length-3
  for(let b=start;b<shape.length;b+=3){
   const u=shape[a+axis]-mid,v=shape[b+axis]-mid
   if(u*v<0){
    const at=k=>shape[a+k]+(shape[b+k]-shape[a+k])*u/(u-v)
    const p=[at(0),at(1),at(2)]
    for(const cut of cuts)cut.push(...p)
   }
   if(v<=0)cuts[0].push(...shape.slice(b,b+3))
   if(v>=0)cuts[1].push(...shape.slice(b,b+3))
   a=b
  }
  for(let i=0;i<2;i++)halves[i].push(cuts[i])
 }
 return halves
}

// Three's drawing axes are (-x,y,z). Both hinges fold screen-to-screen.
// mesh.position cancels the translation of the pivot caused by rotation.
export function articulate(mesh,{axis,mid},angle){
 const a=(axis?-1:1)*mesh.userData.leaf*angle*Math.PI/360
 const p=axis?mid:-mid,c=Math.cos(a),s=Math.sin(a)
 mesh.rotation.set(axis?-a:0,axis?0:a,0)
 const offset=p*(1-c)-pivotZ*s
 mesh.position.set(axis?0:offset,axis?offset:0,pivotZ*(1-c)+p*s)
}

// The exposed spine bridges the opening between the metal rails. Its arc
// grows with the fold angle and stays tangent to the outside of each leaf.
export function spine(T,{axis,mid,span,depth,finish},material){
 const n=32,r=depth-pivotZ-.34
 const points=new T.BufferAttribute(new Float32Array((2*n+4)*3),3)
 const geometry=new T.BufferGeometry(),indices=[],colors=[]
 const paint=new T.Color(finish[0]).convertSRGBToLinear()
 for(let j=0;j<=n;j++){
  const k=2*j
  for(let i=0;i<2;i++)colors.push(...paint.toArray())
  if(j<n)indices.push(k,k+1,k+2,k+1,k+3,k+2,2*n+2,k,k+2,2*n+3,k+3,k+1)
 }
 colors.push(...paint.toArray(),...paint.toArray())
 geometry.setIndex(indices)
 geometry.setAttribute('position',points)
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const mesh=new T.Mesh(geometry,material)
 mesh.userData.key='L0-1'
 mesh.visible=false
 function pair(j,delta,z){
  const p=mid+delta
  for(let i=0;i<2;i++){
   const d=i?span-.8:.8
   points.setXYZ(2*j+i,axis?-d:-p,axis?p:d,z)
  }
 }
 pair(n+1,0,pivotZ)
 let last=0
 function bend(angle){
  mesh.visible=angle>0
  if(!angle||angle===last)return
  last=angle
  for(let j=0;j<=n;j++){
   const a=(j/n-.5)*angle*Math.PI/180
   pair(j,r*Math.sin(a),pivotZ+r*Math.cos(a))
  }
  points.needsUpdate=true
  geometry.computeVertexNormals()
  geometry.computeBoundingSphere()
 }
 return {mesh,bend}
}
