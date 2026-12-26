// Validate the same catalogue, page IDs, scene keys and supply paths that browsers use.
import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
const base=process.argv[2]?pathToFileURL(path.resolve(process.argv[2])+path.sep):new URL('../',import.meta.url)
const {default:data}=await import(new URL('assets/sage/industry-data.js',base))
const {buildIndex,badges}=await import(new URL('assets/sage/industry-index.js',base))
const read=file=>fs.readFileSync(new URL(file,base),'utf8')
const html=read('explore.html'), js=read('assets/explore.js')
const part=(text,a,b)=>{
  const start=text.indexOf(a),end=text.indexOf(b,start)
  assert(start>=0&&end>start,'Missing section '+a)
  return text.slice(start,end)
}
const publicCatalog=vm.runInNewContext(
  part(html,'const SVG_COWOS','/* end AI catalog */')+'\n'+part(html,'const viewGroups=', 'const groupOf=')+'\n'+
  part(js,'const objects=new Map()', 'const route=')+'\n;({objects,views,places,viewGroups,lines,SECTORS})',{}, {timeout:3000})
const nodes=buildIndex(publicCatalog)
assert.deepEqual(Object.keys(data).sort(),['companies','materials','pages','parts','roles'])
for(const asset of ['industry.js','industry-data.js','industry-index.js','industry.css']){
  assert.doesNotMatch(read('assets/sage/'+asset),/교체안 다운로드|전체 원장 기준|"(?:review|candidate|ledger|repairs)"\s*:|(?:dist|data|scripts)\/graph\//)
}
assert.deepEqual(Object.keys(data.pages).sort(),[...publicCatalog.objects.keys()].sort())
const supply=read('assets/sage/supply/explore.js')
const {pages,graphs}=vm.runInNewContext(part(supply,'const pages =','const page =')+
  part(supply,'const sources =','// Paths are resolved')+';({pages,graphs})',{}, {timeout:1000})
assert.deepEqual(Object.keys(pages).sort(),Object.keys(data.roles).sort())
for(const [page,roles] of Object.entries(data.roles))for(const [id,badge,parent,detail,path] of roles){
  const [root,...rest]=path.split('/')
  assert.equal(root,pages[page][0])
  let node=graphs[root], context
  for(const key of rest){context=node;node=node.children[key]}
  assert.deepEqual([node.name,node.ticker,node.badge,context.name,node.detail],[...data.companies[id],badge,parent,detail])
}
let links=0
for(const [id,n] of nodes) {
  assert(n.label&&n.neighbors.size,id)
  assert.match(id,/^[a-z]+\/[a-z0-9-]+$/)
  if(n.type==='page')assert(data.pages[id.split('/')[1]]?.length,id)
  for(const [other,records] of n.neighbors){
    links++
    assert.equal(other.neighbors.get(n),records)
    for(const r of records){
      if(n.type==='page' && ['part','material'].includes(other.type))assert.equal(r.page,n.id)
      assert(nodes.has(r.page))
      if(r.kind)assert(badges[r.kind] && (r.kind==='material'||r.where&&r.quote))
    }
  }
}
assert(nodes.get('material/copper').neighbors.get(nodes.get('part/tsv')).some(r=>r.page==='page/semiconductor-hbm'&&r.kind==='page'))
assert(nodes.get('place/grid').neighbors.has(nodes.get('page/power-transformer-pad')))
assert(nodes.get('page/ai-dgx-spark').neighbors.get(nodes.get('company/samsung')).some(r=>r.badge==='산업 예시'))
assert(nodes.get('page/ai-dgx-spark').neighbors.get(nodes.get('company/samsung')).some(r=>r.badge==='분해 확인'))
console.log('Industry map',nodes.size,'nodes',links/2,'connections',Object.keys(data.pages).length,'drawings')
