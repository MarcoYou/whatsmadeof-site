// Detail plates for the three single-cylinder examples in the original
// generator sheet. Its cylinder count and its assembled geometry stay intact.
// The cross sections in products/power/power-genset-engine.html describe
// the ring pack, four valve springs, unit injector and common turbo shaft.
import {neutral as m,repeat,pi,range,at,sheet} from './geometry.mjs'
import {blades} from './rotors.mjs'
import {rolling} from './rolling.mjs'

const sides=[-1,1]
function piston(origin){
 const g=origin.move(0,0,0,.48)
 // Keep the big end open, with a separate bronze bearing and split cap.
 const eye=g.move(0,0,15,0,pi/2)
 eye.rim(m.gun,0,0,-5.5,15,10,11,44)
 eye.rim(m.steel,0,0,-5.8,13,9.7,11.6,44)
 eye.rim(m.bronze,0,0,-5.9,10.2,9.1,11.8,44)
 for(const y of [-14,14]){
  g.plate(m.iron,0,y,11,13,6,12,1)
  g.plate(m.bright,0,y,16,13.2,6.2,.53,.75)
  g.disc(m.steel,0,y,23,2.35,2.8,2.35,6)
 }
 // I section and wrist pin.
 g.box(m.steel,0,0,27,4.2,11.8,42)
 for(const y of sides)g.box(m.gun,0,5.73*y,25,10,2.12,43)
 g.roll(m.iron,-9,0,70,10,18)
 g.rim(m.steel,0,0,62,20,14,22,52)
 g.roll(m.gun,-20.1,0,72,6.23,40.2,'x',32)
 g.roll(m.iron,-20.42,0,72,4.69,40.84,'x',32)
 g.roll(m.dark,-20.63,0,72,3.86,41.26,'x',32)
 g.disc(m.gun,0,0,84,18.6,9)
 repeat(3,i=>{
  g.rim(m.iron,0,0,84+i*3,20.04,18.46,1.6,52)
  g.rim(m.bright,0,0,85.6+i*3,20,18.48,1.4,52)
 })
 g.lathe(m.bright,0,0,93,[[.1,0],[20,0],[20,3.4],[19.3,4],[12.6,4],[12.2,3.6],[11,1.38],[8,.77],[.1,1.23]],56)
 g.lathe(m.iron,0,0,93,[[.1,1.46],[8,.95],[11,1.59],[12.2,3.71],[11.4,1.18],[.1,1.19]],48)
}
function cylinder(g){
 const paint='#969fa8'
 g.plate(m.steel,0,0,0,72,69,5,5)
 g.plate(m.dark,0,0,5,71,68,1.12,5)
 g.plate(paint,0,0,6.12,71,68,23.88,6)
 g.frame(m.iron,0,0,29.9,63,62,2.4,1.8)
 g.plate(m.gun,0,0,30,57,58,1,3)
 g.bolts(56,56,32.2,2.35)
 for(const s of sides){
  const port=g.move(32*s,0,17.5,0,s*pi/2)
  port.rim(m.gun,0,0,0,11.83,8.8,5,32)
  port.rim(m.steel,0,0,5,12.4,8.8,1.52,32)
  port.disc(m.dark,0,0,3.6,8.77,.12)
  port.boltsOn(10.6,6,6.52,1.01)
  for(const t of sides){
   const x=s*17,y=t*14
   g.disc(m.iron,x,y,31,9.4,2.7)
   g.disc(m.steel,x,y,33,3.3,19)
   const helix=range(91,i=>at(x,y,6.54,i*pi/9,34.6+i*.162))
   g.wire(m.dark,1.14,...helix)
   g.disc(m.gun,x,y,49.84,8,1.86)
   g.disc(m.bright,x,y,51.7,4.1,1)
  }
  g.plate(m.iron,s*17,0,52.7,7,35,3.5,1.7)
  g.disc(m.bright,s*17,0,56.2,3.5,1.2)
  g.box(m.gun,0,s*34,17,23,4,9)
  for(const x of sides)g.roll(m.iron,7*x,s*35-2,17,2,4,'y',6)
 }
 g.disc(m.iron,0,0,31,8,7)
 g.disc(m.steel,0,0,38,6.7,14)
 g.disc(m.gun,0,0,52,6.1,5)
 g.plate(m.dark,0,0,57,10,10,9,1.6)
 g.box(m.steel,0,4,61,6,5,4)
 g.stud(m.gold,0,0,66,1.72)
}
function turbo(origin){
 const g=origin.move(0,0,0,.3)
 // Turbine, bearing and compressor share one axis. Open the cold inlet
 // towards the observer so the impeller is visible in the seated pose.
 const q=g.move(0,0,31,0,pi/2)
 q.disc(m.iron,0,0,-13.8,11,29)
 q.disc(m.bright,0,0,-31,3.5,63)
 for(const sign of sides){
  const side=q.move(0,0,sign*11,0,sign===1?0:pi)
  const metal=sign===1?'#acb7c1':'#75655b'
  side.rim(m.gun,0,0,-1,18,8,2.5,32)
  side.rim(m.iron,0,0,1.5,20,7,2.46,36)
  side.boltsOn(18,10,3.96,1.12)
  side.lathe(metal,0,0,4,[[13,0],[22,0],[26,2],[29,7],[29,14],[26.5,18],[20,21],[15,21],[13,19]],44)
  side.rim(metal,0,0,22,14.8,12.1,8,42)
  side.rim(m.bright,0,0,29,15.9,12.2,2.2,44)
  side.rim(m.iron,0,0,5,13.1,12.85,18,42)
  side.disc(m.dark,0,0,5,13.22,.66)
  blades(side,0,0,24,10,3.4,12.76,-.62,.39,6,m.steel)
  side.disc(m.gun,0,0,7,3.75,20.3)
  side.disc(m.steel,0,0,27.3,2.43,1.3,2.43,6)
  const duct=side.move(-21,0,14,0,0,-pi/2)
  duct.rim(metal,0,0,0,8.36,6.45,27,30)
  duct.rim(m.gun,0,0,26,10.9,6.45,2.2,32)
  duct.boltsOn(8.9,5,28.2,1.05)
  duct.disc(m.iron,0,0,20,6.45,.45)
 }
 g.disc(m.gun,0,0,40,5.6,10.3)
 g.rim(m.brass,0,0,50.3,4.8,2.68,2,8)
 g.plate(m.iron,0,0,1.7,21,27,4,2)
 g.box(m.gun,0,0,5.7,13,14,19)
 g.bolts(15,20,5.7,1.4)
}
export const engineDetails={'L3-1':piston,'L5-1':cylinder,'L8-1':turbo}

// Derive the equipment on the train from the current standalone drawings.
// The wire belongs to the railway, not the vehicle. Only the two bogie
// frames are shown here. The wheelsets have their own selection.
export function trainDetails(){
 const rail=(name,n,x)=>{
  const output=sheet(range(n,i=>'part'+i))
  const part=(...args)=>output.part(...args).move(x,0,0,pi/2)
  return rolling[name]({...output,part}).rows.map(row=>row.slice(2))
 }
 return {
  'L0-0':sides.flatMap(s=>rail('rail-bogie',5,82*s)[3]),
  'L1-2':rail('rail-pantograph',6,0).slice(0,5).flat()
 }
}
