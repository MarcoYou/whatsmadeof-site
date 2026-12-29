import {createRequire} from 'node:module'
// Bake the inspectable parts into paths. Depth testing keeps the windows,
// wheels and door seams in paint order even when the outer panels intersect.
import {readFileSync,writeFileSync} from 'node:fs'
import vm from 'node:vm'
import {gzipSync,gunzipSync} from 'node:zlib'
import {projector,rebuildTeslas} from './tesla-exterior.mjs'
import {partMesh} from '../assets/sage/desk/solid-mesh.js'
const read=f=>readFileSync(new URL('../'+f,import.meta.url))
const write=(f,d)=>writeFileSync(new URL('../assets/sage/'+f,import.meta.url),d)
vm.runInThisContext(read('vendor/three-r147.js').toString())
const T=globalThis.THREE
const slug='automotive-tesla-model-s'
const data=JSON.parse(gunzipSync(Buffer.from(JSON.parse(read('assets/sage/solids/'+slug+'.json')).gzip,'base64')))
const meshes=data.map(row=>partMesh(T,row,new T.MeshBasicMaterial()))
const {project,faces,sheets,bake}=projector(T,meshes)
const round=x=>Math.round(x*100)/100
const shapes=[],frames=[[],[]],solo={},defs=''
const all=meshes.map((_,i)=>i)
const shape=s=>shapes.push(s)-1
const closed=bake(all,12)
// A small part fills the sheet when it is shown alone. Trace it finer, so that its edges stay straight.
const parts=all.map(i=>{
 const part=bake([i],6),fine=Math.round(420/Math.max(part.box[2],part.box[3]))
 return fine<8?part:{...bake([i],Math.min(48,fine)),box:part.box}
})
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
rebuildTeslas(T)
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
 await preview(closed,210,160,'desk/'+slug)
 const y='automotive-tesla-model-y'
 const base=JSON.parse(gunzipSync(Buffer.from(JSON.parse(read('assets/sage/solids/'+y+'.json')).gzip,'base64')))
 const ids=base.map(row=>sheets.push(faces(partMesh(T,row,new T.MeshBasicMaterial())))-1)
 await preview(bake(ids,5),210,160,'desk/'+y)
}finally{await browser.close()}
