import {neutral as m,repeat,ring,at,sin,pi} from './geometry.mjs'

// Swept blades are lofted in radius and twisted about their leading edges.
// The fan, thruster and turbine have different pitches, senses and chord laws.
export function blades(g,x,y,z,n,r0,r1,twist,width,h,c=m.iron){
 ring(n,t=>{
  const edge=(i,q)=>{
    const u=i/9,r=r0+(r1-r0)*u
    const a=t+twist*u*u+q*width*(.61+.39*sin(u*2.3))
    return at(x,y,r,a,z+(q-.5)*h*(1-.62*u)+.12*h*u)
  }
  const path=(i,dz)=>[0,.5,1].map(q=>{const p=edge(i,q);p[2]+=dz;return p})
  const thick=Math.max(.38,r1*.022)
  for(let i=0;i<9;i++){
   const a=path(i,0),b=path(i+1,0),c1=path(i,thick),d=path(i+1,thick)
   g.band(c,a,b,false);g.band(c,c1,d,false)
   for(const k of [0,2])g.poly(c,a[k],b[k],d[k],c1[k])
   if(!i)g.band(c,a,c1,false)
   if(i===8)g.band(c,b,d,false)
  }
 })
}
export function blower(g,x,y,z,r){
 g.rim(m.ink,x,y,z,r+2,r,9,44)
 g.disc(m.iron,x,y,z+1,r*.29,7)
 g.disc(m.rubber,x,y,z+8,r*.22,1)
 blades(g,x,y,z+5,7,r*.28,r-.7,.47,.57,6,m.gun)
 ring(4,a=>g.move(x,y,z,a).box(m.dark,r*.5,0,0,r,1.7,1.6))
}
function fan({part,finish}){
 const base=part(0,[0,0,-115]),fin=part(1,[0,0,-65]),housing=part(2,[0,0,45],true),motor=part(3,[0,0,83])
 base.plate(m.bronze,0,0,0,114,111,5,4)
 base.plate(m.copper,0,0,5,110,108,2,3)
 base.bolts(101,98,7,2.2)
 repeat(38,i=>{
   const x=2.42*(i-18.5)
   fin.box(m.steel,x,0,7,.87,102,47)
   fin.box(m.bright,x+.47,0,53,1.74,102,1)
 })
 for(const k of [-1,1])fin.box(m.iron,49*k,0,8,3,99,46)
 housing.rim(m.ink,0,0,54,54,49,19,64)
 housing.frame(m.dark,0,0,54,110,110,19,3.9)
 housing.corners(95,95,(x,y,s,t)=>{
   const q=housing.move(x,y,54)
   q.plate(m.dark,0,0,0,15,15,19,2)
   q.disc(m.ink,0,0,19,4,.22)
   q.stud(m.steel,0,0,19.25,2.6)
   q.wire(m.dark,3,[-s*4,-t*4,10],[-s*12,-t*12,10])
 })
 ring(4,t=>housing.move(0,0,0,t+.31).box(m.ink,29,0,55,43,4.1,2.4))
 blades(housing,0,0,65,9,16,48,-.48,.54,6.5,m.iron)
 motor.disc(m.ink,0,0,55,18,16.5)
 motor.disc(m.gun,0,0,71.5,14,.65)
 motor.disc(m.dark,0,0,72.15,13,.5)
 motor.disc(m.steel,0,0,72.65,3,.52)
 return finish()
}
function runner({part,finish}){
 const base=part(0,[0,0,-96]),guides=part(1,[0,0,-29]),r=part(2,[0,0,42],true),shaft=part(3,[0,0,115])
 base.rim(m.gun,0,0,0,77,46,9,64)
 base.rim(m.steel,0,0,9,76,68,2,64)
 base.boltsOn(72,24,11,1.27)
 ring(16,t=>{
  const v=guides.move(0,0,0,t).move(59,0,9,.91)
  v.extrude('#849ba9',[[-11,0],[-5,-2.9],[3,-2.6],[12,-.42],[12,.3],[0,2.3],[-6,2.4]],0,22)
  v.disc(m.iron,-1,0,22,2.47,3);v.disc(m.bright,-1,0,25,1.58,.78)
 })
 r.rim(m.steel,0,0,6,47,40,4)
 ring(13,t=>{
  const q=(i,u)=>at(0,0,20+26*u+19*(1-u)*(1-i/8),t+.42*u-.25*i/8,9+i*(1.3+u*.82))
  for(let j=0;j<8;j++)for(let k=0;k<5;k++){
    const a=q(j,k/5),b=q(j+1,k/5),c=q(j+1,(k+1)/5),d=q(j,(k+1)/5)
    r.poly(m.bright,a,b,c,d)
    if(k===4)r.wire(m.iron,.43,c,d)
  }
 })
 r.lathe(m.gun,0,0,0,[[9,17],[24,18],[46,25],[46,28],[24,24],[9,24]])
 r.disc(m.steel,0,0,24,18,5)
 r.boltsOn(14,10,29,1.26)
 shaft.disc(m.gun,0,0,23,10,46)
 shaft.disc(m.bright,0,0,69,11,4);shaft.disc(m.gun,0,0,73,8,.4)
 shaft.disc(m.iron,0,0,73.4,3,.36)
 return finish()
}
function thruster({part,finish}){
 const motor=part(0,[0,0,-66]),shaft=part(1,[0,0,-22]),prop=part(2,[0,0,33]),nozzle=part(3,[0,0,162],true)
 motor.lathe('#394b55',0,0,0,[[.1,-31],[9,-28],[17,-19],[19,-6],[19,10],[16,15],[.1,15]])
 for(const z of [-12,-6,4])motor.rim(m.iron,0,0,z,19.8,17.2,1.8)
 ring(5,t=>{
   const v=motor.move(0,0,0,t)
   v.box(m.iron,36,0,0,37,3,11)
   v.box(m.gun,50,0,-1,6,9,13)
 })
 motor.wire(m.dark,2.1,[12,0,-17],[34,0,-11],[55,0,0],[69,0,0])
 shaft.disc(m.bright,0,0,9,5.6,33)
 shaft.disc(m.gun,0,0,12,10,4)
 blades(prop,0,0,26,5,12,50,.61,.89,17,'#8598a0')
 prop.lathe(m.steel,0,0,0,[[5.6,15],[16,15],[16,29],[11,37],[6,39],[5.6,39]])
 prop.disc(m.iron,0,0,41,5.6,1)
 nozzle.lathe(m.iron,0,0,0,[[51,-9],[56,-11],[61,-10],[59,1],[58,33],[62,42],[58,45],[53,39],[51,30]],56)
 nozzle.rim(m.steel,0,0,42,61,56,2,56)
 for(const k of [-1,1])nozzle.box(m.dark,58*k,0,0,8,23,10)
 return finish()
}
function pump({part,finish}){
 const g=part(0,[0,0,-76]),shaft=part(1,[0,0,-24]),imp=part(2,[0,0,26]),shell=part(3,[0,0,58],true),inlet=part(4,[0,0,90])
 const paint='#47748a'
 g.disc(m.dark,0,0,0,33,12);g.disc(paint,0,0,12,32,52)
 ring(28,t=>g.move(0,0,0,t).box(paint,33,0,15,6,1.7,46))
 g.disc(m.steel,0,0,64,41,6);g.boltsOn(37,12,70,1.8)
 g.plate(m.iron,33,0,24,18,28,23,2)
 shaft.disc(m.steel,0,0,54,7,43)
 shaft.disc(m.gun,0,0,70,13,6)
 imp.disc(m.brass,0,0,73,39,3)
 ring(8,t=>{
  const q=(i,z)=>at(0,0,11+2.65*i,t+i*.047,z)
  for(let i=0;i<10;i++)imp.poly('#b29050',q(i,76),q(i+1,76),q(i+1,91-i*.46),q(i,91.4-i*.46))
 })
 imp.rim(m.gold,0,0,76,13,7,17)
 shell.rim(paint,0,0,70,50,42,25,48)
 shell.rim(m.iron,0,0,95,51,16,5,48)
 shell.boltsOn(45,15,100,1.5)
 const out=shell.move(0,40,84,0,pi/2)
 out.disc(paint,0,0,-11,13.5,57);out.rim(paint,0,0,46,13.5,10,27)
 out.rim(m.gun,0,0,73,19,10,5);out.boltsOn(15.4,8,78,1.3)
 inlet.rim(paint,0,0,100,21,16,19)
 inlet.rim(m.steel,0,0,119,29,16,5)
 inlet.rim(m.dark,0,0,124,19,16,.92)
 inlet.boltsOn(24.6,10,124,1.64)
 return finish()
}
export const rotors={'ai-fan':fan,'hydro-runner':runner,'marine-prop':thruster,'ai-pump':pump}
