// Usage from the site root: node _tools/illustrations/build.mjs [--check] [slugs...]
// Reuse the existing Tesla/LNG depth test, bounds and material lighting. The
// source of truth for all three states and rotation is one drawing per product.
import {readFileSync,writeFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {printVehicle} from '../vehicle-print.mjs'
import {sheet} from './geometry.mjs'
import {compact} from './paths.mjs'
import {drawings} from './catalogue.mjs'
import {tintSheets} from './laminates.mjs'
import {holds} from './holds.mjs'
import {vessel} from '../vessel-exterior.mjs'
const args=process.argv.slice(2),check=args.includes('--check'),names=args.filter(a=>!a.startsWith('--'))
if(args.includes('--list')){console.log(Object.keys(drawings).sort().join('\n'));process.exit(0)}
const base=new URL('../../assets/sage/',import.meta.url)
const write=(dir,slug,v)=>{
  const url=new URL(dir+'/'+slug+'.json',base)
  const body=JSON.stringify({gzip:gzipSync(JSON.stringify(v),{level:9}).toString('base64')})
  if(check)assert(readFileSync(url,'utf8')===body,slug+' '+dir+' is stale')
  else writeFileSync(url,body)
  return body.length
}
for(const slug of names.length?names:Object.keys(drawings)){
  const meta=readFileSync(new URL('supply/pages/'+slug+'.js',base),'utf8')
  const page=JSON.parse(meta.replace(/^window\.WMChain=/,'').replace(/;\s*$/,'')).page
  const keys=Object.keys(page.nodes).filter(k=>k.includes('-'))
  assert.equal(typeof drawings[slug],'function','Unknown illustration '+slug)
  const {rows,...options}=drawings[slug](sheet(keys),slug)
  assert.deepEqual([...new Set(rows.map(r=>r[0]))].sort(),[...keys].sort(),slug)
  for(const [key,offset,...primitives] of [...rows,...options.outerMesh]){
    assert(primitives.length,slug+' '+key)
    for(const [type,c,...v] of primitives){
      assert(/^#[\da-f]{6}$/i.test(c)&&v.every(Number.isFinite)&&offset.every(Number.isFinite),slug+' '+key+' '+[type,c,...v])
      if(type==='b'||type==='c')assert(v.slice(3).every(n=>n>0),slug+' '+key+' '+[type,...v])
    }
  }
  const art=printVehicle(rows,{tones:18,edge:1.85,omitOccluded:true,detail:10,sheet:440,...options})
  tintSheets(art,rows)
  art.shapes=art.shapes.map(compact)
  if(Object.hasOwn(holds,slug)){
    art.skinKeys=[]
    vessel(slug,art)
  }
  // Memory plates share named SVG symbols across the detail and assembly views.
  if(slug==='ai-nand'){
    const index=art.solo['L1-1'][0][1]
    art.defs='<g id="ic-nand-stack">'+art.shapes[index]+'</g>'
    art.shapes[index]='<use href="#ic-nand-stack"/>'
  }
  for(const key of keys)assert(art.solo[key]?.some(r=>art.shapes[r[1]]),slug+' blank '+key)
  assert(art.exterior.length&&art.partial.length&&(art.outerMesh?.length||art.exterior.some(r=>art.skinKeys.includes(r[0]))),slug+' no cover')
  const size=write('models',slug,art)+write('solids',slug,rows)
  console.log(slug,keys.length,'parts',Math.round(size/1024)+' KiB')
}
