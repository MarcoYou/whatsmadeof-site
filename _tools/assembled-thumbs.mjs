// Final step after the product geometry and exterior passes. No model downloads
// or client-side renders are required to show a catalogue or home card.
import {readFileSync,writeFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {runInNewContext} from 'node:vm'
import {gunzipSync} from 'node:zlib'
import {bounds,exteriorRows,outlines,rocketDrawing} from '../assets/sage/desk/drawing.js'
import {laminate,genset,reactor} from './illustrations/thumbnails.mjs'

const path=name=>new URL('../assets/sage/'+name,import.meta.url)
const read=name=>readFileSync(path(name),'utf8')
function model(slug){
 if(slug==='space-starship')return rocketDrawing(runInNewContext(read('rocket.js')+';sageRocketArt'))
 const art=JSON.parse(read('models/'+slug+'.json'))
 return art.gzip?JSON.parse(gunzipSync(Buffer.from(art.gzip,'base64'))):art
}
function projection(art,paint=(_,ink)=>ink){
 const rows=exteriorRows(art),shapes=outlines(art.shapes)
 const box=bounds(rows,.022)
 const pieces=rows.map(([key,i,x,y])=>'<g transform="translate('+x+' '+y+')">'+paint(key,shapes[i])+'</g>')
 return {box,body:'<defs>'+art.defs+'</defs>'+pieces.join('')}
}
// A process is a sequence. Each station uses its own closed product geometry.
export const stages=['battery-coater','battery-stacker','battery-ncm-pouch','battery-formation','automotive-pack']
function processArt(){
 // Follow a single belt from coating to pack assembly. Keep the turn
 // visible between the thin pouch and the taller formation fixture.
 const slots=[[186,151,353],[561,151,322],[917,151,302],[788,493,418],[230,493,438]]
 const points=slots.map(([x,y])=>[x,y+12])
 const line=points.join(' ')
 const belt=(dy,width,color)=>`<polyline transform="translate(0 ${dy})" points="${line}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round"/>`
 const links=belt(15,86,'#293641')+belt(8,92,'#a3b0be')+belt(0,88,'#40515b')+belt(0,81,'#e1e4e2')+belt(0,75,'#344452')
 const arrows=points.slice(1).map(([x,y],i)=>{
  const [a,b]=points[i],angle=Math.atan2(y-b,x-a)*180/Math.PI
  const t=i===2 ? .43 : .5
  return `<g transform="translate(${a+(x-a)*t} ${b+(y-b)*t}) rotate(${angle})"><path d="M-30 -32H0L32 0L0 32H-30L2 0Z" fill="#ffb957" stroke="#543b23" stroke-width="2"/></g>`
 }).join('')
 const pictures=stages.map((slug,i)=>{
  const {box,body}=projection(model(slug)),[cx,cy,width]=slots[i]
  return `<svg x="${cx-width/2}" y="${cy-width/2}" width="${width}" height="${width}" viewBox="${box.join(' ')}">`+
   body.replace(/(id="|url\(#|href="#)/g,'$1stage-'+i+'-')+'</svg>'
 })
 return {box:[0,0,1080,708],body:links+arrows+pictures.join('')}
}
const prints=new Map([['ai-ccl',laminate],['power-genset-engine',genset],['power-smr',reactor]])
export async function thumbnail(page,art,slug){
 const print=prints.get(slug)
 const {box,body}=print?print(art,projection):art?projection(art):processArt()
 const scale=800/Math.max(box[2],box[3])
 const [w,h]=box.slice(2).map(n=>Math.round(n*scale))
 if(!(w>0&&h>0))throw Error('Invalid image bounds')
 const markup='<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="'+w+'" height="'+h+'" viewBox="'+box.join(' ')+'">'+body+'</svg>'
 const encoded=await page.evaluate(async xml=>{
  const image=new Image(),canvas=document.createElement('canvas')
  image.src=URL.createObjectURL(new Blob([xml],{type:'image/svg+xml'}))
  try{
   await image.decode()
   canvas.width=image.naturalWidth
   canvas.height=image.naturalHeight
   const ctx=canvas.getContext('2d')
   ctx.drawImage(image,0,0)
   const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data
   if(!pixels.some((v,i)=>i%4===3&&v>88))throw Error('Empty product preview')
   return canvas.toDataURL('image/webp',.94).split(',')[1]
  }finally{URL.revokeObjectURL(image.src)}
 },markup)
 return Buffer.from(encoded,'base64')
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const {products}=JSON.parse(read('supply/index.js').replace(/^export default /,'').trim().replace(/;$/,''))
 const check=process.argv.includes('--check')
 const wanted=new Set(process.argv.slice(2).filter(s=>s!=='--check'))
 for(const s of wanted)if(!Object.hasOwn(products,s))throw Error('Unknown product '+s)
 // The two stages of Starship stand apart on their card: starship-thumb.mjs draws it.
 const own=new Set(['space-starship'])
 if([...wanted].some(s=>own.has(s)))throw Error('Use _tools/starship-thumb.mjs')
 if(stages.some(s=>wanted.has(s)))wanted.add('battery-process')
 const {chromium}=createRequire(import.meta.url)('playwright')
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']})
 let count=0
 try{
  const page=await browser.newPage()
  for(const slug of wanted.size?wanted:Object.keys(products)){
   if(own.has(slug))continue
   const file=path('supply/thumbs/'+slug+'.webp')
   try{
    const data=await thumbnail(page,slug==='battery-process'?null:model(slug),slug)
    if(check){
     if(!readFileSync(file).equals(data))throw Error('Stale product preview')
    }else writeFileSync(file,data)
    count++
   }catch(e){throw Error(slug,{cause:e})}
  }
  console.log(check?'Verified':'Built',count,'previews')
 }finally{await browser.close()}
}
