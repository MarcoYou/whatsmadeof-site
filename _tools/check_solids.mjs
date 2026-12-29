// Validate the deployed payload, mesh builder and bounding boxes, independently of the source generator.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {gunzipSync} from 'node:zlib'
import {partMesh} from '../assets/sage/desk/solid-mesh.js'
const root=process.argv[2]||fileURLToPath(new URL('../',import.meta.url))
const read=p=>fs.readFileSync(join(root,p),'utf8')
const data=p=>JSON.parse(read('assets/sage/'+p).replace(/^(export default |window\.WMChain=)/,'').trim().replace(/;$/,''))
const ctx=globalThis
vm.runInThisContext(read('vendor/three-r147.js'))
const T=ctx.THREE,material=new T.MeshBasicMaterial({side:T.DoubleSide})
const slugs=Object.keys(data('supply/index.js').products).filter(x=>x!=='battery-process').sort()
assert.deepEqual(fs.readdirSync(join(root,'assets/sage/solids')).sort(),slugs.map(s=>s+'.json').sort())
let parts=0,shapes=0,tris=0,max=0
for(const slug of slugs){
 const keys=new Set(Object.keys(data('supply/pages/'+slug+'.js').page.nodes).filter(k=>k.includes('-')))
 const rows=JSON.parse(gunzipSync(Buffer.from(data('solids/'+slug+'.json').gzip,'base64')))
 // One entry may be drawn as several separate pieces, never twice the same.
 const seen=new Set(),pieces=new Set()
 let n=0
 for(const row of rows){
  const [key,offset,...elements]=row
  const id=slug+' '+key
  assert(keys.has(key)&&elements.length&&(offset.length===3&&offset.every(Number.isFinite)||
   // The Starship names the piece and says where it stands in a view of its entry only.
   slug==='space-starship'&&offset.length===6&&/^L\d-\d$/.test(offset[3])&&offset.every((v,i)=>i===3||Number.isFinite(v))),id)
  const piece=JSON.stringify(row)
  assert(!pieces.has(piece),id+' repeated')
  pieces.add(piece);seen.add(key)
  for(const [kind,paint,...v] of elements){
   assert(/^#[0-9a-f]{6}$/i.test(paint)&&v.every(Number.isFinite),id)
   assert(kind==='p'?v.length>=9&&v.length%3===0:kind==='l'?v.length>=7&&v.length%3===1&&v[0]>0:v.length===({b:6,c:6,s:4})[kind],id)
  }
  const mesh=partMesh(T,row,material)
  const {center,half}=mesh.userData
  assert([...center.toArray(),...half.toArray()].every(Number.isFinite)&&half.length()>0,id)
  const {position,normal,color}=mesh.geometry.attributes
  assert(position.count%3===0&&position.count===normal.count&&position.count===color.count&&position.count>=3,id)
  assert(normal.array.some(x=>x!==0),id)
  n+=position.count/3
  shapes+=elements.length;parts++
  mesh.geometry.dispose()
 }
 max=Math.max(max,n)
 tris+=n
 assert.deepEqual([...keys].filter(k=>!seen.has(k)),[],slug)
}
console.log('Orbit',slugs.length,'products',parts,'parts',shapes,'primitives',tris,'triangles, largest',max)
