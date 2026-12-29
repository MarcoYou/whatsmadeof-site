// Regroup the parts of a published drawing by role, following the plan in depth/<slug>.json.
//   node _tools/regroup.mjs ai-dgx-spark            apply the plan once
//   node _tools/regroup.mjs ai-dgx-spark --check    the published files match the plan
//   node _tools/regroup.mjs ai-dgx-spark --former   give the drawing its former part numbers back
//   node _tools/regroup.mjs ai-dgx-spark --redraw   and group the drawing again
// The older drawing tools (dgx-exterior, project-sedan, tesla-exterior) work with the former
// numbers. Run --former, then the tool, then --redraw. Names, sources and links stay as they are.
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
// The Starship is a print of two stages. Its rows are [key, x, y, w, h, picture].
const sheet=plan.sheet,print=sheet&&(()=>{
 const p='assets/sage/rocket.js',s=read(p),i=s.indexOf('{',s.indexOf('const sageRocketArt = ')),j=s.lastIndexOf('}')+1
 return {value:JSON.parse(s.slice(i,j)),save:v=>write(p,s.slice(0,i)+JSON.stringify(v)+s.slice(j))}
})()
// old key -> new key, for every part and every former group
const map={},items=[]
for(const module of plan.modules)for(const item of module.items){
 assert.equal(item.key.split('-')[0],module.key,item.key)
 items.push({...item,module:module.key})
 for(const old of item.from){assert(!map[old],old+' is used twice');map[old]=item.key}
}
const now=['root',...plan.modules.flatMap(m=>[m.key,...m.items.map(i=>i.key)])]
// The drawing and the turning model. The former number stays with each piece: it leads the
// assembly motion, and --former finds its way back with it.
const drawingFile='assets/sage/models/'+slug+'.json',solidFile='assets/sage/solids/'+slug+'.json'
const round=(x,n=1000)=>Math.round(x*n)/n
const slide=k=>sheet.slide[k]||[0,0],alone=k=>sheet.alone[map[k]]?.[k]||[0,0]
// Screen x runs with (x - y) * cos 30 of the model, screen y against z.
const turn=([x,y],[a,b,c],n)=>[round(a+x/Math.sqrt(3),n),round(b-x/Math.sqrt(3),n),round(c-y,n)]
const lists=['exterior','partial'],meshes=['outerMesh','partialMesh']
function redraw(){
 const to=k=>map[k],solid=packed(solidFile)
 if(print){
  // Hidden pieces slide straight out of the hull. `alone` closes the gaps between the
  // pieces of one entry when the reader looks at that entry only.
  const art=print.value
  for(const [n,frame] of art.frames.entries())frame.items=frame.items.map(([k,x,y,...rest])=>
   k==='ref'?[k,x,y,...rest]:[to(k),n?x:round(x+slide(k)[0]),n?y:round(y+slide(k)[1]),...rest,k,...n?[]:alone(k)])
  art.box=sheet.box
  print.save(art)
  solid.save(solid.value.map(([k,offset,...rest])=>[to(k),[...turn(slide(k),offset),k,...alone(k)],...rest]))
  return
 }
 const rekey=row=>{const next=[...row];next[0]=to(row[0]);next[8]??=row[0];return next}
 const art=packed(drawingFile),a=art.value
 a.frames=a.frames.map(f=>f.map(rekey))
 for(const name of lists)if(a[name])a[name]=a[name].map(rekey)
 for(const name of meshes)if(a[name])a[name]=a[name].map(([k,...rest])=>[to(k),...rest])
 if(a.solo){
  const solo={}
  for(const [k,row] of Object.entries(a.solo))(solo[to(k)]??=[]).push(rekey(row))
  a.solo=solo
 }
 a.together=true
 if(a.skinKeys)a.skinKeys=[...new Set(a.skinKeys.map(to))]
 art.save(a)
 solid.save(solid.value.map(([k,...rest])=>[to(k),...rest]))
}
function former(){
 const solid=packed(solidFile)
 if(print){
  const art=print.value
  for(const [n,frame] of art.frames.entries())frame.items=frame.items.map(([k,x,y,w,h,i,was])=>
   k==='ref'?[k,x,y,w,h,i]:[was,n?x:round(x-slide(was)[0]),n?y:round(y-slide(was)[1]),w,h,i])
  delete art.box
  print.save(art)
  solid.save(solid.value.map(([,offset,...rest])=>[offset[3],turn(slide(offset[3]).map(v=>-v),offset,100),...rest]))
  return
 }
 const back=([,...rest])=>[rest[7],...rest.slice(0,7)]
 const art=packed(drawingFile),a=art.value
 a.frames=a.frames.map(f=>f.map(back))
 for(const name of lists)if(a[name])a[name]=a[name].map(back)
 if(a.solo)a.solo=Object.fromEntries(Object.values(a.solo).flat().map(row=>[row[8],back(row)]).sort(([a],[b])=>rank(a)-rank(b)))
 delete a.together
 // Meshes carry no former number. They stand in the order of those numbers.
 const olds=Object.keys(map).filter(k=>k.includes('-')).sort((a,b)=>rank(a)-rank(b))
 assert.equal(solid.value.length,olds.length)
 for(const [i,row] of solid.value.entries())assert.equal(row[0],map[olds[i]],'mesh '+i)
 solid.save(solid.value.map(([,...rest],i)=>[olds[i],...rest]))
 // The skins of a car name their former numbers in the plan.
 for(const name of meshes)if(a[name]){
  const own=plan.meshes?.[name]||a[name].map(([k])=>items.find(i=>i.key===k).from).map(from=>from.length===1&&from[0])
  a[name]=a[name].map(([k,...rest],i)=>{assert.equal(map[own[i]],k,name+' '+i+' needs its former number in the plan');return [own[i],...rest]})
 }
 art.save(a)
}
const rank=k=>{const [a,b]=k.slice(1).split('-');return +a*100+(b===undefined?-1:+b)}
if(flag==='--check'){
 assert.deepEqual(Object.keys(nodes),now)
 const drawn=new Set((print?print.value.frames.flatMap(f=>f.items):packed('assets/sage/models/'+slug+'.json').value.frames.flat()).map(r=>r[0]))
 drawn.delete('ref')
 assert.deepEqual([...drawn].sort(),items.map(i=>i.key).sort())
 console.log(slug,items.length,'entries match the plan')
 process.exit(0)
}
if(flag==='--former'||flag==='--redraw'){
 flag==='--former'?former():redraw()
 console.log(slug,flag==='--former'?'has its former part numbers':'is grouped again')
 process.exit(0)
}
// A lump that split-part.mjs divided gets a record for each part, with the sources that name it.
for(const [old,parts] of Object.entries(plan.split||{}))for(const [key,part] of Object.entries(parts)){
 const lump=nodes[old],own=e=>part.roles?.includes(e.role)
 assert(!nodes[key]&&(part.roles||[]).every(r=>lump.edges.some(e=>e.role===r)),key+' has no such source')
 nodes[key]={name:part.name,spec:part.spec,parts:part.parts,materials:[],links:[],edges:lump.edges.filter(own)}
 lump.edges=lump.edges.filter(e=>!own(e))
 Object.assign(lump,part.rest)
}
const before=Object.keys(nodes).sort((a,b)=>a==='root'?-1:b==='root'?1:rank(a)-rank(b))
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
if(plan.clusters)page.value.page.clusters=plan.clusters
page.save(page.value)
redraw()
// search, names and materials
const index=wrapped('assets/sage/supply/index.js'),entry=index.value.products[slug]
entry[2]=Object.entries(made).map(([k,n])=>[k,n.name,n.materials.map(m=>m.name),n.edges.map(e=>[e.id,e.kind,e.role])])
index.save(index.value)
const industry=wrapped('assets/sage/industry-data.js'),lines=[],old=industry.value.pages[slug],leaf=before.filter(k=>k.includes('-'))
for(const [lump,parts] of Object.entries(plan.split||{}))for(const [key,part] of Object.entries(parts)){
 const id=slug+'-'+key.toLowerCase(),at=leaf.filter(k=>rank(k)<rank(key)).length
 old.splice(at,0,[old[leaf.indexOf(lump)][0],part.name,['part/'+id],[],[]])
 industry.value.parts[id]=part.name
}
assert.equal(old.length,leaf.length)
for(const item of items){
 const from=item.from.map(k=>old[leaf.indexOf(k)]),n=made[item.key]
 if(item.bundled)industry.value.parts[slug+'-other']??=n.name
 lines.push([made[item.module].name,n.name,item.bundled?['part/'+slug+'-other']:union(from.map(x=>x[2]),x=>x),union(from.map(x=>x[3]),m=>m[0]),union(from.map(x=>x[4]),x=>x)])
}
industry.value.pages[slug]=lines
Object.assign(industry.value.parts,plan.families)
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
 let [s,k]=x.path.split('/')
 if(s!==slug)continue
 k=Object.entries(plan.split?.[k]||{}).find(([,part])=>part.sources?.some(t=>x.source?.includes(t)))?.[0]||k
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
