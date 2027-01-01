// Preserve authored projections, including all paint-order fragments of
// one selectable part. Operate on the site's trusted local templates only.
// Re-running this pass replaces its own output in place.
import {details} from './closeups.mjs'
import {drawPayload} from './payload.mjs'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync,gzipSync} from 'node:zlib'
const {chromium}=createRequire(import.meta.url)('playwright')
const root=new URL('../../',import.meta.url)
const read=name=>readFileSync(new URL(name,root),'utf8')
function load(slug,dir='models'){
 const raw=JSON.parse(read('assets/sage/'+dir+'/'+slug+'.json'))
 return JSON.parse(gunzipSync(Buffer.from(raw.gzip,'base64')))
}
const args=process.argv.slice(2),wanted=args.filter(s=>!s.startsWith('--'))
function put(file,body){
 if(args.includes('--check'))assert(read(file)===body,file+' detail is stale')
 else writeFileSync(new URL(file,root),body)
}
function payload(){
 const file='assets/sage/rocket.js',source=read(file),start=source.indexOf('{',source.indexOf('const sageRocketArt = ')),end=source.lastIndexOf('}')+1
 const art=JSON.parse(source.slice(start,end)),rows=load('space-starship','solids')
 drawPayload(art,rows)
 put('assets/sage/solids/space-starship.json',packed(rows))
 put(file,source.slice(0,start)+JSON.stringify(art)+source.slice(end))
 console.log('space-starship',Object.keys(art.details).length,'payload details',Math.round(JSON.stringify(art.details).length/1024)+' KiB')
}
const packed=art=>JSON.stringify({gzip:gzipSync(JSON.stringify(art),{level:9}).toString('base64')})
function save(slug,art){
 const file='assets/sage/models/'+slug+'.json'
 const json=packed(art)
 put(file,json)
 console.log(slug,art.frames[0].length,'fragments',Math.round(json.length/1024)+' KiB')
}
const pieces={'power-hrsg':2,'power-steam-turbine':6,'hydro-dynamo':15}
async function restore(browser,slug,art){
 const page=await browser.newPage()
 let order
 try{
  await page.route('**/*',route=>route.abort())
  const source=read('products/'+slug.split('-')[0]+'/'+slug+'.html')
  await page.setContent(source.replace(/<script[^>]*\bsrc=[^>]*><\/script>/g,''))
  order=await page.evaluate(()=>{
   const layers=window.wmoParts.LAYERS
   return layers.flatMap((layer,i)=>layer.subs.flatMap((part,j)=>{
    const parts=[part.g,...(part.more||[]).map(([g])=>g)]
    return parts.map((g,n)=>{
     const el=g.parentNode,b=g.getBBox()
     const index=Array.from(el.parentNode.children).indexOf(el)
     return {key:'L'+i+'-'+j,index,n,box:[b.x,b.y,b.width,b.height].map(v=>+v.toFixed(1)),svg:n?g.innerHTML:''}
    })
   })).filter(p=>!p.n||p.svg).sort((a,b)=>a.index-b.index)
  })
 }finally{await page.close()}
 const marker='<g data-fragment="">'
 const {frames,shapes}=art
 const start=shapes.findIndex(s=>s.startsWith(marker))
 if(start!==-1){
  assert(shapes.slice(start).every(s=>s.startsWith(marker)),slug+' fragment order')
  for(const [i,frame] of frames.entries())frames[i]=frame.filter(r=>r[1]<start)
  shapes.length=start
 }
 assert.deepEqual(order.filter(p=>!p.n).map(p=>p.key),frames[0].map(r=>r[0]),slug)
 assert.equal(order.filter(p=>p.n).length,pieces[slug],slug)
 for(const piece of order.filter(p=>p.n)){
  const svg=piece.svg.replace(/ class="[^"]*"/g,'').replace(/><\/(path|polyline|polygon|line|circle)>/g,'/>')
  for(const [,id] of svg.matchAll(/url\(#([^)]+)\)/g))assert(art.defs.includes('id="'+id+'"'),slug+' '+id)
  piece.shape=shapes.push(marker+svg+'</g>')-1
 }
 // Keep omitted cutaway parts out of the seated frame. Share the original
 // pick key and travel vector, even when another part is painted in between.
 for(const [i,frame] of frames.entries()){
  const own=new Map(frame.map(row=>[row[0],row]))
  const visible=order.filter(p=>own.has(p.key))
  assert.deepEqual(visible.filter(p=>!p.n).map(p=>p.key),frame.map(r=>r[0]))
  frames[i]=visible.map(({key,n,shape,box})=>{
   const row=own.get(key)
   return n?[key,shape,row[2],row[3],...box]:row
  })
 }
}
async function copperLead(browser,a){
 // getBBox excludes the round caps on the copper leads. Measure their ink
 // extents from the original path, preserving intentionally padded bounds.
 const rows=a.frames.flat().filter(row=>row[0]==='L6-3')
 const page=await browser.newPage()
 try{
  const boxes=await page.evaluate(groups=>{
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
   document.body.appendChild(svg)
   return groups.map(s=>{
    svg.innerHTML=s
    const points=Array.from(svg.querySelectorAll('[stroke-width]'),el=>{
     const r=Number(el.getAttribute('stroke-width'))/2,b=el.getBBox()
     return [b.x-r,b.y-r,b.x+b.width+r,b.y+b.height+r]
    })
    if(!points.length)return null
    return [0,1,2,3].map(i=>Math[i<2?'min':'max'](...points.map(v=>v[i])))
   })
  },rows.map(r=>a.shapes[r[1]]))
  for(const [i,b] of boxes.entries())if(b){
   const r=rows[i],x=Math.min(r[4],Math.floor(10*b[0])/10),y=Math.min(r[5],Math.floor(10*b[1])/10)
   const X=Math.max(r[4]+r[6],Math.ceil(b[2]*10)/10),Y=Math.max(r[5]+r[7],Math.ceil(b[3]*10)/10)
   r.splice(4,4,x,y,+(X-x).toFixed(2),+(Y-y).toFixed(2))
  }
 }finally{await page.close()}
}
const work=[...Object.keys(pieces),'power-gis',...Object.keys(details),'space-starship']
if(args.includes('--list')){console.log(work.join('\n'));process.exit(0)}
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'})
try{
 for(const slug of wanted.length?wanted:work){
  assert(work.includes(slug),slug)
  if(slug==='space-starship'){payload();continue}
  const art=load(slug)
  if(slug in pieces)await restore(browser,slug,art)
  if(slug==='power-gis')await copperLead(browser,art)
  if(Object.hasOwn(details,slug)){
   const solids=load(slug,'solids')
   details[slug](art,solids)
   if(slug==='power-genset-engine')put('assets/sage/solids/'+slug+'.json',packed(solids))
  }
  save(slug,art)
 }
}finally{await browser.close()}
