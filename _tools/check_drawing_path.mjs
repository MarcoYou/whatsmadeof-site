// Run offline with Node 22+ from anywhere: node _tools/check_drawing_path.mjs [site-root]
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'

const base=process.argv[2]?pathToFileURL(resolve(process.argv[2],'assets/sage')+'/'):new URL('../assets/sage/',import.meta.url)
const {hierarchy}=await import(new URL('desk/hierarchy.js',base))
const {originFor,products,structuresFor,nodeLabel}=await import(new URL('desk/structures.js',base))
const {default:db}=await import(new URL('desk/hierarchy-data.js',base))
const slugs=Object.keys(products)
assert.deepEqual(Object.keys(db.types).sort(),[...slugs].sort())
assert(slugs.length>=167&&db.references.length>=267,'Incomplete drawing catalogue')
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const href=(s,r)=>'#sage/'+(s==='space-starship'?'starship':s)+(r==='products/all'?'':r.slice('products'.length))
const render=new Map(),parents=new Map(),down=new Map()
for(const slug of slugs){
 const file=readFileSync(new URL('supply/pages/'+slug+'.js',base),'utf8')
 const {page:{nodes}}=JSON.parse(file.slice(file.indexOf('=')+1).trim().replace(/;$/,''))
 const ic=name=>'<i data-icon="'+name+'"></i>'
 render.set(slug,hierarchy({slug,nodes,products,esc,ic,href}).historyPath)
 parents.set(slug,new Set())
 down.set(slug,[])
}
// Derive the complete reverse index from the source relationships, independently
// of parentsFor(). Distinct locations in one drawing must remain distinct.
for(const [source,key,dest,layer] of db.references){
 const links=structuresFor(source,key).filter(x=>x.product===dest&&x.layer===layer)
 assert.equal(links.length,1,source+'/'+key+' to '+dest+'/'+layer)
 down.get(source).push(links[0])
 if(dest!==source)parents.get(dest).add(source+'/'+key)
}

const decode=s=>s.replaceAll('&quot;','"').replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&')
const attrs=tag=>Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map(([,k,v])=>[k,decode(v)]))
const text=html=>html.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()
const addr=step=>step.split('!')[0]
const checks={roots:0,empty:0,paths:0,deepest:0,reverse:0,part:0,material:0}
function check(slug,steps=[]){
 const trail=steps.join('~')
 const context=slug+' via '+trail
 const origin=originFor(slug,trail)
 if(steps.length)assert.equal(origin?.via,trail,context)
 const html=render.get(slug)(origin)
 const prior=steps.map(addr)
 const other=[...parents.get(slug)].filter(id=>!prior.includes(id))
 if(!prior.length&&!other.length){
  assert.equal(html,'',context)
  checks.empty++
  return html
 }
 assert.match(html,/^<nav class="drawing-path\b[^"]*"[^>]*>[\s\S]*<\/nav>$/,context)
 assert.equal((html.match(/aria-current="page"/g)||[]).length,1,context)
 const current=html.match(/<span([^>]*aria-current="page"[^>]*)>([^<]+)<\/span>/)
 assert(current&&current[2].trim()&&attrs(current[1])['aria-label'].includes(products[slug][0]),context+' current drawing')
 assert.doesNotMatch(html,/undefined|\[object Object\]|path-trail|data-action="return-part"/)
 // The latest source is shown inline. Multiple possible sources on a fresh
 // visit belong in the chooser, without a fabricated history step.
 const inline=prior.at(-1)||(other.length===1?other[0]:null)
 const more=prior.length+other.length>1
 const extraRoot=!!inline&&!inline.endsWith('/root')
 const chooser=html.match(/<button([^>]*data-action="path-options"[^>]*)>/)
 assert.equal(!!chooser,more,context+' disclosure')
 if(more){
  const button=attrs(chooser[1])
  assert.equal(button['aria-expanded'],'false',context)
  const parts=html.split('id="'+button['aria-controls']+'" hidden')
  assert(button['aria-label']&&parts.length===2,context+' hidden options')
  assert.equal((parts[0].match(/<a\b/g)||[]).length,Number(!!inline)+Number(extraRoot),context+' inline links')
 }
 const links=[]
 for(const [,tag,contents] of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)){
  const a=attrs(tag),target=a['data-target'],route=a['data-route']
  assert.equal(a['data-action'],'inside',context)
  assert(!a['aria-current']&&text(contents),context+' empty link or linked current page')
  assert(render.has(target),context+' unknown target '+target)
  assert.match(route,/^products\/(all|L\d+(-\d+)?)(\?via=[^#&]+)?$/,context)
  assert.equal(a.href,href(target,route),context+' inconsistent link')
  const [path,query]=route.split('?'),via=new URLSearchParams(query).get('via')||''
  const key=path==='products/all'?'root':path.slice('products/'.length)
  const expected=key==='root'?products[target][0]:nodeLabel(target,key)
  assert(expected&&[a['aria-label']||'',decode(text(contents))].some(label=>label.includes(expected)),
   context+' wrong label for '+target+'/'+key)
  if(via)assert(originFor(target,via),context+' invalid return path '+a.href)
  links.push({id:target+'/'+key,via})
 }
 assert.equal(links.length,(html.match(/data-action="inside"/g)||[]).length,context)
 assert.equal(new Set(links.map(l=>l.id+'?'+l.via)).size,links.length,context+' duplicate route')
 prior.forEach((id,i)=>{
  const prefix=steps.slice(0,i).join('~')
  assert(links.some(l=>l.id===id&&l.via===prefix),context+' missing step '+id+' via '+prefix)
 })
 const reverse=links.filter(l=>l.via.endsWith('!parent'))
 assert.deepEqual(reverse.map(l=>l.id).sort(),other.sort(),context+' alternate parents')
 assert.equal(links.length,prior.length+other.length+Number(extraRoot),context+' unexpected links')
 if(extraRoot){
  const root=inline.split('/')[0]+'/root'
  assert.equal(links[0].id,root,context+' source product')
  assert.equal(links[0].via,steps.slice(0,-1).join('~'),context+' source prefix')
 }
 if(inline)assert.equal(links[Number(extraRoot)].id,inline,context+' latest source')
 return html
}
for(const slug of slugs){
 check(slug)
 checks.roots++
 for(const parent of parents.get(slug)){
  const [target,key]=parent.split('/')
  check(target,[slug+'/root!'+key+'!parent'])
  checks.reverse++
 }
}
// Follow every reachable structural chain. Repeating a source would shorten
// the path in the application, so stop recursion at that point.
function visit(slug,steps){
 for(const link of down.get(slug)){
  if(steps.some(s=>addr(s)===addr(link.via)))continue
  const next=[...steps,link.via]
  check(link.product,next)
  checks.paths++
  checks.deepest=Math.max(checks.deepest,next.length)
  visit(link.product,next)
 }
}
for(const slug of slugs)visit(slug,[])
for(const [relation,groups] of [['part',db.parts],['material',db.uses]]){
 for(const group of Object.values(groups))for(const source of group){
  const target=group.find(id=>id.split('/')[0]!==source.split('/')[0])
  const [slug,key]=target.split('/')
  check(slug,[source+'!'+key+'!'+relation])
  checks[relation]++
 }
}
const ssd='semiconductor-nvme-ssd'
const source=new URLSearchParams('via=ai-dgx-spark%2FL1-2').get('via')
for(const steps of [[],[source]]){
 const example=text(check(ssd,steps))
 assert.match(example,/DGX 스파크.*SSD 2242.*2280 예시/)
}
for(const bad of ['missing/root','ai-dgx-spark/L5-4',source+'~'+source,source+'!root!material!x',
 '../other/root','ai-dgx-spark/L1-2" onmouseover="oops','__proto__/root','x'.repeat(8193)]){
 const origin=originFor(ssd,bad)
 assert.equal(origin,null,bad.slice(0,100))
 assert.equal(render.get(ssd)(origin),render.get(ssd)(null))
}
console.log('PASS',slugs.length,'drawings,',db.references.length,'references,',
 Object.values(db.types).filter(x=>x.length>1).length,'multi-category,',
 [...parents.values()].filter(p=>p.size>1).length,'multi-parent',checks)
