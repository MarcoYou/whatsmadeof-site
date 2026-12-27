import {createRequire} from 'node:module'
// Bake the inspectable parts into paths. Depth testing keeps the windows,
// wheels and door seams in paint order even when the outer panels intersect.
import {readFileSync,writeFileSync} from 'node:fs'
import vm from 'node:vm'
import {gzipSync,gunzipSync} from 'node:zlib'
import {partMesh} from '../assets/sage/desk/solid-mesh.js'
const read=f=>readFileSync(new URL('../'+f,import.meta.url))
const write=(f,d)=>writeFileSync(new URL('../assets/sage/'+f,import.meta.url),d)
vm.runInThisContext(read('vendor/three-r147.js').toString())
const T=globalThis.THREE
const slug='automotive-tesla-model-s'
const data=JSON.parse(gunzipSync(Buffer.from(JSON.parse(read('assets/sage/solids/'+slug+'.json')).gzip,'base64')))
const meshes=data.map(row=>partMesh(T,row,new T.MeshBasicMaterial()))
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
  const brightness=Math.round(16*(.53+.58*Math.max(0,light.dot(normal))+.14*Math.max(0,eye.dot(normal))))/16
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
 const body={}
 for(const {id,hex,edges} of colors.slice(1)){
  const path=contours(edges,W,res,x0,y0)
  if(!path)continue
  body[id]=(body[id]||'')+'<path fill="#'+hex+'" stroke="#'+hex+'" stroke-width=".39" stroke-linejoin="round" d="'+path+'"/>'
 }
 return {body,box:[x0,y0,x1-x0,y1-y0].map(round)}
}
const shapes=[],frames=[[],[]],solo={},defs=''
const all=meshes.map((_,i)=>i)
const shape=s=>shapes.push(s)-1
const closed=bake(all,12)
const parts=all.map(i=>bake([i],6))
for(let k=0;k<9;k++){
 const ids=all.filter(i=>data[i][0].startsWith('L'+k+'-'))
 const group=bake(ids,8)
 for(const i of ids){
  const [key,[x,y,z]]=data[i],{body,box}=parts[i]
  const [dx,dy]=project(-x,y,z).map(round)
  if(!body[i])throw Error('Missing projection '+key)
  const idx=shape(body[i])
  solo[key]=[key,idx,dx,dy,...box]
  frames[0].push([key,group.body[i]===body[i]?idx:shape(group.body[i]||''),dx,dy,...box])
  if(closed.body[i])frames[1].push([key,shape(closed.body[i]),0,0,...box])
 }
}
const json=JSON.stringify({shapes,defs,frames,solo})
const doc=JSON.stringify({gzip:gzipSync(json,{level:9}).toString('base64')})
write('models/'+slug+'.json',doc)
console.log('Projected',frames.map(f=>f.length),doc.length)
// The closed cars in the picker show the same orientation and scale.
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch()
try{
 const page=await browser.newPage()
 async function preview(art,width,height,name){
  const xml='<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'" viewBox="'+art.box.join(' ')+'">'+Object.values(art.body).join('')+'</svg>'
  const enc=await page.evaluate(async xml=>{
   const im=new Image(),c=document.createElement('canvas')
   im.src=URL.createObjectURL(new Blob([xml],{type:'image/svg+xml'}))
   await im.decode();c.width=im.naturalWidth;c.height=im.naturalHeight
   c.getContext('2d').drawImage(im,0,0)
   return c.toDataURL('image/webp',.95).split(',')[1]
  },xml)
  write(name+'.webp',Buffer.from(enc,'base64'))
 }
 await preview(closed,880,680,'supply/thumbs/'+slug)
 await preview(closed,210,160,'desk/'+slug)
 const y='automotive-tesla-model-y'
 const base=JSON.parse(gunzipSync(Buffer.from(JSON.parse(read('assets/sage/solids/'+y+'.json')).gzip,'base64')))
 const ids=base.map(row=>sheets.push(faces(partMesh(T,row,new T.MeshBasicMaterial())))-1)
 await preview(bake(ids,5),210,160,'desk/'+y)
}finally{await browser.close()}
