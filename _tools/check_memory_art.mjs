// Offline checks for the published projections. No Playwright dependency.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {gunzipSync} from 'node:zlib'
import {runInNewContext} from 'node:vm'
import {chipModels} from './native-memory.mjs'

const root=resolve(process.argv[2]||'.','assets/sage')
const artVersion=runInNewContext(readFileSync(resolve(root,'catalogue.js'),'utf8')+'\nsageCatalogue.artVersion')
const products=JSON.parse(readFileSync(resolve(root,'supply/index.js'),'utf8').replace(/^export default /,'').trim().replace(/;$/,'')).products
const updated=new Map([['ai-dgx-spark','depth1'],['ai-enterprise-ssd','layers3']])
for(const slug of Object.keys(products)){
 const version=artVersion(slug)
 if(updated.has(slug))assert.equal(version,updated.get(slug),slug+' exterior cache key')
 else assert.equal(version==='chips1',chipModels.has(slug),slug+' chip cache key')
}

for(const slug of chipModels){
 const raw=JSON.parse(readFileSync(resolve(root,'models',slug+'.json')))
 const {frames,defs,shapes}=JSON.parse(gunzipSync(Buffer.from(raw.gzip,'base64')))
 const img=readFileSync(resolve(root,'supply/thumbs',slug+'.webp'))
 assert.equal(img.toString('ascii',8,12),'WEBP',slug)
 assert.equal(frames.length,2,slug)
 const svg=defs+shapes.join('')
 assert.doesNotMatch(svg,/NaN|Infinity|undefined/,slug)
 const ids=[...svg.matchAll(/id="((?:ic-|scmem-)[^"]+)"/g)].map(m=>m[1])
 const defined=new Set(ids)
 assert(ids.length>0&&ids.length===defined.size,slug+' definitions')
 for(const [,id] of svg.matchAll(/(?:url\(#|href="#)((?:ic-|scmem-)[\w-]+)/g)){
  assert(defined.has(id),slug+' missing '+id)
 }
 for(const frame of frames){
  assert(frame.length,slug)
  for(const [key,i,x,y,dx,dy,w,h] of frame){
   // A horizontal or vertical stroked contact has zero geometric height or width.
   assert(shapes[i]&&[x,y,dx,dy,w,h].every(Number.isFinite)&&w>=0&&h>=0&&w+h>0,slug+' '+key)
   if(!w||!h)assert.match(shapes[i],/stroke-width=/,slug+' '+key)
  }
 }
 const piece=(key,f)=>frames[f].filter(r=>r[0]===key).map(r=>shapes[r[1]]).join('')
 // Only visible surfaces are redrawn. A cutaway can hide part of a package.
 function counts(key,needle,open,closed){
  for(const [i,n] of [open,closed].entries()){
   assert.equal(piece(key,i).split(needle).length-1,n,slug+' '+key+' frame '+i+' '+needle)
  }
 }
 if(slug==='ai-dgx-spark'){
  counts('L5-4','href="#ic-lp"',8,8)
  assert.match(defs,/>LPDDR5X</)
  assert.match(defs,/>16 GB</)
 }else if(slug==='semiconductor-socamm'){
  counts('L7-0','href="#scmem-die"',4,1)
  counts('L7-0','href="#scmem-die-closed"',0,3)
 }else if(slug==='semiconductor-ddr5-rdimm'){
  counts('L4-0','>RCD<',1,1)
  counts('L5-0','href="#ic-ddr-die"',20,19)
  counts('L2-0','href="#ic-land"',16,0)
  counts('L2-1','href="#ic-land"',4,0)
  counts('L6-0','href="#ic-dimm"',16,14)
  counts('L6-1','href="#ic-dimm"',4,4)
  const lands=defs.split('<g id="ic-land">')[1].split('</g>')[0]
  assert.equal(lands.match(/<circle /g).length,82,'78 contact lands + 4 supports')
 }else if(slug==='ai-enterprise-ssd'){
  counts('L2-2','href="#ic-dram"',4,4)
  counts('L2-3','href="#ic-nand"',2,2)
  counts('L5-1','href="#ic-nand"',14,6)
  for(const key of ['L2-3','L5-1'])for(const i of [0,1])assert.doesNotMatch(piece(key,i),/#575a61|#83878f/)
 }else if(slug==='semiconductor-hbm'||slug==='semiconductor-hbm4'){
  for(const [i,limit] of [[0,70],[1,5]]){
   const back=[...piece('L5-0',i).matchAll(/points="([^"]+)" fill="(?:#2a2c31|#202226)"/g)]
   assert.equal(back.length,2,slug)
   for(const [,p] of back){
    const ys=p.split(' ').map(pair=>Number(pair.split(',')[1]))
    const height=ys[0]-ys[3]
    assert(height>0&&height<limit&&(i||height>55),slug+' rear wall '+i)
   }
  }
 }
}
console.log('Memory projections and thumbnails verified for',chipModels.size,'products')
