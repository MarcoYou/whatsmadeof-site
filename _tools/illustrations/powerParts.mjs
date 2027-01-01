import {neutral as m,range,grid,repeat,cos,sin,pi,tau} from './geometry.mjs'
import {board,chip,bank,leads,rail,die,dieTile} from './circuitry.mjs'

function vrm({part,finish}){
 const boardBase=part(0,[0,0,-72]),pwm=part(1,[0,0,0]),power=part(2,[0,0,-21])
 const coils=part(3,[0,0,31],true),caps=part(4,[0,0,4])
 board(boardBase,0,0,0,166,78,4,'#263f42')
 chip(pwm,-65,1,4,20,23,3.4,m.dark)
 for(const k of [-1,1]){
  leads(pwm,-73,k*13,4,12,1.5,0,.6,4,m.bright)
  bank(boardBase,-70,k*22,4,4,4.5,0,2.9,2)
 }
 repeat(6,i=>{
  const x=-40+18.5*i
  rail(boardBase,-53,-24-i*1.5,4,.58,x+53,12+i*1.5)
  boardBase.box(m.gun,x,-1.5,4,10,14,.3)
  chip(power,x,-13,4.3,14,15,2.6)
  for(const s of [-1,1]){
   leads(power,x+s*6.5,-19,4.05,7,0,2,2.3,1.25,m.steel)
   coils.box(m.steel,x,12+s*8,4,12,4,2)
   coils.box(m.copper,x,12+s*8,6,9,1.9,4)
   boardBase.box(m.gold,x,12+s*8,4,14,5,.2)
  }
  coils.plate('#505960',x,12,5.5,16,16,12,1.8)
  coils.plate('#70787f',x,12,17.5,15.6,15.6,.65,1.8)
  coils.box(m.iron,x,12,18.15,7,.6,.2)
  bank(caps,x-5,29,4,3,5,0,4.2,2.6)
 })
 for(const s of [-1,1])repeat(14,i=>boardBase.disc(m.brass,67+s*3,3.95*i-25,4,1,.34))
 return finish()
}
function drmos({part,casing,finish}){
 const contacts=part(0,[0,0,-60]),lead=part(1,[0,0,-24]),driver=part(2,[0,0,12])
 const top=part(3,[0,0,39]),bottom=part(4,[0,0,41])
 for(const s of [-1,1])repeat(8,i=>{
   contacts.plate(m.steel,(i-3.5)*14,49*s,0,9,16,3,1)
   contacts.box(m.copper,(i-3.5)*14,40*s,1.25,7,13,1.8)
 })
 for(const [x,y,w,d] of [[-36,0,34,76],[19,-20,66,36],[19,20,66,36]]){
  lead.plate(m.copper,x,y,3,w,d,3.6,2)
  lead.plate(m.gold,x,y,6.6,w-5,d-5,.5,1.6)
 }
 die(driver,-36,0,7.1,26,42,2.6)
 grid(2,4,(i,j)=>dieTile(driver,-41+i*10,-14+j*9,9.7,9,8,i))
 for(const [g,s] of [[top,-1],[bottom,1]]){
  die(g,20,s*20,7.1,56,28,3,m.dark)
  for(let i=0;i<7;i++)g.box('#b6aea0',i*6+3,20*s,10.1,4,21,.58)
  g.plate(m.copper,22,20*s,10.7,26,23,2)
  g.box(m.copper,22,s*34,10.7,26,7,2)
  g.box(m.bronze,22,s*38,3,26,3,9.7)
  for(let i=0;i<4;i++){
   const y=s*(i*3+7)
   driver.wire(m.gold,.46,[-24,y,9.7],[-18,y,14],[-12,y,14],[-6,y,10.3])
  }
 }
 const mould=casing(1)
 mould.plate(m.rubber,0,0,3.2,116,104,13,3)
 mould.plate(m.ink,0,0,16.2,113,101,.7,3)
 mould.disc(m.gun,-43,38,16.9,3,.24)
 return finish()
}
function inductor({part,finish}){
 const ends=part(0,[0,0,-63]),base=part(1,[0,0,-24]),wire=part(2,[0,0,26])
 const core=part(3,[0,0,86]),cap=part(4,[0,0,151],true)
 for(const s of [-1,1]){
  ends.plate(m.bright,s*47,0,0,23,69,4,3)
  ends.box(m.steel,s*57,0,4,4,69,25)
  ends.box(m.bright,s*57,0,28,4,27,5)
 }
 base.plate('#414b53',0,0,4,108,95,12,5,3)
 base.plate(m.dark,0,0,16,105,91,2,5,3)
 core.disc(m.iron,0,0,18,23,34)
 core.disc('#65727b',0,0,52,22.4,.72)
 const start=pi,end=10*tau
 const helix=t=>[36*cos(t),36*sin(t),20+(t-start)*.48]
 wire.wire(m.copper,1.55,[-57,0,29],[-51,0,21],...range(301,i=>helix(start+(end-start)*i/300)),[43,0,49],[49,0,46],[57,0,28])
 cap.plate('#515b62',0,0,52.7,108,95,12,6,3)
 cap.plate('#656e74',0,0,64.7,103,90,1.5,6,3)
 for(const s of [-1,1])cap.box(m.dark,0,43*s,18,69,7,35)
 return finish()
}
export const powerParts={'ai-vrm':vrm,'ai-drmos':drmos,'ai-inductor':inductor}
