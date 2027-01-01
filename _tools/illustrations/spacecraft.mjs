import {neutral as m,grid,repeat,ring,at} from './geometry.mjs'
import {lens} from './optics.mjs'

function wheel({part,finish}){
 const pan=part(0,[0,0,-86],true),coil=part(1,[0,0,-32]),shaft=part(2,[0,0,37]),rim=part(3,[0,0,99])
 pan.plate(m.gun,0,0,0,116,116,4,13,3);pan.plate(m.bright,0,0,4,115,115,2,13,3)
 pan.disc(m.dark,0,0,6,55,3)
 pan.rim(m.gun,0,0,9,54,51,29,56)
 pan.rim(m.bright,0,0,38,54,50,2,56)
 pan.boltsOn(52,16,40,1.45)
 pan.corners(94,94,(x,y)=>{pan.disc(m.iron,x,y,6,4.8,1);pan.disc(m.ink,x,y,7,3,.5)})
 pan.box(m.iron,0,53,9,35,13,16)
 pan.box(m.dark,0,60,11,30,3,11)
 repeat(10,i=>pan.box(m.gold,-11+i*2.44,62,15,1.2,1.6,2))
 coil.rim(m.iron,0,0,9,28,14,11)
 ring(12,t=>{
  const slot=coil.move(0,0,0,t)
  slot.plate(m.gun,22,0,13,15,7,9,1.8)
  repeat(5,i=>slot.plate(i%2?m.copper:m.bronze,22,0,12+i*1.9,14,8,1.55,2))
 })
 shaft.rim(m.gun,0,0,9,12,4.2,26)
 shaft.rim(m.steel,0,0,33,11.5,8.1,5)
 shaft.rim(m.bright,0,0,33,7,4.2,6)
 ring(12,t=>shaft.ball(m.steel,...at(0,0,7.6,t,37.2),1.15))
 rim.rim(m.steel,0,0,12,49,38,24,64)
 rim.rim(m.bright,0,0,35,48,39,2,64)
 rim.rim(m.iron,0,0,24,38.4,12.1,4,56)
 rim.rim(m.gun,0,0,28,21,12.1,6)
 rim.boltsOn(17,8,34,1.35)
 ring(8,t=>{
  const h=rim.move(0,0,0,t)
  h.box(m.gun,29,0,28,19,3,5)
  h.disc(m.ink,45,0,37,1.3,.15)
 })
 return finish()
}
function cells(g,x,y,z,w,d,nx,ny){
 const W=w/nx,D=d/ny
 grid(nx,ny,(i,j)=>{
  const v=x+(i+.5)*W-w/2,u=y+(j+.5)*D-d/2
  const tint=['#213758','#304969','#344d70','#283e61'][(j*7+i*3+Math.floor(i/2))%4]
  g.plate(tint,v,u,z,W-.37,D-.38,.46,Math.min(.85,W*.13))
  g.box('#637c93',v,u,z+.46,.19,D-.49,.08)
 })
}
function wing({part,finish}){
 const board=part(0,[0,0,-46]),joints=part(1,[0,0,-14]),solar=part(2,[0,0,14],true),foil=part(3,[0,0,39])
 for(const s of [-1,1]){
  const x=s*48
  board.plate(m.iron,x,0,0,90,72,3,1.4)
  board.frame(m.steel,x,0,3,90,72,1.1,1.1)
  board.box(m.gun,x,0,3,88,70,.24)
  cells(solar,x,0,3.24,84,64,10,7)
  for(const k of [-1,1]){
    foil.box(m.gold,x,k*32.5,3.6,84,.7,.3)
    foil.box(m.bright,x+k*40,0,3.78,.45,65,.13)
    repeat(10,i=>foil.box(m.steel,x+i*8.4-37.8,k*32,3.68,.62,2.4,.14))
  }
 }
 for(const y of [-24,0,24]){
  joints.roll(m.iron,0,y-6,2,2.25,12,'y')
  for(const s of [-1,1]){
   joints.roll(m.bright,0,y+s*3-2,2,2.6,4,'y')
   joints.box(m.steel,s*4,y+s*3,1,7,3.6,2.4)
   joints.stud(m.iron,4.5*s,y+s*3,3.4,.8)
  }
  joints.wire(m.gold,.53,[-5,y+5,3.5],[-2,y+6,5],[2,y+6,5],[5,y+5,3.5])
 }
 return finish()
}
function scope({part,finish}){
 const pcb=part(0,[0,0,-85]),ic=part(1,[0,0,-51]),tube=part(2,[0,0,108],true),lenses=part(3,[0,0,-15])
 pcb.plate(m.gun,0,0,0,99,90,3,6);pcb.plate(m.board,0,0,3,96,87,2,6)
 pcb.bolts(84,74,5,2.4)
 for(const k of [-1,1])repeat(6,i=>{
  pcb.box(m.ink,32*k,-26+i*10.4,5,13,8,3)
  pcb.box(m.gold,41*k,-26+i*10.4,5,2.3,6,1)
 })
 ic.plate(m.dark,0,0,5,47,50,4,3)
 ic.box(m.gold,0,0,9,33,35,.65)
 ic.box('#405070',0,0,9.7,29,31,1)
 repeat(3,i=>ic.box(m.glass,0,i*9-9,10.7,27,7,.4))
 tube.plate(m.iron,0,0,13,98,90,4,5)
 tube.bolts(80,76,17,2.1)
 tube.rim(m.ink,0,0,17,41,36,92,48)
 for(let j=0;j<4;j++)tube.rim(m.steel,0,0,18+22*j,42,40,1.9,48)
 tube.rim(m.gun,0,0,107,42,34.2,4)
 ring(12,t=>tube.move(0,0,0,t).box(m.iron,41,0,24,1.8,1,79))
 for(let j=0;j<4;j++)lens(lenses,0,0,19+j*18,27+j*2.55,16)
 return finish()
}
function satellite({part,finish}){
 const body=part(0,[0,0,-80],true),battery=part(1,[0,0,-43]),board=part(2,[0,0,0]),wheels=part(3,[0,0,18])
 const wing=part(4,[0,0,27]),deck=part(5,[0,0,57]),cam=part(6,[0,0,78])
 body.plate(m.iron,0,0,0,77,68,4,4)
 body.frame(m.steel,0,0,4,74,65,50,2.5)
 for(const s of [-1,1]){
  body.box('#ba9956',0,s*32.8,7,60,1.4,43)
  body.box(m.cream,s*37,0,7,1.4,53,43)
  for(const k of [-1,1]){
   body.box(m.gun,k*32,s*32,4,4,5,50)
   body.box(m.silver,s*38,k*19,9,.8,1.5,38)
   body.wire(m.bright,.65,[k*28,34*s,48],[0,34*s,27],[k*28,34*s,8])
  }
  body.box(m.steel,0,33*s,26,61,1,1.4)
  battery.plate(m.dark,s*16,0,4,28,44,12,1.7)
  for(let i=0;i<4;i++)battery.box(m.iron,s*16,10*i-15,16,25,9,2)
  battery.box(m.gold,s*16,24,12,8,5,3)
  const cx=s*93
  wing.box(m.iron,cx,0,28,86,57,2.6);wing.frame(m.bright,cx,0,30.6,86,57,1,.84)
  cells(wing,cx,0,30.7,82,53,12,7)
  wing.roll(m.steel,s*44-9,0,29,2.4,18)
  wing.box(m.bright,s*44,0,27,5,13,6)
  wing.box(m.iron,cx,0,31.4,1.7,57,.8)
 }
 board.plate(m.board,0,0,22,58,50,2,3)
 for(const s of [-1,1])repeat(4,i=>board.box(m.dark,i*12-18,13*s,24,9,12,3))
 board.bolts(51,44,24,1)
 board.corners(51,44,(x,y)=>board.disc(m.gun,x,y,4,1.4,18))
 {
  const x=0,y=0
  wheels.disc(m.steel,x,y,27,10,6)
  wheels.disc(m.gun,x,y,33,11.6,12);wheels.disc(m.bright,x,y,45,11.6,1)
  wheels.disc(m.dark,x,y,46,9,2);wheels.disc(m.iron,x,y,48,4,1)
 }
 deck.plate(m.bright,0,0,54,78,69,4,4)
 deck.bolts(68,60,58,1.5)
 for(const j of [-1,1])repeat(9,i=>deck.box(m.gun,30*j,i*5-20,58,8,1.6,1.2))
 cam.disc(m.iron,0,0,58,25,6)
 cam.boltsOn(22.6,12,64,.86)
 cam.rim(m.dark,0,0,64,20.4,17,48)
 for(const z of [65,82,105,112])cam.rim(m.steel,0,0,z,21.2,17.8,1.55)
 lens(cam,0,0,77,16.7,29)
 return finish()
}
export const spacecraft={'space-wheel':wheel,'space-wing':wing,'space-scope':scope,'space-sat':satellite}
