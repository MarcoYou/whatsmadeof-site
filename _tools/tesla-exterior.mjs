// Rebuild Sage's two assembled Tesla illustrations after the original
// native sheets and the solid parts. Run directly with node, or use
// project-sedan.mjs when regenerating the red Model S as well.
import {readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {runInThisContext} from 'node:vm'
import {gzipSync,gunzipSync} from 'node:zlib'
import {partMesh} from '../assets/sage/desk/solid-mesh.js'

// Depth-test triangles and trace each part and material separately. Both the
// original sedan sheet and the new exterior views use this same projection.
// tones: steps of light and shade. A long curved hull needs more than a car, or the steps show as patches.
// edge: width in pixels of the line that closes the gap between two colours. Without it the line is .39 units wide:
// 8 mm on a car, half a metre on a ship.
export function projector(T,meshes,{tones=16,edge}={}){
 const project=(x,y,z)=>[(-x-y)*Math.SQRT1_2,(-x+y-2*z)/Math.sqrt(6),(-x+y+z)/Math.sqrt(3)]
 const light=new T.Vector3(.15,.7,1).normalize()
 const eye=new T.Vector3(-1,1,1).normalize()
 function faces(mesh){
  const {position:p,normal:n,color:c}=mesh.geometry.attributes
  const normal=new T.Vector3()
  const out=[]
  for(let i=0;i<p.count;i+=3){
   const [a,b,d]=[i,i+1,i+2].map(j=>project(p.getX(j),p.getY(j),p.getZ(j)))
   normal.fromBufferAttribute(n,i)
   if(normal.dot(eye)<0)normal.negate()
   const brightness=Math.round(tones*(.53+.58*Math.max(0,light.dot(normal))+.14*Math.max(0,eye.dot(normal))))/tones
   const color=new T.Color().fromBufferAttribute(c,i).multiplyScalar(brightness).convertLinearToSRGB()
   out.push([a,b,d,color.getHexString()])
  }
  return out
 }
 const sheets=meshes.map(faces)
 // Remove subpixel steps from each closed boundary.
 function simplify(points,i,j,out){
  const [x,y]=points[i],dx=points[j][0]-x,dy=points[j][1]-y,len=dx*dx+dy*dy
  let limit=.91,split
  for(let k=i+1;k<j;k++){
   const px=points[k][0]-x,py=points[k][1]-y
   const t=len?Math.min(1,Math.max(0,(px*dx+py*dy)/len)):0
   const err=(px-t*dx)**2+(py-t*dy)**2
   if(err>limit){limit=err;split=k}
  }
  if(split){simplify(points,i,split,out);simplify(points,split,j,out)}
  else out.push(points[i])
 }
 function contours(edges,stride,res,x0,y0){
  let xml=''
  for(const [start] of edges){
   while(edges.has(start)){
    const poly=[]
    let v=start
    do{
     poly.push([v%stride,Math.floor(v/stride)])
     const next=edges.get(v)
     const here=v
     v=next.pop()
     if(!next.length)edges.delete(here)
    }while(v!==start)
    if(poly.length<7)continue
    poly.push(poly[0])
    const p=[]
    simplify(poly,0,poly.length-1,p)
    if(p.length>=3)xml+='M'+p.map(([x,y])=>round(x0+x/res)+' '+round(y0+y/res)).join('L')+'Z'
   }
  }
  return xml
 }
 const round=x=>Math.round(x*100)/100
 function bake(ids,res){
  let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity
  for(const id of ids)for(const [a,b,c] of sheets[id])for(const [x,y] of [a,b,c]){
   x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)
  }
  res=Math.min(res,Math.ceil(2450/Math.max(1,x1-x0,y1-y0)))
  x0-=.5;y0-=.5;x1+=.5;y1+=.5
  const W=Math.ceil((x1-x0)*res)+2,H=Math.ceil((y1-y0)*res)+2
  const depth=new Float32Array(W*H).fill(-Infinity),ink=new Uint32Array(W*H)
  const codes=new Map(),colors=[null]
  for(const id of ids)for(const [a,b,c,hex] of sheets[id]){
   const code=id+'#'+hex
   if(!codes.has(code)){codes.set(code,colors.length);colors.push({id,hex,edges:new Map()})}
   const fill=codes.get(code),ax=(a[0]-x0)*res,ay=(a[1]-y0)*res
   const bx=(b[0]-x0)*res,by=(b[1]-y0)*res,cx=(c[0]-x0)*res,cy=(c[1]-y0)*res
   const xL=Math.floor(Math.min(ax,bx,cx)),xR=Math.ceil(Math.max(ax,bx,cx))
   const yL=Math.floor(Math.min(ay,by,cy)),yR=Math.ceil(Math.max(ay,by,cy))
   const area=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay)
   if(Math.abs(area)<1e-6)continue
   for(let y=yL;y<=yR;y++)for(let x=xL;x<=xR;x++){
    const u=((x-ax)*(cy-ay)-(y-ay)*(cx-ax))/area
    if(u<0||u>1)continue
    const v=((y-ay)*(bx-ax)-(x-ax)*(by-ay))/area
    if(v<0||u+v>1)continue
    const z=a[2]+u*(b[2]-a[2])+v*(c[2]-a[2]),i=y*W+x
    if(z>=depth[i]-1e-5){depth[i]=z;ink[i]=fill}
   }
  }
  for(let i=W;i<ink.length-W;i++){
   const f=ink[i]
   if(!f)continue
   const edges=colors[f].edges
   function edge(a,b){if(edges.has(a))edges.get(a).push(b);else edges.set(a,[b])}
   if(ink[i-W]!==f)edge(i,i+1)
   if(ink[i+1]!==f)edge(i+1,i+W+1)
   if(ink[i+W]!==f)edge(i+W+1,i+W)
   if(ink[i-1]!==f)edge(i+W,i)
  }
  const body={},line=edge?String(Math.max(.01,Math.round(edge/res*1000)/1000)).replace(/^0/,''):'.39'
  for(const {id,hex,edges} of colors.slice(1)){
   const path=contours(edges,W,res,x0,y0)
   if(!path)continue
   body[id]=(body[id]||'')+'<path fill="#'+hex+'" stroke="#'+hex+'" stroke-width="'+line+'" stroke-linejoin="round" d="'+path+'"/>'
  }
  return {body,box:[x0,y0,x1-x0,y1-y0].map(round)}
 }
 return {project,faces,sheets,bake}
}
const round=x=>Math.round(x*100)/100
const vertices=shape=>Array.from({length:(shape.length-2)/3},(_,i)=>shape.slice(2+i*3,5+i*3))

// The source cutaway uses disconnected paint skins. Add the inner returns
// of both wheel arches and the joints between glass and painted panels.
// Derive contact points from each solid so the low fastback and taller Y
// retain their own silhouette, wheelbase and ride height in all cameras.
function finishPanels(data,donor,sedan){
 const part=(layer,source=data)=>source.find(([key])=>key==='L8-'+layer).slice(2)
 const fender=part(1),glass=part(2),doors=part(0)
 const additions=new Map()
 const add=(layer,kind,color,pts,radius)=>{
  if(!additions.has(layer))additions.set(layer,['L8-'+layer,[0,0,0]])
  additions.get(layer).push([kind,color,...(radius?[radius]:[]),...pts.flat().map(round)])
 }
 const panel=(layer,color,pts)=>add(layer,'p',color,pts)
 const trim=(layer,color,w,pts)=>add(layer,'l',color,pts,w)
 const edge=sedan?'#6d101e':'#6c747e',gasket=sedan?'#111925':'#333942'
 const hood=fender.slice(0,56).map(vertices),roof=glass.slice(0,126).map(vertices)
 if(hood.length!==56||roof.length!==126||!fender[328])throw Error('Tesla shell topology changed')
 // The rear glazing and sunroof are separated by narrow rubber gaskets.
 for(const start of [42,90]){
  const row=roof.slice(start,start+6)
  trim(2,gasket,.29,[row[0][1],...row.map(p=>p[2])])
 }
 const source=part(0,donor)
 const points=source.flatMap((p,i)=>p[0]==='p'&&p[1]==='#d3d9df'
  ?vertices(p).map((pt,j)=>[pt,vertices(doors[i])[j]]):[])
 function doorEdge(samples){
  return samples.map(([s,z])=>{
   const y=(1512-s)/20,h=z/20
   const err=([[x,a,b]])=>x>0?(y-a)**2+(h-b)**2:Infinity
   const [,pt]=points.reduce((p,q)=>err(p)<err(q)?p:q)
   return [pt[0]+.22,pt[1],pt[2]]
  })
 }
 // Reference stations in mm along the donor sheet's side seam.
 const seams=[
  [[545,1017],[522,991],[514,957],[498,866],[490,761],[490,657],[498,501],[514,370],[532,245]],
  [[1771,1082],[1740,1022],[1719,944],[1703,892],[1693,788],[1682,683],[1672,566],[1669,436],[1680,357],[1693,274]],
  [[2715,1150],[2757,1127],[2785,1080],[2783,1048],[2770,1009],[2744,913],[2731,845],[2712,780]]
 ].map(doorEdge)
 for(const sign of [1,-1]){
  const side=([x,y,z])=>[sign*x,y,z]
  for(const seam of seams)trim(0,edge,.16,seam.map(side))
  const lip=Array.from({length:7},(_,k)=>hood[k*8+7])
  trim(1,edge,.14,[lip[0][3],...lip.map(p=>p[2])].map(side))
  const rail=Array.from({length:21},(_,k)=>roof[k*6+5])
  trim(2,gasket,.27,[rail[0][3],...rail.map(p=>p[2])].map(side))
  for(const start of [307,318]){
   const row=fender.slice(start,start+11).map(vertices)
   const arch=[row[0][3],...row.map(p=>p[0])].map(side)
   const liner=arch.map(([x,y,z])=>[sign*31,y,z])
   // Return the inner wheelhouse around the base of the A/C pillars.
   const center=sedan?(start===307?74.45:-73.55):(start===307?75.6:-68.9)
   const inside=arch.map(([x,y,z])=>[x-sign*.45,center+(y-center)*.918,17.5+(z-17.5)*.918])
   for(let k=1;k<arch.length;k++){
    panel(1,'#25272c',[arch[k-1],arch[k],inside[k],inside[k-1]])
    panel(1,'#1e2226',[inside[k-1],inside[k],liner[k],liner[k-1]])
   }
   panel(1,'#181b1f',liner)
   trim(1,'#292c30',.17,arch)
  }
 }
 // On the source sheet the underside of the opposite window was visible.
 // Restore its outer tint and window divisions for views from the rear.
 for(const shape of glass.slice(158)){
  const pts=vertices(shape).map(([x,y,z])=>[-x-.08,y,z])
  panel(2,shape[1],pts)
 }
 const paint=sedan?'#bc1127':'#d3d9df'
 for(const sign of [-1,1]){
  const side=pts=>pts.map(([x,y,z])=>[sign*x,y,z])
  // Lower glazing seal follows the different beltline of each vehicle.
  const seal=sedan?[[40.7,42.3,42.6],[41.7,29.1,43.6],[42.3,16,44.9],[42.4,0,46.2],[42.1,-12.4,46.8],[41.1,-26.3,47.6],[39.7,-39.6,48.3],[38.9,-46.2,48.8],[37,-59.3,48.2],[35.9,-65.7,48],[34.7,-72.2,48.5],[32.8,-78.6,49.6]]
   :[[39.7,48,50.9],[40.6,35.2,51.4],[41.2,19.5,52.2],[41.4,3.1,53.1],[41,-9,53.8],[40.1,-22.6,54.7],[38.7,-35.4,55.5],[37,-48.3,56.6],[35,-61.1,57.6],[33.8,-67.5,59.2]]
  trim(2,gasket,.35,side(seal.map(([x,y,z])=>[x+1,y,z])))
  // Painted cowl corner between hood, windscreen and fender.
  const outer=hood[55][2],corner=roof[5][3]
  const joint=sedan?[[39.5,47.2,42.9],[41.4,42.6,42.6]]:[[38.5,53.5,52],[40.4,48.4,50.9]]
  panel(1,paint,side([corner,outer,...joint]))
  // Seal the rear window point where the quarter meets the roof rail.
  if(sedan){
   panel(1,paint,side([[36,-72,49.1],[34,-80,49.7],[36.8,-80,46.7],[39,-72,45.7]]))
   panel(3,paint,side([[42,107.6,24],[44.3,105.4,25],[45,104.5,18.7],[41.6,109.4,18.9]]))
  }else{
   panel(2,gasket,side([[42.9,-17,54.6],[42.9,-12.8,54.5],[42.8,-12.9,57.5],[42.8,-17,57.6]]))
  }
 }
 // Source harness ends at an exposed charging socket. Its painted access
 // door closes over the connector and is removed with the outer quarter.
 const hatch=sedan?[[44.2,-94.1,40.8],[43.8,-99.8,40.8],[44.2,-100.7,38.1],[44.8,-94,38.1]]
  :[[43,-89.1,50.9],[42.8,-94,50.9],[43,-95,46.1],[43.6,-89,46.1]]
 const inner=hatch.map(([x,y,z],i)=>[x-4.8,y+(!i||i===3?6:-6),z+(i<=1?3:-3)])
 panel(1,paint,hatch)
 for(let k=0;k<4;k++)panel(1,paint,[hatch[k],hatch[(k+1)%4],inner[(k+1)%4],inner[k]])
 trim(1,edge,.075,[...hatch,hatch[0]])
 if(!sedan){
  // The donor omitted the middle of the hatch behind the rear light bar.
  // Shared section profiles form a closed lip and a single continuous lens.
  const band=(layer,color,a,b)=>{
   for(let i=1;i<a.length;i++)panel(layer,color,[a[i-1],a[i],b[i],b[i-1]])
  }
  const arc=(w,depth,z,droop=0,bend=6.2)=>[-1,-.82,-.57,-.29,0,.29,.57,.82,1]
    .map(t=>[w*t,depth+bend*t*t,z-droop*t*t])
  const lip=arc(29.6,-117.1,61.4,5.6,9.8)
  const high=arc(31,-117.9,55.5,1,8.6),low=arc(31,-117.3,50,1,8.4)
  band(4,paint,arc(28,-112.6,61.3,2.7,6.8),lip)
  band(4,paint,lip,high)
  band(4,'#34363d',high,low)
  band(4,paint,low,arc(31,-117.4,42,0,7.4))
  band(4,paint,arc(31,-117.4,42,0,7.4),arc(29,-117.4,30.25,0,5.8))
  trim(5,'#ac313a',.37,arc(31,-118.2,53.8,.8,8.4))
  band(4,'#454950',arc(12,-118.2,44,0,.5),arc(12,-118.2,36,0,.5))
  band(4,'#d7dce2',arc(10.6,-118.4,43,0,.5),arc(10.6,-118.4,37,0,.5))
  for(const sign of [-1,1]){
   const side=pts=>pts.map(([x,y,z])=>[x*sign,y,z])
   panel(5,'#39333a',side([[30.9,-109.3,54.5],[34.9,-106.6,54],[35,-106.6,47.2],[30.9,-109.3,49.1]]))
   trim(5,'#cb343d',.55,side([[26,-112.5,53.2],[31,-110,53],[35,-107,52.8],[36.6,-102.5,52.5],[37,-99,52.3]]))
   const pad=side([[22,-116.8,29.5],[30,-115.3,29],[34,-111,23],[30,-115,15],[22,-116.8,18]])
   const back=pad.map(([x,y,z])=>[x,y+4,z])
   panel(3,'#404348',pad)
   for(let k=0;k<5;k++)panel(3,'#42444a',[pad[k],pad[(k+1)%5],back[(k+1)%5],back[k]])
   trim(3,'#b52e38',.4,side([[24.2,-116.8,26.7],[29.2,-116,26.1],[31,-114.8,25]]))
  }
 }
 return Array.from(additions.values())
}

// Intersect the painted panels with the vehicle's centre plane. Meshes
// were mirrored once by partMesh, so the retained half has Three.js x>=0.
// Work in projected space using the inverse orthonormal basis. This also
// cuts triangles that cross the plane, leaving a straight cut on the hood.
function cut([a,b,c,ink]){
 const side=([x,y,z])=>x/Math.sqrt(2)+y/Math.sqrt(6)+z/Math.sqrt(3)
 const polygon=[]
 let p=c,d=side(c)
 for(const q of [a,b,c]){
  const t=side(q)
  if((t>1e-6)!==(d>1e-6))polygon.push(p.map((v,i)=>v+(q[i]-v)*d/(d-t)))
  if(t<=1e-6)polygon.push(q)
  p=q;d=t
 }
 return polygon.slice(2).map((pt,i)=>[polygon[0],polygon[i+1],pt,ink])
}

function illustrate(T,art,solid,donor,sedan){
 // Both original frames and the solo lookup keep their existing indices.
 // Remove only the appended paths on a subsequent run.
 const existing=[...art.frames.flat(),...Object.values(art.solo||{})]
 const count=1+Math.max(...existing.map(row=>row[1]))
 if(count!==art.shapes.length&&!art.exterior)throw Error('Unreferenced native drawing data')
 art.shapes.length=count
 art.outerMesh=finishPanels(solid,donor,sedan)
 const data=solid.map(([key,offset,...ps])=>[key,offset,...ps,...(art.outerMesh.find(r=>r[0]===key)?.slice(2)||[])])
 const material=new T.MeshBasicMaterial()
 const meshes=data.map(row=>partMesh(T,row,material))
 const {sheets,bake}=projector(T,meshes)
 const all=data.map((_,i)=>i)
 // The original Model Y sheet uses OX=309 OY=600 and a unit vertical axis.
 // The S was authored directly in the orthonormal projection used by bake.
 const scale=sedan?1:Math.sqrt(1.5),ox=sedan?0:309,oy=sedan?0:600
 function frame(){
  const {body}=bake(all,12)
  const rows=[]
  for(const [i,xml] of Object.entries(body)){
   const key=data[i][0]
   let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity
   for(const [a,b,c] of sheets[i])for(const [x,y] of [a,b,c]){
    left=Math.min(left,x);right=Math.max(right,x)
    top=Math.min(top,y);bottom=Math.max(bottom,y)
   }
   const shape=sedan?xml:'<g transform="translate(309 600) scale('+scale+')">'+xml+'</g>'
   const box=[ox+(left-.5)*scale,oy+(top-.5)*scale,(right-left+1)*scale,(bottom-top+1)*scale]
   rows.push([key,art.shapes.push(shape)-1,0,0,...box.map(round)])
  }
  return rows
 }
 art.exterior=frame()
 if(sedan){
  for(const i of all)if(data[i][0].startsWith('L8-'))sheets[i]=sheets[i].flatMap(cut)
  art.partial=frame()
 }
 for(const mesh of meshes)mesh.geometry.dispose()
 material.dispose()
 return art
}

export function rebuildTeslas(T){
 const path=(kind,k)=>new URL('../assets/sage/'+kind+'/automotive-tesla-model-'+k+'.json',import.meta.url)
 const load=(kind,k)=>JSON.parse(gunzipSync(Buffer.from(JSON.parse(readFileSync(path(kind,k))).gzip,'base64')))
 const donor=load('solids','y')
 for(const k of ['y','s']){
  const model=illustrate(T,load('models',k),load('solids',k),donor,k==='s')
  const doc=JSON.stringify({gzip:gzipSync(JSON.stringify(model),{level:9}).toString('base64')})
  writeFileSync(path('models',k),doc)
  console.log('Model '+k.toUpperCase(),model.exterior.length,'closed and',(model.partial||model.frames[1]).length,'cutaway paths,',doc.length,'bytes')
 }
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 runInThisContext(readFileSync(new URL('../vendor/three-r147.js',import.meta.url),'utf8'))
 rebuildTeslas(globalThis.THREE)
}
