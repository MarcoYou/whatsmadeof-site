// Regroup the parts of a published drawing by role, following the plan in depth/<slug>.json.
//   node _tools/regroup.mjs ai-dgx-spark            apply the plan once
//   node _tools/regroup.mjs ai-dgx-spark --check    the published files match the plan
// The drawing keeps every piece where it is. Only the entry that a piece belongs to changes.
// Afterwards run evidence/build.mjs and hierarchy/build.py.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
const [slug,flag]=process.argv.slice(2),root=new URL('../',import.meta.url)
const read=p=>readFileSync(new URL(p,root),'utf8'),write=(p,s)=>writeFileSync(new URL(p,root),s)
const plan=JSON.parse(read('_tools/depth/'+slug+'.json'))
const wrapped=p=>{
 const s=read(p),i=s.indexOf('{'),j=s.lastIndexOf('}')+1
 return {value:JSON.parse(s.slice(i,j)),save:v=>write(p,s.slice(0,i)+JSON.stringify(v)+s.slice(j))}
}
const packed=p=>{
 const raw=JSON.parse(read(p))
 return {value:raw.gzip?JSON.parse(gunzipSync(Buffer.from(raw.gzip,'base64'))):raw,
  save:v=>write(p,JSON.stringify(raw.gzip?{gzip:gzipSync(JSON.stringify(v),{level:9}).toString('base64')}:v)+(read(p).endsWith('\n')?'\n':''))}
}
const page=wrapped('assets/sage/supply/pages/'+slug+'.js'),nodes=page.value.page.nodes
// old key -> new key, for every part and every former group
const map={},items=[]
for(const module of plan.modules)for(const item of module.items){
 assert.equal(item.key.split('-')[0],module.key,item.key)
 items.push({...item,module:module.key})
 for(const old of item.from){assert(!map[old],old+' is used twice');map[old]=item.key}
}
const now=['root',...plan.modules.flatMap(m=>[m.key,...m.items.map(i=>i.key)])]
if(flag==='--check'){
 assert.deepEqual(Object.keys(nodes),now)
 const drawn=new Set(packed('assets/sage/models/'+slug+'.json').value.frames.flat().map(r=>r[0]))
 assert.deepEqual([...drawn].sort(),items.map(i=>i.key).sort())
 console.log(slug,items.length,'entries match the plan')
 process.exit(0)
}
const before=Object.keys(nodes)
assert.deepEqual(before.filter(k=>k.includes('-')).sort(),Object.keys(map).sort(),'the plan must place every part exactly once')
for(const item of items){
 // A number that stood for one part may only go on for an entry that still holds it.
 if(before.includes(item.key))assert(item.from.includes(item.key),item.key+' was another part')
 assert(item.from.length===1||item.name&&item.spec,item.key+' needs a name and a description')
}
for(const old of before)if(old!=='root'&&!old.includes('-')){
 map[old]=plan.modules.some(m=>m.key===old)?old:plan.groups[old]
 assert(now.includes(map[old]),old+' has no new place')
}
const to=k=>k==='root'?k:map[k]
const union=(lists,id)=>[...new Map(lists.flat().map(x=>[id(x),x])).values()]
const node=(name,spec,olds,bundled)=>({name,spec,parts:union(olds.map(k=>nodes[k].parts),x=>x),
 materials:union(olds.map(k=>nodes[k].materials),m=>m.id),links:union(olds.map(k=>nodes[k].links||[]),x=>x),
 // A bundle keeps the makers that a teardown or an official source names, each with its
 // part in the role. General examples for a screw or a small battery are left out.
 edges:union(olds.map(k=>nodes[k].edges),e=>e.id+'|'+e.kind+'|'+e.role).filter(e=>!bundled||/^(분해 확인|공식 확인|정비 자료)$/.test(e.kind))})
const made={root:{...nodes.root,...plan.root||{}}},rows=[]
for(const module of plan.modules){
 const same=nodes[module.key]
 made[module.key]={...(same?structuredClone(same):{parts:[],materials:[],links:[],edges:[]}),name:module.name,spec:module.spec}
 for(const item of module.items){
  const first=nodes[item.from[0]],entry=made[item.key]=node(item.name||first.name,item.spec||first.spec,item.from,item.bundled)
  if(item.bundled)entry.parts=[slug+'-other']
  const peers=union(item.from.map(k=>nodes[k].peers||[]),p=>p.slug+'/'+p.key).filter(p=>p.slug!==slug)
  if(peers.length&&!item.bundled)entry.peers=peers
 }
}
page.value.page.nodes=made
page.save(page.value)
// the drawing and the turning model; the former key stays as the ninth value for the assembly motion
const rekey=row=>{const next=[...row];next[0]=to(row[0]);next[8]??=row[0];return next}
const art=packed('assets/sage/models/'+slug+'.json'),a=art.value
a.frames=a.frames.map(f=>f.map(rekey))
for(const name of ['exterior','partial'])if(a[name])a[name]=a[name].map(rekey)
for(const name of ['outerMesh','partialMesh'])if(a[name])a[name]=a[name].map(([k,...rest])=>[to(k),...rest])
if(a.solo){
 const solo={}
 for(const [k,row] of Object.entries(a.solo))(solo[to(k)]??=[]).push(rekey(row))
 a.solo=solo
}
a.together=true
if(a.skinKeys)a.skinKeys=[...new Set(a.skinKeys.map(to))]
art.save(a)
const solid=packed('assets/sage/solids/'+slug+'.json')
solid.save(solid.value.map(([k,...rest])=>[to(k),...rest]))
// search, names and materials
const index=wrapped('assets/sage/supply/index.js'),entry=index.value.products[slug]
entry[2]=Object.entries(made).map(([k,n])=>[k,n.name,n.materials.map(m=>m.name),n.edges.map(e=>[e.id,e.kind,e.role])])
index.save(index.value)
const industry=wrapped('assets/sage/industry-data.js'),lines=[],old=industry.value.pages[slug],leaf=before.filter(k=>k.includes('-'))
assert.equal(old.length,leaf.length)
for(const item of items){
 const from=item.from.map(k=>old[leaf.indexOf(k)]),n=made[item.key]
 if(item.bundled)industry.value.parts[slug+'-other']??=n.name
 lines.push([made[item.module].name,n.name,item.bundled?['part/'+slug+'-other']:union(from.map(x=>x[2]),x=>x),union(from.map(x=>x[3]),m=>m[0]),union(from.map(x=>x[4]),x=>x)])
}
industry.value.pages[slug]=lines
industry.save(industry.value)
// other drawings that point here
for(const file of readdirSync(new URL('assets/sage/supply/pages/',root))){
 if(file===slug+'.js'||!read('assets/sage/supply/pages/'+file).includes('"slug":"'+slug+'"'))continue
 const other=wrapped('assets/sage/supply/pages/'+file)
 for(const n of Object.values(other.value.page.nodes))if(n.peers){
  n.peers=union([n.peers.map(p=>p.slug===slug?{...p,key:to(p.key),title:p.title.split(' · ')[0]+' · '+made[to(p.key)].name}:p)],
   p=>p.slug+'/'+p.key).filter(p=>p.slug!==slug||!items.find(i=>i.key===p.key)?.bundled)
 }
 other.save(other.value)
}
// links between drawings, quantities and sources
const tsv=(file,change)=>{
 const p='_tools/hierarchy/'+file,s=read(p),seen=new Set()
 write(p,s.split('\n').map(line=>{const c=line.split('\t');return c[0]===slug||c[2]===slug?change(c)?.join('\t')??null:line})
  .filter(line=>line!==null&&(line===''||!seen.has(line)&&seen.add(line))).join('\n'))
}
const links=new Set()
for(const file of readdirSync(new URL('_tools/hierarchy/',root)).filter(f=>f.endsWith('-edges.tsv')||f==='memory.tsv'))tsv(file,c=>{
 if(c[0]===slug)c[1]=plan.links?.[c[2]]||to(c[1])
 if(c[2]===slug)c[3]=to(c[3])
 const id=c.slice(0,4).join('\t')
 return links.has(id)||items.find(i=>i.key===c[1]&&c[0]===slug)?.bundled?null:(links.add(id),c)
})
// A drawing of a bundled part may explain a part that stands.
if(plan.edges){
 const file='_tools/hierarchy/'+plan.edgeFile
 write(file,read(file).trimEnd()+'\n'+plan.edges.map(e=>[slug,...e].join('\t')).join('\n')+'\n')
}
tsv('quantities.tsv',()=>null)
const counts=items.filter(i=>i.count).map(i=>[slug,i.key,made[i.key].name,i.count[0],'-',i.count[1],i.count[2]].join('\t'))
if(counts.length)write('_tools/hierarchy/quantities.tsv',read('_tools/hierarchy/quantities.tsv').trimEnd()+'\n'+counts.join('\n')+'\n')
const file='_tools/evidence/observations.json',raw=read(file),proof=JSON.parse(raw),seen=new Set()
for(const list of [proof.claims,proof.documents])for(const x of list){
 const [s,k]=x.path.split('/')
 if(s!==slug)continue
 x.path=slug+'/'+to(k)
 if(items.find(i=>i.key===to(k))?.bundled)x.bundled=true
 if(list===proof.claims){
  const id=JSON.stringify([x.path,x.firm,x.model])
  if(seen.has(id))x.bundled=true
  seen.add(id)
 }
}
write(file,JSON.stringify(proof,null,/^\{\n(\s+)/.exec(raw)?.[1]??' ')+(raw.endsWith('\n')?'\n':''))
// saved links and favourites
const moved=JSON.parse(read('_tools/depth/moved.json'))
moved[slug]={...moved[slug],...Object.fromEntries(Object.entries(map).filter(([k,v])=>k!==v))}
write('_tools/depth/moved.json',JSON.stringify(moved,null,1)+'\n')
const source=read('assets/sage/desk/moved.js')
write('assets/sage/desk/moved.js',source.replace(/export const moved=.*\n/,()=>'export const moved='+JSON.stringify(moved)+'\n'))
console.log(slug,leaf.length,'parts became',items.length,'entries in',plan.modules.length,'modules')
