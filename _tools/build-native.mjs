// Rebuild the native projections from the published source geometry.
// Run assembled-thumbs.mjs only after the exterior passes (see README).
// Run cell-models.mjs first. Then run this script with Node, Playwright,
// Chromium and a full checkout, or supply a clean source models directory.
import {stages} from './assembled-thumbs.mjs'
import {nativeProducts} from './native-products.mjs'
import fs from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {createRequire} from 'node:module'
import {join} from 'node:path'
import {surfaces} from './native-surfaces.mjs'
import {chipModels,enhanceChips} from './native-memory.mjs'
import {enhance} from './native-equipment.mjs'
const {chromium}=createRequire(import.meta.url)('playwright')
const cwd=fileURLToPath(new URL('../',import.meta.url)),assets=join(cwd,'assets/sage')
const original='07415f8b658ce5c904441aaa0c6eb9ea7eddd72d'
const source=process.argv[2]
const wanted=new Set(process.argv.slice(3))
const read=path=>fs.readFileSync(join(assets,path),'utf8')
const write=(path,file)=>fs.writeFileSync(join(assets,path),file)
const {products}=JSON.parse(read('supply/index.js').replace(/^export default /,'').trim().replace(/;$/,''))
// Four of the earlier detailed drawings used the open bounds for some
// closed fragments. Only refresh their closed bounds, leaving the SVG intact.
const reframe=new Set(['power-transformer-large','semiconductor-cowos','semiconductor-hbm','semiconductor-hbm4'])
function baseModel(slug){
 const p=slug+'.json'
 const doc=JSON.parse(source?fs.readFileSync(join(source,p)):execFileSync('git',['show',original+':assets/sage/models/'+p],{cwd,maxBuffer:16*1024*1024}))
 return doc.gzip?JSON.parse(gunzipSync(Buffer.from(doc.gzip,'base64'))):doc
}
const svg=body=>'<svg xmlns="http://www.w3.org/2000/svg" '+body+'</svg>'
const outline=s=>s.replace(/<polygon(?![^>]*\b(?:fill|stroke)=)/g,'<polygon fill="none" stroke="#23262b" stroke-width=".7" stroke-opacity=".62" stroke-linejoin="round"')
function picture({frames,shapes,defs}){
 const rows=frames[0]
 const x=Math.min(...rows.map(r=>r[2]+r[4])),y=Math.min(...rows.map(r=>r[3]+r[5]))
 const w=Math.max(...rows.map(r=>r[2]+r[4]+r[6]))-x,h=Math.max(...rows.map(r=>r[3]+r[5]+r[7]))-y
 const d=Math.max(w,h)*.023+.25
 return svg('viewBox="'+[x-d,y-d,w+2*d,h+2*d].join(' ')+'"><defs>'+defs+'</defs>'+rows.map(([,i,x,y])=>'<g transform="translate('+x+' '+y+')">'+outline(shapes[i])+'</g>').join(''))
}
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage']})
const page=await browser.newPage()
try{
 let count=0,pieces=0,total=0
 for(const [slug,[,,rows]] of Object.entries(products)){
   if(nativeProducts.has(slug)||['automotive-tesla-model-s','battery-process','space-starship','battery-ncm-pouch','battery-lfp-pouch'].includes(slug)||wanted.size&&!wanted.has(slug))continue
   const model=baseModel(slug)
   const chips=chipModels.has(slug),plain=model.defs.length===1648
   if(!chips&&!reframe.has(slug)&&!plain)continue
   const equipment=stages.includes(slug)
   if(equipment)enhance(slug,model)
   else if(plain)surfaces(slug,model,rows)
   // Previously published detailed models include clipped slivers. Keep their
   // exact clipping bounds unless we replace their geometry.
   const prior=chips&&!plain&&!reframe.has(slug)?model.shapes.slice():null
   if(chips)enhanceChips(slug,model)
   const {defs,shapes,frames}=model
   const boxes=await page.evaluate(({defs,shapes})=>{
     const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
     svg.innerHTML='<defs>'+defs+'</defs>'+shapes.map(s=>'<g>'+(s||'')+'</g>').join('')
     document.body.replaceChildren(svg)
     return Array.from(svg.children).slice(1).map((g,i)=>{
       if(shapes[i]===null)return null
       const {x,y,width,height}=g.getBBox()
       if(!(width>0&&height>0))throw Error('Empty projection '+g.outerHTML.slice(0,140))
       return [Math.floor(x)-1,Math.floor(y)-1,Math.ceil(width)+3,Math.ceil(height)+3]
     })
   },{defs,shapes:prior?shapes.map((s,i)=>s===prior[i]?null:s):shapes})
   if(boxes.length!==shapes.length)throw Error(slug+' fragment count')
   if(reframe.has(slug)&&!chips){
     for(const row of frames[1])row.splice(4,4,...boxes[row[1]])
     write('models/'+slug+'.json',JSON.stringify({gzip:gzipSync(JSON.stringify(model),{level:9}).toString('base64')}))
     console.log('Adjusted closed view',slug)
     continue
   }
   for(const rows of frames)for(const row of rows)if(boxes[row[1]])row.splice(4,4,...boxes[row[1]])
   const markup=picture(model)
   if(equipment)write('models/'+slug+'.svg',markup)
   write('models/'+slug+'.json',JSON.stringify({gzip:gzipSync(JSON.stringify(model),{level:9}).toString('base64')}))
   if(plain)count++
   total++;pieces+=shapes.length
   console.log(total,slug,shapes.length,markup.length)
 }
 if(!wanted.size&&count!==125)throw Error('Source catalogue changed')
 console.log('Built',total,'models with',pieces,'pieces')
}finally{await browser.close()}
