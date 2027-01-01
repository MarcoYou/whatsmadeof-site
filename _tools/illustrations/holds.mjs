// The hull artwork belongs to the full-vessel drawing. These are separate
// educational sections seen after opening a hold, not more ship variants.
import {neutral as m,repeat,ring,range,pi,cos,sin} from './geometry.mjs'
function bottom(g){
 g.plate(m.iron,0,0,0,152,114,3,3)
 repeat(8,i=>g.box(m.steel,(i-3.5)*20,0,3,2,111,9))
 for(const s of [-1,1])g.box(m.gun,0,47*s,3,150,2,9)
 g.plate(m.gun,0,0,12,152,114,3,3)
 for(const s of [-1,1])g.box(m.steel,0,51*s,15,146,3,1)
}
function side(g,sign,h){
 // Cut the nearest plating down to the turn of the bilge.
 const x=sign*69
 g.box(m.iron,x,0,15,11,111,2)
 for(const a of [-1,1])g.box(a>0?m.gun:m.steel,x+sign*a*5,0,17,1.7,111,h)
 repeat(6,i=>g.box(m.bright,x,20*(i-2.5),17,8.4,2.1,h))
 g.box(m.steel,x,0,17+h,13,112,2)
}
function moss({part,finish}){
 const deck=part(0,[0,0,-71]),wall=part(1,[0,0,-32]),skirt=part(2,[0,0,20])
 const tank=part(3,[0,0,81],true),dome=part(4,[0,0,122])
 bottom(deck);side(wall,-1,55);side(wall,1,25)
 wall.box(m.gun,0,-54,15,137,2,55)
 repeat(7,i=>wall.box(m.steel,(i-3)*18,-52,15,2.2,4,55))
 skirt.rim(m.gun,0,0,15,51,46,4,52)
 skirt.rim(m.steel,0,0,19,49,46,48,56)
 ring(14,a=>skirt.move(0,0,0,a).box(m.gun,50,0,19,2.5,2,21))
 skirt.rim(m.gun,0,0,64,50,46,3,56)
 const meridian=range(29,i=>[48.5*sin(i*pi/28),-48.5*cos(i*pi/28)])
 tank.lathe(m.bright,0,0,68,meridian,52)
 tank.rim(m.gun,0,0,67,49,48.3,2.4,52)
 for(const s of [-1,1]){
  const z=s*23.5
  tank.rim(m.steel,0,0,68+z,42.8,41.8,.9,48)
 }
 dome.disc(m.gun,0,0,114.8,13,3)
 dome.disc(m.silver,0,0,117.8,10,6)
 dome.disc(m.steel,0,0,123.8,11,1.9)
 dome.boltsOn(9,8,125.7,1)
 for(const s of [-1,1]){
  dome.wire(m.iron,1.65,[4*s,0,125.7],[4*s,0,131],[4*s,4,134],[4*s,20,134])
  dome.roll(m.bright,4*s,20,134,2.6,2,'y')
 }
 return finish()
}
function membrane({part,finish}){
 const shell=part(0,[0,0,-77]),bond=part(1,[0,0,-49]),ply1=part(2,[0,0,-17])
 const core=part(3,[0,0,12]),foil=part(4,[0,0,46]),foam=part(5,[0,0,81])
 const ply2=part(6,[0,0,112]),lining=part(7,[0,0,143],true)
 shell.plate(m.gun,0,0,0,142,110,5)
 for(const y of [-42,0,42]){
  shell.box(m.iron,0,y,-12,139,4,12)
  shell.box(m.steel,0,y,-14,139,14,2)
 }
 repeat(7,i=>bond.plate('#87685a',18*(i-3),0,5,8,99,5,1.6))
 function laminate(g,z){
  g.box('#bd8b5f',0,0,z,130,101,4)
  for(const h of [1,2.6])g.box('#e3bc83',0,0,z+h,130.1,101.2,.65)
  repeat(6,i=>g.box('#c2956c',(i-2.5)*22,0,z+4,.52,99,.12))
 }
 laminate(ply1,10);laminate(ply2,46)
 for(const [g,z,h,c] of [[core,14,19,'#d1b481'],[foam,35,11,'#e3c692']]){
  g.box(c,0,0,z,130,101,h)
  for(const x of [-43,0,43])g.box('#bd9e72',x,0,z,1,101.3,h+.13)
  g.box('#b29872',0,0,z,130.2,1,h+.18)
 }
 foil.box(m.iron,0,0,33,132,103,1)
 foil.box(m.bright,0,0,34,132,103,1)
 lining.box(m.steel,0,0,50,130,101,1.32)
 // Orthogonal formed corrugations with raised intersections.
 for(const x of [-46,-15,15,46])lining.roll(m.bright,x,-50.5,51.2,2.6,101,'y',16)
 for(const y of [-34,0,34]){
  lining.roll(m.bright,-65,y,51.2,3,130,'x',16)
  for(const x of [-46,-15,15,46])lining.ball(m.bright,x,y,51.63,3.36)
 }
 return finish()
}
function container({part,finish}){
 const base=part(0,[0,0,-73]),sidewalls=part(1,[0,0,-39]),guide=part(2,[0,0,8])
 const hatch=part(3,[0,0,55],true),cargo=part(4,[0,0,92],true)
 bottom(base);side(sidewalls,1,52);side(sidewalls,-1,52)
 repeat(4,i=>{
  for(const s of [-1,1]){
   const x=(i-1.5)*32
   guide.box(m.gun,x,s*50,15,10,3,55)
   guide.box(m.steel,x,s*48,15,2,6,55)
  }
 })
 hatch.plate(m.iron,0,0,71,148,111,6)
 repeat(6,i=>hatch.box(m.steel,(i-2.5)*24,0,77,23,108,2))
 const colors=['#446a80','#b25e48','#39807d','#b19054','#994336','#647785']
 repeat(6,i=>repeat(2,k=>{
  const x=20*(i-2.5),z=79+21*k
  cargo.box(colors[(i+3*k)%6],x,0,z,19.75,86,20.5)
  for(const y of [-42,42])cargo.box(m.iron,x,y,z+20.55,19.64,1,.35)
  cargo.box(m.dark,x,43,z+1.2,.64,.3,18)
  for(const dx of [-7,-2,2,7])cargo.box(m.bright,x+dx,43.3,z+1,.54,.47,18)
  if(i===5)repeat(19,j=>cargo.box('#364958',x+9.8,(j-9)*4.3,z+.64,.55,.72,19))
  if(k===1)repeat(14,j=>cargo.box('#486471',x,(j-6.5)*5.8,z+20.5,18,.56,.19))
 }))
 return finish()
}
export const holds={'lng-carrier':moss,'lng-membrane':membrane,'port-ship':container}
