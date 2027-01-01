// Use the existing Starship V3 scale and positions, including its stated
// representative arrangement. This is the stowed payload, not a substitute
// for the other generation of Starlink on the standalone product page.
import {neutral as m,repeat,grid,sheet,round} from './geometry.mjs'
import {partMesh} from '../../assets/sage/desk/solid-mesh.js'
import {projector} from '../tesla-exterior.mjs'
import {compact} from './paths.mjs'
import {readFileSync} from 'node:fs'
import {runInThisContext} from 'node:vm'
import assert from 'node:assert/strict'

// products/space/space-starship.html, SAT, sat1 and pezF in drawing units.
// The guide and chain are schematic. Do not assign vendors or dimensions.
const sides=[-1,1],gold='#c9a23b',silver='#bfc7cf',steel='#828d9a'
function dispenser(g){
 for(const s of sides){
  g.box(steel,0,s*8.75,-1.5,27.5,1.5,1.5)
  const x=s*6.5
  g.plate(gold,x,0,0,12.5,37.2,2.1,.45)
  g.box('#85632d',x,0,2.1,3.1,35.4,.05)
  g.box(m.iron,x,0,2.15,1.85,35,.07)
  for(const b of sides){
   g.box('#e3bc5a',x+b*4.7,0,2.1,.65,34,.32)
   g.box(m.steel,x+b*1.22,0,2.16,.37,34.8,.2)
  }
  repeat(21,i=>{
   const y=(i-10)*1.59
   g.box(m.gun,x,y,2.22,1.51,1.26,.15)
   g.box(m.bright,x,y,2.37,1.16,.31,.08)
  })
  for(const t of sides){
   const tx=10.25*s,ty=18*t
   g.plate(steel,tx,ty,0,1.3,1.3,42.75,.08)
   g.box(silver,tx+.57,ty,2.2,.23,.65,40.4)
   g.box(m.iron,tx,ty+.65,2.2,.53,.04,40)
   for(const z of [2.12,41.18])g.plate(silver,tx,ty,z,1.66,1.66,.78,.23)
   g.plate(m.gun,tx,ty,42.75,1.3,1.3,.11,.08)
   g.disc(m.bright,tx,ty,42.86,.37,.08)
   g.box(m.dark,x,ty*.9,2.36,2,.55,.36)
   for(const side of sides)g.stud(m.bright,x+side*3.42,ty*.94,2.1,.33)
  }
  g.box(steel,10.25*s,0,41.65,1,36,1)
  g.box(steel,0,18*s,41.65,20.5,1,1)
 }
}
function satellites(g){
 for(const s of sides){
  const x=6.5*s
  repeat(12,i=>{
   const z=i*1.75
   g.plate(i%2?'#acb7bf':'#c8cfd4',x,0,z,12,34.2,1.5,.35)
   for(const t of sides){
    g.box(m.dark,x+6*t,0,z+.55,.08,30.7,.33)
    g.box(m.iron,x,17.1*t,z+.55,7.1,.08,.33)
    for(const j of sides)g.box(silver,x+5.1*j,17.1*t,z+.21,.9,.07,1.1)
   }
  })
  const z=20.75
  g.frame(m.steel,x,0,z,11.4,33.5,.12,.24)
  g.box(m.indigo,x,0,z,6.6,21.2,.15)
  grid(2,6,(i,j)=>g.box(i===0?'#486183':'#354967',x+(i-.5)*3.19,(j-2.5)*3.48,z+.15,2.93,3.24,.04))
  for(const i of sides){
   g.box(steel,x+i*4.62,0,z,.26,22.12,.12)
   for(const j of sides){
    const X=x+i*3.3,Y=j*14.02
    g.disc(m.gun,X,Y,z,2.16,.12)
    g.disc('#eef1f3',X,Y,z+.12,2.06,.13)
    g.rim(silver,X,Y,z+.25,1.77,1.67,.02,20)
   }
  }
 }
}
export function drawPayload(art,rows){
 if(!globalThis.THREE)runInThisContext(readFileSync(new URL('../../vendor/three-r147.js',import.meta.url),'utf8'))
 const T=globalThis.THREE,material=new T.MeshBasicMaterial(),unit=Math.sqrt(1.5)
 // The original depth-ordered sheets contain the two stages plus the
 // demonstration vehicle. Only the selected part needs a fine vector plate.
 // The stage grouper writes its viewport last when rebuilding this file.
 const {box}=art
 delete art.box
 const details=art.details={}
 art.box=box
 for(const [id,draw,z] of [['L6-1',dispenser,170.25],['L6-2',satellites,172.75]]){
  const row=rows.find(r=>r[0]===id)
  assert.equal(row[1][3],id)
  const pen=sheet([id]).part(0)
  draw(pen.move(44,-44,z))
  row.splice(2,row.length-2,...pen.dst.slice(2))
  const mesh=partMesh(T,row,material)
  const {box,body}=projector(T,[mesh],{tones:18,edge:1.7}).bake([0],22)
  const [dx,dy,dz]=row[1],[x,y,w,h]=box
  const left=309+(dx-dy)*Math.sqrt(.75)+x*unit
  const top=600+(dx+dy)*.5-dz+y*unit
  const shape='<g transform="scale('+round(unit)+') translate('+(-x)+' '+(-y)+')">'+compact(body[0])+'</g>'
  details[id]=[shape,...[left,top,w*unit,h*unit].map(round)]
  mesh.geometry.dispose()
 }
 material.dispose()
}
