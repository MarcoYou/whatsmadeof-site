// Publish all projections of a new native product from the same stable part keys.
// Usage: node _tools/build-product.mjs starlink [--check]
import {readFileSync,writeFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {gzipSync,gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {nativeProducts} from './native-products.mjs'
const id=process.argv[2]
assert.match(id||'',/^[a-z][a-z0-9-]+$/)
const product=[...nativeProducts.values()].find(p=>p.id===id)
assert.ok(product,'Unknown native product: '+id)
const {slug,category,sector,title,group,model,refs,examples,brand,facts,scene,keywords}=product
const base=new URL('../',import.meta.url)
const read=path=>readFileSync(new URL(path,base),'utf8')
const json=JSON.stringify
const catalog=name=>JSON.parse(read('assets/sage/'+name+'.js').slice('export default '.length).trim().replace(/;$/,''))
const index=catalog('supply/index'),industry=catalog('industry-data')
const {art,rows}=product.geometry()
const nodes={},titles={},companies={},lines=[],out=new Map()
const materialNames={krypton:'크립톤'}
for(const [key,[name,spec,part,materials=[],links=[],edges=[]]] of Object.entries(product.nodes)){
 assert.match(key,/^(root|L\d+(-\d+)?)$/)
 const parent=key.split('-')[0],parts=part?[part]:[]
 for(const link of links)titles[link]=index.products[link][0]
 for(const edge of edges){
  const [company,code]=index.companies[edge.id]
  companies[edge.id]??={name:company,code,product:title,url:edge.url}
 }
 const mats=materials.map(id=>{
  const name=industry.materials[id]??=materialNames[id]
  assert.ok(name,id)
  const confirmed=id==='krypton'
  return {id,name,basis:confirmed?'diagram':'typical',quote:confirmed?'초기형 전기 추진용 기체':'기능에 따른 일반 소재이며 실제 채택 여부는 미확인'}
 })
 nodes[key]={name,spec,parts,materials:mats,links,edges}
 if(key!==parent){
  assert.ok(nodes[parent]&&part,key)
  industry.parts[part]??=name
  lines.push([nodes[parent].name,name,['part/'+part],mats.map(m=>['material/'+m.id,m.basis==='diagram'?'uses':m.basis,'상세도',m.quote]),links])
 }
}
assert.equal(slug,category+'-'+id)
assert.ok(nodes.root.edges.length)
if(scene){
 const [x,y,w,h]=scene.area
 assert.ok([x,y,w,h].every(Number.isFinite)&&w>0&&h>0&&x>=w/2&&y>=h/2&&x+w/2<=100&&y+h/2<=100)
}
const keys=Object.keys(nodes).filter(k=>k.includes('-')).sort()
for(const projection of [rows,...art.frames])assert.deepEqual(projection.map(row=>row[0]).sort(),keys)
const page={title,sector,model,brand,facts,refs,examples,nodes}
out.set('assets/sage/supply/pages/'+slug+'.js','window.WMChain='+json({slug,page,titles,companies})+';\n')
industry.pages[slug]=lines
index.products[slug]=[title,sector,Object.entries(nodes).map(([k,n])=>[k,n.name,n.materials.map(m=>m.name),n.edges.map(e=>[e.id,e.kind,e.role])])]
out.set('assets/sage/industry-data.js','export default '+json(industry)+'\n')
out.set('assets/sage/supply/index.js','export default '+json(index)+';\n')
const pack=obj=>json({gzip:gzipSync(json(obj),{level:9}).toString('base64')})
out.set('assets/sage/models/'+slug+'.json',pack(art))
out.set('assets/sage/solids/'+slug+'.json',pack(rows))
const thumbnail='assets/sage/supply/thumbs/'+slug+'.webp'
const card={id,group,t:title,s:nodes.root.spec,kind:'제품',suppliers:brand,keywords:keywords+' '+keys.map(k=>nodes[k].name).join(' '),
 parts:Object.entries(titles).map(([s,n])=>({id:s.slice(s.indexOf('-')+1),n,url:s+'.html'})),tags:[group],url:slug+'.html',
 svg:'<img loading="lazy" alt="" width="100%" height="138" src="'+thumbnail+'">',scene}
const source=read('explore.html').split('\n')
const entry=source.findIndex(s=>s.startsWith('{"id":"'+id+'",')&&s.includes('"url":"'+slug+'.html"'))
const header=source.findIndex(s=>s.startsWith('{const s=SECTORS.find(s=>s.slug==="'+category+'"')&&s.endsWith('s.items.push('))
assert(header>=0,category)
source.splice(entry<0?header+1:entry,entry<0?0:1,json(card)+',')
out.set('explore.html',source.join('\n'))
const url='explore.html#sage/'+slug
const tree=Object.entries(nodes).slice(1).map(([key,n])=>{
 const tag=key.includes('-')?'p':'h3'
 return '<'+tag+'><a href="'+url+'/'+key+'">'+n.name+'</a></'+tag+'>'
}).join('\n')
out.set('products/'+category+'/'+slug+'.html',`---
layout: none
permalink: /${slug}.html
---
<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<script src="assets/sage/desk/entry.js"></script>
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} 분해 구조도 · WhatsMadeOf</title>
<link rel="stylesheet" href="assets/sage/desk/fonts.css">
<link rel="stylesheet" href="assets/sage/desk/soft-sage.css">
<link rel="stylesheet" href="assets/sage/product.css">
<link rel="stylesheet" href="assets/sage/supply/chain.css">
</head>
<body class="kit-app"><main class="kit-card">
<h1 class="kit-title">${title}</h1>
<a class="kit-btn" href="${url}">제품 구조 열기</a>
<p>${brand} · ${model}</p>
<img src="${thumbnail}" width="420" style="max-width:100%" alt="${title} 조립도">
<p>${nodes.root.spec}</p>
<section id="tree"><h2>구성 부품</h2>
${tree}
</section>
</main>
<script src="assets/sage/supply/pages/${slug}.js"></script>
<script src="assets/sage/product.js"></script>
<script src="assets/sage/supply/chain.js"></script>
</body></html>
`)
// The normal Pages gate runs without a browser. Check data and model consistency
// there too, keeping thumbnail regeneration in the full developer check.
if(process.argv.includes('--check-data')){
 for(const [name,value] of out){
  const current=read(name)
  if(name.endsWith('.json')){
   const unzip=v=>gunzipSync(Buffer.from(JSON.parse(v).gzip,'base64'))
   assert.ok(unzip(current).equals(unzip(value)),name+' is stale')
  }else assert.ok(current===value,name+' is stale')
 }
 console.log(slug,'catalogue and geometry in sync')
 process.exit(0)
}
// Render the assembled frame only. No duplicate preview illustration or artwork URL.
const frame=art.frames[1]
assert.ok(frame.every(r=>!r[2]&&!r[3]))
const [x,y]=[4,5].map(i=>Math.min(...frame.map(r=>r[i]))-9)
const [w,h]=[4,5].map((i,j)=>Math.max(...frame.map(r=>r[i]+r[i+2]))-[x,y][j]+9)
const markup='<svg xmlns="http://www.w3.org/2000/svg" width="880" height="680" viewBox="'+[x,y,w,h].join(' ')+'"><defs>'+art.defs+'</defs>'+frame.map(r=>art.shapes[r[1]]).join('')+'</svg>'
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const tab=await browser.newPage()
 const encoded=await tab.evaluate(async xml=>{
  const im=new Image(),canvas=document.createElement('canvas')
  canvas.width=880;canvas.height=680
  im.src=URL.createObjectURL(new Blob([xml],{type:'image/svg+xml'}))
  await im.decode()
  canvas.getContext('2d').drawImage(im,0,0)
  return canvas.toDataURL('image/webp',.95).split(',')[1]
 },markup)
 out.set(thumbnail,Buffer.from(encoded,'base64'))
}finally{await browser.close()}
for(const [name,value] of out){
 const file=new URL(name,base)
 if(process.argv.includes('--check'))assert.ok(readFileSync(file).equals(Buffer.from(value)),name+' is stale')
 else writeFileSync(file,value)
}
console.log(slug,keys.length,'parts,',out.size,'artifacts')
