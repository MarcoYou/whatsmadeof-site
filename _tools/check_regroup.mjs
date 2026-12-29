// Can the regrouped drawings be made again? For every plan in depth/, take the published drawing
// back to its former part numbers and group it again, in a copy. Both ways must fit exactly.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {cpSync,mkdtempSync,readFileSync,readdirSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {gunzipSync} from 'node:zlib'
const root=process.argv[2]||fileURLToPath(new URL('../',import.meta.url)),copy=mkdtempSync(join(tmpdir(),'regroup-'))
const take=p=>cpSync(join(root,p),join(copy,p),{recursive:true})
const content=p=>{
 const s=readFileSync(p,'utf8'),i=s.startsWith('{')?0:s.indexOf('{',s.indexOf('const sageRocketArt = ')),v=JSON.parse(s.slice(i,s.lastIndexOf('}')+1))
 return JSON.stringify(v.gzip?JSON.parse(gunzipSync(Buffer.from(v.gzip,'base64'))):v)
}
try{
 for(const p of ['_tools/regroup.mjs','_tools/depth','assets/sage/rocket.js'])take(p)
 const plans=readdirSync(join(root,'_tools/depth')).filter(f=>f!=='moved.json').map(f=>f.slice(0,-5))
 for(const slug of plans){
  const files=[slug==='space-starship'?'assets/sage/rocket.js':'assets/sage/models/'+slug+'.json','assets/sage/solids/'+slug+'.json']
  for(const p of [...files,'assets/sage/supply/pages/'+slug+'.js'])take(p)
  const run=flag=>execFileSync('node',[join(copy,'_tools/regroup.mjs'),slug,flag],{encoding:'utf8'})
  run('--check');run('--former')
  for(const p of files)assert.notEqual(content(join(copy,p)),content(join(root,p)),slug+' kept its new numbers')
  run('--redraw')
  for(const p of files)assert.equal(content(join(copy,p)),content(join(root,p)),p+' is not the same again')
 }
 console.log('Regrouped drawings made again without a difference:',plans.join(', '))
}finally{rmSync(copy,{recursive:true})}
