import {neutral as m,repeat,range,ring,pi,tau,cos,sin} from './geometry.mjs'
import {board,chip,bank,leads,rail} from './circuitry.mjs'
import {io} from './boards.mjs'

// The jacket, armour, conductor and fibres share one centreline. The stepped
// end is a physical cutaway, not a transparent stack of capped cylinders.
const axial=g=>g.move(0,0,0,0,pi/2)
function ocean({part,finish}){
 const fibre=axial(part(0,[88,0,0])),steel=axial(part(1,[26,0,0]))
 const copper=axial(part(2,[-31,0,0])),shell=axial(part(3,[-92,0,0],true))
 shell.rim(m.dark,0,0,-85,26,20,78,56)
 shell.rim(m.iron,0,0,-7,26,20,1,56)
 shell.rim(m.rubber,0,0,-6,24,20,2,56)
 shell.rim(m.gun,0,0,-68,26.2,25.9,1.2,56)
 copper.rim(m.copper,0,0,-85,20,17,110,56)
 copper.rim('#e2a16b',0,0,25,19.8,17,1,56)
 ring(14,(a,i)=>{
  const x=13.7*cos(a),y=13.7*sin(a)
  steel.disc(i%2?m.gun:m.steel,x,y,-85,3.02,140,3.02,14)
  steel.disc(m.bright,x,y,55,2.52,.28,2.52,14)
 })
 fibre.rim(m.silver,0,0,-85,10.6,8.3,154)
 fibre.rim(m.ice,0,0,69,10.5,8.3,1)
 const paints=[m.blue,m.orange,m.mint,m.bronze,m.cream,m.steel,m.ice]
 function strand(x,y,i){
  fibre.disc(paints[i],x,y,-85,2.67,177,2.67,16)
  fibre.disc(m.silver,x,y,92,1.75,.53,1.75,16)
  fibre.disc(m.ice,x,y,92.53,.86,.16,.86,12)
 }
 strand(0,0,6);ring(6,(a,i)=>strand(5.5*cos(a),5.5*sin(a),i))
 return finish()
}
function twinax({part,finish}){
 const jacket=axial(part(0,[-80,0,0],true)),screen=axial(part(1,[-24,0,0]))
 const dielectric=axial(part(2,[29,0,0])),core=axial(part(3,[85,0,0]))
 const path=(z,r)=>range(40,i=>[r*cos(i*tau/40),r*1.61*sin(i*tau/40),z])
 const sleeve=(g,c,z,h,r,b)=>{
  g.band(c,path(z,r),path(z,b));g.band(c,path(z,r),path(z+h,r))
  g.band(c,path(z,b),path(z+h,b));g.band(c,path(z+h,r),path(z+h,b))
 }
 sleeve(jacket,m.ink,-81,77,19,14.5)
 sleeve(jacket,m.iron,-4,1,19,14.5)
 sleeve(screen,m.steel,-81,107,14.5,13.2)
 // Overlap the thin helical foil only where it can be seen.
 repeat(3,j=>{
  const line=r=>range(33,i=>[14.65*cos(i*tau/32),23.5*sin(i*tau/32),-4.4+10*j+10*i/32+r])
  screen.band(m.bright,line(0),line(1),false)
 })
 for(const s of [-1,1]){
  const y=10.7*s
  dielectric.rim(s<0?m.silver:m.blue,0,y,-81,10.48,4.6,137,28)
  dielectric.rim(s<0?m.bright:m.ice,0,y,56,10.3,4.6,.5,28)
  core.disc(m.copper,0,y,-81,4.6,163,4.6,24)
  core.disc('#db9865',0,y,82,4.1,.52,4.1,24)
 }
 return finish()
}
function amplifier({part,finish}){
 const shell=axial(part(0,[0,0,-65],true)),power=part(1,[0,0,6]),laser=part(2,[-34,0,52]),coil=part(3,[36,0,56])
 shell.rim('#b6aba0',0,0,-68,30,26,136,48)
 for(const s of [-1,1]){
  const side=shell.move(0,0,s*68,0,s<0?pi:0)
  side.rim(m.iron,0,0,-6,30.7,28,2)
  side.rim(m.bronze,0,0,-2,31,28,2)
  side.disc(m.steel,0,0,0,31,5)
  side.boltsOn(26.8,10,5,1.63)
  side.lathe(m.gun,0,0,5,[[6,0],[23,0],[21,4],[12,12],[11,17],[6,17]],28)
  side.rim(m.bronze,0,0,17,12,6,4,12)
  side.rim(m.rubber,0,0,21,8,6,14,24)
  side.disc(m.dark,0,0,0,6,57)
  side.disc(m.copper,0,0,57,4,.5)
  board(power,s*31,0,-7,59,38,3)
  repeat(4,i=>chip(power,s*(12+12*i),13,-4,8,5))
  bank(power,s*10,-13,-4,8,s*5,0)
 }
 laser.plate(m.gun,-32,0,-4,38,19,6)
 laser.plate(m.bright,-32,0,2,31,16,2)
 laser.bolts(32,13,4,1,-32,0)
 laser.roll(m.brass,-13,0,-1,3.2,7)
 laser.wire(m.yellow,.83,[-6,0,-1],[1,0,-1],[7,8,2],[14,8,4])
 coil.disc(m.cream,31,0,-4,18.5,2.6)
 coil.disc(m.silver,31,0,-1.4,11,10)
 repeat(4,i=>coil.rim(i%2?m.copper:m.bronze,31,0,-1+i*2.4,17.5,11,2.15,28))
 coil.rim(m.bright,31,0,8.6,13.4,7,1.4)
 coil.wire(m.yellow,.77,[42,12,6],[51,6,6],[55,0,0],[68,0,0])
 return finish()
}
function harness({part,finish}){
 const frame=part(0,[0,-45,0],true),guide=part(1,[0,-8,15]),wire=part(2,[0,34,0]),plug=part(3,[0,74,0])
 frame.box(m.gun,0,-12,0,99,4,152)
 for(const s of [-1,1]){
  frame.box(m.iron,48*s,-2,0,4,18,152)
  frame.box(m.steel,49*s,9,0,11,4,152)
  for(const z of [6,76,146])frame.roll(m.ink,s*50,10,z,2,2,'y',12)
 }
 for(const z of [37,76,115]){
  guide.box(m.iron,0,-7,z-3,90,6,6)
  guide.box(m.iron,0,9,z-3,90,4,6)
  for(const x of [-43,-21,0,21,43])guide.box(m.steel,x,1,z-3,3,14,6)
 }
 repeat(4,i=>{
  const x=(i-1.5)*21
  for(const z of [9,142]){
   plug.box(m.dark,x,9,z-7,19,21,14)
   plug.box(m.gun,x,20,z-5,17,4,10)
   plug.box(m.rubber,x,22,z-3.5,15,1,7)
   leads(plug,x-5.5,22.5,z-2,8,1.55,0,.87,1)
  }
  repeat(4,j=>{
   const X=x+(j-1.5)*4.33,B=(1.5-i)*.85
   wire.wire([m.ink,m.glass,m.blue,m.dark][j],2.05,[X,4,16],[X,2,21],[X,0,31],[X,0,45],[X+B,1,59],[X+B,0,73],[X+B,0,81],[X,0,102],[X,0,117],[X,2,131],[X,4,136])
   for(const z of [16,129])plug.disc(m.iron,X,3,z,2.18,6,2.18,10)
  })
 })
 return finish()
}
function optics({part,finish}){
 const body=part(0,[0,0,-67]),pcb=part(1,[0,0,-25]),finger=part(2,[0,-8,-1])
 const dsp=part(3,[-20,-8,19]),tx=part(4,[-19,9,32]),rx=part(5,[22,9,17])
 const ferrule=part(6,[0,24,22]),pad=part(7,[0,0,59]),top=part(8,[0,0,103],true)
 body.plate(m.steel,0,2,0,51,152,3,4)
 board(pcb,0,-6,3,44,151,2.3)
 leads(finger,-18.2,-74,5.3,15,2.6,0,1.73,13.8)
 chip(dsp,0,-28,5.3,27,27,4.7)
 for(const s of [-1,1]){
  body.box(m.gun,s*24,2,3,3,149,16)
  body.box(m.steel,s*25,36,10,3,44,4)
  const g=s<0?tx:rx
  g.plate(s<0?m.silver:m.gun,11*s,8,5.3,16,24,10)
  g.plate(s<0?m.bright:m.dark,11*s,8,15.3,13,19,1)
  g.roll(m.brass,11*s,20,10,5,7,'y')
  g.roll(m.steel,11*s,27,10,3.8,13,'y')
  io(ferrule,10.8*s,58,5.3,20.8,39,14,true)
  ferrule.roll(m.glass,10.8*s,78.1,12.3,3.2,.92,'y')
  bank(pcb,s*17,-55,5.3,8,0,5)
  repeat(4,i=>rail(pcb,10*s+i,-14,5.3,.47,0,9))
 }
 pad.plate(m.ice,0,-28,10,24,24,9,1.5)
 top.plate(m.steel,0,-15,19,51,116,3)
 top.plate(m.bright,0,61,19.8,52,37,3)
 top.bolts(42,88,22,1.7,0,-16)
 repeat(9,i=>top.box(m.bright,(i-4)*4.1,-12,22,2.5,85,2.3))
 top.wire(m.blue,1.8,[-25,60,14],[-27,84,14],[-22,95,14],[22,95,14],[27,84,14],[25,60,14])
 return finish()
}
export const cables={'ai-dac':twinax,'ai-optics':optics,'ai-harness':harness,'marine-subsea':ocean,'marine-amp':amplifier}
