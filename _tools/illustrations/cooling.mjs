import {neutral as m,repeat,pi} from './geometry.mjs'

// Stepped coupling with an actual bore, collar, sealing groove and seat.
export function fitting(g,x,y,z,r,ring=m.blue,plug=false){
 const h=r*(plug?1.75:1.36),bore=.57*r
 g.rim(m.gun,x,y,z,1.22*r,bore,.37*r,12)
 g.rim(m.steel,x,y,z+.37*r,r,bore,h,24)
 g.rim(ring,x,y,z+.56*r,1.06*r,r*.94,.3*r,24)
 g.rim(m.iron,x,y,z+r*1.2,r*1.03,r*.94,.16*r,24)
 g.rim(m.bright,x,y,z+.37*r+h,plug?r*.82:r*1.07,bore,plug?r*.48:r*.28,24)
 g.disc(m.dark,x,y,z,bore,.21)
}
function coldPlate({part,finish}){
 const bottom=part(0,[0,0,-70]),fins=part(1,[0,0,-14]),cap=part(2,[0,0,38],true)
 bottom.plate(m.bronze,0,0,0,131,111,6,7,3)
 bottom.plate('#cc8657',0,0,6,128,108,4,6,3)
 bottom.frame('#975038',0,0,10,119,99,10,4)
 bottom.frame(m.rubber,0,0,20,116,96,1.8,1.5)
 bottom.corners(120,100,(x,y)=>bottom.disc(m.ink,x,y,10,2,.6))
 repeat(43,i=>{
  fins.box(m.bronze,(i-21)*2.35,0,10,1,63,11)
  fins.box('#e6a476',(i-21)*2.35,0,21,1,63,.45)
 })
 cap.plate(m.gun,0,0,21.8,129,109,5.8,6,3)
 cap.plate(m.steel,0,0,27.6,118,100,2.7,5,3)
 cap.bolts(118,98,27.6,2.15)
 for(const s of [-1,1]){
   cap.plate(m.bright,0,35*s,30.3,97,22,2,5,3)
   cap.stud(m.bright,53*s,0,30.3,2.1)
   fitting(part(s>0?3:4,[0,0,75]),-s*28,35*s,32.3,8.7,s>0?m.blue:m.red,s<0)
 }
 return finish()
}
function exchanger({part,finish}){
 const a=part(0,[0,0,-84]),pack=part(1,[0,0,-13]),face=part(2,[0,0,48],true),ports=part(3,[0,0,91])
 a.plate(m.iron,0,0,0,92,156,10,5)
 a.box(m.gun,0,0,10,88,152,1.5)
 for(let i=0;i<10;i++){
  const z=11.5+3.5*i
  pack.plate(i%2?m.bright:m.steel,0,0,z,80,144,2.2,5)
  pack.plate(m.iron,0,0,z+2.2,77,141,1.3,4.5)
 }
 repeat(16,i=>{
   const y=5.3*i-43
   pack.wire(m.bright,.61,[-32,y,46.6],[0,y+8,46.6],[32,y,46.6])
 })
 face.plate('#8394a1',0,0,47,92,156,10,5)
 face.plate(m.steel,0,0,57,84,147,1.6,5)
 for(const s of [-1,1]){
   for(let j=0;j<5;j++){
    a.disc(m.gun,42*s,33*j-66,5,2,55)
    face.stud(m.bright,42*s,33*j-66,58,2.9)
   }
   for(const t of [-1,1]){
    const x=22*s,y=53*t
    pack.disc(m.dark,x,y,46.55,8,.26)
    face.disc(m.iron,x,y,58.6,12,.88)
    fitting(ports,x,y,59.48,8.5,s===t?m.red:m.blue,t===1)
   }
 }
 return finish()
}
function manifold({part,finish}){
 const branch=part(2,[0,40,0]),coupling=part(3,[0,77,0],true)
 for(const s of [-1,1]){
  const x=s*25,paint=s===1?m.red:m.blue
  const pipe=part(s===1?0:1,[s*22,-24,0])
  pipe.rim(m.gun,x,0,0,9,7,173)
  pipe.rim(m.steel,x,0,173,10,7,4)
  for(const z of [2,161])pipe.rim(paint,x,0,z,9.5,8,6)
  for(const z of [7,80,154]){
   pipe.box(m.iron,x,-10,z,29,5,5);pipe.rim(m.steel,x,0,z,10,8.9,5)
  }
  repeat(6,i=>{
    const z=18+i*26
    const g=branch.move(x,5,z,0,0,-pi/2)
    g.rim(m.steel,0,0,0,6.8,4,12,18)
    g.rim(m.iron,0,0,12,7,4,4,6)
    const v=coupling.move(x,21,z,0,0,-pi/2)
    fitting(v,0,0,0,5.95,paint,s===1)
    v.disc(m.brass,0,0,7,1.85,2.2)
  })
 }
 return finish()
}
export const cooling={'ai-manifold':manifold,'ai-exchanger':exchanger,'ai-cold-plate':coldPlate}
