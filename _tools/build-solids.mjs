// Generate interactive schematic views from the shipped product drawings.
// Input scripts must be the local trusted drawing templates.
import {nativeProducts} from './native-products.mjs'
import {readFileSync,writeFileSync,readdirSync,mkdirSync} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
import {resolve,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
const root=fileURLToPath(new URL('../',import.meta.url))
const load=name=>readFileSync(join(root,name),'utf8')
const out=resolve(root,'assets/sage/solids')
mkdirSync(out,{recursive:true})
const wanted=process.argv.slice(2)
const engines={detail:load('assets/diagram.js'),standard:load('assets/ai.js')}
const counts={native:0,sedan:0,detail:0,standard:0,legacy:0}
let n=0,num=0,bytes=0
for(const path of readdirSync(join(root,'products'),{recursive:true})){
 if(!path.endsWith('.html'))continue
 const slug=path.split('/').pop().slice(0,-5)
 if(slug==='battery-process'||(wanted.length&&!wanted.includes(slug)))continue
 const html=load('products/'+path)
 const kind=nativeProducts.has(slug)?'native':slug==='automotive-tesla-model-s'?'sedan':html.includes('assets/diagram.js')?'detail':html.includes('assets/ai.js')?'standard':'legacy'
 let data
 const plate=kind==='standard'&&html.includes('"plate":"'+slug+'"')
 if(plate){
  const {drawings}=await import('./illustrations/catalogue.mjs')
  const {sheet}=await import('./illustrations/geometry.mjs')
  const model=JSON.parse(html.match(/const MODEL=(.+?)<\/script>/)[1])
  const keys=model.layers.flatMap((layer,i)=>layer.parts.map((_,j)=>'L'+i+'-'+j))
  data=drawings[slug](sheet(keys),slug).rows
 }else if(kind==='native'){
  data=nativeProducts.get(slug).geometry().rows
 }else if(kind==='sedan'){
  const {modelS}=await import('./model-s-geometry.mjs')
  const {detail}=await import('./solid-detail.mjs')
  const base=detail('automotive-tesla-model-y',load('products/automotive/automotive-tesla-model-y.html'),engines.detail)
  data=modelS(JSON.parse(JSON.stringify(base,(_,v)=>typeof v==='number'?Math.round(v*1000)/1000:v)))
 }else{
  const mod=await import('./solid-'+kind+'.mjs')
  data=mod[kind](slug,html,engines[kind])
 }
 // Some Sage sheets have extra clearance for tall stacks.
 if(kind==='standard'&&!plate){
  const src=JSON.parse(load('assets/sage/models/'+slug+'.json'))
  const {frames}=src.gzip?JSON.parse(gunzipSync(Buffer.from(src.gzip,'base64'))):src
  const heights=new Map(frames[0].map(([id,,,y])=>[id,-y]))
  for(const [id,delta] of data)delta[2]=heights.get(id)
 }
 const page=JSON.parse(load('assets/sage/supply/pages/'+slug+'.js').split(/=(.*)/s)[1].trim().replace(/;$/,'')).page
 const keys=new Set(Object.keys(page.nodes).filter(k=>k.includes('-')))
 for(const [key,delta,...shapes] of data){
  assert(keys.delete(key)&&delta.length===3&&delta.every(Number.isFinite)&&shapes.length,slug+' '+key)
  for(const [k,color,...v] of shapes){
   const size=k==='p'?v.length>=9&&!(v.length%3):k==='l'?v.length>=7&&v.length%3===1:v.length===({b:6,c:6,s:4})[k]
   assert(size&&/^#[\da-f]{6}$/i.test(color)&&v.every(Number.isFinite),slug+' '+key+' '+[k,color,...v].join(','))
  }
  num+=shapes.length
 }
 assert(!keys.size,slug+' missing '+[...keys].join(','))
 const json=JSON.stringify(data,(_,v)=>typeof v==='number'?Math.round(v*1000)/1000:v)
 const file=JSON.stringify({gzip:gzipSync(json,{level:9}).toString('base64')})
 writeFileSync(join(out,slug+'.json'),file)
 bytes+=file.length;n++;counts[kind]++
 console.log(slug,data.length,file.length)
}
console.log('Products',n,'primitives',num,'bytes',bytes,counts)
