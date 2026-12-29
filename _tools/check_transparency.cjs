// Shared by check_defaults and check_layers. Inspect the settled drawing, not
// the requested mode. Parent transforms and nested opacity affect the result.
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {gunzipSync}=require('node:zlib')
const rocket='space-starship'
let last,art
// A handset has no file of its own: the page draws it from the measures of the model.
async function original(slug,variant){
 const id=slug+'/'+(variant||'')
 if(last!==id){
  if(variant)art=(await import('../assets/sage/desk/phone-geometry.js')).phoneDrawing(variant)
  else if(slug===rocket){
   const file=readFileSync(join(__dirname,'../assets/sage/rocket.js'),'utf8')
   const source=JSON.parse(file.split('const sageRocketArt = ')[1])
   let i=0
   const frames=source.frames.map(f=>f.items.map(([id,x,y,,,,was])=>[id,i++,x,y,was]))
   art={frames:frames.map(f=>f.filter(([id])=>id!=='ref')),exterior:frames[1].filter(([id])=>id==='ref')}
   assert.equal(art.exterior.length,1,'one complete Starship silhouette')
  }else{
   const source=JSON.parse(readFileSync(join(__dirname,'../assets/sage/models',slug+'.json'),'utf8'))
   art=source.gzip?JSON.parse(gunzipSync(Buffer.from(source.gzip,'base64'))):source
  }
  last=id
 }
 return art
}
const shell=async(slug,source)=>source.skinKeys?new Set(source.skinKeys):(await import('../assets/sage/desk/skin.js')).shellKeys(slug,source)
function inspectSvg(m){
 const svg=m.querySelector(':scope > svg'),inverse=svg.getScreenCTM().inverse()
 const alpha=el=>{
  let opacity=1
  for(let n=el;n!==svg.parentNode;n=n.parentNode)opacity*=Number(getComputedStyle(n).opacity)
  return opacity
 }
 const rows=[...svg.querySelectorAll('[data-piece],[data-shape]')].map(n=>{
  const {a,b,c,d,e,f}=inverse.multiply(n.getScreenCTM())
  return {key:n.dataset.piece??n.dataset.coverPiece,cover:n.hasAttribute('data-cover-piece'),shape:Number(n.dataset.shape),matrix:[a,b,c,d,e,f],
   skin:!!n.closest('[data-skin]'),opacity:alpha(n)}
 })
 const skins=[...svg.querySelectorAll('[data-skin]')].map(n=>{
  const rect=n.getBoundingClientRect()
  return [alpha(n),rect.width,rect.height]
 })
 return {rows,skins,box:svg.getAttribute('viewBox')}
}
function sameRows(rows,source,label){
 assert.equal(rows.length,source.length,label+' fragment count')
 // Keep depth order and repeated facets, including the authored outside.
 rows.forEach((r,index)=>{
  const [key,i,x,y]=source[index]
  assert.equal(r.shape,i,label+' shape '+index)
  assert.equal(r.key,key,label+' piece '+i)
  const target=[1,0,0,1,x,y]
  assert(r.matrix.every((v,k)=>Math.abs(v-target[k])<.002),
   label+' '+key+' shape '+i+' transformed '+r.matrix+' expected '+target)
 })
}
async function checkProjection(model,slug,mode){
 const source=await original(slug,await model.getAttribute('data-variant'))
 const {frames,partial,exterior,panelOffsets}=source
 const {rows,skins,box}=await model.evaluate(inspectSvg)
 const label=slug+' '+mode
 const ghost=mode==='partial'
 const outer=ghost&&await shell(slug,source)
 if(ghost){
  assert(skins.length,label+' missing translucent shell')
  assert(skins.every(([a])=>a===.5),label+' shell must be 50% opaque')
  assert(skins.some(([,w,h])=>w>0&&h>0),label+' empty shell')
  assert(rows.some(r=>!r.skin&&r.key),label+' no opaque interiors')
 }else assert.equal(skins.length,0,label+' stale translucent shell')
 for(const r of rows)assert.equal(r.opacity,r.skin ? .5 : 1,label+' opacity '+r.key)
 if(ghost&&exterior&&slug!==rocket&&!panelOffsets){
  assert.equal(skins.length,1,label+' shell must composite once')
  assert(rows.every(r=>r.skin===r.cover),label+' only the exterior should fade')
  assert(rows.slice(-exterior.length).every(r=>r.cover),label+' shell must be on top')
  const internals=(partial||frames[1]).filter(([key])=>!outer.has(key))
  sameRows(rows.filter(r=>!r.skin),internals,label+' internals')
  sameRows(rows.filter(r=>r.skin),exterior,label+' shell')
 }else{
  // An entry of the Starship holds pieces inside and outside. The shell goes by piece.
  const piece=slug===rocket&&new Map(frames.flat().map(r=>[r[1],r[4]]))
  if(ghost)for(const r of rows)assert.equal(r.skin,outer.has(piece?piece.get(r.shape):r.key),label+' shell assignment '+r.key)
  const full=exterior&&(mode==='assembled'||ghost&&panelOffsets)?exterior:frames[mode==='exploded'?0:1]
  sameRows(rows,full,label)
 }
 return {box,signature:JSON.stringify(rows.map(r=>[r.key,r.shape,r.skin]))}
}

// Install only in the Playwright page after Three.js was loaded by a real
// gesture. Observe the meshes rendered for a new turn without touching their pose.
function observeScene(){
 if(window.layerMeshes){window.layerMeshes.clear();return}
 const captured=window.layerMeshes=new Map()
 const proto=THREE.Scene.prototype,previous=proto.onBeforeRender
 proto.onBeforeRender=function(...args){
  // Capture before render, since the opaque base and its translucent shell
  // can be different passes and visibility/materials may be restored afterwards.
  this.traverseVisible(mesh=>{
   if(!mesh.isMesh)return
   const mat=mesh.material
   if(!mat.colorWrite)return // Ignore the shell's depth-only pass.
   captured.set(mesh.id,{id:mesh.id,key:mesh.userData.key,was:mesh.userData.was,skin:!!mesh.userData.skin,matrix:mesh.matrixWorld.toArray(),
    opacity:mat.transparent?(mat.uniforms?.alpha?.value??mat.opacity):1})
  })
  return previous.apply(this,args)
 }
}
function readScene(){
 const parts=Array.from(window.layerMeshes.values()).sort((a,b)=>a.id-b.id)
 window.layerMeshes.clear()
 return parts
}
async function checkOrbit(slug,[partial,exploded,assembled,again],variant){
 const outer=await shell(slug,await original(slug,variant))
 assert(assembled.length&&exploded.length,slug+' 3D missing opaque scene')
 assert(partial.some(m=>m.opacity===.5),slug+' 3D missing translucent shell')
 assert(partial.some(m=>m.opacity===1),slug+' 3D missing opaque interior')
 for(const m of partial)assert.equal(m.opacity,m.skin||outer.has(m.was) ? .5 : 1,slug+' 3D opacity '+m.key)
 assert([...assembled,...exploded].every(m=>m.opacity===1),slug+' 3D leaked shell opacity')
 assert.deepEqual(partial,again,slug+' 3D appearance changed after cycling')
 if(slug===rocket)return // Side-by-side stages and the standalone stack are different meshes.
 const closed=new Map(assembled.map(m=>[m.id,m]))
 let shared=0
 for(const m of partial){
  if(!closed.has(m.id))continue
  shared++
  assert.deepEqual(m.matrix,closed.get(m.id).matrix,slug+' displaced 3D part '+m.key)
 }
 assert(shared>0,slug+' no meshes in common with exterior')
}
module.exports={checkProjection,observeScene,readScene,checkOrbit}
