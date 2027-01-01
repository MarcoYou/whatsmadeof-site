import {neutral as m,grid,repeat} from './geometry.mjs'
import {board,leads,rail,die,array} from './circuitry.mjs'

// Six staggered flash dice on film. The stacked edge exposes the wire pads.
// A top corner dot locates pin one on the encapsulated package.
function flash({part,casing,finish}){
 const contacts=part(0,[0,0,-80]),substrate=part(1,[0,0,-40]),film=part(2,[0,0,8]),dice=part(3,[0,0,82])
 array(contacts,12,9,120,86,2,2)
 board(substrate,0,0,4,144,108,3,'#243b34')
 for(let i=0;i<20;i++){
   const x=i*5.6-53
   substrate.box(m.brass,x,48,7,2.4,4,.35)
   rail(substrate,x,45,7,.57,(i-10)*.55,-9)
 }
 repeat(6,i=>{
  const y=5-i*2.4,z=7.4+i*3.5
  film.box('#a18e73',0,y,z,112,73,.82)
  die(dice,0,y,z+.82,112,73,2.68,'#454763')
  leads(dice,-53,y+35,z+3.52,20,5.6,0,1.9,1.3)
  for(let j=0;j<20;j++){
   const x=5.6*j-53
   dice.wire(m.gold,.205,[x,y+35,z+3.76],[x,y+36,z+4.7],[x,46,z+3],[x,48,7.4])
  }
 })
 const body=casing(1)
 body.plate(m.rubber,0,0,7.24,143,107,22.6,2.7)
 body.plate('#333841',0,0,29.84,140,104,1.4,2.6)
 body.disc(m.gun,-61,42,31.24,2.3,.24)
 return finish()
}
function interposer({part,finish}){
 const c4=part(0,[0,0,-85]),lower=part(1,[0,0,-46]),sheet=part(2,[0,0,-12])
 const bridges=part(3,[0,0,18]),upper=part(4,[0,0,51],true),bond=part(5,[0,0,91])
 array(c4,12,8,122,84,2,2)
 lower.plate(m.iron,0,0,4,141,99,2)
 sheet.plate('#bdb39d',0,0,6,141,99,6)
 for(const x of [-46,0,46]){
   die(bridges,x,0,8,32,21,4.5)
   repeat(10,j=>bridges.box(m.gold,x+(j-4.5)*2.9,0,12.5,.55,19,.22))
 }
 upper.box('#344c57',0,0,12.8,141,99,2)
 for(const s of [-1,1]){
  for(let i=0;i<24;i++){
    const q=(i-11.5)*5.2
    lower.wire(m.copper,.45,[q,42*s,6],[q,32*s,6],[q*.91,22*s,6],[q*.91,1*s,6])
    upper.wire('#ba9c72',.34,[q,44*s,14.8],[q,37*s,14.8],[q*.85,26*s,14.8],[q*.85,s*.2,14.8])
  }
  grid(21,6,(i,j)=>bond.disc(m.gold,(i-10)*5.75,s*(13+j*5.7),15.24,1.29,.7))
 }
 return finish()
}
function underfill({part,finish}){
 const pcb=part(0,[0,0,-53]),contacts=part(1,[0,0,-14]),epoxy=part(2,[0,0,36]),die=part(3,[0,0,84],true)
 board(pcb,0,0,0,126,110,5)
 grid(5,5,(i,j)=>{
  const x=21*(i-2),y=19*(j-2)
  pcb.disc(m.brass,x,y,5,6.8,1)
  contacts.disc(m.copper,x,y,6,5.5,11)
  contacts.disc(m.steel,x,y,17,5.5,3)
  // A continuous web joins all five rows. The last row is sectioned to
  // show how the resin surrounds the sides of each contact.
  if(j<4)epoxy.box('#837061',x,y,5.1,21,19,14.7)
  else epoxy.box('#837061',x,y-6.5,5.1,21,6,14.7)
  if(j===4&&i<4)epoxy.box('#968272',x+10.5,y,5.1,9,8.5,14.7)
 })
 for(const k of [-1,1])epoxy.box('#a2846d',k*53,-2,5,3,93,9)
 die.plate(m.dark,0,0,20,104,94,6,1)
 die.box('#43475c',0,0,26,101,91,.8)
 die.frame('#666d7a',0,0,26.8,99,89,.22,.45)
 die.disc(m.steel,-44,39,26.85,1.7,.23)
 return finish()
}
function laser({part,finish}){
 const bottom=part(0,[0,0,-67]),base=part(1,[0,0,-36]),clad=part(2,[0,0,-7])
 const active=part(3,[0,0,21]),top=part(4,[0,0,48],true),electrode=part(5,[0,0,84])
 bottom.plate(m.brass,0,0,0,167,63,3,.75)
 base.box('#41465b',0,0,3,167,63,18)
 base.box('#58637b',0,0,21,167,63,1.5)
 clad.box('#608d9b',0,0,22.5,167,63,8)
 clad.box('#96b4b8',0,0,30.5,167,63,2.5)
 active.box('#b7896d',0,0,33,167,63,1.3)
 active.box('#d2b790',0,0,34.3,167,63,1)
 active.box('#b38977',0,0,35.3,167,63,1.3)
 active.box('#edab71',0,0,36.6,167,6,.84)
 top.box('#7c9ba9',0,0,36.6,167,63,5)
 top.box('#4e7485',0,0,41.6,167,18,6)
 top.box(m.indigo,0,0,47.6,167,12,1)
 for(const s of [-1,1])top.box(m.dark,0,s*21,41.6,167,20,1.4)
 electrode.plate(m.gold,0,0,48.6,162,12,2,1.6)
 electrode.box(m.brass,0,0,50.6,156,9,.44)
 return finish()
}
function photonics({part,finish}){
 const si=part(0,[0,0,-64]),box=part(1,[0,0,-26]),wave=part(2,[0,0,9])
 const arm=part(3,[0,0,52],true),ports=part(4,[0,0,85])
 si.box('#596678',0,0,0,168,98,6)
 box.box('#b6c4c7',0,0,6,168,98,4)
 for(let i=0;i<4;i++){
   const y=(i-1.5)*21
   wave.box(m.blue,-59,y,10,49,1.65,1.13)
   wave.box(m.blue,57,y,10,53,1.65,1.13)
   for(const s of [-1,1]){
     wave.wire('#447c91',.73,[-35,y,10.6],[-24,y+3*s,10.6],[21,y+3*s,10.6],[31,y,10.6])
     arm.box(m.brass,-1,y+s*5,10,51,2,2)
     arm.box(m.gold,-24,y+s*5,12,6,3,.56)
   }
   arm.box(m.copper,0,y,10,40,1.7,1.7)
   ports.box(m.dark,71,y,10,19,13,1)
   repeat(9,j=>ports.box(m.ice,64+1.7*j,y,11,.91,10,.63))
 }
 return finish()
}
export const packaging={'ai-nand':flash,'ai-interposer':interposer,'ai-underfill':underfill,'ai-laser':laser,'ai-photonics':photonics}
