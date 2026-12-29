// Split a lump of a drawing where one number holds two parts, following `split` in depth/<slug>.json.
//   node _tools/split-part.mjs automotive-tesla-model-y
// Works with the former part numbers, before regroup.mjs. `keep` names the solids that stay with
// the old number, `take` the ones that leave, each as [kind, colour]. The print is divided by the
// solids: each stroke goes to the part whose corners it touches, and
// stays with the old number if it touches neither. Afterwards run project-sedan.mjs.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
const [slug]=process.argv.slice(2),root=new URL('../',import.meta.url)
const {split}=JSON.parse(readFileSync(new URL('_tools/depth/'+slug+'.json',root),'utf8'))
const open=kind=>{
 const url=new URL('assets/sage/'+kind+'/'+slug+'.json',root)
 return {value:JSON.parse(gunzipSync(Buffer.from(JSON.parse(readFileSync(url,'utf8')).gzip,'base64'))),
  save:v=>writeFileSync(url,JSON.stringify({gzip:gzipSync(JSON.stringify(v),{level:9}).toString('base64')}))}
}
const rank=k=>{const [a,b]=k.slice(1).split('-');return +a*100+ +b}
const solid=open('solids'),art=open('models'),rows=solid.value,{shapes,frames}=art.value
const flat=([x,y,z])=>[309+Math.sqrt(.75)*(x-y),600+(x+y)/2-z]
function corners([kind,,...v]){
 const three=a=>Array.from({length:a.length/3},(_,i)=>a.slice(i*3,i*3+3))
 if(kind==='p')return three(v)
 if(kind==='l')return three(v.slice(1)).flatMap((p,i,line)=>i?Array.from({length:12},(_,n)=>p.map((x,j)=>x+(line[i-1][j]-x)*n/12)):[p])
 if(kind==='b'){const [x,y,z,w,d,h]=v;return [0,1,2,3,4,5,6,7].map(i=>[x+(i&1)*w,y+(i>>1&1)*d,z+(i>>2)*h])}
 throw Error(kind+' has no corners here')
}
for(const [old,parts] of Object.entries(split))for(const [key,{keep,take}] of Object.entries(parts)){
 assert(!rows.some(r=>r[0]===key),key+' is split already')
 const at=rows.findIndex(r=>r[0]===old),[,offset,...all]=rows[at]
 const listed=([kind,colour])=>(keep||take).some(([k,c])=>k===kind&&(!c||c===colour))
 const leaves=e=>listed(e)===!keep,stay=all.filter(e=>!leaves(e)),go=all.filter(leaves)
 assert(stay.length&&go.length,old+' has nothing to split')
 rows[at]=[old,offset,...stay]
 rows.push([key,offset,...go])
 const points=[stay,go].map(list=>list.flatMap(corners).map(flat))
 const far=(p,q)=>q.reduce((n,[x,y])=>Math.min(n,Math.hypot(x-p[0],y-p[1])),Infinity)
 let worst=0,moved=0
 // The print of the Model S is baked from the solids again. Only drawn strokes are divided here.
 if(!art.value.solo)for(const [n,frame] of frames.entries())frames[n]=frame.flatMap(row=>{
  if(row[0]!==old)return [row]
  const runs=[]
  for(const element of shapes[row[1]].match(/<[a-z][^>]*>/g)){
   const box=(element.match(/points="([^"]+)"|\sd="([^"]+)"/)||[]).slice(1).find(Boolean).match(/-?\d+(?:\.\d+)?/g).map(Number)
   const own=Array.from({length:box.length/2},(_,i)=>box.slice(i*2,i*2+2))
   const near=points.map(q=>own.reduce((n,p)=>n+far(p,q),0)/own.length),part=near[1]<near[0]&&near[1]<4?1:0
   worst=Math.max(worst,near[part])
   if(runs.at(-1)?.part!==part)runs.push({part,html:'',own:[]})
   const run=runs.at(-1);run.html+=element;run.own.push(...own)
  }
  moved+=runs.filter(r=>r.part).length
  return runs.map(({part,html,own})=>{
   const xs=own.map(p=>p[0]),ys=own.map(p=>p[1]),x=Math.min(...xs),y=Math.min(...ys),r=v=>Math.round(v*10)/10
   return [part?key:old,shapes.push(html)-1,row[2],row[3],r(x),r(y),r(Math.max(...xs)-x),r(Math.max(...ys)-y)]
  })
 })
 console.log(slug,old,'keeps',stay.length,'solids,',key,'takes',go.length,'and',moved,'pieces of the print, farthest stroke',worst.toFixed(2))
}
rows.sort((a,b)=>rank(a[0])-rank(b[0]))
solid.save(rows);art.save(art.value)
