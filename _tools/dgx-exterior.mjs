// Run after preparing the DGX Spark source sheet and solids. The original
// assembled drawing is intentionally sectioned at the right-hand fan.
// Its uncut case, foam grille and both pull tabs exist in the open sheet.
import {readFileSync,writeFileSync} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
const file=kind=>new URL('../assets/sage/'+kind+'/ai-dgx-spark.json',import.meta.url)
const load=kind=>JSON.parse(gunzipSync(Buffer.from(JSON.parse(readFileSync(file(kind))).gzip,'base64')))
const art=load('models')
const [open,cutaway]=art.frames
const shell=([key])=>key.startsWith('L8-')
const panels=load('solids').filter(shell)
const offsets=new Map(panels.map(([key,d])=>[key,d]))
const base=offsets.get('L8-0')
if(!base||!offsets.has('L8-1')||!offsets.has('L8-2'))throw Error('Missing DGX case or front panel')
// Each source row carries the layer offset separately. Only the relative
// displacement within the layer (FWD in PAGE.draw) is baked into the SVG.
const closed=open.filter(shell).map(([key,id,,,x,y,w,h])=>{
 const [a,b,c]=offsets.get(key).map((v,i)=>v-base[i])
 return [key,id,(b-a)*Math.sqrt(.75),c-(a+b)/2,x,y,w,h]
})
// All internal parts are under the lid. Only the separate rear foam strip
// remains exposed, so the assembled SVG need not paint the hidden board.
art.exterior=[...cutaway.filter(([key])=>key==='L4-6'),...closed]
const doc=JSON.stringify({gzip:gzipSync(JSON.stringify(art),{level:9}).toString('base64')})
writeFileSync(file('models'),doc)
console.log('DGX Spark',closed.length,'case paths,',doc.length,'bytes')
