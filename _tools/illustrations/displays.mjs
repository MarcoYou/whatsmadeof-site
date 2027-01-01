import {neutral as m,repeat,grid} from './geometry.mjs'
import {board,chip,bank,leads} from './circuitry.mjs'
import {glass} from './laminates.mjs'
import {lens} from './optics.mjs'

const rgb=['#b26d69','#6e9d88','#577fa8'],deep='#223446',polymer='#b88048',black='#202931'
// A magnified patch of the active area. Counts here illustrate subpixel
// arrangement only, and do not claim an actual panel resolution.
const pixel=(fn)=>grid(6,4,(i,j)=>fn((i-2.5)*20,(j-1.5)*20,i,j))
function array(g,z,single=false,w=4.6,h=14.8){
 pixel((x,y)=>repeat(3,i=>g.plate(single?rgb[2]:rgb[i],x+6*(i-1),y,z,w,h,.68,.5)))
}
function backplane(g,z){
 g.box('#3c545c',0,0,z,128,88,2.4)
 repeat(7,i=>g.box('#728481',20*i-60,0,z+2.4,.48,82,.17))
 repeat(5,i=>g.box('#728481',0,20*i-40,z+2.4,120,.48,.17))
 pixel((x,y)=>{
  g.box('#506c73',x,y,z+2.4,17,16,.18)
  g.box(m.brass,x-6.2,y+5.2,z+2.58,3,2.4,.35)
  g.box(m.dark,x-1,y+5.2,z+2.58,6,2.4,.32)
 })
}
function gridMask(g,z,width=1.2){
 repeat(7,i=>g.box(black,i*20-60,0,z,width,81,.95))
 repeat(5,i=>g.box(black,0,i*20-40,z,121,width,.95))
}
function tail(g,z,flex=false){
 g.plate(polymer,0,56,z,57,30,1.26,1.8)
 const tip=g.move(0,70,z,0,0,flex?-.53:0)
 tip.box('#b77a33',0,8,0,39,17,1.3)
 leads(tip,-17,10,1.3,18,2,0,1.04,9)
 repeat(10,i=>g.box(m.gold,(i-4.5)*5.25,48,z+1.3,.65,11,.16))
 chip(g,0,60,z+1.3,34,10,2.83)
 bank(g,-19,67,z+1.3,9,4.7,0,2.4,1.8)
}
function emissive({part,finish},slug){
 const qd=slug==='display-qd-oled',dual=slug==='display-oled-tandem',micro=slug==='display-micro-led'
 const flex=!(qd||dual||micro),step=micro?29:24
 const layer=(i,shell=false)=>part(i,[0,0,i*step-89],shell)
 const base=layer(0),tft=layer(1),flexible=part(2,[0,32,-54])
 if(flex){
  base.plate('#996640',0,0,0,132,92,2.4,5,3)
  base.plate(polymer,0,0,2.4,131,91,.6,4,3)
 }else glass(base,132,92,0,3,m.glass,m.ice,.31,2.5)
 backplane(tft,3);tail(flexible,3,flex)
 if(micro){
  const contacts=layer(3),emit=layer(4),mask=layer(5),lid=layer(6,true)
  pixel((x,y)=>repeat(3,i=>{
   const X=x+6*(i-1)
   contacts.box(m.brass,X,y,5.95,4.7,9,1.25)
   contacts.box(m.bright,X,y,7.2,4.3,8,.42)
   emit.box(rgb[i],X,y,7.62,4.1,7.7,1.96)
  }))
  gridMask(mask,6,3);mask.frame(m.ink,0,0,6,128,88,3.6,4)
  glass(lid,129,89,9.6,3,m.iron,m.glass,.18,2.4)
  return finish()
 }
 const anode=layer(3),organic=layer(4)
 anode.box(m.gun,0,0,6,125,85,1)
 pixel((x,y)=>anode.plate('#c2c3b9',x,y,7,18,17,.43,1))
 organic.box(qd?'#384e75':deep,0,0,7.43,124,84,1.5)
 array(organic,8.93,qd)
 if(qd){
  glass(layer(5),125,85,9.61,1,m.gun,m.ice,.14)
  glass(layer(6),126,86,10.61,1.2,m.steel,m.light,.09)
  const mask=layer(7),dots=layer(8,true)
  gridMask(mask,11.81)
  array(dots,12.76,false,5.3,17)
  glass(layer(9,true),129,89,13.44,3,m.iron,m.glass,.24,2.5)
 }else if(dual){
  const second=layer(7,true)
  glass(layer(5),125,85,9.61,1.2,m.copper,m.copper,.11)
  glass(layer(6),125,85,10.81,1.2,m.enamel,m.blue,.13)
  second.box('#2c4048',0,0,12.01,124,84,1.5)
  array(second,13.51)
  glass(layer(8,true),125,85,14.19,1.24,m.steel,m.bright,.14)
  glass(layer(9,true),127,87,15.43,2.4,m.gun,m.glass,.28,1.95)
 }else{
  glass(layer(5),125,85,9.61,1.1,m.steel,m.silver,.12)
  glass(layer(6),126,86,10.71,.93,m.glass,m.ice,.08)
  glass(layer(7,true),127,87,11.64,1.48,m.cream,m.silver,.1)
  glass(layer(8,true),128,88,13.12,.93,m.gun,m.glass,.22)
 }
 return finish()
}
function lcd({part,finish},slug){
 const mini=slug==='display-mini-led',offset=mini?1:0
 const layer=(i,shell=false)=>part(i,[0,0,25*i-89],shell)
 const base=layer(0),light=layer(1),diffuser=layer(2)
 // Leave a strip of backlight uncovered at the cut edge. The pixel filter
 // has the same pitch on both LCDs, the backlight pitch is different.
 base.plate(m.gun,0,12,0,139,125,4,3)
 base.box(mini?m.board:m.cream,0,12,4,135,121,1.3)
 base.frame(m.steel,0,12,5.3,139,125,6,2)
 if(mini){
  grid(4,4,(i,j)=>base.box('#526c68',31*(i-1.5),29*(j-1),5.3,30,27,.21))
  grid(12,12,(i,j)=>{
   const x=(i-5.5)*10.34,y=(j-4)*9.4
   light.box(m.bright,x,y,5.51,5,5,.9)
   light.box('#608bc5',x,y,6.41,3.4,3.4,.71)
  })
  glass(layer(3),135,97,11.3,1.8,m.mint,m.enamel,.35)
 }else{
  grid(5,4,(i,j)=>{
   const x=25*(i-2),y=29*(j-1)
   base.box(m.bright,x,y,5.3,21,12,.33)
   light.plate(m.silver,x,y,5.63,12,10,1.07)
   light.disc('#e3cf89',x,y,6.7,3.2,.86,3.2,12)
   light.rim(m.bright,x,y,6.7,4.6,3.4,1.17,16)
  })
 }
 diffuser.plate(m.bright,0,0,8.3,134,96,2)
 diffuser.box(m.light,0,0,10.3,134,96,1)
 const z=mini?13.1:11.3
 const first=layer(3+offset),tft=layer(4+offset),liquid=layer(5+offset),rgb=layer(6+offset,true)
 first.box(m.glass,0,0,z,132,92,1.24)
 repeat(16,i=>first.box('#7494a4',0,5.2*(i-7.5),z+1.24,124,.52,.12))
 backplane(tft,z+1.36)
 glass(liquid,128,88,z+4.36,2,m.ice,m.ice,.31)
 pixel((x,y,i,j)=>liquid.move(x,y,z+5,(i+j)%2?.71:-.71).box(m.bright,0,0,0,7,.81,.7))
 rgb.box(deep,0,0,z+6.36,128,88,1.2)
 array(rgb,z+7.56)
 glass(layer(7+offset,true),130,91,z+8.24,2,m.dark,mini?m.blue:m.glass,.29,2)
 return finish()
}
function sign({part,finish}){
 const base=part(0,[0,0,-79]),drive=part(1,[0,0,-51]),pcb=part(2,[0,0,-16])
 const pads=part(3,[0,0,18]),color=part(4,[0,0,54]),seal=part(5,[0,0,86],true)
 base.frame(m.dark,0,0,0,139,98,12,5)
 for(const x of [-58,0,58])base.box(m.iron,x,0,0,5,90,5)
 base.bolts(131,90,12,1.47)
 board(pcb,0,0,12,136,96,3,'#234941')
 for(const x of [-45,-15,15,45])chip(drive,x,0,5,19,35,7)
 drive.box(m.ink,0,31,2,43,14,10)
 leads(drive,-17,31,12,12,3,0,1.1,9)
 pixel((x,y)=>{
  pcb.frame(m.trace,x,y,15,18.5,18.5,.12,.29)
  for(const side of [-1,1]){
   leads(pcb,x+side*8.8,y-4.4,15,3,0,4.4,1.88,2.25)
   pcb.box(m.trace,x+side*10,y,15,.38,18,.07)
  }
  pcb.disc(m.bright,x-6.5,y-6.8,15,.74,.14)
  pads.plate(m.ink,x,y,15,18,18,4.6,1.28)
  pads.box(m.gun,x,y,19.6,14,12,.44)
  for(const s of [-1,1])pads.box(m.brass,x+s*9,y,15,1,10,.74)
  repeat(3,i=>color.box(rgb[i],x+4.4*(i-1),y,20.04,3.73,7,1.38))
  seal.frame(m.dark,x,y,20.04,16,14,2.3,1.58)
 })
 return finish()
}
// Generic 8-piece teaching section only. Model-specific phone geometry is
// authored elsewhere and always wins when an actual handset is selected.
function phone({part,finish}){
 const back=part(0,[0,0,-73],true),mid=part(1,[0,0,-38]),pcb=part(2,[0,0,-2])
 const camera=part(3,[47,-67,29]),cell=part(4,[0,0,14]),port=part(5,[0,13,7])
 const panel=part(6,[0,0,62],true),glass=part(7,[0,0,94],true)
 back.plate('#617281',0,0,-2,87,176,3,13,5)
 mid.plate(m.gun,0,0,1,87,176,1,13,5)
 for(const s of [-1,1]){
  mid.box(m.steel,s*42,0,1,2,151,9)
  mid.box(m.steel,0,86*s,1,61,2,9)
  mid.box(m.gun,s*43,-26+s*11,4,1.5,18,3.3)
  for(const b of [-1,1])mid.rim(m.steel,s*30,b*75,1,13,11,9,12,(s<0?1:0)*Math.PI+(s*b<0?1:0)*Math.PI/2,Math.PI/2)
 }
 board(pcb,0,-55,2,76,43,2,m.dark)
 board(pcb,0,70,2,67,21,2,m.iron)
 chip(pcb,19,-57,4,24,19)
 chip(pcb,17,-40,4,26,10)
 bank(pcb,-24,70,4,6,8,0)
 pcb.box(m.bronze,-36,10,2,4,86,.5)
 for(const y of [-64,-42]){
  camera.plate(m.ink,-19,y,4,23,21,2)
  lens(camera,-19,y,6,9.7,4)
 }
 cell.plate(m.ink,3,12,2,68,88,7,3)
 cell.plate(m.iron,3,12,9,62,82,.27)
 cell.plate(m.silver,3,10,9.3,30,43,.23)
 cell.box(m.copper,-13,-30,8.9,9,12,.86)
 port.plate(m.bright,0,81,4,18,13,4,1.5)
 port.box(m.black,0,87.5,4.6,15,1.2,2.75)
 port.box(m.gun,0,88.1,5.6,10,1,.69)
 panel.plate(m.dark,0,0,10,85,174,1.8,12,6)
 panel.box(m.copper,0,66,8,19,12,2)
 glass.plate(m.ink,0,0,11.8,86,175,1.8,12,6)
 glass.plate('#263342',0,0,13.6,80,169,.33,10,6)
 glass.plate(m.black,0,-76,13.93,15,4,.31,2,4)
 glass.box(m.iron,0,-85,13.6,21,.69,.24)
 return finish()
}
export const displays={
 'display-oled':emissive,'display-oled-tandem':emissive,'display-qd-oled':emissive,
 'display-micro-led':emissive,'display-lcd':lcd,'display-mini-led':lcd,
 'display-led':sign,'electronics-phone':phone
}
