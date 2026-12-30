// Final step after the product geometry and exterior passes. No model downloads
// or client-side renders are required to show a catalogue or home card.
import {readFileSync,writeFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {runInNewContext} from 'node:vm'
import {gunzipSync} from 'node:zlib'
import {bounds,exteriorRows,outlines,rocketDrawing} from '../assets/sage/desk/drawing.js'

const path=name=>new URL('../assets/sage/'+name,import.meta.url)
const read=name=>readFileSync(path(name),'utf8')
function model(slug){
 if(slug==='space-starship')return rocketDrawing(runInNewContext(read('rocket.js')+';sageRocketArt'))
 const art=JSON.parse(read('models/'+slug+'.json'))
 return art.gzip?JSON.parse(gunzipSync(Buffer.from(art.gzip,'base64'))):art
}
function projection(art){
 const rows=exteriorRows(art),shapes=outlines(art.shapes)
 const box=bounds(rows,.022)
 const pieces=rows.map(([,i,x,y])=>'<g transform="translate('+x+' '+y+')">'+shapes[i]+'</g>')
 return {box,body:'<defs>'+art.defs+'</defs>'+pieces.join('')}
}
// A process is a sequence. Each station uses its own closed product geometry.
export const stages=['battery-coater','battery-stacker','battery-ncm-pouch','battery-formation','automotive-pack']
function processArt(){
 const slots=[[5,32,354,256],[400,32,312,256],[750,24,302,262],[93,351,417,316],[550,351,430,316]]
 const chevron=(x,y)=>'<path transform="translate('+x+' '+y+')" d="M-12 -19L7 0L-12 19" stroke="#698477" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'
 const pictures=stages.map((slug,i)=>{
  const {box,body}=projection(model(slug)),[x,y,w,h]=slots[i]
  return '<svg x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" viewBox="'+box.join(' ')+'">'+
   body.replace(/(id="|url\(#|href="#)/g,'$1stage-'+i+'-')+'</svg>'
 })
 return {box:[0,0,1060,708],body:pictures.join('')+chevron(367,163)+chevron(735,163)+chevron(532,511)}
}
export async function thumbnail(page,art){
 const {box,body}=art?projection(art):processArt()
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
    const data=await thumbnail(page,slug==='battery-process'?null:model(slug))
    if(check){
     if(!readFileSync(file).equals(data))throw Error('Stale product preview')
    }else writeFileSync(file,data)
    count++
   }catch(e){throw Error(slug,{cause:e})}
  }
  console.log(check?'Verified':'Built',count,'previews')
 }finally{await browser.close()}
}
