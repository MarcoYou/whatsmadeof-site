// Run with Node 22+. Review changes to the POC when adding archive references.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const desk=process.argv[2]?pathToFileURL(resolve(process.argv[2],'assets/sage/desk')+'/'):new URL('../assets/sage/desk/',import.meta.url)
const read=file=>import(new URL(file,desk))
const {default:db}=await read('hierarchy-data.js')
const {products}=await read('structures.js')
const {modelIndex}=await read('item-catalog.js')
const {itemFilter}=await read('item-picker.js')
const {moved,movedRoute,movedPart}=await read('moved.js')
const {roots,lines,families,membership,drawings,inFamily,pickProducts,handsets,phone,modelFor,sceneScope}=await read('families.js')

assert.deepEqual(families.map(f=>f.id),['tesla','starship','spark','studio','lng','phone'])
// Every product on the home screen has its line and its short name for the path above the drawing.
for(const slug of roots)assert.equal(lines.filter(l=>l.products.some(([s])=>s===slug)).length,1,slug+' stands in one line of products')
// A lump holds two or more entries of its own module, and no entry stands in two lumps.
for(const slug of drawings){
 const text=readFileSync(new URL('../supply/pages/'+slug+'.js',desk),'utf8')
 const {nodes,clusters={}}=JSON.parse(text.slice(text.indexOf('{'),text.lastIndexOf('}')+1)).page
 const held=Object.entries(clusters).flatMap(([key,{name,spec,items}])=>{
  assert(/^L\d+~\d+$/.test(key)&&name&&spec&&items.length>1,slug+' '+key)
  for(const id of items)assert(nodes[id]&&id.split('-')[0]===key.split('~')[0],slug+' '+key+' '+id)
  return items
 })
 assert.equal(held.length,new Set(held).size,slug+' puts one entry into two lumps')
}
assert.deepEqual([...roots],['automotive-tesla-model-y','automotive-tesla-model-s','space-starship','ai-dgx-spark','ai-mac-studio','lng-carrier','lng-membrane','electronics-phone'])
assert.equal(drawings.size,39)
assert.ok(Object.keys(products).length>drawings.size)
for(const {id,roots:start} of families){
 const active=new Set(start)
 for(const slug of active)for(const [parent,,child] of db.references)if(parent===slug)active.add(child)
 assert.deepEqual(membership.get(id),active)
 for(const key of active)assert.ok(products[key]&&drawings.has(key)&&inFamily(key,id))
}
assert.ok(inFamily('space-starlink','starship')&&!roots.has('space-starlink'))
assert.ok(inFamily('ai-nand','studio')&&inFamily('ai-nand','spark'))
const available=pickProducts(products)
assert.equal(Object.values(available).reduce((n,p)=>n+p[2].length,0),601)
assert.equal(db.references.filter(([s])=>drawings.has(s)).length,80)
for(const address of modelIndex(available).keys())assert.ok(drawings.has(address.split('/')[0]),address)
const scene=sceneScope({v:['visit',[['keep'],['old']]],o:['old',[['old']]]},{
 keep:['','','','ai-server electronics-phone'],old:['','','','ai-server']})
assert.deepEqual(Object.keys(scene.views),['v'])
assert.deepEqual(scene.views.v[1],[['keep']])
assert.equal(scene.places.keep[3],phone)

assert.deepEqual(new Set(handsets.map(m=>m.series)),new Set(['갤럭시','아이폰']))
assert.equal(handsets.length,12)
for(const m of handsets){
 assert.equal(modelFor(m.id),m)
 assert.equal(m.firm,m.series==='갤럭시'?'005930':'co-703850687b')
 assert.equal(m.basis,'official')
}
for(const [query,...ids] of [['갤럭시 S26','galaxy-s26','galaxy-s26-ultra'],['갤럭시 S26 울트라','galaxy-s26-ultra'],['아이폰 18 프로','iphone-18-pro'],['iPhone 18 Pro','iphone-18-pro'],['아이폰 듀오','iphone-duo'],['iPhone Duo','iphone-duo'],['제트플립','galaxy-z-flip8'],['제트폴드','galaxy-z-fold8'],
 ['Galaxy Z Flip8','galaxy-z-flip8'],['Galaxy Z Fold8','galaxy-z-fold8'],['갤럭시 S25+','galaxy-s25-plus'],['Galaxy S25 Ultra','galaxy-s25-ultra'],['아이폰 16 프로','iphone-16-pro'],['iPhone 16 Plus','iphone-16-plus']]){
 const matches=itemFilter(query,[],()=>[],()=>'')
 assert.deepEqual(handsets.filter(m=>matches(m.firm,m)).map(m=>m.id),ids)
}
// Every address that was once public still opens a part. A key that moved is retired.
for(const [slug,map] of Object.entries(moved)){
 const keys=new Set(products[slug][2].map(([key])=>key))
 for(const [old,now] of Object.entries(map))assert.ok(!keys.has(old)&&keys.has(now),slug+' '+old+' '+now)
 for(const [old] of Object.entries(map))assert.equal(movedPart(slug+'/'+old),slug+'/'+map[old])
}
assert.equal(movedRoute('ai-mac-studio','L4-1'),'L7-2')
assert.equal(movedRoute('ai-mac-studio','L6-1'),'L6-1')
assert.equal(movedRoute('ai-dgx-spark','L4-1'),'L8-3')
assert.equal(movedRoute('automotive-tesla-model-y','L0-1'),'L0-1')
assert.equal(movedRoute('lng-carrier','L1-1'),'L1-1')
console.log('POC verified',families.length,'families,',drawings.size,'drawings,',handsets.length,'handsets')
