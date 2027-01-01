import {neutral as m,repeat,pi} from './geometry.mjs'

// Optical barrel. The polished edge, aperture and glass are sized separately.
// A faceted meniscus catches the light off-axis without drawing white flares.
export function lens(g,x,y,z,r,height){
  const a=g.move(x,y,z)
  a.disc(m.rubber,0,0,0,r,height*.75)
  a.rim(m.dark,0,0,height*.75,r,r*.77,height*.19)
  a.rim(m.ink,0,0,height*.94,.99*r,.79*r,.06*height)
  a.rim(m.steel,0,0,.97*height,.91*r,.89*r,height*.035)
  a.disc(m.black,0,0,.75*height,r*.78,height*.07)
  const bottom=height*.82
  for(const [v,q,c] of [[.73,.29,'#16263a'],[.62,.65,'#28425b'],[.53,.79,'#24364c'],[.46,1,'#0b121f']])
    a.disc(c,0,0,bottom+q*height*.04,r*v,height*.015)
  const Z=bottom+height*.057
  a.rim('#627da8',0,0,Z,r*.59,r*.56,.17,16,.17,1.7)
  a.rim('#437777',0,0,Z,r*.7,r*.68,.21,16,3.3,2.1)
  a.disc('#91a9c3',-r*.28,r*.22,Z,r*.087,.18,r*.13)
  a.disc('#738296',-r*.18,r*.12,Z,r*.033,.18)
}

function camera({part,finish}){
  const pcb=part(0,[0,0,-68]),pixel=part(1,[0,0,-33]),ir=part(2,[0,0,-3])
  const af=part(3,[0,0,44],true),glass=part(4,[0,0,106],true)
  pcb.plate(m.ink,0,0,0,96,96,5,6)
  pcb.plate('#38433f',0,0,5,94,94,1,5)
  pcb.frame(m.gold,0,0,6,87,87,.4,.6)
  pcb.box(m.bronze,60,-8,1,41,37,2)
  pcb.plate(m.rubber,82,-8,1,32,47,3,4)
  pcb.box(m.gun,84,-8,4,20,39,2)
  pcb.frame(m.iron,84,-8,6,17,35,3,1.5)
  pcb.box(m.ink,84,-8,6,14,32,1.7)
  repeat(16,i=>{
    pcb.box(m.copper,60,-24+i*2.15,3,24,.8,.32)
    for(const x of [78,90])pcb.box(m.gold,x,-23+i*2,7.8,2.25,1.1,.82)
  })
  for(const k of [-1,1]){
    repeat(11,i=>{
      pcb.box(m.gold,k*36,i*6-30,6,6,3.2,.6)
      pcb.box(i%4?m.ceramic:m.ink,k*36,i*6-30,6.6,4,3.3,2)
    })
    pcb.box(m.steel,0,k*36,6,28,4,1.6)
    pcb.box(m.dark,0,k*36,7.6,25,4.2,1.3)
  }
  pixel.plate(m.dark,0,0,6.1,59,55,3.5,2)
  pixel.box('#584872',0,0,9.6,49,39,1)
  pixel.box('#343451',0,0,10.6,47,37,.3)
  repeat(28,i=>pixel.box('#44466a',i*1.6-21.6,0,10.9,.57,36,.12))
  for(let i=0;i<23;i++)for(const k of [-1,1])pixel.box(m.gold,i*2.24-24.6,k*22,9.7,1,2,.3)
  ir.frame(m.rubber,0,0,11.5,60,57,4.3,4.6)
  ir.box('#436984',0,0,13.4,51,48,1.8)
  ir.box('#508095',0,0,15.2,49,46,.26)
  ir.poly('#709aa5',[-24,-22,15.5],[-11,-22,15.5],[17,22,15.5],[4,22,15.5])
  af.frame(m.dark,0,0,16,95,95,4,16)
  af.frame(m.ink,0,0,20,91,91,22,6)
  af.corners(80,80,(x,y)=>af.plate(m.gun,x,y,20,14,14,27,2))
  for(const k of [-1,1]){
    for(let i=0;i<3;i++)af.box(m.copper,k*39,0,22+4*i,6.5,39,2.6)
    for(const j of [-1,1])af.box(m.steel,j*31,k*46,21,10,2,24)
    af.box(m.steel,0,k*45,33,42,3,10)
    af.box(m.iron,k*46,0,24,2,57,18)
  }
  af.rim(m.steel,0,0,40,44,32.1,4)
  af.frame(m.steel,0,0,42,93,93,4,11.5)
  af.frame(m.dark,0,0,46,90,90,1,4.2)
  af.rim(m.ink,0,0,44,41.3,31.8,2.5)
  af.rim(m.gun,0,0,46.5,38,32.5,1)
  af.bolts(78,78,47,1.85)
  glass.disc(m.ink,0,0,20,31.7,28)
  glass.disc(m.dark,0,0,48,32.4,3.4)
  for(const z of [51,52.4,53.8])glass.disc(m.black,0,0,z,30,.84)
  lens(glass,0,0,51.4,29.6,15.3)
  return finish()
}

// The gate sleeve continues between adjacent sheets and around both long
// edges. Its end face is left exposed to show the dielectric around each sheet.
function gaa({part,finish}){
 const a=part(0,[0,0,-72]),b=part(1,[0,0,-32]),channel=part(2,[0,0,12]),gate=part(3,[0,0,97],true)
 a.plate('#666e8a',0,0,0,131,97,12,2.5)
 a.box('#bbc5cf',0,0,12,131,97,7)
 for(const s of [-1,1]){
  a.box(m.silver,0,34*s,19,131,29,5)
  a.box('#8d9caf',s*43,0,19,29,36,7)
  b.plate('#5c7893',s*43,0,26,27,38,55,4)
  b.plate('#88a8b6',s*43,0,81,24,34,3,3)
  b.plate(m.steel,s*43,0,84,21,31,9,2)
  b.plate(m.copper,s*43,0,93,20,30,2,2)
 }
 gate.box(m.iron,0,0,25,31,48,8)
 for(const s of [-1,1])gate.box(m.gun,0,22*s,33,31,6,45)
 for(const z of [34,50,66]){
  channel.plate('#c2834c',0,0,z,61,34,5,1)
  channel.box('#e4b271',0,0,z+5,60,34,.4)
  const sleeve=gate.move(0,0,z+2.7,0,pi/2)
  sleeve.frame(m.ice,0,0,-17,9.4,38,34,2)
  gate.box(m.steel,0,0,z+7.4,31,48,6.6)
 }
 gate.plate(m.gun,0,0,78,32,49,7,1)
 gate.plate(m.bright,0,0,85,30,47,2.3,1)
 gate.plate(m.copper,0,0,87.3,22,39,2,2)
 return finish()
}
export const optics={'electronics-camera':camera,'ai-gaa':gaa}
