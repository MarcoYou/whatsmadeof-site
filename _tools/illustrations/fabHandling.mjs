import {neutral as m,repeat,grid,ring,pi} from './geometry.mjs'
import {waferFace} from './materials.mjs'
import {board,chip,bank} from './circuitry.mjs'

// A FOUP hanging under the OHT is the same carrier shown on the detail
// sheet. Keep the door, side ribs and pickup flange aligned at either scale.
function carrier(base,door,grip,w){
 const d=w*.9,h=w*.75
 base.plate(m.iron,0,0,0,w,d,.05*w,.1*w,3)
 base.plate(m.gun,0,0,.05*w,w*.96,d*.97,.025*w,.1*w,3)
 base.box(m.dark,0,.447*w,.017*w,w*.28,.012*w,.028*w)
 door.plate('#4d6674',0,0,h,w,d,.061*w,.12*w,4)
 door.plate('#678292',0,0,h+.061*w,w*.83,d*.85,.027*w,.14*w,3)
 door.box(m.glass,0,-.43*w,.075*w,w*.79,w*.04,h-.075*w)
 for(const s of [-1,1]){
  door.box(m.glass,s*.46*w,-.01*w,.075*w,w*.061,w*.77,h-.075*w)
  repeat(7,i=>door.box('#6c8997',s*.49*w,0,(.15+i*.084)*w,w*.03,.56*w,.021*w))
  door.box(m.dark,s*.479*w,-.335*w,h*.36,.06*w,w*.066,h*.43)
  door.box(m.iron,s*.403*w,.38*w,.075*w,.14*w,.16*w,h-.075*w)
 }
 const face=door.move(0,d/2,h*.55,0,0,-pi/2)
 face.plate(m.ink,0,0,-.05*w,.89*w,.68*w,.05*w,.071*w,3)
 face.plate(m.cream,0,0,0,.83*w,.62*w,.035*w,.06*w,3)
 face.plate(m.bright,0,0,.035*w,.61*w,.44*w,.012*w,.04*w,2)
 for(const s of [-1,1]){
  face.disc(m.iron,.31*w*s,0,.047*w,.068*w,.017*w)
  face.box(m.dark,.31*w*s,0,.064*w,.018*w,.078*w,.004*w)
  face.plate(m.iron,0,s*.153*w,.047*w,.35*w,.024*w,.008*w)
 }
 grip.plate(m.dark,0,0,h+w*.088,.225*w,.23*w,.053*w,.018*w)
 grip.plate(m.silver,0,0,h+w*.141,.39*w,.39*w,.036*w,.048*w,2)
 grip.bolts(.29*w,.29*w,h+w*.177,.012*w)
}
function foup({part,finish}){
 const base=part(0,[0,0,-62]),slot=part(1,[0,-22,-24]),wafers=part(2,[0,49,19])
 const door=part(3,[0,-8,112],true),grip=part(4,[0,-8,154])
 carrier(base,door,grip,120)
 for(const s of [-1,1]){
  slot.box(m.dark,50*s,0,9,3.4,51,79)
  repeat(7,i=>slot.plate(m.steel,45*s,0,15+10*i,11,48,2,2.3))
 }
 repeat(7,i=>waferFace(wafers,0,0,17+10*i,45,false))
 return finish()
}
function oht({part,finish}){
 const bin=part(0,[0,0,-47]),grip=part(1,[0,0,-15]),belt=part(2,[0,0,8])
 const drive=part(3,[0,0,38],true),rails=part(4,[0,0,68])
 carrier(bin,bin,bin,73)
 grip.plate(m.iron,0,0,69,55,45,5,3)
 for(const s of [-1,1]){
  grip.box(m.gun,15*s,0,64,4,30,5)
  grip.box(m.bright,13*s,0,63,7,30,2)
  rails.box(m.gun,0,s*21,145,163,9,4)
  rails.box(m.steel,0,s*21,149,163,4,12)
  rails.box(m.iron,0,s*21,161,163,12,2.5)
  drive.box(m.iron,s*32,0,134,19,47,10)
  for(const q of [-1,1])drive.roll(m.rubber,s*32,21*q-4.5,140,5,9,'y')
 }
 grip.corners(40,29,(x,y)=>{
  grip.disc(m.steel,x,y,74,3,2)
  belt.box(m.dark,x,y,76,2.1,5,39)
 })
 drive.plate(m.silver,0,0,114,89,69,21,8,3)
 drive.plate(m.iron,0,0,112,80,60,4,6)
 drive.box(m.ink,4,34,119,37,1,10)
 drive.box(m.mint,13,34.5,122,12,1,3)
 for(const s of [-1,1]){
  drive.plate(m.bright,s*40,0,92,10,57,24,3)
  drive.box(m.iron,s*45,0,95,1.5,32,13)
 }
 return finish()
}
function cleanroom({part,finish}){
 const plenum=part(0,[0,0,-65]),floor=part(1,[0,0,-32]),fab=part(2,[0,0,1])
 const truss=part(3,[0,0,43],true),filters=part(4,[0,0,83],true),fan=part(5,[0,0,117])
 plenum.plate(m.iron,0,0,0,162,121,6)
 plenum.box(m.gun,0,-58,6,160,4,18)
 for(const s of [-1,1])plenum.box(m.gun,s*79,0,6,4,119,18)
 grid(5,4,(i,j)=>plenum.box(m.steel,38*(i-2),37*(j-1.5),6,3,3,18))
 grid(4,3,(i,j)=>{
  const x=40*(i-1.5),y=40*(j-1)
  floor.box(m.bright,x,y,24,39.5,39.5,3)
  grid(5,3,(a,b)=>floor.box(m.gun,x+(a-2)*6.4,y+(b-1)*11,27,2.24,7,.16))
 })
 for(const s of [-1,1]){
  const x=s*36
  fab.plate(m.iron,x,-11,27,53,59,7,2.6)
  fab.plate(m.silver,x,-11,34,54,61,s>0?39:48,3)
  fab.box(m.glass,x,20,51,39,1.6,16)
  fab.box(m.iron,x,21,40,34,2,7)
  fab.box(m.steel,x,27,38,42,16,3)
  for(const t of [-1,1])fab.box(m.gun,x+t*16,27,41,5,11,2)
  fab.box(m.dark,x+20,20,61,4,2,10)
  fab.box(m.mint,x+20,21,67,2,.6,3)
  fab.disc(m.steel,x,-11,s>0?73:82,16,5)
 }
 truss.corners(155,115,(x,y)=>truss.box(m.steel,x,y,27,5,5,68))
 truss.frame(m.gun,0,0,95,162,121,6,4)
 truss.box(m.bright,0,-58,27,151,2,68)
 repeat(3,i=>{
  const x=(i-1)*51
  filters.box(m.bright,x,0,96,50,110,8)
  filters.frame(m.iron,x,0,104,50,110,2,1.7)
  repeat(13,j=>filters.box(m.gun,x+(j-6)*3.42,0,104,1,106,.3))
  for(const s of [-1,1]){
   const y=s*26
   fan.plate(m.gun,x,y,105,44,45,5)
   fan.disc(m.ink,x,y,110,18,1)
   fan.rim(m.steel,x,y,111,19,17,1.5,22)
   ring(6,a=>fan.move(x,y,111,a).poly(m.iron,[0,4,0],[1,16,0],[7,14,.75],[3,3,1]))
   fan.disc(m.bright,x,y,111,4.6,2.2)
  }
 })
 return finish()
}
function mounter({part,finish}){
 const bench=part(0,[0,0,-50]),feed=part(1,[0,42,-14]),tips=part(2,[0,1,19])
 const head=part(3,[0,0,55]),rail=part(4,[0,0,94],true)
 bench.plate(m.gun,0,0,0,182,149,6,4)
 for(const s of [-1,1]){
  bench.box(m.iron,0,-10+s*27,6,180,8,13)
  bench.box(m.steel,0,-10+s*27,19,178,8,2)
  bench.box(m.ink,0,-10+s*24,19,169,2,2.4)
  rail.box(m.bright,s*83,-10,6,13,115,46)
  rail.box(m.gun,s*83,-10,52,9,108,5)
  rail.box(m.iron,s*83,-13,57,13,29,5)
 }
 board(bench,3,-10,15,93,47)
 chip(bench,27,-8,18,13,14)
 bank(bench,20,-25,18,5,4,0)
 repeat(12,i=>{
  const x=(i-5.5)*11.2
  feed.box(m.iron,x,54,6,10.3,59,11)
  feed.roll(m.gun,x-4.5,78,10,11,9)
  feed.roll(m.steel,x+4.5,78,10,6,.6)
  feed.box(m.bright,x,50,17,8.5,49,1.15)
  repeat(6,j=>feed.box(m.ink,x,32+j*7,18.15,4.6,3.5,.45))
  feed.plate(m.dark,x,30,18.15,9,7,2.4,1)
 })
 rail.box(m.iron,0,-14,61,175,18,13)
 rail.box(m.steel,0,-4.5,64,155,3,7)
 rail.box(m.dark,0,-3,67,148,1,2)
 head.plate(m.silver,-4,-1,46,59,24,33,3)
 head.box(m.gun,-4,11,51,52,2,19)
 head.box(m.dark,-4,12,58,39,1,4)
 head.disc(m.ink,18,0,35,6.5,11)
 head.disc(m.glass,18,0,34,4,.9)
 repeat(5,i=>{
  const x=-25+i*8
  tips.disc(m.iron,x,0,37,3.26,9)
  tips.disc(m.bright,x,0,30,2.33,7)
  tips.disc(m.ink,x,0,25,1.23,5)
 })
 return finish()
}
export const fabHandling={'semiconductor-foup':foup,'semiconductor-oht':oht,'semiconductor-cleanroom':cleanroom,'electronics-mounter':mounter}
