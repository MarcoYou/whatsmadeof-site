import {neutral as m,range,repeat,ring,at,cos,sin,pi} from './geometry.mjs'

// Radial flux machine. Hairpins occupy the slots of the stationary ring.
// The shaft and buried magnet pairs are concentric with its open bore.
function motor({part,finish}){
  const a=part(0,[0,0,-67],true)
  a.rim(m.iron,0,0,0,63,53,41,72)
  for(let i=0;i<17;i++)a.rim(m.gun,0,0,1+2.35*i,63.15,62.8,.55,72)
  ring(36,t=>{
    const g=a.move(0,0,0,t)
    g.box(m.steel,46,0,0,15,4.2,41)
    g.box(m.gun,39,0,0,2,6,41)
    if(cos(t*6)>.99){
      g.plate(m.gun,63,0,0,10,10,41,3)
      g.disc(m.ink,64,0,41,2.05,.25)
    }
  })
  for(const z of [0,40])a.rim(m.steel,0,0,z,62.3,53,1,72)
  const w=part(1,[0,0,7])
  ring(36,(t,i)=>{
    const g=w.move(0,0,0,t+pi/36)
    for(const [r,k] of [[43,m.bronze],[46.8,m.copper],[50.6,'#dc8f52']]){
      g.box(k,r,0,-1,3,2.8,44)
      for(const s of [1,-1]){
        const z=s===1?42:-1
        const path=range(7,j=>at(0,0,r+j*.44,t+pi/36+j*pi/54,z+s*(4+5*sin(pi*j/6))))
        w.wire(k,1.48,at(0,0,r,t+pi/36,z),...path,at(0,0,r+2.64,t+pi/36+pi/9,z))
      }
    }
    if(i<3)g.box(m.copper,52,0,48,2.5,3,11)
  })
  const r=part(2,[0,0,84])
  r.rim(m.iron,0,0,1,36.6,11.7,39,72)
  repeat(14,i=>r.rim(m.gun,0,0,2+i*2.7,36.75,36.2,.46,72))
  r.rim(m.steel,0,0,40,36.6,11.7,.55,72)
  r.rim(m.iron,0,0,40.6,15,11.7,.8)
  const p=part(3,[0,0,143])
  ring(8,t=>{
    const v=r.move(0,0,0,t)
    v.disc(m.dark,18.9,0,40.6,2.8,.12)
    for(const s of [-1,1]){
      v.move(27,s*5,0,-s*.56).box(m.ink,0,0,40.6,5.9,11.2,.25)
      p.move(0,0,0,t).move(27,s*5,0,-s*.56).box('#c0bcb1',0,0,1,4.5,9.8,40.1)
    }
  })
  const b=part(4,[0,0,215])
  for(const [z,l,r,c] of [[-18,75,11.65,m.steel],[-24,6,9.4,m.gun],[42,5,14,m.bright],[57,4,10.9,m.bright],[61,17,9.7,m.iron]])
    b.disc(c,0,0,z,r,l)
  ring(20,t=>b.move(0,0,0,t).box(m.steel,10,0,61,1.5,1.65,17))
  b.disc(m.ink,0,0,78,4,.22)
  b.rim(m.dark,0,0,78.25,3.6,2.4,.25)
  return finish()
}

// Low-speed crosshead engine, three repeated working sections as in the
// catalogue. The bed carries the shaft. Guides, receiver and walks stay on
// the frame. The exhaust receiver stays with the poppet valve group.
function marineEngine({part,finish}){
  const bed=part(0,[0,0,-69]),shaft=part(1,[0,0,-31]),frame=part(2,[0,0,0],true)
  const rods=part(3,[0,83,36]),pistons=part(4,[0,83,48])
  const cover=part(5,[0,0,47]),inj=part(6,[0,0,78]),valves=part(7,[0,0,107])
  const paint='#568580',light='#80a19a',edge='#406964'
  bed.plate(edge,0,0,0,139,62,4,3)
  bed.box(paint,0,0,4,133,51,10)
  bed.frame(light,0,0,14,135,54,3,4)
  for(const s of [-1,1]){
    bed.box(edge,0,s*25,6,135,4,16)
    bed.box(paint,0,s*26,20,136,6,3)
    repeat(16,i=>bed.stud(m.steel,-63+8.4*i,s*28,4,1.2))
    for(let i=0;i<10;i++)bed.box(paint,-63+14*i,s*26,4,1.8,5,16)
  }
  shaft.roll(m.iron,-80,0,20,5.5,160)
  for(let s of [-1,1]){
    const g=shaft.move(s*76,0,20,0,s*pi/2)
    g.disc(m.steel,0,0,0,13,4);g.rim(m.bright,0,0,4,9,5,1.6)
    g.boltsOn(10.7,12,4,1)
  }
  repeat(4,i=>{
    const x=42*i-63
    bed.box(m.gun,x,0,12,6,44,7)
    bed.roll(m.steel,x-4,0,20,9,8)
    for(const s of [-1,1]){
      frame.box(edge,x,s*18,23,5,9,60)
      frame.box(paint,x,s*22,24,2,5,59)
      frame.box(light,x,s*20,37,8,6,2)
    }
  })
  for(let s of [-1,1]){
    frame.box(paint,0,23*s,23,131,2,52)
    frame.box(edge,0,s*24,47,132,3,2)
    frame.box(light,0,s*24,72,136,5,5)
    for(const z of [45,77,101]){
      frame.box(m.gun,0,s*30,z,140,13,1.2)
      frame.box(m.steel,0,s*36,z,140,1.2,2)
      for(let n=0;n<11;n++)frame.box(m.bright,14*n-70,s*36,z,.75,.75,9.6)
      for(let h of [5,9])frame.box(m.bright,0,s*36,z+h,141,.83,.8)
    }
    frame.roll(light,-66,s*21,65,6.4,132)
  }
  frame.box(paint,0,0,74,131,46,26)
  frame.box(edge,0,0,99,133,49,3)
  frame.box(light,0,0,102,132,48,1.6)
  for(const s of [-1,1]){
    frame.box(paint,64*s,0,24,3,46,52)
    for(const z of [30,56,83])frame.box(light,s*66,0,z,2,42,1.8)
    frame.roll(edge,s*66-2,0,43,11,4)
  }
  inj.roll(m.steel,-64,26,105,1.6,127)
  inj.roll(m.bronze,-64,26,110,.95,127)
  valves.roll(m.iron,-65,-17,126,8.5,129)
  for(const x of [-62,-24,23,58])valves.roll(m.steel,x,-17,126,9.4,2)
  for(const x of [-42,0,42]){
    const r=rods.move(x,0,0),p=pistons.move(x,0,0),f=frame.move(x,0,0),s=shaft.move(x,0,0)
    for(const k of [-1,1]){
      s.roll(m.gun,k*9-3,0,20,13,6)
      r.box(m.iron,0,k*9,52,15,3,14)
      for(const z of [36,56]){
        const panel=f.move(0,k*24.5,z,0,0,-k*pi/2)
        panel.plate(edge,0,0,0,31,16,1,3,3)
        panel.plate(light,0,0,1,28,13,1.2,2,3)
        panel.box(m.iron,0,0,2.2,7,1.1,1)
        panel.bolts(24,9,2.2,.85)
      }
      f.box(light,0,k*23,82,34,3,14)
      f.box(edge,0,k*25,85,27,1,7)
      repeat(6,i=>f.box(paint,i*4-10,k*26,84,1,2,9))
    }
    s.roll(m.bright,-7,4,26,4,14)
    r.roll(m.steel,-6,4,26,6,12)
    r.wire(m.steel,4.1,[0,4,26],[0,0,58])
    r.roll(m.gun,-8,0,58,7,16)
    p.disc(m.bright,0,0,58,3.2,30)
    p.disc(m.gun,0,0,83,12.7,13)
    for(let i=0;i<3;i++)p.disc(m.ink,0,0,90+2*i,12.9,.85)
    p.disc(m.steel,0,0,96,12.6,1.7)
    const head=cover.move(x,0,103.6)
    head.disc(edge,0,0,0,19,3);head.disc(paint,0,0,3,17,6)
    head.boltsOn(15,10,9,1.5)
    const v=valves.move(x,0,0)
    v.disc(m.steel,0,0,96,8,2);v.disc(m.gun,0,0,98,2,16)
    v.disc(edge,0,0,112,9,4);v.disc(light,0,0,116,7,14)
    v.disc(m.steel,0,0,130,8,1.8);v.disc(m.iron,0,0,131.8,5,4)
    v.roll(m.gun,0,-17,124,5,15,'y')
    const line=inj.move(x,0,0)
    for(const k of [-1,1]){
      line.disc(m.iron,k*9,7,106,2.5,11)
      line.wire(m.bright,1,[k*9,7,117],[k*9,17,117],[k*13,21,114],[k*13,26,105])
      line.box(m.gun,k*13,26,103,4,5,5)
    }
  }
  for(const x of [-56,56]){
    for(const k of [-1,1])frame.box(m.steel,x+3*k,37,9,.95,.9,96)
    repeat(20,i=>frame.box(m.steel,x,37,10+4.6*i,6.6,1,.8))
  }
  return finish()
}

export const machines={'automotive-motor':motor,'port-propulsion':marineEngine}
