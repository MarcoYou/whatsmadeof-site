import {neutral as m,repeat,grid,pi} from './geometry.mjs'
import {board,chip,bank,leads,rail,die,dieTile} from './circuitry.mjs'

// Contacts and card guides always open towards the connector edge.
export function socket(g,x,y,z,w,d){
 g.plate(m.ink,x,y,z,w,d,2.4,1)
 g.frame(m.steel,x,y,z+2.4,w-1,d-1,2,2.2)
 g.bolts(w-4,d-4,z+4.4,.79,x,y)
 g.box('#876d4f',x,y,z+2.4,w-7,d-7,.43)
 repeat(12,i=>g.box(m.gold,x+(i-5.5)*(w-8)/12,y,z+2.83,.55,d-8,.17))
}
export function io(g,x,y,z,w,d,h,optic=false){
 g.box(m.gun,x,y,z,w,d,h)
 g.box(m.bright,x,y,z+h,w-.4,d-.35,.48)
 g.box(m.ink,x,y+d/2,z+1,w-2,.72,h-2)
 g.box(m.iron,x,y+d/2+.35,z+1.7,w-4,.3,h-4)
 g.box(m.black,x,y+d/2+.6,z+2.1,w-4.75,.3,h-5)
 if(optic){
  g.box(m.dark,x,y+d/2+.6,z+1.6,w-7,1,1.4)
  g.box(m.ice,x,y-d*.23,z+h+.48,4,1.6,.23)
 }else leads(g,x-w*.23,y+d/2+.85,z+2.2,6,w*.092,0,.47,.26,m.gold)
 g.box('#90af7f',x-w*.32,y+d/2+.55,z+h-1.35,1.45,.7,.83)
}
export function vent(g,x,y,z,w,d,h,units=15){
 g.box(m.gun,x,y,z,w,d,1.4)
 repeat(units,i=>g.box(m.steel,x+w*((i+.5)/units-.5),y,z+1.4,w/(units*2.15),d,h-1.4))
}
function slot(g,x,y,z,length,paint){
 g.box(m.dark,x,y,z,length,4,1.7)
 g.frame(paint,x,y,z+1.7,length,4,3.8,1)
 g.box(m.gold,x,y,z+1.7,length-2,.92,.31)
 g.box(paint,x-length*.21,y,z+1.7,1.2,4,3.8)
 for(const s of [-1,1])g.box(m.bright,x+s*length*.5,y,z+2,2.2,4,4.6)
}
function motherboard({part,finish}){
 const base=part(0,[0,0,-76]),back=part(1,[0,0,-20]),cpu=part(2,[0,0,27],true)
 const dimm=part(3,[0,0,21]),pcie=part(4,[0,0,61]),bmc=part(5,[0,0,73])
 board(base,0,0,0,170,149)
 for(let k=0;k<5;k++)io(back,20*k-40,63,3,18,20,k===3?17:11)
 for(const s of [-1,1]){
  socket(cpu,33*s,14,3,40,43)
  const pair=dimm.move(33*s,14,3,pi/2)
  for(let j=0;j<2;j++)for(const dir of [-1,1])slot(pair,0,dir*(24+j*5),0,56,j?m.cream:m.ink)
  for(let i=0;i<8;i++)rail(base,33*s-13+i*3.4,-13,3,.44,8*s,-17)
  bank(base,33*s-20,44,3,10,4.4,0)
  repeat(9,i=>chip(base,s*73,-52+i*12,3,8,9,3))
 }
 for(let i=0;i<3;i++)slot(pcie,13,-60+12*i,3,89,i===2?m.ink:m.cream)
 chip(bmc,-49,-49,3,25,26,3,m.ink)
 for(const k of [-1,1])leads(bmc,-49+k*12.6,-60,3,12,0,2,4.3,.8,m.bright)
 return finish()
}
function baseboard({part,finish}){
 const links=part(0,[0,0,-91]),base=part(1,[0,0,-54]),seats=part(2,[0,0,-10])
 const switches=part(3,[0,0,0]),cards=part(4,[0,0,38]),gpus=part(5,[0,0,85],true)
 board(base,0,0,4,180,137,3.4,'#254f48')
 for(const s of [-1,1]){
  links.box(m.rubber,0,s*62,0,115,6,4)
  leads(links,-54,s*65,1.4,38,2.9,0,1.8,1.8)
  base.frame('#94b09b',25*s,0,7.4,32,21,.13,.33)
  for(const edge of [-1,1])leads(base,25*s-11.7,edge*8,7.55,14,1.8,0,.91,1.54)
  chip(switches,25*s,0,7.4,32,21,4.2,m.iron)
  die(switches,25*s,0,11.6,19,14,1.4)
  for(let i=0;i<4;i++){
    const x=(i-1.5)*42,y=s*39
    socket(seats,x,y,7.4,34,32)
    board(cards,x,y,11.8,38,39,1.7,'#2d4949')
    bank(cards,x-12,y+13*s,13.5,7,4,0,3.1,1.8)
    gpus.plate(m.dark,x,y,13.5,29,21,2.2)
    gpus.plate(m.steel,x,y,15.7,26,19,3.3,1.5)
    gpus.plate(m.bright,x,y,19,24,17,.55,1)
    for(const k of [-1,1])leads(cards,x+15*k,y-9,13.5,8,0,2.4,1.8,1)
    // The eight socket footprints and the two switches occupy the
    // same centres on the board, in the exploded view and in the stack.
    base.frame('#94b09b',x,y,7.4,33,31,.13,.33)
    grid(2,2,(row,col)=>{
     leads(base,x-12.5,y+(row?10:-10)+col*2,7.4,11,2.5,0,1.1,1.17)
    })
    for(const side of [-1,1]){
     leads(base,x+side*12.5,y-5,7.4,5,0,2.5,1.37,1.22)
     base.disc(m.bright,x+side*14,y+13*s,7.4,.86,.1)
    }
    const dest=Math.sign(x)*25
    repeat(7,j=>{
     const a=x+j*2.5-7.5,b=y-10*s,c=s*(21-Math.abs(i-1.5)*3-j*.61)
     rail(base,a,b,7.4,.35,0,c-b)
     rail(base,a,c,7.4,.35,dest+(i%2?1:-1)*(1+j*1.54)-a,s*8-c)
    })
  }
 }
 return finish()
}
function superchip({part,finish}){
 const links=part(0,[0,0,-79]),pcb=part(1,[0,0,-39]),cpu=part(2,[0,0,0])
 const gpu=part(3,[0,0,5]),a=part(4,[0,0,51],true),b=part(5,[0,0,56],true)
 board(pcb,0,0,3.6,169,95,3.3,'#294b49')
 for(const s of [-1,1])for(const t of [-1,1]){
  links.box(m.ink,s*45,t*42,0,55,7,3.6)
  leads(links,s*45-24,46*t,1.4,17,3,0,1.6,2.2)
  bank(pcb,s*41-22,t*40,6.9,12,4,0)
 }
 die(cpu,0,0,6.9,44,65,4,m.dark)
 grid(3,4,(i,j)=>dieTile(cpu,(i-1)*11,(j-1.5)*13,10.9,10,11,i+j))
 a.plate(m.steel,0,0,12.1,43,60,3.4,2)
 a.plate(m.bright,0,0,15.5,40,57,1.2,1.4)
 for(const s of [-1,1]){
  const x=s*53
  die(gpu,x,0,6.9,45,62,2.2,m.dark)
  die(gpu,x,0,9.1,24,43,3.8)
  for(const t of [-1,1])repeat(4,i=>chip(gpu,x+t*17,i*13-19.5,9.1,8,12,3))
  b.plate(m.bright,x,0,12.9,45,57,3.8)
  b.frame(m.steel,x,0,16.7,40,53,.36,.8)
  repeat(18,i=>rail(pcb,s*21,i*3-26,6.9,.43,s*12,i<9?-2.4:2.4))
  bank(pcb,79*s,-28,6.9,13,0,4.5)
 }
 return finish()
}
function cards({part,finish},slug){
 const dpu=slug==='ai-nic',base=part(0,[0,0,-61]),conn=part(1,[0,0,-43])
 board(base,0,0,0,158,86,3,dpu?'#25564c':'#435567')
 conn.box('#375c49',-7,-46,0,96,9,3)
 leads(conn,-52,-46,3,32,2.91,0,2.1,8)
 for(const s of [-1,1]){
   bank(base,34*s-13,-34,3,7,4.5,0)
   for(let j=0;j<10;j++)rail(base,21*s,j*3-14,3,.36,26*s,j<5?-4:4)
 }
 const proc=part(dpu?3:2,[0,0,4],!dpu)
 proc.plate(m.dark,0,0,3,49,43,2)
 die(proc,0,0,5,32,29,3.3)
 const memory=part(dpu?2:3,[0,0,6]),ports=part(4,[0,0,32])
 if(dpu){
   for(let i=0;i<3;i++)chip(memory,-45,19*i-19,3,20,15,2.6)
   const side=ports.move(67,0,3,-pi/2)
   for(const k of [-1,1])io(side,k*16,0,0,26,32,14,true)
   side.frame(m.iron,0,12,0,76,5,16,1.5)
   const film=part(5,[0,0,51]),sink=part(6,[0,0,88],true)
   film.box(m.ice,0,0,8.3,35,32,1.12)
   vent(sink,0,0,9.42,52,47,16,23)
   sink.bolts(47,42,11,1.8)
 }else{
   for(const s of [-1,1])chip(memory,s*49,-12,3,21,18,3.8)
   for(let i=0;i<4;i++)io(ports,(i-1.5)*35,32,3,31,24,10,true)
   grid(2,4,(i,j)=>dieTile(proc,13*(i-.5),6.2*(j-1.5),8.3,12.5,5.7,j))
 }
 return finish()
}
export const boards={'ai-baseboard':baseboard,'ai-motherboard':motherboard,'ai-superchip':superchip,'ai-nic':cards,'ai-pcie':cards}
