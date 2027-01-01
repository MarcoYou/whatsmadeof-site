import {neutral as m,repeat,ring,pi} from './geometry.mjs'

// Tyre profiles revolve about the axle, with a recessed hub and open spokes.
function wheel(g,r,thick,duty=false){
  const h=thick/2,b=r*(duty?.48:.66)
  g.lathe(m.rubber,0,0,0,[[b,-h],[r*.86,-h],[r*.97,-h*.75],[r,-h*.5],[r,h*.5],[r*.97,h*.75],[r*.86,h],[b,h]],32)
  g.rim(m.iron,0,0,-h,b,b*.89,thick,28)
  g.rim(duty?m.yellow:m.bright,0,0,h-.5,b,b*.91,.7,28)
  g.disc(m.gun,0,0,-h*.2,b*.89,.8)
  g.disc(m.iron,0,0,-h,b*.32,thick)
  g.disc(duty?m.yellow:m.bright,0,0,h,b*.29,.6)
  ring(duty?7:5,t=>{
    const v=g.move(0,0,h*.45,t)
    v.box(duty?m.yellow:m.steel,b*.6,0,0,b*.76,.24*b,h*.45)
    if(!duty)v.move(b*.48,0,0,.42).box(m.bright,b*.22,0,.08,b*.54,b*.11,h*.42)
    v.disc(m.dark,b*.22,0,h*.55+.6,b*.042,.2)
  })
  if(duty)ring(20,t=>{
    for(const k of [-1,1])g.move(0,0,k*h*.4,t).move(r,0,0,0,0,.52*k).box(m.dark,0,0,-h*.5,r*.11,r*.155,h)
  })
  else for(const z of [-.53,0,.53])g.rim(m.dark,0,0,z*h,r*1.006,r*.99,.45,32)
}
export function tyre(g,x,y,z,r,d,side,work=false){
  wheel(g.move(x,y,z,0,pi/2*side),r,d,work)
}
function platform({part,finish}){
  const a=part(0,[0,0,-68]),w=part(1,[0,0,-14]),e=part(2,[66,0,-11])
  const pack=part(3,[0,0,55],true),drive=part(4,[0,0,88])
  for(const j of [-1,1]){
    const y=j*75
    a.roll(m.iron,-45,y,16,1.8,90)
    a.plate(m.gun,0,y,12,61,9,4,3.7)
    for(const s of [-1,1]){
      const v=a.move(s*35,y,16,0,s*pi/2)
      v.disc(m.steel,0,0,-1,6.1,3);v.disc(m.gun,0,0,2,9.6,1.7)
      v.disc(m.iron,0,0,3.7,4,2)
      for(let t=0;t<3;t++)v.disc(m.dark,0,0,-7+t*2,4+t*.5,1.2)
      a.wire(m.gun,1.65,[s*37,y,13],[s*21,y+10,13],[s*18,y-10,13],[s*37,y,13])
      a.box(m.steel,s*21,y-j*12,10,5,14,5)
      tyre(w,s*45,y,16,16,12,s)
    }
  }
  e.roll(m.steel,-18,-75,16,10.7,23)
  repeat(8,i=>e.roll(m.gun,-16+i*2.35,-75,16,10.95,.7))
  e.roll(m.gun,5,-75,16,12,10);e.roll(m.bright,15,-75,16,10,2)
  e.box(m.steel,0,-75,22,34,18,6)
  e.wire(m.orange,1.1,[-11,-72,25],[-11,-62,25],[-11,-57,21],[5,-57,21],[5,-63,27])
  pack.plate(m.dark,0,0,8,78,116,4,4)
  pack.plate(m.steel,0,0,12,76,114,7,4)
  pack.plate(m.bright,0,0,19,71,110,1.6,3)
  repeat(10,i=>{
    pack.plate(m.steel,0,-48+i*10.7,20.6,62,6,.6,2)
    pack.plate('#b7c1c9',0,-48+i*10.7,21.2,60,5,.3,2)
  })
  for(const s of [-1,1]){
    pack.box(m.gun,s*37,0,14,5,107,6)
    repeat(9,i=>pack.stud(m.silver,s*37,-48+i*12,20,1))
  }
  drive.plate(m.iron,0,-75,28,33,21,3,2)
  drive.plate(m.bright,0,-75,31,31,19,6,2)
  drive.plate(m.steel,0,-75,37,27,16,1,2)
  repeat(10,i=>drive.box(m.gun,i*2-9,-75,38,.75,12,1))
  drive.bolts(27,15,37,.8,0,-75)
  for(const k of [-1,1]){
    drive.box(m.orange,8+4*k,-65,31,3.4,4,3)
    drive.wire(m.orange,1,[8+4*k,-64,32],[8+4*k,-61,32],[8+4*k,-58,17],[8+4*k,-55,16])
  }
  return finish()
}
function bogie({part,finish}){
 const axle=part(0,[0,0,-112]),w=part(1,[0,0,-53]),mot=part(2,[0,0,-9]),base=part(3,[0,0,48],true),air=part(4,[0,0,90])
 for(const j of [-1,1]){
   const y=j*59
   axle.roll(m.iron,-66,y,0,5,132)
   mot.roll('#556a6b',-22,y-j*21,2,11,43)
   for(const x of [-21,-15,10,17])mot.roll(m.gun,x,y-j*21,2,11.6,1.7)
   mot.box(m.gun,20,y-j*11,-8,13,34,18)
   mot.roll(m.steel,20,y,0,10,8)
   base.box(m.iron,0,j*12,4,120,9,11)
   for(const k of [-1,1]){
     const u=w.move(k*43,y,0,0,k*pi/2)
     u.lathe(m.gun,0,0,0,[[5,-6],[8,-6],[10,-3],[17,-3],[18,-5],[24,-5],[24,-3.5],[22,-2],[22,5],[18,5],[16,2],[9,2],[9,5],[5,5]],36)
     u.rim(m.bright,0,0,-2,22.1,21.8,7,36)
     u.rim(m.steel,0,0,5,22,18,1,36)
     const bearing=base.move(k*59,y,0,0,k*pi/2)
     bearing.box(m.iron,0,0,-6,18,20,12)
     bearing.disc(m.steel,0,0,6,8,2);bearing.disc(m.gun,0,0,8,6,1)
     bearing.boltsOn(5,6,9,.73)
     base.box(m.dark,k*58,y,9,11,14,6)
     for(let n=0;n<3;n++)base.disc(m.gun,k*58,y,9+1.75*n,6,1)
   }
 }
 for(const k of [-1,1]){
   base.plate(m.gun,k*58,0,15,14,143,10,2)
   base.box(m.iron,k*58,0,11,11,78,9)
   base.plate(m.steel,k*58,0,25,21,37,2,2)
   air.disc(m.gun,k*58,0,27,14,2)
   for(let n=0;n<3;n++)air.disc(m.rubber,k*58,0,29+3*n,13.5,2.6)
   air.disc(m.steel,k*58,0,38,14,2);air.boltsOn(11,8,40,.9,k*58)
 }
 return finish()
}
function pantograph({part,finish}){
 const ih=part(0,[0,0,-44]),base=part(1,[0,0,-19],true),low=part(2,[0,0,-8]),up=part(3,[0,0,12])
 const top=part(4,[0,0,39]),contact=part(5,[0,0,66])
 for(const x of [-27,27])for(const y of [-35,35]){
   ih.disc(m.steel,x,y,0,6,3);ih.disc(m.iron,x,y,3,3,13)
   repeat(5,i=>ih.disc('#7d858d',x,y,4+i*2.4,5.1,1.1))
   ih.disc(m.bright,x,y,16,5,2)
 }
 base.frame(m.iron,0,0,18,60,78,4,5)
 for(const k of [-1,1]){
   base.box(m.steel,k*11,0,20,5,73,4)
   base.wire(m.dark,1.9,[k*22,-30,23],[k*22,14,22],[k*18,28,26])
   low.wire(m.iron,2.75,[k*13,26,26],[k*9,-33,67])
   low.wire(m.steel,1,[k*17,19,22],[k*13,-36,62])
   up.wire(m.gun,1.85,[k*10,-33,67],[k*15,9,104])
   up.wire(m.dark,1,[k*12,-35,63],[k*15,9,99])
   top.box(m.dark,0,k*5+9,108,85,3,2)
   top.box(m.steel,0,k*5+9,106,88,3.7,2)
   top.wire(m.gun,1.2,[40,9+5*k,107],[47,9+5*k,105],[54,9+5*k,99])
   top.wire(m.gun,1.2,[-40,9+5*k,107],[-47,9+5*k,105],[-54,9+5*k,99])
   top.box(m.iron,k*15,9,101,5,16,5)
 }
 low.roll(m.gun,-23,26,26,4,46)
 low.roll(m.gun,-15,-33,67,4.3,30)
 up.roll(m.iron,-18,9,103,2.8,36)
 contact.roll(m.copper,0,-66,111.2,1.2,135,'y')
 return finish()
}
export const rolling={'automotive-platform':platform,'rail-bogie':bogie,'rail-pantograph':pantograph}
