import {neutral as m,range,grid,repeat,ring,pi} from './geometry.mjs'
import {board,chip,bank} from './circuitry.mjs'

const clinical='#e4e8e6',teal='#639696',porcelain='#d3dbdd'
function housing(g,r,bore,d,panel,table=g){
 const a=g.move(0,-d/2,75,0,0,-pi/2)
 a.lathe(clinical,0,0,0,[[bore,0],[r-7,0],[r-2,2],[r,7],[r,d-7],[r-2,d-2],[r-7,d],[bore+4,d],[bore,d-5]],64)
 a.rim(m.gun,0,0,d*.32,r+.12,r-1,1.2,64)
 a.rim(m.steel,0,0,d*.32+1.2,r+.12,r-1,.55,64)
 a.rim(m.cream,0,0,d-1,bore+12,bore+5,1.4,64)
 a.rim(panel,0,0,d-1,bore+9,bore+6,2.15,64)
 for(const s of [-1,1]){
  a.plate(m.iron,51*s,1,d,11,24,1.4,4,3)
  a.plate(m.glass,51*s,-4,d+1.4,8,9,.47,1)
  grid(2,3,(i,j)=>a.disc(j===2?teal:m.bright,51*s+3.9*(i-.5),3.2+j*3,d+1.4,1.16,.6))
 }
 a.plate(m.dark,0,-50,d,27,8,.78,3,2)
 a.plate(m.ice,0,-50,d+.78,18,3,.5)
 g.plate(m.gun,0,0,0,109,d+3,6,7,3)
 g.plate(porcelain,0,0,6,101,d,28,12,3)
 // The short patient support gives the bore its horizontal reference.
 const y=d/2+48
 table.plate(m.steel,0,y,0,35,68,6,5,3)
 table.plate(porcelain,0,y,6,30,57,33,6,3)
 table.box(m.gun,15,y,10,.52,44,22)
 table.plate(m.bright,0,y,39,34,65,10,6,2)
 table.plate(m.silver,0,y-14,49,36,106,5,5,3)
 table.plate(m.glass,0,y-14,54,33,103,3,5,3)
}
function ct({part,casing,finish}){
 const axis=g=>g.move(0,-22,75,0,0,-pi/2)
 const base=part(0,[0,-48,0]),frame=axis(base),rotor=axis(part(1,[0,12,0]))
 const source=axis(part(2,[0,52,24])),sensor=axis(part(3,[0,53,-21])),readout=axis(part(4,[0,95,-17]))
 base.plate(m.iron,0,0,0,96,39,8,3)
 for(const x of [-38,38]){
  base.box(m.gun,x,0,8,12,32,40)
  base.box(m.bright,x,1,17,14,22,17)
 }
 frame.rim(m.iron,0,0,3,59,39,11,56)
 frame.rim(m.steel,0,0,14,59,55,21,56)
 frame.boltsOn(49,16,14,2.2)
 rotor.rim(m.bright,0,0,14,54,33,6,56)
 rotor.rim(m.gun,0,0,20,36,33,17,56)
 rotor.rim(m.iron,0,0,20,54,52,15,56)
 rotor.boltsOn(50,19,20,1.56)
 source.plate(m.iron,0,-44,20,31,13,16)
 source.roll(m.dark,-17,-44,31,7,34)
 source.roll(m.copper,-12,-44,31,7.4,15)
 source.roll(m.steel,4,-44,31,7.5,4)
 source.box(m.glass,0,-36,29,10,4,5)
 repeat(9,i=>{
  const a=(i-4)*.149,cell=sensor.move(0,0,0,a)
  cell.plate(m.gun,0,44,20,6.25,13,12,.65)
  cell.box(m.cream,0,39,32,5.9,3.6,1)
  cell.box(m.ink,0,46,32,5.4,7,1)
  cell.box(m.gold,0,45,33,3,1.3,.72)
 })
 for(const s of [-1,1]){
  const g=readout.move(0,0,0,.34*s)
  board(g,0,44,34,27,11,1.45)
  repeat(3,i=>chip(g,(i-1)*6,44,35.45,4.6,5.7,1.9))
 }
 housing(casing(0),64,30,47,teal)
 return finish()
}
function mri({part,casing,finish}){
 const shell=part(0,[0,-111,0],true)
 const axis=(i,y)=>part(i,[0,y,0]).move(0,0,75,0,0,-pi/2)
 const main=axis(1,0),gradient=axis(2,104),rf=axis(3,194)
 housing(shell,66,31,104,m.blue,casing(0))
 for(const s of [-1,1]){
  shell.plate(porcelain,56*s,-1,16,18,92,61,8,3)
  shell.plate(m.steel,56*s,-1,16,18.2,75,7,4)
 }
 main.rim(m.gun,0,0,-47,51,48,94,56)
 repeat(5,i=>{
  const z=19*i-44
  main.rim('#9f6640',0,0,z,60,51,12,48)
  for(const k of [1,5,9])main.rim('#d59b62',0,0,z+k,60.6,60,1.6,48)
 })
 gradient.rim(m.glass,0,0,-44,47,40,88,48)
 repeat(3,i=>{
  const z=i*27-36
  gradient.rim(m.bronze,0,0,z,47.4,46.3,2,44)
  gradient.rim(m.copper,0,0,z+17,47.4,46.3,2,44)
  ring(12,a=>gradient.move(0,0,z+2,a).box(m.copper,46.7,0,0,1.5,3,15))
 })
 rf.rim(m.cream,0,0,-35,36,33,70,48)
 for(const z of [-35,31])rf.rim(m.brass,0,0,z,39,36,4,48)
 ring(16,a=>rf.move(0,0,0,a).box(m.copper,36.8,0,-31,1.6,3,62))
 return finish()
}
function probe({part,casing,finish}){
 const damper=part(0,[0,0,-41]),piezo=part(1,[0,0,-6]),match=part(2,[0,0,34]),lens=part(3,[0,0,69],true)
 damper.plate(m.iron,0,0,0,142,49,25,5,2)
 damper.plate(m.dark,0,0,25,139,46,2,3)
 damper.box(m.copper,0,24,4,118,2,16)
 repeat(24,i=>{
  const x=(i-11.5)*5.6
  piezo.box(m.brass,x,0,27,5.3,42,1.5)
  piezo.box('#abb6b7',x,0,28.5,5.22,41,13)
  piezo.box(m.bright,x,0,41.5,5.3,42,.6)
  piezo.box(m.brass,x,22,21,3,.65,7)
 })
 match.plate(m.enamel,0,0,42.1,137,44,4,2)
 match.plate(m.ice,0,0,46.1,137,44,2.5,2)
 const edge=x=>[[-22,48.6],...range(21,i=>[(i-10)*2.2,52+11*(1-((i-10)/10)**2)]),[22,48.6]].map(([y,z])=>[x,y,z])
 const l=edge(-68),r=edge(68)
 lens.band('#617582',l,r);lens.poly(m.glass,...l);lens.poly(m.glass,...r)
 const body=casing(0)
 body.frame(porcelain,0,0,-5,154,57,55,5)
 body.plate(m.cream,0,0,-7,154,57,8,6,2)
 return finish()
}
function scan({part,finish}){
 const base=part(0,[-38,-35,0],true),input=part(1,[32,18,-6]),dsp=part(2,[40,27,8])
 const control=part(3,[0,23,46]),monitor=part(4,[0,-14,99])
 base.plate(m.steel,0,0,9,77,81,8,9,2)
 base.corners(58,61,(x,y)=>{
  base.roll(m.dark,x-3,y,6,6,6);base.roll(m.gun,x-4,y,6,3.3,8)
  base.box(m.iron,x,y,10,4,5,6)
 })
 base.plate(porcelain,0,0,17,62,65,61,7,3)
 base.box(m.gun,0,32.6,29,50,2,37)
 for(const x of [-14,0,14]){
  base.box(m.dark,x,34,35,11,4,23)
  base.box(m.bright,x,36.1,40,8,1.1,13)
 }
 repeat(12,i=>base.box(m.gun,31,-1,28+3*i,.45,42,1))
 base.plate(m.iron,0,0,78,35,34,9,4)
 board(input,0,0,31,52,53)
 for(const s of [-1,1]){
  repeat(4,i=>chip(input,13*s,10*i-17,34,19,7))
  bank(input,5*s,20,34,4,5*s,0)
 }
 board(dsp,0,0,51,52,53,3,'#385666')
 for(const s of [-1,1]){
  chip(dsp,s*12,-5,54,19,26,4)
  dsp.plate(m.gun,s*12,-5,58,17,22,2)
  repeat(7,i=>dsp.box(m.steel,s*12+(i-3)*2.3,-5,60,1.2,19,5))
 }
 control.plate(m.light,0,15,87,106,66,9,9,4)
 control.plate(m.gun,0,15,96,95,52,1,5,2)
 control.plate(m.dark,0,-2,97,44,16,2)
 control.plate(m.glass,0,-2,99,40,12,.48)
 control.disc(m.iron,0,26,97,9,.94)
 control.ball(m.bright,0,26,98,6)
 for(const s of [-1,1]){
  grid(3,3,(i,j)=>control.disc(j===1?m.steel:teal,s*(15+i*10),27-9*j,97,2.82,1.4))
  for(const x of [28,39])control.disc(m.cream,x*s,-2,97,4.2,5)
 }
 control.wire(m.iron,1.24,[14,37,44],[27,47,24],[54,41,28],[62,28,50],[61,19,84],[54,18,96])
 control.rim(m.bright,54,18,90,8,6,9,24)
 control.disc(m.silver,54,18,93,5,18)
 control.plate(m.gun,54,18,110,9,17,4,4)
 monitor.box(m.iron,0,-23,87,10,10,55)
 monitor.box(m.gun,0,-15,131,23,14,12)
 const panel=monitor.move(0,-11,140,0,0,-pi/2+.13)
 panel.plate(m.dark,0,0,0,97,57,6,4,3)
 panel.plate('#233241',0,0,6,89,49,.6,2)
 for(const y of [-15,-8,0,8,15])panel.box(m.iron,-38,y,6.7,6,1,.2)
 panel.rim('#506270',0,-16,6.65,35,16,.25,34,.26*pi,.48*pi)
 panel.plate(teal,39,26,6,4,.8,.32)
 return finish()
}
export const medical={'medical-ct':ct,'medical-mri':mri,'medical-scan':scan,'medical-probehead':probe}
