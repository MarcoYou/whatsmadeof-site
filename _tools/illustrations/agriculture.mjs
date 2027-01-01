import {neutral as m,repeat,ring,cos,sin,pi} from './geometry.mjs'
import {tyre} from './rolling.mjs'

const green='#507c43',olive='#375d39',leaf='#799945',teal='#54707a'
function cab(g,x,y,z,w,d,h){
 const u=g.move(x,y,z)
 u.plate(m.dark,0,0,0,w,d,3,2)
 u.plate(teal,0,0,3,w-1,d-1,h-5,3)
 for(const i of [-1,1]){
   u.box('#76929c',i*w*.5,0,4,.7,d*.7,h-9)
   u.box(m.dark,i*(w*.5+.4),-d*.15,4,.8,1,h-5)
   for(const j of [-1,1])u.box(m.iron,i*(w*.5-1.5),j*(d*.5-1.5),2,2.7,2.7,h-3)
   u.wire(m.ink,.7,[i*w*.46,d*.45,h-6],[i*(w/2+7),d*.52,h-6],[i*(w/2+7),d*.52,h-11])
   u.box(m.dark,i*(w/2+7),d*.52,h-14,4,1.8,6)
   u.box(m.cream,i*w*.38,d*.51,h-4,5,2,3)
 }
 u.wire(m.dark,.52,[-7,d/2,4],[6,d/2,16],[-8,d/2,12])
 u.plate(m.iron,0,0,h-2,w+4,d+3,2,2)
 u.plate('#eeeada',0,0,h,w+5,d+4,2.3,2.8)
 u.disc(m.orange,-w*.42,-d*.34,h+2.3,1.7,3.3)
}
function stairs(g,x,y,z,h){
 for(const k of [-1,1])g.wire(m.steel,.76,[x,y+k*6,z],[x,y+k*6,z+h],[x-5,y+k*6,z+h+3])
 repeat(5,j=>g.box(m.gun,x,y,z+5*j,6,13,1))
}
function combine({part,casing,finish}){
 const blade=part(0,[0,0,-26]),auger=part(1,[0,0,18]),screen=part(2,[0,0,-32])
 const drum=part(3,[0,0,58]),blower=part(4,[0,0,14])
 blade.box(olive,0,77,8,146,34,2.8)
 blade.box(m.dark,0,94,8,144,3,2)
 for(let i=0;i<47;i++){
  const x=-69+3*i
  blade.extrude(m.steel,[[x-1.46,95],[x+1.46,95],[x,102]],9,.9)
 }
 for(const k of [-1,1]){
  blade.box(green,k*72,78,8,3,39,13)
  blade.box(olive,k*44,61,10,54,3,14)
  blade.box(leaf,k*72,79,21,3,40,1.1)
 }
 auger.roll(m.gun,-72,77,20,5,144)
 for(const k of [-1,1])repeat(88,i=>{
   const q=(a,r)=>[k*(7+a*.71),77+r*cos(a*.41),20+r*sin(a*.41)]
   auger.poly(m.bright,q(i,4.9),q(i,9),q(i+1,9),q(i+1,4.9))
 })
 screen.box(m.gun,0,-29,32,47,59,3)
 repeat(21,i=>screen.box(m.steel,0,-57+2.8*i,35,46,1.3,3))
 for(const k of [-1,1])screen.box(m.iron,23*k,-29,35,1.8,59,6)
 drum.roll(m.iron,-23,3,52,13,46)
 ring(8,t=>drum.move(0,3,52,0,0,t).box(m.bright,0,13,0,45,2,3))
 for(const k of [-1,1])drum.roll(m.gun,k*22-1,3,52,15,2)
 blower.roll(m.dark,-18,-38,52,6,36)
 ring(10,t=>blower.move(0,-38,52,0,0,t).box(m.gun,0,8.7,0,36,7,1.3))
 blower.roll(m.iron,18,-38,52,12.8,2)
 const g=casing(2)
 g.plate(olive,0,-13,25,54,103,7,3)
 g.plate(green,0,-21,32,58,90,37,6)
 g.plate(leaf,0,-21,63,59,90,7,5)
 g.plate(olive,0,-19,70,46,44,9,4)
 g.plate(m.ink,0,-19,79,43,41,1,4)
 for(const k of [-1,1]){
   g.box(m.yellow,k*29,-18,56,1.2,71,2.1)
   g.box(m.dark,k*29,-48,40,1.4,19,15)
   repeat(6,i=>g.box(m.gun,k*30,-48,41+2.3*i,.65,16,.62))
   g.box(olive,k*27,7,32,7,35,7)
   tyre(g,36*k,17,24,24,15,k,true);tyre(g,33*k,-45,15,15,10,k,true)
   g.box(m.gun,k*23,39,38,7,29,2.8)
   g.wire(m.bright,.8,[27*k,26,39],[27*k,26,49],[27*k,53,49],[27*k,53,39])
 }
 g.roll(m.iron,-36,17,24,4,72)
 g.roll(m.iron,-33,-45,15,4,66)
 cab(g,0,39,40,41,32,32);stairs(g,26,46,15,26)
 g.move(0,41,29,0,0,-.46).box(olive,0,10,-6,30,33,11)
 g.roll(green,-30,-72,72,3.5,64,'y')
 g.roll(m.gun,-30,-76,72,3.8,6,'y')
 g.wire(olive,3.4,[-30,-10,72],[-27,-7,62])
 const bars=g.move(0,79,33)
 bars.roll(m.rubber,-73,0,0,1.65,146)
 ring(6,t=>{
   const bar=bars.move(0,0,0,0,0,t)
   for(const x of [-67,-34,0,34,67])bar.box(m.dark,x,6,0,1.1,12,1.3)
   bar.roll(m.dark,-69,12,0,.82,138)
   repeat(22,j=>bar.wire(m.iron,.39,[j*6.3-66,12,0],[j*6.3-66,16,-2]))
 })
 for(const k of [-1,1])g.wire(olive,1.7,[72*k,60,18],[72*k,79,33])
 return finish()
}
function tractor({part,casing,finish}){
 const ch=part(0,[0,0,-72]),tires=part(1,[0,0,-20]),gears=part(2,[0,0,43])
 const engine=part(3,[0,0,40]),glass=part(4,[0,0,105],true)
 ch.box(m.iron,0,0,23,30,122,12)
 ch.roll(m.gun,-42,-39,33,7,84);ch.roll(m.gun,-40,48,22,5,80)
 for(const k of [-1,1]){
  tyre(tires,k*42,-39,33,33,21,k,true)
  tyre(tires,k*40,48,22,22,16,k,true)
  ch.wire(m.gun,2,[k*12,-50,25],[k*12,-74,15],[k*14,-80,16])
  ch.wire(m.gun,3.6,[k*15,27,29],[k*38,48,22])
  ch.box(m.gun,k*21,2,21,8,28,11)
 }
 gears.plate(m.gun,0,-34,33,43,44,19,4)
 for(let i=0;i<5;i++)gears.box(m.steel,0,-48+i*6,52,32,2,3)
 engine.box(m.iron,0,32,35,32,54,26)
 engine.plate(m.steel,0,31,61,30,50,5,2)
 for(const k of [-1,1])repeat(6,i=>engine.roll(m.gun,15*k-2,i*7+13,51,3,4))
 cab(glass,0,-29,54,46,42,42)
 const g=casing(3)
 g.plate(green,0,34,37,42,71,30,7,3)
 g.plate(leaf,0,31,67,38,65,4,6,3)
 g.box(m.ink,0,69,41,28,1.2,22)
 for(let i=0;i<8;i++)g.box(m.gun,0,70,i*2.3+43,27,.7,.7)
 for(const k of [-1,1]){
   g.box(m.bright,11*k,70,60,8,1.8,4)
   g.box(m.yellow,k*21,34,58,1,51,1.9)
   repeat(12,i=>g.box(olive,k*21,19+i*2.5,44,1.2,.9,10))
 }
 g.disc(m.dark,19,-2,53,2.2,37);g.disc(m.iron,19,-2,55,3.3,22)
 const f=casing(0)
 for(const k of [-1,1]){
   f.plate(green,k*39,-39,68,22,39,3,4)
   f.box(olive,k*29,-39,47,3,39,22)
   f.box(m.steel,k*26,-15,49,12,26,3)
 }
 stairs(f,28,-3,22,30)
 return finish()
}
function planter({part,casing,finish}){
 const discs=part(0,[0,0,-61]),w=part(1,[0,0,-22]),meter=part(2,[0,0,10]),bins=part(3,[0,0,51],true)
 const frame=casing(0)
 frame.box(m.red,0,14,15,124,9,8)
 frame.wire(m.iron,2.7,[-39,14,19],[0,52,20],[39,14,19])
 frame.rim(m.gun,0,54,18,4,2,3)
 for(const x of [-46,0,46]){
   for(const s of [-1,1]){
    const g=discs.move(x+2.9*s,1,12,s*.145)
    g.roll(m.iron,-1,0,0,12,2)
    g.roll(m.steel,-2,0,0,5,4)
    g.roll(m.gun,-4,0,0,2,8)
    tyre(w,x+s*5,-24,9,9,6,s)
    w.wire(m.iron,1.65,[x+s*8,-24,9],[x+s*8,-20,18],[x+s*5,-5,22])
   }
   const d=meter.move(x,0,24,0,pi/2)
   d.disc(m.dark,0,0,-5,11,8)
   d.disc(m.bright,0,0,3,10,1);d.disc(m.iron,0,0,4,4,1)
   ring(16,t=>d.disc(m.ink,7*cos(t),7*sin(t),4,1,.45))
   meter.wire(m.iron,1.6,[x,-5,21],[x,-7,16],[x,-6,5])
   frame.box(m.iron,x,7,18,15,16,4)
   bins.plate(m.light,x,-1,32,15,16,5,2)
   bins.plate(m.cream,x,-1,37,26,22,12,3)
   bins.plate(m.red,x,-1,49,28,24,3,3)
   bins.box('#c15345',x,-1,52,18,14,1)
   frame.wire(m.dark,1.2,[x,0,25],[x,10,28],[x,14,28])
 }
 frame.roll(m.gun,-56,14,28,2.6,112)
 return finish()
}
function pivot({part,finish}){
 const tires=part(0,[0,0,-51]),legs=part(1,[0,0,-3]),pipe=part(2,[0,0,43],true),spray=part(3,[0,0,68])
 for(const x of [-79,79]){
  for(const s of [-1,1]){
   tyre(tires,x,s*21,10,10,6,s,true)
   legs.wire(m.gun,1.75,[x,s*21,10],[x,s*5,54],[x,0,59])
   legs.wire(m.steel,1,[x,s*16,23],[x,-s*13,32])
  }
  legs.box(m.gun,x,0,9,4,47,4)
  legs.box(m.dark,x,0,13,6,10,7)
  legs.box(m.bright,x,0,50,7,12,4)
 }
 pipe.roll(m.steel,-103,0,58,3.45,206)
 for(const x of [-80,-52,-23,0,23,52,80])pipe.roll(m.iron,x-1,0,58,4.4,2)
 for(const s of [-1,1]){
  const line=[]
  for(let i=-3;i<=3;i++){
    const x=i*26,z=37+19*(i/3)**2
    line.push([x,s*5,z])
    pipe.wire(m.gun,.72,[x,0,57],[x,s*5,z])
    if(i<3)pipe.wire(m.gun,.64,[x,s*5,z],[x+26,0,57])
  }
  pipe.wire(m.iron,.8,...line)
 }
 repeat(13,i=>{
  const x=i*15-90
  spray.wire(m.dark,.68,[x,0,59],[x,6,54],[x,7,28])
  spray.disc(m.iron,x,7,25,1.6,4);spray.disc(m.blue,x,7,23,2.7,1.8)
  spray.disc(m.gun,x,7,22.5,3.5,.56)
 })
 return finish()
}
export const agriculture={'agro-combine':combine,'agro-tractor':tractor,'agro-planter':planter,'agro-pivot':pivot}
