// Generate the TC bonder's uncut shell using the same local PAGE.draw
// primitives as the cutaway. No part in the two existing sheets is replaced.
import {createRequire} from 'node:module'
import {readFileSync,writeFileSync} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
import {detail} from './solid-detail.mjs'
const {chromium}=createRequire(import.meta.url)('playwright')
const file=p=>new URL('../'+p,import.meta.url)
const read=p=>readFileSync(file(p),'utf8')
const path='assets/sage/models/ai-bonder.json'
const art=JSON.parse(gunzipSync(Buffer.from(JSON.parse(read(path)).gzip,'base64')))
const pageSource=read('products/ai/ai-bonder.html')
const engine=read('assets/diagram.js')
const cut='wall(b,...RM,true);front(b,...RM,1,RM[0]+XC-.2);'
const lid='airBox(b,...RM,1,true);'
const signal='lamp(b,...LM,-1);'
if(![cut,lid,signal].every(s=>pageSource.includes(s)))throw Error('TC bonder shell source changed')
const right=`wall(b,...RM,false);
 b.box(RM[0]-HX,RM[0]+HX,RM[1]-HY,RM[1]+HY,8,14,'#b9bdb9');
 legs(b,...RM);
 front(b,...RM,1);`
const whole=pageSource.replace(cut,right)
 .replaceAll(lid,'airBox(b,...RM,1,false);')
 .replace(signal,signal+'lamp(b,...RM,1);')
// The original drawing omits the right front corner. Continue the side
// access door and its glazing along the formerly open section.
const door=`decal(b,'x',X,[...B([[Y-12,180],[Y+74,180],[Y+74,98.5],[Y-12,98.5]]),
 ...B([[Y-12,44],[Y+74,44],[Y+74,98.5]]),...B([[Y+8,44],[Y+8,180]]),
 [rr(Y+17,Y+63,112,166,3),C.glass,ED],[rc(Y+11,Y+13,122,140),MAT.steel,ED]]);`
const closed=whole.replace("const X=RM[0]+HX,Y=RM[1];","const X=RM[0]+HX,Y=RM[1];"+door)
const src=closed.match(/<script>\s*(const PAGE\s*=[\s\S]*?)<\/script>/)[1]
// Only the cabinets, modules, controls and front exhaust ports are visible.
const body=engine.slice(0,engine.indexOf('const SEQ=[]'))
 .replace('drawnP[name]=1;', 'drawnP[name]=1;if(q.li!==6&&(q.li!==0||q.si!==3))return;')
const extract=`
 const fragmentsOut=fragments(sortBodies(BOD.asm)).map(f=>{
  const g=el('g',{},stack)
  paintItems(g,f.items)
  const b=g.getBBox()
  return ['L'+f.part.li+'-'+f.part.si,g.innerHTML,0,0,b.x,b.y,Math.max(.01,b.width),Math.max(.01,b.height)]
 })
 window.exterior={rows:fragmentsOut,defs:svg.querySelector('defs').innerHTML}
}`
const browser=await chromium.launch()
let exterior
try{
 const page=await browser.newPage()
 const errors=[]
 page.on('pageerror',e=>errors.push(e))
 await page.setContent('<svg id="fig"><defs></defs><g id="stack"></g><g id="ov"></g></svg>')
 await page.addScriptTag({content:src+'\n'+body+'\n'+extract})
 if(errors.length)throw errors[0]
 exterior=await page.evaluate(()=>window.exterior)
}finally{await browser.close()}
if(!exterior?.rows.length)throw Error('Missing TC bonder exterior')
// Keep gradient IDs unique inside the shared live SVG.
const prefix='tcOuter-'
const scope=s=>s.replaceAll('url(#','url(#'+prefix).replaceAll('id="','id="'+prefix)
const count=Math.max(...art.frames.flat().map(row=>row[1]))+1
if(count!==art.shapes.length&&!art.exterior)throw Error('Unreferenced TC bonder drawing')
art.shapes.length=count
const marker='<!--closed-bonder-->'
art.defs=art.defs.split(marker)[0]+marker+scope(exterior.defs)
art.exterior=exterior.rows.map(([key,svg,...box])=>[key,art.shapes.push(scope(svg))-1,...box.map(n=>Math.round(n*100)/100)])
// Emit just the new portions. The original shell and signal stay intact
// when the right panel folds away to show the production module.
const extra=closed.replace(/const shell=b=>\{[\s\S]*?\};\s*part\('모듈 외함 2개'/,
 `const shell=b=>{
  const x=RM[0],y=RM[1],X=x+HX,Y=y,xc=x+XC,yc=y+YC,t=2.6;
  b.box(xc,X,y+HY-t,y+HY,14,185.5,C.body);
  b.box(X-t,X,yc,y+HY-t,14,185.5,C.body);
  b.box(xc,X,yc,y+HY,185.5,188.5,C.body);
  const B=(q,c='#77797a')=>q.slice(1).map((v,i)=>[bar(q[i],v,.6),c]);
  front(b,...RM,1);
  ${door}
 };part('모듈 외함 2개'`)
 .replaceAll('airBox(b,...LM,-1);airBox(b,...RM,1,false);','airBox(b,RM[0],RM[1],1,false);')
 .replace('v0=-52,v1=62,z=188.5','v0=YC,v1=62,z=188.5')
 .replace(/const sign=b=>\{[^}]+\}/,'const sign=b=>{lamp(b,...RM,1);}')
const rows=detail('ai-bonder',extra,engine)
art.outerMesh=rows.filter(([id])=>['L6-0','L6-1','L6-5'].includes(id))
if(art.outerMesh.length!==3||new Set(art.exterior.map(r=>r[0])).size!==7)throw Error('Incomplete TC bonder shell')
// The source's exploded models are enlarged and offset for inspection.
// Reinvoke the original assembled branch so the plate, tools and rails
// share the actual module origin and the same scale as the enclosing box.
const openDispatch='part(n,{asm:f.asm,ex:b=>f.ex(SC(b,1,[d,d,d]))});'
if(!pageSource.includes(openDispatch))throw Error('TC bonder part dispatch changed')
art.partialMesh=detail('ai-bonder',pageSource.replace(openDispatch,'part(n,f.asm);'),engine)
 .map(([key,offset,...primitives])=>[key,offset,...primitives.map(([type,color,...coords])=>
  [type,color,...coords.map(n=>Math.round(n*1000)/1000)])])
if(art.partialMesh.some(r=>r.length<=2))throw Error('Empty assembled TC bonder mesh')
const doc=JSON.stringify({gzip:gzipSync(JSON.stringify(art),{level:9}).toString('base64')})
writeFileSync(file(path),doc)
console.log('TC bonder',art.exterior.length,'paths,',art.outerMesh.map(r=>r.length-2),'3D additions,',doc.length,'bytes')
