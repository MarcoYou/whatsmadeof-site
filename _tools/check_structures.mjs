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
assert.equal(structureFor('ai-dgx-spark','L5-3').product,'ai-gpu')
assert.equal(originFor('semiconductor-socamm','ai-dgx-spark/L5-3'),null)
console.log('Memory structures:',count,'source parts, return links and sample keys verified')

// Check every forward and reverse address against the same lookup used by the UI.
// Only structural links can be descendants. A shared family/material is a peer.
const {structuresFor,types,parentsFor,peersFor,usesFor,nodeLabel,descend,products:display,countsFor,quantityLabel}=await import(pathToFileURL(resolve(root,'desk/structures.js')))
const {default:db}=await import(pathToFileURL(resolve(root,'desk/hierarchy-data.js')))
const {inType,locationRoute}=await import(pathToFileURL(resolve(root,'desk/hierarchy.js')))
const expectedName=(s,k)=>db.quantities[s+'/'+k]?.name??nodes(s)[k].name
const explicitCount=/(?:\d[\d,]*\s*(?:개|쌍|곳|줄|짝|장|기|대|벌|가닥|면|뱅크)(?=\s|\)|$)|×\s*\d|한 가닥|한 장|세 겹)/
for(const [slug,roles] of Object.entries(types)){
 for(const [key,label] of display[slug][2]){
  assert.equal(label,expectedName(slug,key))
  assert.equal(nodeLabel(slug,key),label)
  if(key==='root')continue
  assert(!explicitCount.test(label),slug+'/'+key+' · check count in '+label)
  for(const {value,unit} of countsFor(slug,key))assert(Number.isInteger(value)&&value>0&&unit)
 }
 assert.ok(nodes(slug).root)
 assert.equal(inType(slug,''),true)
 for(const k of Object.keys(db.categories))assert.equal(inType(slug,k),roles.includes(k))
}
assert.equal(nodeLabel('ai-dgx-spark','L5-4'),'LPDDR5X 메모리')
assert.deepEqual(countsFor('ai-dgx-spark','L5-4'),[{value:8,unit:'개'}])
assert.equal(quantityLabel('ai-dgx-spark','L5-4'),'8개')
assert.equal(quantityLabel('ai-dgx-spark','L5-3'),'')
assert.equal(quantityLabel('semiconductor-cowos','L4'),'GPU 다이 2개 · HBM3E 8개')
assert.equal(quantityLabel('power-genset-engine','L8-0'),'터보차저 3개 · 배기 출구 2개')
assert.equal(quantityLabel('power-gas-engine','L1-4'),'자극 10개')
console.log('Quantity metadata:',Object.keys(db.quantities).length,'locations')
assert.deepEqual(types['automotive-platform'],['system'])
assert.deepEqual(types['automotive-pack'],['module','system'])
assert.deepEqual(types['battery-process'],['process'])
let parallels=0
for(const [s,key,p,layer,relation,reason] of db.references){
 const matches=structuresFor(s,key).filter(x=>x.product===p&&x.layer===layer)
 assert.equal(matches.length,1)
 const ref=matches[0]
 assert.equal(ref.reason,reason)
 assert.equal(ref.relation,relation)
 assert.equal(originFor(p,ref.via),ref)
 assert.equal(nodeLabel(p,layer),expectedName(p,layer))
 assert.equal(nodeLabel(s,key),expectedName(s,key))
 if(s!==p){
  assert.ok(parentsFor(p).includes(s+'/'+key))
  assert.equal(originFor(s,p+'/root!'+key+'!parent').relation,'parent')
 }
}
for(const [groups,rel] of [[db.parts,'part'],[db.uses,'material']]){
 for(const [id,addresses] of Object.entries(groups)){
  for(const a of addresses){
   const [s,k]=a.split('/')
   const matches=rel==='part'?peersFor(s,k):usesFor(s,id)
   const other=addresses.find(b=>!b.startsWith(s+'/'))
   assert.ok(matches.includes(other))
   const [p,layer]=other.split('/')
   const ref=originFor(p,a+'!'+layer+'!'+rel)
   assert.equal(ref.relation,rel)
   assert.equal(ref.key,k)
   parallels++
  }
 }
}
const tesla='automotive-tesla-model-y/root'
const pack=tesla+'~automotive-platform/L1-0'
const via=pack+'~automotive-pack/L1-0'
for(const cell of ['battery-ncm-pouch','battery-lfp-pouch']){
 const ref=originFor(cell,via)
 assert.equal(ref.relation,'example')
 assert.equal(ref.prior,pack)
 assert.equal(locationRoute(ref.key,ref.prior),'products/L1-0?via='+pack)
 assert.equal(originFor(ref.slug,ref.prior).prior,tesla)
 assert.equal(descend(ref,tesla),tesla)
}
for(const path of [via+'~'+via,'__proto__/root','../other/root',pack+'~space-starship/root',
 tesla+'!root!part','automotive-pack/L1-0!root!parent','automotive-pack/L1-0<script>']){
 assert.equal(originFor('battery-ncm-pouch',path),null)
}
console.log('Verified',Object.keys(types).length,'classifications,',db.references.length,'references,',parallels,'peer lookups, multi-step paths and invalid paths')

// The catalogue supports secondary roles. Both home panels instead require
// a finished product as the primary role, before sorting, counts and paging.
const {homeCatalogue,recentProducts,retainVisits}=await import(pathToFileURL(resolve(root,'desk/home.js')))
const {matchMovers}=await import(pathToFileURL(resolve(root,'desk/spotlight.js')))
const {default:{products}}=await import(pathToFileURL(resolve(root,'supply/index.js')))
const finished=Object.keys(products).filter(s=>types[s][0]==='finished')
const catalogue=homeCatalogue(products)
assert.deepEqual(Object.keys(catalogue),finished)
assert.equal(inType('automotive-charger','finished'),true)
assert.ok(!Object.hasOwn(catalogue,'automotive-charger'))
const other=Object.keys(products).filter(s=>types[s][0]!=='finished')
const mixed=[...other,...finished]
assert.deepEqual(recentProducts(other),[])
assert.deepEqual(recentProducts(retainVisits(mixed)),finished.slice(0,18))
assert.deepEqual(retainVisits(mixed).slice(0,18),other.slice(0,18))
const snapshot=name=>JSON.parse(readFileSync(resolve(root,'desk',name+'.json'),'utf8'))
const movers=snapshot('movers'),{companies}=snapshot('company-markets')
const prices=matchMovers(movers,catalogue,companies)
assert.deepEqual(prices,matchMovers(movers,products,companies).filter(row=>finished.includes(row.slug)))
assert.deepEqual(matchMovers({...movers,movers:[]},catalogue,companies),[])
console.log('Finished products:',finished.length,'eligible for home,',prices.length,'in spotlight')
