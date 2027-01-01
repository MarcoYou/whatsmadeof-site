import {neutral as m,repeat,range,pi,cos,sin} from './geometry.mjs'
import {board,chip,bank,leads,rail} from './circuitry.mjs'
import {vent} from './boards.mjs'

function status(g,x,y,z,w,h){
 g.box(m.dark,x,y,z,w,3,h)
 g.box('#273944',x,y+1.6,z+1.3,w-3,.5,h-2.6)
 g.box(m.ice,x-w*.13,y+2,z+h*.66,w*.48,.4,h*.07)
 g.box(m.mint,x-w*.22,y+2,z+h*.32,w*.31,.4,h*.084)
}
function inlet(g,x,y,z,w,d,h,pins=false){
 const face=g.move(x,y,z,0,0,-pi/2)
 face.plate(m.rubber,0,0,0,w,h,d,1.4)
 const edge=(a,b)=>[[-a,-b],[a,-b],[a,.6*b],[.6*a,b],[-.6*a,b],[-a,.6*b]]
 face.extrude(m.iron,edge(w*.44,h*.44),d,.7)
 face.extrude(pins?m.black:m.dark,edge(w*.39,h*.38),d+.7,.5)
 for(const s of [-1,0,1])face.box(pins?m.bright:m.black,s*w*.25,s?h*.12:-h*.17,d+1.2,w*.072,h*.223,pins?1.5:.2)
}
function capacitor(g,x,y,z,r,h){
 g.disc(m.ink,x,y,z,r,h)
 g.disc(m.gun,x,y,z+h,r*.86,.45)
 g.disc(m.bright,x,y,z+h+.45,r*.76,.32)
 g.box(m.iron,x,y,z+h+.77,r*1.28,.5,.16)
 g.box(m.iron,x,y,z+h+.77,.5,r*1.28,.16)
 g.box(m.steel,x+r*.94,y,z+1,r*.09,r*.29,h-2)
}
function coil(g,x,y,z,r){
 g.rim(m.iron,x,y,z,r,r*.43,r*.9,22)
 repeat(4,i=>g.rim(m.copper,x,y,z+r*(.04+i*.215),r*1.04,r*.44,r*.15,22))
 for(const s of [-1,1])g.wire(m.copper,1,[x+s*r*.82,y,z+r*.8],[x+s*r*1.1,y,z+r*.78],[x+s*r*1.1,y,z])
}
function pdu({part,finish}){
 const shell=part(0,[-39,0,0],true),bus=part(1,[0,0,2]),meter=part(2,[38,4,30]),power=part(3,[40,7,0])
 shell.plate(m.ink,0,0,0,36,23,222,3)
 shell.box(m.iron,0,11.6,1,31,1.6,220)
 for(const z of [-8,222]){
  shell.box(m.dark,0,-10,z,32,3,8)
  for(const s of [-1,1])shell.roll(m.rubber,11*s,-8.6,z+4,2,.55,'y')
 }
 shell.disc(m.iron,0,0,222,7,6)
 shell.disc(m.rubber,0,0,228,4.7,18)
 for(const x of [-9,0,9]){
  bus.box(m.copper,x,1,8,4,4,199)
  repeat(9,i=>bus.box(m.brass,x,5,11+19*i,3,8,3))
 }
 meter.box(m.dark,0,8,183,28,13,31)
 status(meter,0,15,195,25,15)
 for(const x of [-7,0,7])meter.roll(x?m.gun:m.mint,x,14,189,1.6,1.9,'y')
 repeat(9,i=>inlet(power,0,8,14+19*i,23,7,15))
 return finish()
}
function psu({part,casing,finish}){
 const base=part(0,[0,0,-83]),pcb=part(1,[0,0,-45]),coils=part(2,[0,31,14]),caps=part(3,[0,4,15])
 const core=part(4,[-23,-7,22]),sink=part(5,[0,-29,67]),plug=part(6,[0,-42,-5])
 base.box(m.gun,0,0,0,71,173,2)
 for(const s of [-1,1])base.box(m.steel,s*34.5,0,2,2,173,36)
 board(pcb,0,0,2,65,165)
 base.box(m.dark,0,86,1,67,3,37)
 inlet(base,17,86,20,26,4,20,true)
 base.box(m.ink,-14,88,4,31,1,30)
 base.roll(m.black,-14,88,19,14,.9,'y')
 repeat(12,i=>base.box(m.iron,-14,89.2,5+i*2.4,29,.77,.93))
 base.wire(m.bright,1.55,[-30,87,5],[-30,98,5],[-26,101,5],[26,101,5],[30,98,5],[30,87,5])
 base.box(m.blue,30,89,2,6,9,5)
 base.roll(m.mint,6,87,33,1.7,1.66,'y')
 const cover=casing(0)
 cover.plate(m.steel,0,0,38,71,173,2)
 cover.bolts(62,164,40)
 repeat(15,i=>cover.box(m.gun,(i-7)*3.9,-58,40,1.52,25,.24))
 cover.plate(m.bright,0,25,40,47,56,.17,1)
 for(const s of [-1,1]){
  coil(coils,s*15,61,5,11)
  capacitor(caps,s*14,33,5,12,27)
  core.plate(m.dark,s*14,-1,5,24,27,24)
  core.box(m.yellow,s*14,-1,8,25,21,17)
  core.box(m.iron,s*14,-1,26,9,26,4)
  bank(pcb,s*25,-24,5,7,0,-7)
 }
 vent(sink,0,-46,5,41,51,23,11)
 plug.box(m.board,0,-86,4,47,19,3)
 leads(plug,-19,-89,7,13,3.1,0,2.1,13)
 return finish()
}
function transfer({part,finish}){
 const rail=part(0,[0,0,-51]),pole=part(1,[0,0,2]),link=part(2,[0,0,49]),meter=part(3,[0,0,106],true)
 repeat(3,i=>{
  const x=(i-1)*17,y=28+i*9
  rail.box(m.copper,x,(61+y)/2,-3,9,61-y,3)
  rail.box(m.bronze,x,y,0,93,6,3)
  rail.stud(m.bright,x,56,0,3)
  for(const s of [-1,1]){
   const X=45*s+x
   pole.box(m.copper,X,-36,7,9,33,4)
   pole.plate(m.iron,X,-44,11,13,15,6,1)
   pole.stud(m.bright,X,-44,17,3)
   pole.box(m.ink,X,20,6,14,15,12)
   // Insulated contact plate. Only the selected input meets the moving link.
   pole.box(m.brass,X,21,18,10,8,2)
   pole.box(m.copper,X,(y+25)/2,6,7,y-25,3)
   pole.box(m.copper,X,y,3,7,5,5)
   const arm=link.move(X,-11,20,0,0,s>0?.37:0)
   arm.box(m.bronze,0,15,0,8,35,3)
   arm.box(m.silver,0,31,-.6,7,5,1)
  }
 })
 for(const s of [-1,1]){
  pole.plate(m.dark,45*s,-10,1,56,53,13)
  pole.box(m.gun,45*s,-11,12,51,11,7)
  link.roll(m.steel,s*45-27,-11,21,4.2,54)
 }
 link.plate(m.gun,0,-11,17,39,11,6)
 link.roll(m.black,-7,-11,20,8,14)
 meter.plate(m.steel,0,-9,33,136,42,5)
 meter.plate(m.ink,0,-9,38,72,37,14)
 meter.box(m.glass,0,-12,52,47,20,.83)
 repeat(5,i=>meter.disc([m.red,m.mint,m.steel,m.steel,m.steel][i],(i-2)*10,3,52,2.2,1))
 for(const s of [-1,1])meter.box(m.gun,s*54,-13,16,7,22,17)
 return finish()
}
function cabinet(g,w,d,h){
 g.plate(m.iron,0,0,0,w+2,d+3,7,2)
 g.plate(m.gun,0,0,7,w,d,h-7,3)
 g.plate(m.steel,0,0,h,w+1,d+1,3,3)
 g.box(m.ink,0,d/2,8,w-8,2,h-10)
 g.box(m.dark,w/2,0,11,.7,d-8,h-17)
 g.box(m.gun,w/2+.36,0,14,.65,d-11,h-23)
 for(const s of [-1,1])g.box(m.iron,s*w*.48,d/2,8,3,3,h-9)
}
function brick(g,x,y,z,w,d,h,c=m.gun){
 g.plate(c,x,y,z,w,d,h,1.5)
 const Y=y+d/2
 g.box(m.iron,x,Y,z+1,w-2,2,h-2)
 g.box(m.ink,x,Y+1,z+3,w-9,.9,h-6)
 repeat(5,i=>g.box(m.iron,x,Y+1.7,z+3+(h-7)*(i+.5)/5,w-10,.83,.86))
 g.box(m.mint,x+w*.34,Y+1.3,z+h-4,3,1.4,1.5)
 for(const s of [-1,1])g.box(m.bright,x+s*(w/2-4),Y+1,z+4,1.8,4,h-8)
}
function ups({part,finish}){
 const shell=part(0,[-45,-22,0],true),packs=part(1,[43,29,-15]),rec=part(2,[43,29,4])
 const inv=part(3,[43,29,18]),bypass=part(4,[43,29,32])
 cabinet(shell,76,93,171)
 repeat(3,i=>{
  const z=10+i*24
  packs.box(m.ink,0,5,z,64,86,22)
  packs.box(m.iron,0,48,z,63,3,20)
  for(const x of [-18,18])packs.wire(m.steel,1.22,[x-7,49,z+10],[x-7,53,z+10],[x+7,53,z+10],[x+7,49,z+10])
 })
 brick(rec,0,7,83,64,82,22)
 brick(inv,0,7,106,64,82,22,m.steel)
 bypass.box(m.dark,0,7,129,64,82,19)
 repeat(3,i=>bypass.box(m.steel,i*12-12,48,132,10,4,12))
 bypass.box(m.ink,0,51,137,34,3,6)
 status(shell,0,48,151,40,16)
 return finish()
}
function charger({part,finish}){
 const shell=part(0,[-49,-17,0],true),ac=part(1,[29,31,-12]),dc=part(2,[29,31,6])
 const control=part(3,[29,31,27]),lcd=part(4,[38,60,51]),cord=part(5,[82,6,4])
 shell.plate(m.iron,0,0,0,87,63,8,5,2)
 shell.plate(m.light,0,0,8,79,56,156,7,4)
 shell.plate(m.gun,0,0,164,79,56,5,7,4)
 shell.plate(m.blue,0,0,168,80,57,4,7,4)
 shell.box(m.dark,0,28,93,61,2,68)
 shell.box(m.silver,0,28,13,61,1.5,77)
 repeat(16,i=>shell.box(m.gun,0,29,20+i*2,51,.7,.98))
 repeat(12,i=>shell.box(m.iron,39.5,0,28+i*2.3,.7,30,1))
 for(const s of [-1,1]){
  brick(ac,16*s,0,15,30,41,32)
  brick(dc,16*s,0,50,30,41,33,m.steel)
 }
 const pcb=control.move(0,10,117,0,0,-pi/2)
 board(pcb,0,0,0,49,49);chip(pcb,0,0,3,17,16,3)
 bank(pcb,-19,16,3,8,5,0)
 status(lcd,0,30,116,47,31)
 lcd.box(m.glass,-13,30,101,15,3,10)
 lcd.roll(m.red,17,29,106,4,5,'y')
 cord.roll(m.iron,38,0,144,7,7)
 const loop=range(25,i=>[74-20*cos(i*pi/24),0,36-20*sin(i*pi/24)])
 cord.wire(m.ink,3.6,[43,0,144],[53,0,140],[54,0,115],...loop,[94,0,61],[91,0,73],[80,0,81])
 const nose=cord.move(42,0,99,0,.11)
 nose.roll(m.ink,-4,0,0,10,14)
 nose.roll(m.blue,9,0,0,10.3,4)
 nose.roll(m.dark,13,0,0,9.5,15)
 nose.wire(m.iron,5,[24,0,0],[31,0,0],[39,0,-8],[39,0,-14])
 nose.wire(m.ink,2,[11,0,-4],[20,0,-14],[38,0,-14])
 return finish()
}
function traction({part,casing,finish}){
 const pan=part(0,[0,0,-72]),pcb=part(1,[0,0,-18]),rectifier=part(2,[-27,0,21])
 const caps=part(3,[0,0,53]),ac=part(4,[27,0,28])
 pan.plate(m.iron,0,0,0,186,98,5,4)
 pan.frame(m.gun,0,0,5,185,96,32,2)
 board(pcb,0,0,5,172,84,3)
 repeat(3,i=>{
  capacitor(caps,0,(i-1)*26,8,11,26)
  leads(pcb.move(-69,-27+26*i,8),0,0,0,3,50,0,29,3.2,m.copper)
 })
 for(const [g,s] of [[ac,1],[rectifier,-1]]){
  const n=s===1?2:1
  repeat(n,i=>{
   const y=(i-(n-1)/2)*38,d=69/n
   g.plate(m.steel,s*50,y,8,61,d,4)
   g.plate(m.dark,s*50,y,12,52,d-4,9)
   repeat(3,j=>{
    const x=s*50+(j-1)*15
    g.box(m.brass,x,y+d*.3,20,9,8,4)
    g.stud(m.silver,x,y+d*.3,24,1.9)
   })
   vent(g,s*50,y-5,21,46,d-17,11,12)
  })
 }
 const lid=casing(0)
 lid.plate(m.steel,0,0,37,185,96,3,4)
 for(const s of [-1,1]){
  lid.plate(m.gun,45*s,0,40,84,87,2.45,3)
  vent(lid,45*s,0,42.45,70,67,6,20)
  lid.bolts(77,80,42.45,1.67,45*s,0)
  pan.box(m.iron,s*80,0,39,9,116,5)
  for(const b of [-1,1])pan.disc(m.dark,s*80,54*b,44,2,.44)
 }
 repeat(3,i=>{
  const x=23*i-64
  pan.roll(m.iron,x,47,19,8,6,'y')
  pan.roll(m.dark,x,53,19,6.4,8,'y')
  pan.roll(m.black,x,61,19,4.6,.63,'y')
 })
 for(const x of [20,59])pan.box(m.iron,x,47.7,9,35,2,20)
 repeat(12,i=>pan.box(m.dark,4.3+3*i,49,10,1.45,.76,18))
 pan.box(m.silver,59,49,12,26,.6,14)
 return finish()
}
function solar({part,casing,finish}){
 // Mounting rails sit behind the fins. Cable glands point down once installed.
 const view=(i,y)=>part(i,[0,y,0]).move(0,0,0,0,0,-pi/2)
 const tray=view(0,-73),pcb=view(1,-12),caps=view(2,37),module=view(3,38)
 const cooling=view(4,-113),inductor=view(5,74),term=view(6,61)
 tray.plate(m.gun,0,0,-6,116,152,6,7,3)
 tray.frame(m.iron,0,0,0,114,150,30,4)
 for(const x of [-41,41]){
  tray.box(m.steel,x,0,-13,11,172,7)
  for(const y of [-82,82])tray.disc(m.dark,x,y,-6,2.7,.6)
 }
 vent(cooling,0,0,-26,112,142,20,25)
 board(pcb,0,0,0,102,134,3)
 // Circular capacitor footprints, three power stages and coil seats.
 repeat(4,i=>{
  const x=(i-1.5)*23
  pcb.rim('#80a48d',x,-49,3,10.4,9.94,.15,20)
  for(const side of [-1,1])pcb.disc(m.gold,x+side*4.4,-49,3,1.15,.25)
  rail(pcb,x+4.4,-49,3,1.21,0,19)
  capacitor(caps,x,-49,3,10,24)
 })
 repeat(3,i=>{
  const x=30*(i-1)
  pcb.frame(m.trace,x,-7,3,25,38,.13,.53)
  for(const side of [-1,1]){
   leads(pcb,x-9,-7+16*side,3,7,3,0,1.3,2.6)
   rail(pcb,x-9,-7+16*side,3,.85,18,0)
   pcb.disc(m.gold,x+5.5*side,30,3,1.47,.24)
  }
  pcb.rim(m.trace,x,30,3,12,11.5,.17,22)
  rail(pcb,x+5.5,9,3,1.29,0,21)
  chip(module,x,-7,3,25,38,7)
  module.plate(m.bright,x,-7,10,19,28,4)
  module.bolts(13,22,14,1.5,x,-7)
  coil(inductor,x,30,3,12.4)
 })
 for(const x of [-38,-18,2,22]){
  tray.roll(m.dark,x,73,12,6,11,'y')
  tray.roll(m.rubber,x,84,12,4.3,6,'y')
 }
 leads(pcb,-7,57,3,5,11,0,4,4)
 term.plate(m.mint,15,57,3,59,14,13)
 repeat(5,i=>term.stud(m.iron,i*11-7,57,16,2.6))
 term.roll(m.iron,42,66,15,9,13,'y',12)
 term.roll(m.gun,42,79,15,8,10,'y',8)
 term.roll(m.ink,42,89,15,6,3,'y')
 const lid=casing(0).move(0,0,0,0,0,-pi/2)
 lid.plate(m.light,0,0,30,116,152,14,9,3)
 lid.plate(m.silver,0,-5,44,113,139,2,8,3)
 lid.bolts(98,127,46,1.8)
 lid.plate(m.dark,0,-11,46,64,22,2,5,3)
 lid.plate(m.glass,1,-11,48,29,12,.62)
 for(const x of [-24,23])lid.disc(x<0?m.mint:m.gun,x,-11,48,2.43,.69)
 return finish()
}
export const distribution={'ai-pdu':pdu,'ai-psu':psu,'ai-ups':ups,'ai-transfer':transfer,'automotive-charger':charger,'renewable-inverter':solar,'rail-converter':traction}
