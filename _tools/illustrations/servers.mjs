import {neutral as m,repeat,grid,pi} from './geometry.mjs'
import {board,chip,bank,leads,rail} from './circuitry.mjs'
import {io,vent} from './boards.mjs'
import {fitting} from './cooling.mjs'

const green='#95b783', latch='#7893a3'
function grate(g,x,y,z,w,h,n=6){
 g.box(m.rubber,x,y,z,w,.8,h)
 repeat(n,i=>g.box(m.iron,x,y+.5,z+h*(i+.45)/n,w,.45,.45))
}
function tray(g,w,d,h){
 g.plate(m.gun,0,0,0,w,d,2)
 for(const s of [-1,1]){
  const x=s*(w/2-1)
  g.box(m.steel,x,0,2,2,d,h-2)
  g.box(m.gun,x+s*2,0,h*.38,2,d-15,4)
  g.box(m.bright,x+s*3,0,h*.38+2,1.2,d-19,1.1)
  g.box(m.iron,x+s*3,d*.5-1,0,9,2,h)
  for(const z of [4,h-4])g.roll(m.ink,x+s*4,d*.5,z,1.36,.55,'y',10)
 }
}
function lid(g,w,d,h,slots=3){
 g.plate(m.steel,0,0,h,w,d,1.95,2.4)
 g.bolts(w-8,d-8,h+1.95,1.2)
 g.box(m.gun,0,d*.37,h+1.95,w-1.5,.55,.11)
 for(const s of [-1,1]){
  g.plate(m.gun,s*w*.38,5,h+1.95,6,d*.48,.44)
  g.plate(m.bright,s*w*.38,5,h+2.39,4.4,d*.47,.32)
 }
 repeat(slots,i=>{
  const x=(i-(slots-1)/2)*w*.65/slots
  repeat(10,j=>g.box(m.iron,x+(j-4.5)*w*.055/slots,-d*.26,h+1.95,w*.025/slots,d*.14,.16))
 })
}
function carrier(g,x,y,z,w,d,h){
 g.box(m.gun,x,y,z,w,d,h)
 g.box(m.dark,x,y+d/2,z-.35,w+.6,3.4,h+.7)
 g.box(m.iron,x,y+d/2+1.75,z+.8,w-1.8,.8,h-1.6)
 g.box(m.ink,x,y+d/2+2.2,z+1.65,w-4,.55,h-3.6)
 g.box(latch,x-w*.37,y+d/2+2.2,z+1.4,2.3,1.6,h-2.8)
 g.box(green,x+w*.3,y+d/2+2.5,z+h-1.8,2,.8,.74)
 g.box(m.silver,x,y,z+h,w*.8,d*.5,.35)
}
function psu(g,x,y,z,w,d,h){
 g.plate(m.steel,x,y,z,w,d,h,1)
 g.bolts(w-6,d-6,z+h,.83,x,y)
 g.box(m.dark,x,y+d/2,z,w,2,h)
 grate(g,x-w*.17,y+d/2+1,z+2,w*.55,h-4,7)
 g.box(m.ink,x+w*.31,y+d/2+1,z+h*.34,w*.29,2.4,h*.34)
 g.box(green,x+w*.34,y+d/2+1,z+2,2.6,2,1)
 g.wire(m.bright,.82,[x-w*.39,y+d/2+1,z+2.5],[x-w*.39,y+d/2+5,z+2.5],[x+w*.39,y+d/2+5,z+2.5],[x+w*.39,y+d/2+1,z+2.5])
}
function fan(g,x,y,z,r){
 g.plate(m.ink,x,y,z-r,2*r,14,2*r,1.5)
 const face=g.move(x,y+7,z,0,0,-pi/2)
 face.disc(m.black,0,0,0,r-.9,.4)
 face.rim(m.gun,0,0,.3,r-.8,r-1.5,.5,20)
 face.disc(m.iron,0,0,.4,r*.32,1)
 repeat(7,i=>face.move(0,0,.5,i*2*pi/7).poly(m.dark,[0,r*.25,0],[1.2,r-1.6,0],[r*.41,r*.72,.2],[2,r*.25,.55]))
 g.box(latch,x,y,z+r,9,4,1.2)
}
function server({part,finish}){
 const shell=part(0,[0,0,-89]),sup=part(1,[-54,-20,-46]),host=part(2,[0,0,-28]),gpu=part(3,[0,0,0])
 const fans=part(4,[0,29,37]),drive=part(5,[0,70,34]),air=part(6,[0,0,66]),top=part(7,[0,0,128],true)
 tray(shell,152,184,35);lid(top,152,184,35,4)
 board(host,0,-61,2,101,54)
 board(gpu,0,-1,2,143,62)
 for(const s of [-1,1]){
  psu(sup.move(63*s,-62,2,pi),0,0,0,22,50,28)
  chip(host,s*24,-62,5,25,23,4)
  vent(host,s*24,-62,9,24,22,11,9)
  for(const x of [5,42,46])host.box(m.dark,s*x,-62,5,2.7,36,9)
 }
 repeat(4,i=>{
  const x=33*i-49.5
  chip(gpu,x,-1,5,27,31,4)
  vent(gpu,x,-1,9,27,31,16,12)
  bank(gpu,x-10,20,5,6,4,0)
  chip(gpu,x,-23,5,14,6)
 })
 repeat(5,i=>fan(fans,i*28-56,43,17,13))
 repeat(2,i=>{
  const x=i*97-48.5
  carrier(drive,x,73,6,42,38,22)
  grate(shell,x,91.6,3,46,29,12)
 })
 grate(shell,0,91.6,3,47,29,12)
 shell.box(m.dark,0,90.8,2,147,1,32)
 shell.box(m.iron,0,92.6,12,18,1,12)
 leads(shell,-6,93.3,19,4,4,0,2.2,1,green)
 air.plate(m.dark,0,-4,27,138,64,2,5)
 repeat(3,i=>air.box(m.dark,(i-1)*33,-4,5,1.7,58,22))
 for(const s of [-1,1])air.box(m.iron,s*61,-4,29,2,51,2)
 return finish()
}
function storage({part,finish}){
 const shell=part(0,[0,0,-75]),control=part(1,[0,-18,-15]),pci=part(2,[0,-18,41])
 const back=part(3,[0,0,-13]),bays=part(4,[0,39,11]),air=part(5,[0,0,66]),top=part(6,[0,0,128],true)
 tray(shell,164,144,33);lid(top,164,144,33,5)
 board(control,0,-34,2,154,68)
 for(const s of [-1,1]){
  chip(pci,33*s,-22,5,23,24,3)
  vent(pci,33*s,-22,8,22,23,7,9)
  bank(control,55*s,-52,5,8,0,4)
  io(control.move(23*s,-54,5,pi),0,0,0,32,19,14)
  for(const x of [62,69])control.box(m.ink,s*x,-32,5,3,36,13)
 }
 back.box(m.board,0,5,2,154,3,30)
 grid(4,3,(i,j)=>{
  const x=(i-1.5)*38,z=3+j*9.7
  back.box(m.ink,x,8,z+1,27,4,6)
  back.box(m.gold,x,10,z+3,22,1,2)
  carrier(bays,x,41,z,36,62,8.6)
 })
 air.box(m.dark,0,-4,27,146,16,3)
 for(const x of [-75,-38,0,38,75])air.box(m.iron,x,39,2,1,66,30)
 air.box(m.gun,0,3,30,152,9,2)
 return finish()
}
function shelf({part,finish}){
 const frame=part(0,[0,0,-55],true),copper=part(1,[0,-26,-8]),packs=part(2,[0,12,40]),conn=part(3,[0,-34,88])
 tray(frame,184,89,28)
 for(const y of [-40,-33]){
  copper.box(m.copper,0,y,3,177,5,12)
  copper.box(m.gold,0,y,15,177,4,.6)
  for(const x of [-84,84])copper.stud(m.steel,x,y,15.6,1.55)
 }
 repeat(6,i=>{
  const x=(i-2.5)*29.6
  psu(packs,x,10,2,28.4,68,24)
  conn.box(m.ink,x,-27,3,22,7,18)
  for(const s of [-1,1]){
   conn.box(m.bronze,x+s*5,-32-s*3.5,16,6,14+s*7,3)
   conn.stud(m.silver,x+s*5,-36.5-s*3.5,19,1.6)
  }
 })
 frame.box(m.gun,0,-30,26,180,17,2)
 frame.box(m.steel,0,40,26,180,8,2)
 return finish()
}
function ethernet({part,casing,finish}){
 const base=part(0,[0,0,-78]),pcb=part(1,[0,0,-34]),sup=part(2,[0,-31,9])
 const asic=part(3,[0,0,17]),slots=part(4,[0,21,13]),sink=part(5,[0,0,68]),fans=part(6,[0,-10,62])
 tray(base,182,113,23);board(pcb,0,1,2,174,107,2.3);lid(casing(0),182,113,23,3)
 for(const s of [-1,1]){
  psu(sup.move(s*64,-33,4.3,pi),0,0,0,42,35,16)
  fan(fans,17*s,-39,12.7,8)
  bank(pcb,s*37,-18,4.3,9,0,5)
  chip(pcb,s*63,0,4.3,16,15)
 }
 chip(asic,0,1,4.3,43,37,3.7)
 vent(sink,0,1,8,51,38,14,23)
 repeat(12,i=>{
  const x=13.85*(i-5.5)
  io(slots,x,44,4.3,12.6,26,15.2,true)
  rail(pcb,x,32,4.3,.68,0,-12)
 })
 return finish()
}
// Rails and water connectors fit the same chassis. The compute boards have
// memory and NICs in place of the rear blind-mate switch contacts.
function water({part,finish},slug){
 const compute=slug==='ai-tray',d=compute?131:95
 const base=part(0,[0,0,-68]),pcb=part(1,[0,0,-24])
 const chips=part(compute?2:3,[0,0,17]),edge=part(compute?3:2,compute?[0,18,29]:[0,-30,14])
 const cool=part(4,[0,0,68],true),ports=part(5,[0,28,108])
 tray(base,160,d,18);board(pcb,0,-1,2,151,d-9)
 for(const s of [-1,1]){
  const x=37*s
  if(compute){
   grid(2,2,(i,j)=>{
    const X=x+(i-.5)*28,Y=-14+(j-.5)*31
    pcb.frame(m.trace,X,Y,5,26,28.8,.13,.38)
    for(const t of [-1,1]){
     leads(pcb,X-9,Y+t*10,5,10,2,0,.9,1.37)
     leads(pcb,X+t*10.3,Y-7,5,8,0,2,1.25,.92)
    }
    repeat(4,q=>rail(pcb,X+s*(2*q+1),Y+10,5,.37,0,10+q*1.4))
    chip(chips,X,Y,5,25,28,4)
    chips.plate(m.bright,X,Y,9,21,21,1,1.3)
   })
   repeat(2,i=>{
    const X=x+31*(i-.5)
    leads(pcb,X-10,24,5,11,2,0,1,3.5)
    pcb.frame(m.trace,X,40,5,27,35,.15,.37)
    board(edge,X,43,5,28,42,1.8,m.enamel)
    chip(edge,X,33,6.8,16,13)
    io(edge,X,55,6.8,22,22,10,true)
   })
  }else{
   repeat(4,i=>{
    const X=x+(i-1.5)*16
    edge.box(m.dark,X,-36,5,14,21,10)
    leads(edge,X-5,-43,15,8,1.4,0,.7,6)
    rail(pcb,X,-25,5,1,0,14)
   })
   chip(chips,x,-3,5,40,36,4)
   chips.plate(m.steel,x,-3,9,32,29,1,1.4)
  }
  const y=compute?-14:-3,w=compute?60:48,h=compute?64:44
  cool.plate(m.bronze,x,y,10,w,h,3,3)
  cool.plate(compute?m.steel:m.copper,x,y,13,w-2,h-2,4,4,2)
  cool.bolts(w-9,h-9,17,1.4,x,y)
  repeat(6,i=>cool.box(compute?m.gun:m.bronze,x+(i-2.5)*5,y-2,17,.8,h*.52,.42))
  for(const q of [-1,1]){
   const X=x+q*13,T=x+q*9
   const port=ports.move(T,d/2-5,21,0,0,-pi/2)
   fitting(port,0,0,0,4.5,q>0?m.red:m.blue,true)
   const a=y+.36*h
   cool.disc(m.iron,X,a,17,3.6,4)
   cool.wire(m.dark,2.6,[X,a,21],[X,a+6,21],[T,a+11,21],[T,d/2-5,21])
   if(!compute)chip(pcb,x+q*26,22,5,10,12)
  }
  for(const Y of [-24,1])bank(pcb,70*s,Y,5,5,0,4)
 }
 return finish()
}
function rack({part,finish}){
 const foot=part(0,[0,0,-48]),post=part(1,[0,-65,0]),bus=part(2,[106,-8,0]),water=part(3,[-118,42,18])
 const lo=part(4,[0,28,-9]),sw=part(5,[0,49,14]),hi=part(6,[0,28,37])
 const ps=part(7,[0,27,59]),cap=part(8,[0,0,88],true)
 foot.plate(m.iron,0,0,0,84,100,6)
 foot.corners(70,85,(x,y)=>foot.disc(m.rubber,x,y,-4,4,4))
 for(const s of [-1,1]){
  post.box(m.dark,s*38,-43,6,6,10,191)
  post.box(m.iron,s*38,45,6,6,8,191)
  post.box(m.gun,s*38.5,0,6,1.7,86,191)
  post.box(m.iron,s*38.5,0,8,3,93,4)
  post.box(m.iron,s*38.5,0,98,3,93,4)
  post.box(m.iron,s*38.5,0,190,3,93,4)
  bus.box(m.copper,s*11,-43,7,6,5,189)
  water.disc(m.steel,s*27,-43,6,3.6,189)
  water.disc(s>0?m.red:m.blue,s*27,-43,174,3.9,13)
  repeat(10,i=>{
   const z=11+18*i
   water.roll(m.iron,s*27,-43,z,2.25,9,'y',8)
   bus.box(m.bronze,s*11,-39,z,7,6,3)
  })
 }
 const row=(g,z,type)=>{
  g.box(type===1?m.gun:m.iron,0,4,z,69,76,8.3)
  g.box(type===1?latch:m.dark,0,44,z,69,4,8.35)
  g.box(m.ink,0,46,z+1.45,55,1.2,5.3)
  repeat(type===2?6:4,i=>{
   const x=(type===2?(i-2.5)*9:(i-1.5)*13.2)
   g.box(type===1?m.bright:m.iron,x,46.75,z+2.2,type===2?7:11,.6,3.8)
   g.box(m.rubber,x,47.1,z+2.85,type===2?5:9,.3,2.4)
  })
  for(const s of [-1,1])g.box(m.steel,31*s,47,z+1,2.2,4,5.5)
  g.box(green,26,47,z+3.4,1.3,1,1)
 }
 repeat(7,i=>{row(lo,8+9.4*i,0);row(hi,111.4+9.4*i,0)})
 repeat(4,i=>row(sw,73.8+9.4*i,1))
 repeat(2,i=>row(ps,177.2+9.4*i,2))
 cap.frame(m.dark,0,0,197,83,99,5,8)
 cap.plate(m.gun,0,4,197,69,76,2)
 repeat(18,i=>cap.box(m.dark,(i-8.5)*3.1,4,199,1.53,51,.24))
 cap.bolts(74,89,202,1.45)
 return finish()
}
export const servers={'ai-server':server,'ai-switch':ethernet,'ai-storage':storage,'ai-shelf':shelf,'ai-rack':rack,'ai-tray':water,'ai-switch-tray':water}
