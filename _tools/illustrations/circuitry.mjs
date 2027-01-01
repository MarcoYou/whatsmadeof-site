import {neutral as m,grid,repeat,ring,pi} from './geometry.mjs'
const mask='#27634f',jade='#34816a',land='#d9b675',oxide='#757f92',silicon='#343748'

// Use local conductor runs between actual pads. The shown die and routing
// windows explain function. They are not masks for any manufacturer's chip.
export function board(g,x,y,z,w,d,h=3,color=mask){
 g.plate(color,x,y,z,w,d,h,1.5)
 g.frame('#b48149',x,y,z+h*.4,w+.1,d+.1,.4,.4)
 g.frame(color===mask?'#57967a':m.iron,x,y,z+h,w-3,d-3,.13,.33)
 g.corners(w-8,d-8,(X,Y)=>{
   g.disc(land,X,Y,z+h,1.68,.22)
   g.disc(m.dark,X,Y,z+h+.22,.97,.15)
 },x,y)
}
export function chip(g,x,y,z,w,d,h=2.4,c=m.ink){
 g.box(m.iron,x,y,z,w,d,.48)
 g.plate(c,x,y,z+.48,w-.22,d-.22,h-.48,Math.min(.78,w*.09))
 g.disc(m.gun,x-w*.32,y+d*.29,z+h,Math.min(.74,w*.055),.1)
 if(w>8&&d>6){
   g.box(m.iron,x,y-d*.13,z+h,w*.42,.46,.08)
   g.box(m.iron,x-w*.04,y+.04*d,z+h,w*.34,.4,.08)
 }
}
export function bank(g,x,y,z,n,dx,dy,tw=3,td=1.9,c=m.ceramic){
 repeat(n,i=>{
   const X=x+dx*i,Y=y+dy*i
   g.box(m.steel,X,Y,z,tw,td,1.15)
   g.box(c,X,Y,z,tw*.64,td,1.5)
 })
}
export function leads(g,x,y,z,n,dx,dy,w,d,col=m.gold){
 repeat(n,i=>g.box(col,x+i*dx,y+i*dy,z,w,d,.32))
}
export function rail(g,x,y,z,w,dx,dy){
 if(dx)g.box('#679680',x+dx/2,y,z,Math.abs(dx),w,.17)
 if(dy)g.box('#679680',x+dx,y+dy/2,z,w,Math.abs(dy),.17)
}
export function die(g,x,y,z,w,d,h=3,c=silicon){
 g.box('#9b988e',x,y,z,w,d,.56)
 g.box(c,x,y,z+.56,w-.34,d-.34,h-.56)
 g.frame('#676980',x,y,z+h,w-.85,d-.85,.18,.35)
}
export function array(g,nx,ny,w,d,z,r=1.2,x=0,y=0,c=m.steel){
 grid(nx,ny,(i,j)=>g.ball(c,x+w*(i/(nx-1)-.5),y+d*(j/(ny-1)-.5),z,r))
}
export function dieTile(g,x,y,z,w,d,variant=0){
 g.box(['#496078','#48586c','#526379','#595e7c','#5d6e73'][variant%5],x,y,z,w,d,.95)
 for(let k=0;k<3;k++)g.box(k===1?'#97a4ad':'#758897',x-w*.41+k*w*.09,y,z+.95,.05*w,d*.82,.08)
 g.box('#343e56',x+w*.16,y,z+.95,w*.56,d*.79,.12)
 g.box('#647384',x+w*.16,y,z+1.07,w*.56,d*.12,.1)
}
function asic({part,finish}){
 const boardBase=part(0,[0,0,-69]),bridge=part(1,[0,0,-30]),compute=part(2,[0,0,20],true),hbm=part(3,[0,0,52])
 board(boardBase,0,0,0,154,122,7,mask)
 for(const s of [-1,1])for(const k of [-1,1]){
  bank(boardBase,-49,s*55+2.2*k,7,21,4.8,0)
  bank(boardBase,s*69+2*k,-41,7,18,0,4.8,2.5,3)
 }
 bridge.plate(m.iron,0,0,7,127,98,2,1.2)
 bridge.box('#696783',0,0,9,125,96,1.3)
 for(const s of [-1,1]){
  const x=15.6*s
  die(compute,x,0,10.4,30.5,78,7)
  grid(2,6,(i,j)=>dieTile(compute,x+(i-.5)*12.6,(j-2.5)*11.9,17.4,11.8,11,(i+j)%4))
  grid(4,8,(i,j)=>bridge.box(m.gold,s*(32.5+i*1.01),(j-3.5)*10.7,10.3,.4,8,.22))
  for(const y of [-34,-11.3,11.3,34]){
   die(hbm,48*s,y,10.4,22,21,2,m.dark)
   repeat(8,i=>hbm.box(i%2?m.ink:'#424755',48*s,y,12.4+i*.88,21,20.5,.88))
   hbm.box('#43475a',48*s,y,19.45,20.8,20,.4)
   hbm.frame(m.iron,48*s,y,19.85,19,18,.14,.34)
   hbm.box(m.dark,48*s,y,19.87,.38,18,.13)
  }
 }
 return finish()
}
function gpu({part,finish}){
 const wafer=part(0,[0,0,-78]),cores=part(1,[0,0,-40]),bus=part(2,[0,0,-42])
 const net=part(3,[0,0,8],true),pads=part(4,[0,0,49])
 wafer.box('#717184',0,0,0,139,114,5)
 wafer.box(silicon,0,0,5,138.7,113.7,1)
 wafer.frame('#a0abb4',0,0,6,136,111,.3,.8)
 grid(5,4,(i,j)=>dieTile(cores,(i-2)*20.6,(j-1.5)*25.5,6,19.9,24.4,i+2*j))
 for(const s of [-1,1]){
   bus.box('#5f776e',s*59,0,6,12,102,1.2)
   repeat(20,j=>bus.box('#8fa29a',59*s,j*5-47.5,7.2,10,2.8,.18))
 }
 for(const s of [-1,1])for(let k=0;k<5;k++){
   net.box('#c88f63',0,s*(k*.54+.5),7.55,126,.28,.26)
   net.box('#999887',s*(30+k*.48),0,7.55,.23,103,.33)
 }
 repeat(8,j=>net.box('#b9a083',0,j*12-42,7.44,124,.35,.2))
 for(let i=0;i<18;i++)net.box('#78899b',i*7.1-60,0,7.6,.26,101,.24)
 grid(19,16,(i,j)=>pads.disc(land,i*7-63,j*6.6-49.5,7.88,.85,.47))
 return finish()
}
function processor({part,casing,finish}){
 const balls=part(0,[0,0,-63]),base=part(1,[0,0,-19]),logic=part(2,[0,0,22])
 const cpu=part(3,[0,0,61]),gpu=part(4,[0,0,65]),isp=part(5,[0,0,69])
 array(balls,8,8,100,87,2,2.4)
 board(base,0,0,4.4,118,103,4,'#29564c')
 for(const k of [-1,1]){
   bank(base,-41,k*46,8.4,17,5,0)
   repeat(12,i=>rail(base,k*52,4.7*i-26,8.4,.32,-k*10,3))
 }
 die(logic,0,0,8.4,92,81,4)
 grid(2,3,(i,j)=>dieTile(cpu,-31+i*21,(j-1)*18+8,12.4,20,17,i+j))
 grid(3,4,(i,j)=>dieTile(gpu,1+15*i,-16+j*14,12.4,14.5,13.1,j+1))
 repeat(6,i=>dieTile(isp,-35+i*14,-31,12.4,13.3,10.6,4))
 const cap=casing(2)
 cap.plate(m.ink,0,0,8.5,117,102,7.3,3)
 cap.plate('#3a414c',0,0,15.8,110,95,1,3)
 cap.frame(m.iron,0,0,16.8,101,86,.18,.5)
 cap.disc(m.steel,-44,36,16.9,1.7,.19)
 // A top ring of package-on-package lands surrounds the die, not a second chip.
 for(const s of [-1,1]){
  repeat(28,i=>cap.disc(m.steel,(i-13.5)*3.25,45.5*s,16.8,.8,.3))
  repeat(25,i=>cap.disc(m.steel,52.8*s,(i-12)*3.32,16.8,.8,.3))
 }
 return finish()
}
function network({part,casing,finish},slug){
 const optical=slug==='ai-cpo',balls=part(0,[0,0,-67]),base=part(1,[0,0,-22]),logic=part(2,[0,0,22]),io=part(3,[0,0,67])
 array(balls,optical?11:12,optical?9:10,122,105,2,1.77)
 board(base,0,0,3.8,139,121,4,optical?'#335363':mask)
 for(const k of [-1,1]){
  bank(base,-48,k*55,7.8,20,5,0)
  bank(base,k*64,-38,7.8,17,0,4.7)
  for(let n=0;n<16;n++)rail(base,33*k,-37+4.8*n,7.8,.6,20*k,k*3)
 }
 die(logic,0,0,7.8,76,75,4.2)
 if(optical){
  grid(4,4,(i,j)=>dieTile(logic,(i-1.5)*16.8,(j-1.5)*16.8,12,15.7,15.4,i+j))
  for(const k of [-1,1])for(let i=0;i<4;i++){
   const g=io.move(51*k,(i-1.5)*23,7.9,k<0?pi:0)
   g.plate(m.iron,0,0,0,20,20,2)
   g.box(m.glass,-1,0,2,12,16,2)
   g.box(m.gold,-1,0,4,2,13,1)
   g.box(m.dark,10,0,1,9,18,5)
   for(let j=0;j<6;j++)g.roll(m.ice,14,j*2.4-6,3.5,.84,14)
   leads(g,-9,-7,2,8,0,2,3,1)
  }
  const cap=casing(2)
  cap.plate(m.gun,0,0,12,80,82,2.8)
  cap.plate(m.bright,0,0,14.8,74,76,2.3)
  cap.frame(m.steel,0,0,17.1,70,72,.19,.4)
 }else{
  for(const k of [-1,1])repeat(6,i=>{
   const y=(i-2.5)*11
   dieTile(io,k*31,y,12,10,9.7,4)
   leads(io,k*28,y-3.5,13.16,6,0,1.4,1.7,.54)
  })
  const fabric=part(4,[0,0,69])
  grid(2,2,(i,j)=>{
   const x=(i-.5)*23,y=(j-.5)*32
   dieTile(fabric,x,y,12,22,31,i+2*j)
   repeat(5,k=>fabric.box('#8392a5',x+3,y-10+k*5,13.19,10,1.7,.18))
  })
  const brace=casing(1)
  brace.frame(m.gun,0,0,8.5,123,106,4,8.5)
  brace.frame(m.bright,0,0,12.5,121,104,1,6.7)
  brace.corners(113,96,(x,y)=>brace.disc(m.iron,x,y,13.5,1.2,.3))
 }
 return finish()
}
function cpu({part,finish}){
 const lga=part(0,[0,0,-77]),base=part(1,[0,0,-38]),io=part(2,[0,0,0]),cores=part(3,[0,0,1])
 const tim=part(4,[0,0,43]),cap=part(5,[0,0,88],true)
 grid(22,16,(i,j)=>{
   if((i<8||i>13||j<5||j>10))lga.disc(land,i*6-63,j*6-45,0,1.8,.56)
 })
 board(base,0,0,.56,143,110,4,'#215a50')
 for(const k of [-1,1]){
   bank(base,-53,k*46,4.56,23,4.75,0)
   bank(base,k*62,-31,4.56,14,0,4.8)
 }
 die(io,0,0,4.56,34,58,5)
 tim.box(m.gun,0,0,9.56,32,56,1.4)
 grid(2,4,(i,j)=>{
   const x=(i-.5)*75,y=(j-1.5)*19.4
   die(cores,x,y,4.56,32,17,5)
   repeat(4,k=>dieTile(cores,x-11+k*7.3,y,9.56,6.6,14,k))
   tim.box(m.iron,x,y,10.72,31,16,.3)
 })
 cap.frame(m.gun,0,0,4.56,119,89,6.4,2)
 cap.plate(m.steel,0,0,10.96,121,91,2.2,4.5)
 cap.plate(m.bright,0,0,13.16,116,86,2.25,4)
 cap.frame(m.steel,0,0,15.41,107,77,.13,.41)
 cap.disc(m.gun,-52,37,15.5,1.6,.2)
 return finish()
}

export const circuitry={'ai-asic':asic,'ai-gpu':gpu,'electronics-processor':processor,'ai-switch-asic':network,'ai-cpo':network,'ai-cpu':cpu}
