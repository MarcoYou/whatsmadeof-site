// Cross-product drawings are references only. Never copy the target's
// suppliers, capacities, or counts into the source bill of materials.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'

const root=resolve(process.argv[2]||'.','assets/sage')
const {structureFor,originFor}=await import(pathToFileURL(resolve(root,'desk/structures.js')))
const loaded=new Map()
function nodes(slug){
 if(!loaded.has(slug)){
  const text=readFileSync(resolve(root,'supply/pages',slug+'.js'),'utf8')
  loaded.set(slug,JSON.parse(text.slice(text.indexOf('=')+1).trim().replace(/;$/,'')).page.nodes)
 }
 return loaded.get(slug)
}
const cases=[
 ['ai-dgx-spark','L5-4','semiconductor-socamm','L7','dram-package'],
 ['semiconductor-ddr5-rdimm','L2-0 L2-1 L6-0 L6-1','semiconductor-ddr5-rdimm','L5','dram-package'],
 ['semiconductor-cowos','L4-0 L4-3','semiconductor-hbm','L4'],
 ['ai-enterprise-ssd','L1-2 L2-3 L4-0 L5-1','ai-nand','L1','nand-package'],
 ['semiconductor-nvme-ssd','L2-0 L2-1','ai-nand','L1','nand-package']
]
let count=0
for(const [slug,keys,product,layer,part] of cases){
 for(const key of keys.split(' ')){
  const source=nodes(slug)[key],target=nodes(product)
  const link=structureFor(slug,key)
  assert.equal(link.product,product)
  assert.equal(link.layer,layer)
  assert.equal(link.via,slug+'/'+key)
  assert.equal(originFor(product,link.via),link)
  assert.equal(originFor('space-starship',link.via),null)
  assert.ok(target[layer])
  for(const sample of link.samples||[])assert.ok(target[sample],product+'/'+sample)
  if(part)assert.ok(source.parts.includes(part))
  if(slug==='ai-dgx-spark'){
   assert.match(source.name,/LPDDR5X/)
   assert.match(target[layer].spec,/LPDDR5X/)
   assert.match(link.example,/SOCAMM2.*예시/)
  }else if(product!==slug)assert.ok(source.links.includes(product))
  count++
 }
}
assert.equal(structureFor('ai-dgx-spark','L5-3'),undefined)
assert.equal(originFor('semiconductor-socamm','ai-dgx-spark/L5-3'),null)
console.log('Memory structures:',count,'source parts, return links and sample keys verified')
