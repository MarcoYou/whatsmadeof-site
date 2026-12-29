// Straight look at a handset, to lay beside a repair photo of the same size.
// node _tools/phone-plan.mjs <model> <out.png> [left out keys] [front]
// Example: node _tools/phone-plan.mjs galaxy-s26 /tmp/s26.png L0-0
// One millimetre is 14 pixels. "front" looks from the display side.
import {createRequire} from 'node:module'
import {layouts,phoneDrawing} from '../assets/sage/desk/phone-geometry.js'
const {chromium}=createRequire(import.meta.url)('playwright')
const [id,out,skip='',side='']=process.argv.slice(2)
if(!layouts[id]||!out)throw Error('usage: phone-plan.mjs <model> <out.png> [keys] [front]')
const [w,h]=layouts[id].size,mm=14,front=side==='front',hidden=new Set(skip.split(',')),faces=[]
for(const [key,,...rows] of phoneDrawing(id).solidRows){
 if(hidden.has(key))continue
 for(const [kind,paint,...v] of rows){
  const line=kind==='l',p=[]
  for(let i=line?1:0;i<v.length;i+=3)p.push([front?w-v[i]:v[i],v[i+1],v[i+2]])
  const z=p.map(q=>q[2])
  // Upright walls have no area from here.
  if(line||Math.max(...z)-Math.min(...z)<.02)faces.push({z:z.reduce((a,b)=>a+b)/z.length,line,paint,p,r:v[0]})
 }
}
faces.sort((a,b)=>front?b.z-a.z:a.z-b.z)
const W=Math.round(w*mm),H=Math.round(h*mm),at=p=>p.map(([x,y])=>(x*mm).toFixed(1)+','+(y*mm).toFixed(1)).join(' ')
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" style="display:block;background:#555">${faces.map(f=>f.line?
 `<polyline points="${at(f.p)}" fill="none" stroke="${f.paint}" stroke-width="${2*f.r*mm}"/>`:
 `<polygon points="${at(f.p)}" fill="${f.paint}" stroke="${f.paint}" stroke-width=".6"/>`).join('')}</svg>`
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']})
try{
 const page=await browser.newPage({viewport:{width:W,height:H}})
 await page.setContent('<body style="margin:0">'+svg)
 await page.screenshot({path:out})
}finally{await browser.close()}
