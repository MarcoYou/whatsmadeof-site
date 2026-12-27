// Restore panels intentionally removed in the instructional cutaways. Leave
// both source frames, isolated part art and original keys intact. Units and
// projection are those of the corresponding PAGE.draw and its solid rows.
import {readFileSync,writeFileSync} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
const file=slug=>new URL('../assets/sage/models/'+slug+'.json',import.meta.url)
const rgb=(color,k)=>'#'+color.slice(1).match(/../g).map(v=>Math.min(255,Math.round(parseInt(v,16)*k)).toString(16).padStart(2,'0')).join('')
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const pin=(x,y)=>`<circle cx="${x}" cy="${y}" r="1.45" fill="#485563" stroke="#dfebf2" stroke-width=".55"/>`
const u=Math.sqrt(.75)
function project(slug,build){
 const raw=JSON.parse(readFileSync(file(slug)))
 const art=raw.gzip?JSON.parse(gunzipSync(Buffer.from(raw.gzip,'base64'))):raw
 const [open,closed]=art.frames
 const source=art.shapes.findIndex(s=>s.startsWith('<g data-skin'))
 if(source>=0)art.shapes.length=source
 for(const key of ['cutPlane','panelOffsets','outerMesh'])delete art[key]
 art.exterior=closed.slice()
 const mesh=new Map()
 function panel(id,x,y,z,w,d,h,c,finish={}){
  const origin=['ai-switchgear','ai-ccl','ai-bbu'].includes(slug)?309:360
  const p=(a,b,t)=>[origin+u*(a-b),600+.5*(a+b)-t]
  const face=(m,origin,W,H,tone,label)=>`<g transform="matrix(${m} ${origin.join(' ')})"><rect width="${W}" height="${H}" fill="${tone}" stroke="#26303e" stroke-opacity=".52" stroke-width=".6"/>${label||''}</g>`
  const body=face('.866025 .5 0 1',p(x,y+d,z+h),w,h,rgb(c,.87),finish.front)+
    face('-.866025 .5 0 1',p(x+w,y,z+h),d,h,rgb(c,.71),finish.right)+
    face('.866025 .5 -.866025 .5',p(x,y,z+h),w,d,rgb(c,1.06),finish.top)
  const i=art.shapes.push('<g data-skin="">'+body+'</g>')-1
  art.exterior.push([id,i,0,0,p(x,y+d,z)[0]-1,p(x,y,z+h)[1]-1,u*(w+d)+2,.5*(w+d)+h+2])
  // Its original 3D lid is already complete.
  if(slug==='automotive-pack'&&id==='L1-2')return
  if(!mesh.has(id))mesh.set(id,[id,[0,0,0]])
  mesh.get(id).push(['b',c,x,y,z,w,d,h])
 }
 build({art,open,closed,panel})
 if(mesh.size)art.outerMesh=[...mesh.values()]
 const ids=new Set(open.map(r=>r[0]))
 for(const [key,i] of art.exterior)assert(ids.has(key)&&art.shapes[i],slug+' '+key)
 writeFileSync(file(slug),JSON.stringify({gzip:gzipSync(JSON.stringify(art),{level:9}).toString('base64')}))
 console.log(slug,art.exterior.length)
}
// Re-seat the original cabinet door and right wall. Both were drawn off
// their hinges at floor level. The solid viewer applies the same offsets.
project('ai-cdu',({art,closed})=>{
 const offsets={'L7-1':[970/6,0,95/6],'L7-0':[0,1635/6,95/6]}
 art.panelOffsets=offsets
 art.exterior=closed.filter(r=>!offsets[r[0]])
 for(const [key,[x,y,z]] of Object.entries(offsets)){
  for(const [k,i,,, ...box] of closed)if(k===key)art.exterior.push([k,i,(x-y)*u,(x+y)/2-z,...box])
 }
})
// The detailed source already carries full covers in its spread.
project('ai-enterprise-ssd',({art,closed,open})=>{
  const layer='L6',section=76
  const lid=([id])=>id.startsWith(layer+'-')
  art.cutPlane=[layer,section]
  art.exterior=closed.filter(r=>!lid(r))
  for(const [key,i,,, ...box] of open.filter(lid)){
   // The SSD fasteners are raised a further 24 units on the exploded sheet.
   art.exterior.push([key,i,0,key==='L6-1'?24:0,...box])
  }
})
const louvres=(x,y,w,n,h=12)=>`<g fill="#364552" stroke="#ffffff8c" stroke-width=".7">`+
 repeat(n,i=>`<rect x="${x+i*5}" y="${y}" rx="1.5" width="${w}" height="${h}"/>`)+'</g>'
// Close the two inspection sides of the rack chassis. Ports and drive
// fronts stay exposed and selectable through their own original groups.
for(const [slug,w,d,h,front,lid] of [
 ['ai-server',270,358,71,false,false],['ai-storage',314,246,65,false,false],
 ['ai-switch',342,211,50,false,true],['ai-psu',144,315,64,true,true],
 ['renewable-inverter',235,286,64,true,true],['automotive-pack',322,210,54,true,false]
]){
 project(slug,({art,closed,panel})=>{
  const pack=slug==='automotive-pack',group='L0-0',silver=pack?'#acb7c6':'#8595a6'
  const wall=(len,vent)=>pin(5,5)+pin(len-5,5)+pin(5,h-11)+pin(len-5,h-11)+
   (vent?louvres(16,12,3,Math.floor((len-30)/5),h-30):
   repeat(Math.floor(len/25),i=>pin(i*25+12,(h-6)/2)))
  const roof=closed.filter(r=>['ai-server','ai-storage'].includes(slug)&&r[0]===closed.at(-1)[0])
  if(pack||roof.length)art.exterior=closed.filter(r=>!roof.includes(r)&&(!pack||r[0]!=='L1-2'))
  panel(group,w-4,0,6,4,d,h-6,silver,{right:wall(d,!pack)})
  if(front)panel(group,0,d-4,6,w,4,h-6,silver,{front:wall(w,!pack)})
  if(lid||pack){
   const top=pin(6,6)+pin(w-6,6)+pin(6,d-6)+pin(w-6,d-6)+
    (pack?repeat(7,i=>`<rect x="${15+i*42}" y="15" width="36" height="180" rx="5" fill="#9aa9ba" stroke="#798693"/><rect x="${17+i*42}" y="17" width="32" height="176" rx="4" fill="#d2dae3" stroke="#f7f9fc"/><rect x="${21+i*42}" y="20" width="24" height="170" rx="3" fill="#b3bfcd" stroke="#738196"/>`):
    repeat(3,i=>louvres(19,21+i*27,3,Math.floor((w-36)/5),20)))
   panel(pack?'L1-2':group,0,0,h,w,d,pack?6:4,silver,{top})
  }
  art.exterior.push(...roof)
 })
}
// Reuse the rear corrugations and repeat the vertical locking bars on the doors.
project('port-container',({art,closed,panel})=>{
 const side='L1-0',post='L1-1',blue='#456782',grey='#a8b3bc'
 art.exterior=closed.filter(r=>r[0].startsWith('L0-'))
 panel(side,0,117,16,310,6,117,blue)
 for(let i=0;i<24;i++)panel(side,5+12.5*i,123,16,7,4,117,blue)
 panel(side,0,0,16,4,117,117,blue)
 for(let j=0;j<2;j++){
  const start=7+57*j
  panel(side,304,start,16,4,56,117,blue)
  for(let i=0;i<5;i++)panel(side,308,start+4,20+22*i,1,48,18,blue)
  for(const y of [start+12,start+43]){
   panel(post,309,y,17,2,2,115,grey)
   for(const z of [21,65,124])panel(post,311,y-2,z,1,6,3,grey)
   panel(post,311,y-5,49,1,13,2,grey)
  }
 }
 art.exterior.push(...closed.filter(r=>r[0].startsWith('L1-')&&r[0]!==side))
})
// Door-side gear stays visible. Replace the near-side section of the
// cabinet and the clipped upper vent cover, retaining the original keys.
project('ai-switchgear',({art,open,closed,panel})=>{
 const roof=([id])=>id.startsWith('L7-')
 art.exterior=closed.filter(row=>!roof(row))
 for(const [x,w,id,top] of [[5,144,'L1-0',222],[149,86,'L2-0',222],[235,62,'L6-0',222]]){
  const h=top-9
  const front=pin(5,5)+pin(w-5,5)+pin(5,h-5)+pin(w-5,h-5)+
   repeat(2,i=>louvres(10,18+i*(h-48),2.6,Math.floor((w-20)/5),11))
  panel(id,x,106.6,9,w,1.4,h,'#ced3d7',{front})
  if(x<235)panel('L7-2',x,105.6,top,w,2,39,'#c7cdd2',{front:pin(6,6)+pin(w-6,6)})
 }
 panel('L6-0',234.4,0,222,63,106.6,2,'#d6dce0',{top:louvres(8,28,3,10,34)+pin(5,5)+pin(58,100)})
 for(const [k,i,,, ...box] of open.filter(roof))art.exterior.push([k,i,0,0,...box])
})
// Flatten the peeled corner of the copper-clad laminate. Its original
// section is also the three-dimensional middle view. Keep each stratum
// selectable at the same interface height used in the source ZA stack.
project('ai-ccl',({art,panel})=>{
 art.exterior=[]
 const heights=[0,1.8,3.65,6.45,10.15,12.95,14.8,16.6]
 const colors=['#bd7953','#e2d4a6','#eee3be','#daca9e','#eee3be','#e2d4a6','#b77d63']
 colors.forEach((paint,i)=>panel('L'+i+'-0',0,0,heights[i],308,261.45,heights[i+1]-heights[i],paint))
 art.solidShell=true
})
// The two small BBU covers are lifted 9 units in the source spread.
// Close them over the wiring, keeping screw spacing and panel boundaries.
project('ai-bbu',({art,closed,panel})=>{
 const id='L7-0',t=.4
 art.exterior=closed.filter(row=>row[0]!==id)
 art.replacePanels=[id]
 panel(id,213,0,2,1.8,315,34.92,'#a4adb6',{right:louvres(65,5,2.8,46,20)})
 panel(id,0,0,36.92,214.8,49,1.1,'#bcc5ce',{top:
  repeat(6,i=>pin(8+39*i,6)+pin(8+39*i,42))})
 panel(id,0,49,36.92,19,127,1.1,'#b3bdc9',{top:pin(5,5)+pin(14,65)+pin(5,118)})
 panel(id,19,49,36.92,195.8,127,1.1,'#c1c7cc',{top:
  repeat(6,i=>repeat(4,j=>pin(4+i*32,8+j*33)))})
 panel(id,0,176,36.92,214.8,139,1.1,'#c1c7cc',{top:
  repeat(6,i=>repeat(5,j=>pin(22+i*32,12+j*28))+
   louvres((92+80.2*i)*t-4,123,1.5,2,11))})
})
