// The flat print of a vehicle, taken from its solid parts with a depth test, so
// that no part is painted in the wrong order. Hidden pieces stay in the list:
// the half open view and the motion need every part in its seat.
import {readFileSync} from 'node:fs'
import {runInThisContext} from 'node:vm'
import {projector} from './tesla-exterior.mjs'
import {partMesh} from '../assets/sage/desk/solid-mesh.js'
const round=v=>Math.round(v*100)/100

// sequence: the layers in the order in which they are fitted, the shell last.
// detail: pixels per unit for a part shown alone. A ship has finer marks for its size than a car.
// tones, edge: see projector.
// sheet: pixels for the longer side of a small part shown alone. Small machinery needs more.
// turns: parts whose face looks away from the reader, and the side (degrees) to print them from.
export function printVehicle(rows,{shell=['L7-0','L7-1','L7-2'],turns={},outerMesh=[],omitOccluded=false,sequence,detail=6,sheet=420,tones,edge}={}){
 if(!globalThis.THREE)runInThisContext(readFileSync(new URL('../vendor/three-r147.js',import.meta.url),'utf8'))
 const T=globalThis.THREE,meshes=[...rows,...outerMesh].map(row=>partMesh(T,row,new T.MeshBasicMaterial()))
 const {project,faces,sheets,bake}=projector(T,meshes,{tones,edge})
 const shapes=[],seen=new Map(),frames=[[],[]],solo={}
 const shape=s=>{if(!seen.has(s))seen.set(s,shapes.push(s)-1);return seen.get(s)}
 const all=rows.map((_,i)=>i),layer=i=>rows[i][0].split('-')[0],isShell=i=>shell.includes(rows[i][0])
 // A small part fills the sheet when it is shown alone. Trace it finer, so that its edges stay straight.
 const alone=i=>{
  const part=bake([i],detail),fine=Math.round(sheet/Math.max(part.box[2],part.box[3]))
  return fine<detail+2?part:{...bake([i],Math.min(sheet/10.5,fine)),box:part.box}
 }
 const parts=all.map(alone)
 const place=i=>{const [x,y,z]=rows[i][1];return project(-x,y,z).slice(0,2).map(round)}
 const spread=(i,body)=>[rows[i][0],shape(body||''),...place(i),...parts[i].box]
 for(const i of all){
  const key=rows[i][0],yaw=turns[key]
  let row=spread(i,parts[i].body[i])
  if(yaw!=null){
   // Turn the part, print it, and keep the middle of the picture where it was.
   const id=sheets.push(faces({geometry:meshes[i].geometry.clone().rotateZ((yaw+45)*Math.PI/180)}))-1
   const {body,box}=alone(id),middle=b=>[b[0]+b[2]/2,b[1]+b[3]/2],[a,b]=[parts[i].box,box].map(middle)
   const [,,x,y]=row
   row=[key,shape(body[id]),round(x+a[0]-b[0]),round(y+a[1]-b[1]),...box]
  }
  ;(solo[key]??=[]).push(row)
 }
 // Pieces that keep their place to each other are printed together. What stands
 // higher is nearer to the eye and is painted later.
 const groups=new Map()
 for(const i of all){const at=rows[i][1].join();if(!groups.has(at))groups.set(at,[]);groups.get(at).push(i)}
 const depth=ids=>{const [x,y,z]=rows[ids[0]][1];return project(-x,y,z)[2]}
 for(const ids of [...groups.values()].sort((a,b)=>depth(a)-depth(b))){
  const print=bake(ids,10).body
  for(const i of ids)frames[0].push(spread(i,print[i]))
  // Two groups in one place: each one alone must not show the gap that the other leaves.
  const layers=[...new Set(ids.map(layer))]
  if(layers.length>1)for(const k of layers){
   const own=ids.filter(i=>layer(i)===k),body=bake(own,10).body
   ;(solo[k]??=[]).push(...own.map(i=>spread(i,body[i])))
  }
 }
 for(const k of Object.keys(solo).filter(k=>!k.includes('-'))){
  const held=new Set(solo[k].map(r=>r[0]))
  solo[k].unshift(...frames[0].filter(r=>r[0].split('-')[0]===k&&!held.has(r[0])))
 }
 // Some studies only name working parts. Keep the unlabelled enclosure on
 // the assembled silhouette without adding it to any standalone component.
 const casing=outerMesh.map((_,i)=>all.length+i)
 const seated=all.filter(i=>!isShell(i)),inside=bake(seated,10).body,closed=bake([...all,...casing],12).body
 const row=(i,body)=>[rows[i][0],shape(body||''),0,0,...parts[i].box]
 // For non-vehicle studies the placement plan comes from the exploded
 // frame. A fully occluded underside has no ink or hit target at rest.
 const visible=(ids,ink)=>omitOccluded?ids.filter(i=>ink[i]):ids
 const partial=visible(seated,inside).map(i=>row(i,inside[i]))
 frames[1]=[...partial,...visible(all.filter(isShell),closed).map(i=>row(i,closed[i]))]
 const exterior=all.filter(i=>closed[i]).map(i=>row(i,closed[i]))
 for(const i of casing)if(closed[i])exterior.push([outerMesh[i-rows.length][0],shape(closed[i]),0,0,...bake([i],4).box])
 return {...(outerMesh.length&&{outerMesh}),shapes,defs:'',frames,solo,exterior,partial,skinKeys:shell,...(sequence&&{sequence}),turns:Object.fromEntries(Object.entries(turns).map(([k,yaw])=>[k,[yaw,Math.atan(Math.SQRT1_2)*180/Math.PI]]))}
}
