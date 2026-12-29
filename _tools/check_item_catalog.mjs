// Run offline with Node 22+ from anywhere: node _tools/check_item_catalog.mjs [site-root]
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'

const base=process.argv[2]?pathToFileURL(resolve(process.argv[2],'assets/sage')+'/'):new URL('../assets/sage/',import.meta.url)
const {itemCatalog,modelIndex}=await import(new URL('desk/item-catalog.js',base))
const {default:{products,companies}}=await import(new URL('supply/index.js',base))
const {firms,profiles,refs}=await import(new URL('desk/item-evidence.js',base))
const companyName=id=>companies[id]?.[0]||firms[id]?.[0]
const slugs=Object.keys(products)
assert(slugs.length>=167)
const count=()=>({nodes:0,withInfo:0,models:0,makers:0,both:0,multipleModels:0,multipleMakers:0,multipleBoth:0,multipleEither:0,options:0,withoutEdges:0})
const stats={roots:count(),parts:count(),total:count()}
const results=new Map()
const get=(slug,key='root')=>results.get(slug+'/'+key)
const empty={models:[],makers:[]}
const referenceOnly=new Set([
 'semiconductor-hbm/root/co-89642e90ff', // Micron HBM3E data sheet in page.refs
 'power-steam-turbine/root/co-d2f4ffba7f' // GE GER-4201 in page.refs
])
const nvme='semiconductor-nvme-ssd'
const index=modelIndex(products)
const searchable=({firm,name,short})=>[firm,name,short]
for(const slug of slugs){
 const file=readFileSync(new URL('supply/pages/'+slug+'.js',base),'utf8')
 const {page}=JSON.parse(file.slice(file.indexOf('=')+1).trim().replace(/;$/,''))
 assert.deepEqual(Object.keys(page.nodes).sort(),products[slug][2].map(row=>row[0]).sort(),slug)
 const before=JSON.stringify(page)
 for(const [key,node] of Object.entries(page.nodes)){
  const path=slug+'/'+key
  const input={slug,key,page,companyName}
  const catalog=itemCatalog(input),{models,makers}=catalog
  const indexed=index.get(key==='root'?slug:path)||[]
  assert.deepEqual(indexed.map(searchable),models.map(searchable),path+' search index and card differ')
  results.set(path,catalog)
  assert.deepEqual(itemCatalog({...input,companyName:id=>'국문 '+id}),catalog,path+' localized ID stability')
  assert.equal(new Set(makers).size,makers.length,path+' duplicate maker')
  assert.equal(new Set(models.map(m=>m.id)).size,models.length,path+' duplicate model')
  if(models.length)assert.deepEqual(makers,[...new Set(models.map(m=>m.firm).filter(Boolean))],path+' maker order')
  for(const id of makers){
   assert(typeof id==='string'&&companyName(id),path+' invalid maker '+id)
   if(slug!==nvme||key!=='root'){
    const local=node.edges.filter(e=>e.id===id)
    const proof=profiles[path]?.items.filter(r=>r.firm===id)
    if(proof?.length)assert(proof.every(r=>r.source&&r.reason&&refs[r.ref].startsWith('https://')))
    else if(!referenceOnly.has(path+'/'+id)){
     assert(local.some(e=>['제조 예시','도감 예시','공시 제품군','공식 확인','분해 확인','소재 예시'].includes(e.kind)),path+' unsupported maker '+id)
    }
   }
   if(models.length)assert(models.some(m=>m.firm===id),path+' no model for maker '+id)
  }
  for(const m of models){
   assert([m.id,m.short,m.name,m.spec].every(s=>typeof s==='string'&&s.trim()),path+' incomplete model')
   assert(['example','teardown','official'].includes(m.basis),path+' unsupported evidence')
   assert(m.firm===''?!makers.length:makers.includes(m.firm),path+' missing maker')
   if(m.basis==='teardown')assert(m.spec.includes('분해 시료'),path+' sample qualifier')
  }
  const a=models.length,b=makers.length
  for(const c of [key==='root'?stats.roots:stats.parts,stats.total]){
   c.nodes++;c.withInfo+=+(a+b>0);c.models+=+(a>0);c.makers+=+(b>0)
   c.both+=+(a>0&&b>0);c.multipleModels+=+(a>1);c.multipleMakers+=+(b>1)
   c.multipleBoth+=+(a>1&&b>1);c.multipleEither+=+(a>1||b>1)
   c.options+=a;c.withoutEdges+=+!node.edges.length
  }
 }
 assert.deepEqual(itemCatalog({slug,page,companyName}),get(slug),slug+' root')
 assert.deepEqual(itemCatalog({slug,key:'L999-99',page,companyName}),empty)
 assert.equal(JSON.stringify(page),before,slug+' mutated')
}
assert(stats.total.nodes>=2757)
const disk=get(nvme)
assert.deepEqual(disk.makers,['005930','000660','co-89642e90ff','co-0a90571788','co-3a4cf6eb2c','co-eecddd10d7'])
assert.deepEqual(disk.models.map(m=>[m.id,m.short,m.name,disk.makers.indexOf(m.firm),m.spec]),[
 ['990','990 PRO','990 PRO',0,2],['p41','P41','Platinum P41',1,1],
 ['t500','T500','Crucial T500',2,2],['expro','EXCERIA PRO','EXCERIA PRO',3,2],
 ['p44','P44 Pro','P44 Pro',4,1],['670','670p','670p',5,1],
 ['980','980 PRO','980 PRO',0,1],['p31','P31','Gold P31',1,2],
 ['p3','P3 Plus','Crucial P3 Plus',2,1],['exg2','EXCERIA G2','EXCERIA G2',3,1],
 ['p41plus','P41 Plus','P41 Plus',4,2],['evo','990 EVO','990 EVO',0,1]
].map(([id,short,name,i,tb])=>[id,short,name,i,tb+' TB · M.2 2280 (22 × 80 mm)']))
const dgx='ai-dgx-spark',y='automotive-tesla-model-y'
assert.deepEqual(get(dgx,'L5-6').models.map(m=>m.name),['PM9E1'])
assert.match(get(dgx,'L5-6').models[0].spec,/4 TB · M.2 2242/)
assert.deepEqual(get(dgx,'L5-4').makers,['000660'])
assert.equal(get(dgx,'L5-4').models[0].name,'H58G78CK8BX185')
// A bundle of small parts does not name one of them as its model.
assert.deepEqual(get(dgx,'L8-4').models,[])
assert.equal(get(nvme,'L2-0').models[0].name,'K9DVGY8JRD-DCK0')
assert.deepEqual(get(y).makers,['co-1156dec907'])
assert.deepEqual(get(y,'L0').makers,[])
assert.deepEqual(get(y,'L0-1').makers,['co-1156dec907']) // direct module producer, no cell makers
assert.deepEqual(get(y,'L6-2').makers,[])
assert.equal(get(y,'L6-2').models[0].name,'HW4')
assert.deepEqual(get('automotive-tesla-model-s','L0').makers,['co-1156dec907'])
assert.deepEqual(get('automotive-pack').makers,['co-b8f89edec0'])
assert.deepEqual(get('ai-euv').makers,['co-cb410daeb2'])
assert.deepEqual(get('battery-process','L0').makers,['co-e7d834ff45','co-17ff2038a1'])
assert.deepEqual(get('battery-ncm-pouch','L1-1').makers,['020150'])
assert.deepEqual(get('battery-lfp-ess','L2-2').makers,[])
assert.equal(get('battery-lfp-pouch').models[0].name,'JF2')
assert.deepEqual(get('semiconductor-hbm4').makers,['000660','005930'])
assert.deepEqual(get('semiconductor-cowos','L4-0').makers,['000660'])
assert.deepEqual(get('lng-terminaltank'),empty)
assert.deepEqual(get('semiconductor-glass-substrate'),empty)
assert(stats.total.both>=80&&stats.total.multipleBoth>=7&&stats.total.withInfo>=780,'catalog coverage regression')
console.log(JSON.stringify(stats,null,2))
