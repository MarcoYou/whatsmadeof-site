// A 174,000 m3 membrane LNG carrier of Samsung Heavy Industries. Metres on board:
// x to port, y to the bow (0 at half length), z up from the keel.
// Length, beam, depth, tanks, engines: published particulars of LEKHRAIB (2026).
// Outside colours: a photograph of LEKHRAIB that the owner published. Its name and pattern are left out.
// Places of masts, funnel, bridge and machinery room: measured from a photograph of
// a ship of the same yard and size. Estimates are named in vehicle-art.md.
import {kit,table,span,lerp,tint} from './car-kit.mjs'

const M=16 // One metre is 16 mm of the kit, 0.8 units of the drawing.
function metres(){
 const k=kit(),p=q=>q.map(v=>v*M),all=a=>a.map(p)
 return {...k,
  face:(c,...q)=>k.face(c,...all(q)),
  tube:(c,r,...q)=>k.tube(c,r*M,...all(q)),
  skin:(c,g,o)=>k.skin(c,g.map(all),o),
  sheet:(c,out,lift,a,b,o)=>k.sheet(c,out,(q,t)=>p(lift(q,t)),a,b,o),
  slab:(c,x,y,X,Y,z,Z,r=0,o)=>k.slab(c,x*M,y*M,X*M,Y*M,z*M,Z*M,r*M,o),
  soft:(c,x,y,z,X,Y,Z,r,o)=>k.soft(c,x*M,y*M,z*M,X*M,Y*M,Z*M,r*M,o),
  turned:(c,a,b,f,n,o)=>k.turned(c,p(a),p(b),f.map(([t,r])=>[t*M,r*M]),n,o),
  rod:(c,a,b,r,n,R=r)=>k.rod(c,p(a),p(b),r*M,n,R*M),
  dot:(c,q,r,axis,n)=>k.dot(c,p(q),r*M,axis,n)
 }
}

const blue='#2472bf',red='#a4473b',green='#5d9a7d',white='#eef0ed',pale='#dfe4e2',steel='#b9c1c4',dark='#39434c',glass='#35414c'
const foam='#e6cf92',ply='#d3ae77',triplex='#8e979d',bright='#cfd8dd',pipe='#cbd6db',bronze='#c99c4d',paint='#9db8ae',black='#2d3238',boat='#d9532f'

// Where a group stands in the opened view: units to the right and up on the page.
const on=(right,up)=>[right,-right,up*Math.sqrt(3)].map(v=>Math.round(v*Math.SQRT1_2*1000)/1000)
const PLACE={hull:on(0,0),panels:on(-24,40),liner:on(-48,80),trunk:on(-70,113),cargo:on(-88,150),house:on(-88,170),
 bridge:on(8,70),casing:on(20,56),shaft:on(50,-16),power:on(65,30),board:on(66,47),water:on(27,-27),air:on(-4,-30)}

// ── Lines of the hull ──────────────────────────────────────────────────────
const DECK=26.2,DRAFT=11.9,AFT=22.3,STEP=-128
// [y, flat of bottom, breadth at the waterline, at the deck, rise of the bottom, height of the bilge, fullness]
const lines=[[-144.5,14.5,18.4,20,11.2,.5,1],[-138,14,18.9,21.3,10.9,.8,1],[-130,13,19.4,22.3,9.4,2.3,1],[-122,12.4,20.1,22.8,7.3,4.2,1],[-112,12.2,21,22.9,4.6,6.4,.96],
 [-102,12.6,21.9,22.9,2.2,7.4,.95],[-92,14,22.6,22.9,.6,6.2,.96],[-82,16.6,22.9,22.9,0,4.4,1],[-70,19.2,22.9,22.9,0,2.9,1],[-58,20.6,22.9,22.9,0,2.3,1],
 [70,20.6,22.9,22.9,0,2.3,1],[80,18.9,22.85,22.9,0,3,1],[90,15.8,22.4,22.9,0,4.2,.98],[100,11.6,21,22.9,0,5.8,.93],[108,8.3,18.9,22.6,0,7,.88],[115,5.7,16.1,21.7,0,7.8,.84],
 [121,3.9,13.2,20.2,0,8.3,.8],[127,2.5,9.9,17.7,0,8.6,.78],[132,1.6,7,14.7,0,8.6,.76],[136,1,4.7,11.6,0,8.2,.76],[139.5,.7,2.8,8.3,.2,7.6,.78],[142.3,.4,1.5,5.2,.6,6.6,.8],[144.2,.2,.7,2.4,1.4,5,.85],[145,.05,.12,.3,2.4,3.4,.9]]
const col=i=>table(lines.map(r=>[r[0],r[i]]))
const [flat,water,deck,rise,bilge,full]=[1,2,3,4,5,6].map(col)
const sheer=y=>y>112?1.5*((y-112)/33)**1.6:0
const top=y=>y<STEP?AFT:DECK+sheer(y)
// The stem leans forward above the water. Below the water it stands back behind the bulb.
const rake=table([[0,7],[2.5,5.8],[6,5],[9,4.5],[DRAFT,3.6],[16,2.3],[21,1],[26,0],[40,0]]),lean=y=>Math.max(0,Math.min(1,(y-116)/29))**1.4
function section(y){
 const f=flat(y),w=water(y),d=deck(y),z0=rise(y),h=Math.min(bilge(y),DRAFT-z0-.15),k=full(y),out=[[0,z0],[f*.5,z0],[f,z0]]
 const cx=f+(w-f)*k,cz=z0+(1-k)*h*1.2
 for(const t of [.2,.4,.6,.8,1]){const a=(1-t)**2,b=2*t*(1-t),c=t*t;out.push([a*f+b*cx+c*w,a*z0+b*cz+c*(z0+h)])}
 out.push([w,DRAFT]);for(const s of [.3,.6,1])out.push([w+(d-w)*s**1.35,lerp(DRAFT,top(y),s)])
 return out.map(([x,z])=>[x,y-rake(z)*lean(y),z])
}
// Half breadth of the hull at a height.
const breadth=(y,z)=>{let u=y;for(let i=0;i<9;i++)u=Math.min(145,y+rake(z)*lean(u));return table(section(u).slice(2).map(([x,,h])=>[h,x]))(z)}
const stations=[-144.5,-141,-138,-134,-130,STEP-.02,STEP+.02,-122,-117,-112,-107,-102,-97,-92,-87,-82,-76,-70,-64,-58,70,75,80,85,90,95,100,104,108,112,115,118,121,124,127,129.5,132,134,136,138,139.5,141,142.3,143.4,144.2,145]

// ── Cargo area ─────────────────────────────────────────────────────────────
// Four holds from the bow. Between two holds stands a dry space of three metres.
const HOLDS=[[80,104],[28.5,77],[-23,25.5],[-74,-26]],SIDE=20.4,LOW=3,TOP=32.1
const half=y=>y>80?lerp(SIDE,14.6,(y-80)/24):SIDE
// Corners of the octagon at half breadth b, set in by g.
const ring=(b,g=0)=>{const x=b-g,lo=LOW+g,hi=TOP-g,t=g*.414;return [[x-3.9+t,lo],[x,lo+3.9-t],[x,hi-8.6+t],[x-8.6+t,hi],[0,hi],[-x+8.6-t,hi],[-x,hi-8.6+t],[-x,lo+3.9-t],[-x+3.9-t,lo]]}
const NOSE=105.6,trunkTop=y=>y>80?lerp(12.7,9,(y-80)/25.6):12.7,trunkFoot=y=>y>80?lerp(20.3,15.6,(y-80)/33.5):20.3
const ROOF=33.8
const MASTS=[79,37,-9,-27],MANIFOLD=10

export function lng174k(){
 const ship=metres(),{part,both,face,tube,skin,sheet,slab,soft,turned,rod,dot,within}=ship
 const plan=([u,v],t)=>[u,v,t]
 const box=(c,x,y,X,Y,z,Z,o)=>slab(c,x,y,X,Y,z,Z,0,o)
 // A row of windows on a wall across the ship (facing the bow) or along it (facing port).
 const windowsFront=(y,z,x,X,n,w=1.1,h=1,c=glass)=>{for(const u of span(x,X,n-1))face(c,[u-w/2,y,z],[u+w/2,y,z],[u+w/2,y,z+h],[u-w/2,y,z+h])}
 const windowsSide=(x,z,y,Y,n,w=1.1,h=1,c=glass)=>{for(const v of span(y,Y,n-1))face(c,[x,v-w/2,z],[x,v+w/2,z],[x,v+w/2,z+h],[x,v-w/2,z+h])}
 const rail=(pts,h=1.1,c=white,r=.07)=>{tube(c,r,...pts.map(([x,y,z])=>[x,y,z+h]));for(const [x,y,z] of pts)tube(c,r,[x,y,z],[x,y,z+h])}
 const along=(x,a,b,z,step=6)=>span(a,b,Math.max(1,Math.round(Math.abs(b-a)/step))).map(y=>[typeof x==='function'?x(y):x,y,z])
 const across=(y,a,b,z,step=6)=>span(a,b,Math.max(1,Math.round(Math.abs(b-a)/step))).map(x=>[x,y,z])

 // A mooring winch and a pair of bollards.
 const winch=(x,y,z,a=0)=>{const c=Math.cos(a),s=Math.sin(a),at=(u,v,h)=>[x+u*c-v*s,y+u*s+v*c,z+h];const bar=(u,U,r,k,n=12)=>rod(k,at(u,0,1.3),at(U,0,1.3),r,n)
  bar(-3,3,.22,'#4f7d69',8);for(const [u,U] of [[-2.4,-1],[.4,1.8]]){bar(u,U,.72,'#d9c27a');for(const e of [u,U])bar(e-.08,e+.08,1.1,'#4f7d69',14)}
  const p=[at(-3.1,-.9,0),at(3.1,-.9,0),at(3.1,.9,0),at(-3.1,.9,0)];face('#4f7d69',...p.map(([a,b,c])=>[a,b,c+.25]));bar(-3.3,-2.6,.6,'#5d8f7a');bar(2.5,3.2,.5,'#5d8f7a')}
 const bollard=(x,y,z)=>{for(const d of [-.6,.6])rod('#3f4a50',[x,y+d,z],[x,y+d,z+1],.3,8)}

 // ── Hull ──────────────────────────────────────────────────────────────────
 part('L4-0',PLACE.hull,()=>{
  const shell=stations.map(section)
  both(()=>skin((i,j)=>j<8?red:blue,shell))
  // The two sides meet at the stem.
  {const s=shell.at(-1),c=s.map(([x,y,z])=>[-x,y,z]);for(let i=0;i<s.length-1;i++)face(i<8?red:blue,s[i],s[i+1],c[i+1],c[i]);const [x,y,z]=s.at(-1);for(const [k,d] of [[blue,.1],[tint(blue,1.25),-.2]])face(k,[x+.1,y+d,z],[x+.1,y+d,z+1.3],[-x-.1,y+d,z+1.3],[-x-.1,y+d,z])}
  // Transom and the step down to the mooring deck at the stern.
  const end=section(-144.5);both(()=>{for(let i=2;i<end.length-1;i++)face(i<8?red:blue,[0,-144.5,end[i][2]],end[i],end[i+1],[0,-144.5,end[i+1][2]])})
  face('#d7dcda',[-22.4,STEP,AFT],[22.4,STEP,AFT],[22.9,STEP,DECK],[-22.9,STEP,DECK])
  both(()=>{
   // The fine edge of the deck, and the raised wall around the bow.
   skin('#e9ecea',[stations.filter(y=>y>STEP&&y<=121).map(y=>[deck(y)+.06,y,top(y)+.02]),stations.filter(y=>y>STEP&&y<=121).map(y=>[deck(y)-.3,y,top(y)+.04])])
   skin('#e9ecea',[stations.filter(y=>y<STEP).map(y=>[deck(y)+.06,y,AFT+.02]),stations.filter(y=>y<STEP).map(y=>[deck(y)-.3,y,AFT+.04])])
   const bow=stations.filter(y=>y>=121)
   skin(blue,[bow.map(y=>[deck(y),y,top(y)]),bow.map(y=>[deck(y)+.1,y,top(y)+1.3*Math.min(1,(y-120)/5)])])
   skin(tint(blue,1.25),[bow.map(y=>[deck(y)-.25,y,top(y)+.05]),bow.map(y=>[deck(y)-.15,y,top(y)+1.3*Math.min(1,(y-120)/5)])])
  })
  // Mooring decks at the stern and the bow.
  skin(green,[-144.5,-141,-138,-134,-130,STEP].map(y=>[-deck(y)+.2,0,deck(y)-.2].map(x=>[x,y,AFT+.03])))
  skin(green,[113.4,...stations.filter(y=>y>=115)].map(y=>[-deck(y)+.2,0,deck(y)-.2].map(x=>[x,y,top(y)+.04])))
  // Open holds: the inner hull carries the load, the space between the two hulls takes ballast water.
  const inner='#c3c9c9',bulk='#b1b9ba'
  for(const [a,b] of HOLDS){
   const cut=y=>{const h=half(y);return [[h-2.7,DECK],[h,23.5],[h,LOW+3.9],[h-3.9,LOW],[-h+3.9,LOW],[-h,LOW+3.9],[-h,23.5],[-h+2.7,DECK]].map(([x,z])=>[x,y,z])}
   const n=a>70?6:12,ys=span(a,b,n)
   skin((i,j)=>[bulk,inner,tint(inner,.96),tint(inner,1.03),tint(inner,.96),inner,bulk][j]||inner,ys.map(cut))
   for(const y of [a,b])face(bulk,...cut(y))
   // Frames behind the plates show as fine lines.
   for(const y of span(a,b,n*2).slice(1,-1)){const h=half(y)-.03;for(const s of [1,-1])face('#a9b2b4',[s*h,y-.12,LOW+4.2],[s*h,y+.12,LOW+4.2],[s*h,y+.12,23.3],[s*h,y-.12,23.3]);face('#adb5b6',[-h+4.2,y-.12,LOW+.03],[h-4.2,y-.12,LOW+.03],[h-4.2,y+.12,LOW+.03],[-h+4.2,y+.12,LOW+.03])}
  }
  // The deck above this space lifts off with the trunk. Web frames divide it every three metres.
  // They are drawn as beams and as ribs on both walls. A whole plate, seen from its edge, would shine through the hull.
  const gap='#9fa9ab',web='#dbe0df',t=.24,Z=DECK-.2,wall=stations.filter(y=>y>=-76&&y<=113)
  both(()=>{
   skin(gap,[wall.map(y=>[deck(y)-.5,y,DECK-.05]),wall.map(y=>[water(y)-.8,y,DRAFT])])
   for(const y of span(-74,112,62)){const h=half(Math.min(y,104)),d=deck(y)-.6,w=water(y)-.95
    face(web,[h-2.6,y-t,Z],[d,y-t,Z],[d,y+t,Z],[h-2.6,y+t,Z]);face(web,[d,y-t,Z],[d,y+t,Z],[w,y+t,DRAFT],[w,y-t,DRAFT])
    face(web,[h-2.55,y-t,Z],[h-2.55,y+t,Z],[h+.1,y+t,23.5],[h+.1,y-t,23.5]);face(web,[h+.1,y-t,23.5],[h+.1,y+t,23.5],[h+.1,y+t,8.5],[h+.1,y-t,8.5])}
  })
  for(const [a,b] of [[-26,-23],[25.5,28.5],[77,80],[104,113.3]]){
   const [p,q]=[a,b].map(y=>Math.min(18,breadth(y,LOW)-.6)),k=Math.min(16,breadth(b,LOW)-1)
   face(gap,[-p,a,LOW],[p,a,LOW],[q,b,LOW],[-q,b,LOW])
   for(const x of span(-k,k,b-a>4?6:10)){face(web,[x-t,a+.1,Z],[x+t,a+.1,Z],[x+t,b-.1,Z],[x-t,b-.1,Z]);for(const y of [a+.1,b-.1])face(web,[x-t,y,LOW],[x+t,y,LOW],[x+t,y,Z],[x-t,y,Z])}
  }
  both(()=>skin('#eef1ef',[stations.filter(y=>y>=-76&&y<=113).map(y=>[deck(y)+.02,y,DECK+.01]),stations.filter(y=>y>=-76&&y<=113).map(y=>[deck(y)-.45,y,DECK+.01])]))
  for(const [a,b] of HOLDS){both(()=>skin('#eef1ef',[span(a,b,4).map(y=>[half(y)-2.7,y,DECK+.01]),span(a,b,4).map(y=>[half(y)-2.3,y,DECK+.01])]));for(const y of [a,b])box('#eef1ef',-half(y)+2.7,y-.2,half(y)-2.7,y+.2,DECK-.2,DECK+.02)}
  {const f=section(113.4).slice(2).map(([x,y,z])=>[x-.55,y,Math.min(DECK-.1,z+.45)]);face('#c4cbc9',...f,...f.map(([x,y,z])=>[-x,y,z]).reverse())}
  // Engine room, open from above: floor, two engine beds, and platforms along the sides.
  const e=[-121,-77.25],w=19.6,O=16.8
  both(()=>{
   face(green,[O,e[0],DECK+.03],[deck(-121)-.2,e[0],DECK+.03],[22.7,e[1],DECK+.03],[O,e[1],DECK+.03]);face('#8fa39b',[O,e[0],DECK+.02],[O,e[0],DECK-1],[O,e[1],DECK-1],[O,e[1],DECK+.02])
   face('#cfd5d3',[w,e[0],13],[w,-100,9],[w,e[1],6],[w,e[1],DECK],[w,e[0],DECK])
   for(const z of [11.5,18.8])box('#aeb8b5',13.6,-118,w,-77,z,z+.35,{top:'#93ab9f'})
   box('#8f9a99',6.6,-112.6,7.6,-103.5,2.6,4);box('#8f9a99',10.4,-112.6,11.4,-103.5,2.6,4)
  })
  const floor=[-121,-117,-113,-109,-105,-101,-92,-77],fz=y=>Math.max(2.8,rise(y)+.6),fx=y=>lerp(14.6,17.6,(y+121)/44)
  skin('#a9b6b0',floor.map(y=>[[-fx(y),y,fz(y)],[fx(y),y,fz(y)]]));both(()=>skin('#b3bdb9',floor.map(y=>[[fx(y),y,fz(y)],[w,y,fz(y)+3.6]])))
  {const q=section(e[0]).slice(2).map(([x,y,z])=>[Math.min(w,x-.25),y,z+.1]);face('#c4cbc9',...q,...q.map(([x,y,z])=>[-x,y,z]).reverse())}face('#c4cbc9',[-w,e[1],2.6],[w,e[1],2.6],[w,e[1],DECK],[-w,e[1],DECK])
  face(green,[-22.6,STEP,DECK+.03],[22.6,STEP,DECK+.03],[22.6,e[0],DECK+.03],[-22.6,e[0],DECK+.03])
  // Twin skegs carry the two shafts to the propellers.
  both(()=>{
   // Half width where the skeg leaves the hull, at the shaft, under the engine and at the keel.
   const s=[[-90,3.2,3,2.9,2.6],[-97,3.8,3.5,3.3,2.5],[-104,4,3.4,3.1,2.2],[-110,3.9,3.1,2.9,1.8],[-113.5,3.6,2.9,2.7,1.5],[-117,3.2,2.35,2,1.15],[-122,2.7,1.95,1.6,.9],[-128,2.2,1.45,1.15,.65],[-133.4,1.8,1.12,.85,.5]]
   const g=s.map(([y,a,b,c,d])=>{const z=rise(y)+.25,h=[z,Math.min(4.6,z-.08),Math.min(2.1,z-.16),Math.min(.55,z-.24)],w=[a,b,c,d];return [...w.map((v,i)=>[9-v,y,h[i]]),...w.map((v,i)=>[9+v,y,h[i]]).reverse()]})
   skin(red,g);face(tint(red,.9),...g.at(-1))
  })
  // Winches, bollards and the staff at the bow.
  both(()=>{winch(7.6,128,top(128),.5);winch(11.5,119,top(119),1.57);bollard(15.5,122,top(122));bollard(12.2,130.5,top(130.5));bollard(18.6,-133,AFT);bollard(18.4,-141,AFT);winch(9.5,-136,AFT,0)})
  winch(0,122,top(122));rod(white,[0,139.5,top(139)],[0,139.5,top(139)+5.5],.2,8)
  // Marks along the side, and the anchors.
  both(()=>{for(const y of [-52,-8,36,80])face('#dfe7ec',[deck(y)+.05,y-.5,19.5],[deck(y)+.05,y+.5,19.5],[deck(y)+.05,y,18])
   // The seat stands out of the shell, and the anchor lies in it with both flukes up.
   const Y=128.5,Z=20.8,x=breadth(Y,Z),at=(out,side,up)=>[x+.89*out-.45*side,Y+.45*out+.89*side,Z+up],iron='#343f46'
   turned(blue,at(-2.4,0,.3),at(1.5,0,-.1),[[0,2.3],[2.6,2.1],[3.9,1.45]],20)
   rod(iron,at(1.6,-1.15,-1.35),at(1.6,1.15,-1.35),.34,10);rod(iron,at(1.5,0,-1.3),at(1.5,0,.5),.3,10);for(const d of [-1,1])rod(iron,at(1.65,d,-1.3),at(1.75,d*1.35,1.15),.42,8,.12)})
  // Bulb under the stem.
  within(([x,y,z])=>[x*.68,y,z],()=>turned(red,[0,122,3.4],[0,145.2,5.7],[[0,.2],[6,1.9],[12,3],[17,3.55],[19.8,3.25],[21.6,2.45],[22.7,1.45],[23.2,.6],[23.31,.1]],24))
 })

 // ── Containment ───────────────────────────────────────────────────────────
 // The second tank is drawn with its port side open, so that the inside shows.
 const OPEN=1,WINDOW=[36,70]
 // The fixed picture paints one colour after the other. The seams come last, or the walls cover them.
 const lines=[],seams=()=>lines.splice(0).forEach(f=>f())
 function tank(i,g,{outside,inside=outside,seams,seam,cross,edge}){
  const [a,b]=HOLDS[i],A=a+g,Z=b-g,at=y=>ring(half(y),g).map(([x,z])=>[x,y,z])
  const runs=i===OPEN?[[A,WINDOW[0]],[WINDOW[0],WINDOW[1]],[WINDOW[1],Z]]:[[A,Z]]
  const name=[1,2,3,4,5,6,7,8] // faces: 0 lower port, 1 port, 2 upper port, 3 and 4 roof, 5 upper starboard, 6 starboard, 7 lower starboard
  runs.forEach(([p,q],r)=>{
   const P=at(p),Q=at(q),hole=i===OPEN&&r===1
   name.forEach((_,j)=>{
    if(hole&&(j===1||j===2||j===3))return
    const k=(j+1)%9
    face(hole?inside:outside,P[j],P[k],Q[k],Q[j])
    // Seams between the panels, or the corrugation of the metal.
    const n=Math.max(2,Math.round((q-p)/seams))
    for(const t of span(0,1,n).slice(1,-1)){const u=P[j].map((v,m)=>lerp(v,Q[j][m],t)),w=P[k].map((v,m)=>lerp(v,Q[k][m],t)),c=.22,s=hole?-.04:.04,out=v=>v.map((n,m)=>m===1?n:m===0?n*(1+s/20):(n-17.6)*(1+s/14)+17.6)
     lines.push(()=>face(seam,out([u[0],u[1]-c/2,u[2]]),out([w[0],w[1]-c/2,w[2]]),out([w[0],w[1]+c/2,w[2]]),out([u[0],u[1]+c/2,u[2]])))}
    const len=Math.hypot(P[k][0]-P[j][0],P[k][2]-P[j][2]),m=Math.round(len/cross)
    for(const t of span(0,1,Math.max(1,m)).slice(1,-1)){const u=P[j].map((v,m)=>lerp(v,P[k][m],t)),w=Q[j].map((v,m)=>lerp(v,Q[k][m],t)),dx=(P[k][0]-P[j][0])/len*.12,dz=(P[k][2]-P[j][2])/len*.12,s=hole?-.04:.04,out=v=>v.map((n,m)=>m===1?n:m===0?n*(1+s/20):(n-17.6)*(1+s/14)+17.6)
     lines.push(()=>face(seam,out([u[0]-dx,u[1],u[2]-dz]),out([u[0]+dx,u[1],u[2]+dz]),out([w[0]+dx,w[1],w[2]+dz]),out([w[0]-dx,w[1],w[2]-dz])))}
   })
   face(tint(outside,.97),P[8],P[0],Q[0],Q[8])
  })
  for(const [y,s] of [[A,-1],[Z,1]]){
   const P=at(y);face(tint(outside,.95),...P)
   const B=half(y)-g
   for(const x of span(-B,B,Math.round(2*B/seams)).slice(1,-1)){const d=Math.max(0,Math.abs(x)-(B-8.6)),l=Math.max(0,Math.abs(x)-(B-3.9));lines.push(()=>face(seam,[x-.12,y+s*.04,LOW+g+l],[x+.12,y+s*.04,LOW+g+l],[x+.12,y+s*.04,TOP-g-d],[x-.12,y+s*.04,TOP-g-d]))}
   for(const z of span(LOW+g,TOP-g,Math.round(28/cross)).slice(1,-1)){const d=Math.max(0,z-(TOP-g-8.6),LOW+g+3.9-z);lines.push(()=>face(seam,[-B+d,y+s*.04,z-.12],[B-d,y+s*.04,z-.12],[B-d,y+s*.04,z+.12],[-B+d,y+s*.04,z+.12]))}
  }
  if(edge&&i===OPEN)edge(at)
 }
 part('L0-1',PLACE.panels,()=>{
  HOLDS.forEach((_,i)=>tank(i,.06,{outside:ply,inside:'#dcc08d',seams:4,seam:'#c39c66',cross:4.1,edge:()=>{
   // Around the opening the cut shows plywood, foam, the second barrier and foam again.
   const layers=[[.06,.09,'#a87c45'],[.09,.35,foam],[.35,.38,triplex],[.38,.46,foam]]
   for(const [p,q,c] of layers)for(const y of WINDOW){const a=ring(half(y),p),b=ring(half(y),q);for(let j=1;j<4;j++)face(c,[a[j][0],y,a[j][1]],[a[j+1][0],y,a[j+1][1]],[b[j+1][0],y,b[j+1][1]],[b[j][0],y,b[j][1]])}
   for(const [p,q,c] of layers){const a=ring(SIDE,p),b=ring(SIDE,q);for(const j of [1,4])face(c,[a[j][0],WINDOW[0],a[j][1]],[a[j][0],WINDOW[1],a[j][1]],[b[j][0],WINDOW[1],b[j][1]],[b[j][0],WINDOW[0],b[j][1]])}
   // The inner face of the panels behind the opening.
   const a=ring(SIDE,.46),[p,q]=[27.96,75.54];for(const j of [5,6,7])face('#dcc08d',[a[j][0],p,a[j][1]],[a[j+1][0],p,a[j+1][1]],[a[j+1][0],q,a[j+1][1]],[a[j][0],q,a[j][1]])
  }}));seams()
 })
 part('L0-0',PLACE.liner,()=>{HOLDS.forEach((_,i)=>tank(i,.48,{outside:bright,inside:'#c5cdd2',seams:2.4,seam:'#b6c0c6',cross:2.45}));seams()})

 // ── Trunk deck ────────────────────────────────────────────────────────────
 part('L5-0',PLACE.trunk,()=>{
  const ys=[-77,-50,-24,2,28,54,80,93,NOSE]
  skin(green,ys.map(y=>[[-trunkTop(y),y,ROOF],[0,y,ROOF+.12],[trunkTop(y),y,ROOF]]))
  both(()=>{
   skin(white,ys.map(y=>[[trunkTop(y),y,ROOF],[trunkFoot(y),y,DECK]]))
   for(const y of span(-77,80,13))face('#d3d9d6',[trunkTop(y)+.05,y-.14,ROOF],[trunkTop(y)+.05,y+.14,ROOF],[trunkFoot(y)+.05,y+.14,DECK],[trunkFoot(y)+.05,y-.14,DECK])
   face(white,[9,NOSE,ROOF],[trunkFoot(NOSE),NOSE,DECK],[15.6,113.5,DECK])
   rail(along(y=>trunkTop(y)-.25,-62,NOSE,ROOF,7.5))
   // The deck along the sides closes the space between the two hulls.
   skin(green,[stations.filter(y=>y>=-76&&y<=112).concat(113.5).map(y=>[deck(y)-.2,y,DECK+.05]),stations.filter(y=>y>=-76&&y<=112).concat(113.5).map(y=>[trunkFoot(Math.min(y,113.5))-.4,y,DECK+.05])])
  })
  face(white,[-9,NOSE,ROOF],[9,NOSE,ROOF],[15.6,113.5,DECK],[-15.6,113.5,DECK]);rail(across(NOSE-.2,-8.8,8.8,ROOF,4))
  face(pale,[-12.7,-77,ROOF],[12.7,-77,ROOF],[20.3,-77,DECK],[-20.3,-77,DECK])
  // Openings above the tanks, where the pump towers go in.
  for(const [a] of HOLDS){box('#e4e8e6',-2.7,a+1.2,2.7,a+6.1,ROOF,ROOF+.7);face('#4a555a',[-2.1,a+1.8,ROOF+.72],[2.1,a+1.8,ROOF+.72],[2.1,a+5.5,ROOF+.72],[-2.1,a+5.5,ROOF+.72])}
  // Landing mark for the winch of a helicopter.
  const disc=(r,c,z)=>face(c,...span(0,1,24).slice(1).map(t=>[-5+r*Math.cos(t*6.2832),60+r*Math.sin(t*6.2832),z]))
  disc(3.9,'#e8c84a',ROOF+.12);disc(3.2,green,ROOF+.14);disc(2.3,'#e8c84a',ROOF+.16)
  for(const [x,y] of [[8,-58],[8.5,-44],[9,24],[9,52],[7.5,74],[-9,24],[-8.5,80]]){rod('#5d8f78',[x,y,ROOF],[x,y,ROOF+1.5],.5,10);rod('#6aa088',[x,y,ROOF+1.5],[x,y,ROOF+2],1,12)}
  // Braces under the overhanging machinery room on the starboard side.
  for(const y of span(-60,-7,9))box(white,-20.4,y-.35,-19.6,y+.35,DECK,ROOF)
 })

 // ── Cargo handling ────────────────────────────────────────────────────────
 // The towers hang from the covers on deck and reach the floor of the tanks.
 part('L1-0',PLACE.cargo,()=>HOLDS.forEach(([a])=>{
  const y=a+3.7,z=LOW+1.2,Z=ROOF+1
  box('#eef1f0',-2.35,a+1.5,2.35,a+5.8,ROOF+.75,ROOF+1.5);for(const x of [-1.5,0,1.5])rod(pipe,[x,y,ROOF+1.5],[x,y,ROOF+2.3],.32,10)
  const legs=[[-1.25,y+.8,.3],[1.25,y+.8,.3],[0,y-1.1,.36]]
  for(const [x,v,r] of legs)rod('#ccd4d8',[x,v,z],[x,v,Z],r,12)
  const lv=span(z+1,Z-1,9)
  lv.forEach((h,i)=>legs.forEach(([x,v],j)=>{const [X,V]=legs[(j+1)%3];tube('#b4bec3',.12,[x,v,h],[X,V,h]);if(lv[i+1])tube('#b4bec3',.1,[x,v,h],[X,V,lv[i+1]])}))
  // Two cargo pumps and a small spray pump stand at the foot.
  box('#8f9aa0',-2.3,y-1.9,2.3,y+1.7,LOW+.6,LOW+.95)
  for(const x of [-1.65,1.65]){turned('#7e8b92',[x,y+.8,LOW+.95],[x,y+.8,LOW+3.6],[[0,.62],[.5,.72],[1.9,.72],[2.4,.45],[2.65,.3]],14);tube('#ccd4d8',.24,[x,y+.8,LOW+3.5],[x*.76,y+.8,LOW+4.3])}
  turned('#7e8b92',[0,y-1.3,LOW+.95],[0,y-1.3,LOW+2.5],[[0,.4],[1.3,.4],[1.55,.2]],12)
 }))
 part('L1-1',PLACE.cargo,()=>{
  // Headers along the deck: liquid, vapour, spray and fuel gas on one rack.
  const H=ROOF+2.4,lines=[[3.2,.42,H],[4.4,.5,H],[5.5,.22,H-.15],[6.2,.26,H-.1]]
  for(const [x,r,z] of lines)rod(pipe,[x,-69,z],[x,95,z],r,12)
  for(const y of span(-66,93,12)){for(const x of [2.5,6.9])tube('#aab5ba',.14,[x,y,ROOF],[x,y,H-.5]);tube('#aab5ba',.16,[2.5,y,H-.5],[6.9,y,H-.5])}
  face('#a8b4b2',[7.2,-69,ROOF+.9],[8.4,-69,ROOF+.9],[8.4,95,ROOF+.9],[7.2,95,ROOF+.9]);rail(along(8.4,-69,95,ROOF+.9,10),1,'#dfe4e4',.06)
  // Branches to each tank, and the gas dome in the middle of its roof.
  for(const [a,b] of HOLDS){
   const y=a+3.7,m=(a+b)/2
   tube(pipe,.3,[1.5,y,ROOF+2.2],[1.5,y,H+1.2],[3.2,y,H+1.2],[3.2,y,H]);tube(pipe,.24,[-1.5,y,ROOF+2.2],[-1.5,y+1.6,H+.6],[5.5,y+1.6,H+.6],[5.5,y+1.6,H])
   rod('#eef1f0',[0,m,ROOF],[0,m,ROOF+2],1.15,16);rod('#dfe4e4',[0,m,ROOF+2],[0,m,ROOF+2.4],1.35,16);tube(pipe,.36,[0,m,ROOF+2.3],[0,m,H+1.5],[4.4,m,H+1.5],[4.4,m,H])
   for(const s of [-1,1])rod('#d8502f',[s*.8,m-1.6,ROOF+2.2],[s*.8,m-1.6,ROOF+3.1],.28,8)
  }
  // Five lines cross the ship: liquid, liquid, vapour, liquid, liquid. They run down to the connections on both sides.
  const five=[-7.4,-3.7,0,3.7,7.4].map(d=>MANIFOLD+d)
  five.forEach((y,i)=>{
   const r=i===2?.5:.42,z=H+1
   both(()=>{tube(pipe,r,[0,y,z],[11.9,y,z],[13.9,y,z-1.4],[18.6,y,30.9],[19.9,y,30.4],[21.6,y,30.4]);rod('#8d999f',[21.6,y,30.4],[22,y,30.4],r*1.75,14);rod('#c9d1d4',[20.4,y,30.4],[21,y,30.4],r*1.45,12);tube('#7f8c92',.12,[20.7,y,30.4],[20.7,y,31.9]);dot('#d8502f',[20.7,y,31.95],.42,'z',10)})
   const to=i===2?4.4:3.2;tube(pipe,r*.9,[to,y,z],[to,y,H])
  })
  both(()=>{
   box('#c4ccca',18.7,MANIFOLD-10,22.7,MANIFOLD+10,28.9,29.2,{top:'#a9b6b2'});rail([[22.6,MANIFOLD-10,29.2],[22.6,MANIFOLD-5,29.2],[22.6,MANIFOLD,29.2],[22.6,MANIFOLD+5,29.2],[22.6,MANIFOLD+10,29.2]])
   for(const d of [-9,-3,3,9])tube(white,.2,[22.2,MANIFOLD+d,DECK],[22.2,MANIFOLD+d,28.9])
  })
 })
 // The machinery room stands on the starboard side and overhangs the slope of the trunk.
 const ROOM=[-20.5,-62,-5,-5]
 part('L1-2',PLACE.cargo,()=>{
  const [x,y,X,Y]=ROOM
  box('#b6c0bd',x,y,X,Y,ROOF,ROOF+.35,{top:'#a4b3ad'})
  // Two large and two small compressors, each with its motor behind the gas-tight wall.
  box('#dfe4e2',-13,y+.6,-12.7,-30,ROOF+.35,ROOF+3.2)
  const unit=(v,s)=>{
   box('#6f7d84',-19.3,v-1.3*s,-7,v+1.3*s,ROOF+.35,ROOF+.9)
   turned('#4f7f9c',[-18.9,v,ROOF+2.1],[-14,v,ROOF+2.1],[[0,.9*s],[.3,1.15*s],[4.4,1.15*s],[4.9,.9*s]],16);rod('#b9c3c7',[-14,v,ROOF+2.1],[-10.9,v,ROOF+2.1],.25,8)
   box('#8a989e',-11.4,v-.8*s,-10,v+.8*s,ROOF+.9,ROOF+3);turned('#c9d1d4',[-10,v,ROOF+2.1],[-8,v,ROOF+2.1],[[0,1.25*s],[.5,1.45*s],[1.2,1.3*s],[2,.6*s]],18);tube(pipe,.38*s,[-8.9,v,ROOF+3.2*s],[-8.9,v,ROOF+4.6],[-6.6,v,ROOF+4.6]);tube(pipe,.38*s,[-8,v,ROOF+2.1],[-6.6,v,ROOF+2.1],[-6.6,v,ROOF+4.6])
  }
  unit(-57.5,1);unit(-51.5,1);unit(-45.8,.8);unit(-40.8,.8)
  for(const v of [-36.4,-33.6])turned('#c9d1d4',[-18.6,v,ROOF+1.9],[-8.4,v,ROOF+1.9],[[0,.5],[.5,.95],[9.7,.95],[10.2,.5]],16)
 })
 part('L1-3',PLACE.cargo,()=>{
  // Two compressors press the gas, the insulated box holds the heat exchangers, and the drum parts liquid from gas.
  box(white,-19.4,-28.6,-13.4,-19.4,ROOF+.35,ROOF+6.3,{top:'#f6f7f5',side:'#dde3e3'})
  for(const v of [-26.6,-24,-21.4])face('#c3ced1',[-13.35,v-1,ROOF+1],[-13.35,v+1,ROOF+1],[-13.35,v+1,ROOF+5.4],[-13.35,v-1,ROOF+5.4])
  for(const v of [-15.4,-9.4]){box('#6f7d84',-19.3,v-2,-7.4,v+2,ROOF+.35,ROOF+.9);turned('#3f8fa8',[-18.9,v,ROOF+2.2],[-14.6,v,ROOF+2.2],[[0,.9],[.3,1.2],[4,1.2],[4.3,.8]],16);box('#8a989e',-14.2,v-1.1,-9.6,v+1.1,ROOF+.9,ROOF+2.9);for(const d of [-13.3,-11.9,-10.5])for(const q of [-1,1])turned('#c9d1d4',[d,v+q*1.1,ROOF+1.9],[d,v+q*2.1,ROOF+1.9],[[0,.55],[.8,.55],[1,.35]],10);rod('#b9c8cd',[-13.6,v-.5,ROOF+3.5],[-8,v-.5,ROOF+3.5],.5,14);tube(pipe,.28,[-8.6,v,ROOF+2],[-7.9,v,ROOF+2],[-7.9,v,ROOF+5.4],[-7.9,-20.6,ROOF+5.4],[-13.4,-20.6,ROOF+5.4])}
  turned('#c9d1d4',[-9.6,-26.4,ROOF+.35],[-9.6,-26.4,ROOF+5.4],[[0,1],[.5,1.35],[4.5,1.35],[5.05,.6]],18);tube(pipe,.24,[-11,-26.4,ROOF+3.6],[-13.4,-26.4,ROOF+3.6])
 })
 part('L1-2',PLACE.house,()=>{
  const [x,y,X,Y]=ROOM,h=41.2
  box(white,x,y,X,Y,ROOF+.36,h,{top:green,side:white})
  face('#dbe1df',[X+.03,y+2,ROOF+.5],[X+.03,y+4,ROOF+.5],[X+.03,y+4,ROOF+2.7],[X+.03,y+2,ROOF+2.7]);for(const v of [-50,-40,-28,-16])face('#cdd5d3',[X+.03,v-1.6,38],[X+.03,v+1.6,38],[X+.03,v+1.6,39.8],[X+.03,v-1.6,39.8])
  rail([...along(X-.2,y+.2,Y-.2,h,9),...across(Y-.2,X-.2,x+.2,h,5),...along(x+.2,Y-.2,y+.2,h,9)])
  for(const [u,v] of [[-17,-56],[-9,-50],[-17,-42],[-9,-34],[-17,-22],[-9,-14]]){rod('#5d8f78',[u,v,h],[u,v,h+1.3],.6,10);rod('#6aa088',[u,v,h+1.3],[u,v,h+1.9],1.15,12)}
 })

 // The masts stand before the machinery room, so they are painted after it.
 part('L1-1',PLACE.cargo,()=>{
  const H=ROOF+2.4
  // Vent masts let gas out high above the deck if a safety valve opens.
  for(const y of MASTS){
   const x=-2.2,T=52.3
   rod(white,[x,y,ROOF],[x,y,T+1],.42,12)
   for(const [u,v] of [[.95,.95],[.95,-.95],[-.95,.95],[-.95,-.95]])tube('#c7d0cf',.13,[x+u*1.25,y+v*1.25,ROOF],[x+u,y+v,T-1])
   const lv=span(ROOF+1.5,T-1,6);lv.forEach((z,i)=>{tube('#c0cac9',.09,[x+1,y+1,z],[x+1,y-1,z],[x-1,y-1,z],[x-1,y+1,z],[x+1,y+1,z]);if(lv[i+1]){tube('#c0cac9',.08,[x+1,y+1,z],[x+1,y-1,lv[i+1]]);tube('#c0cac9',.08,[x-1,y+1,z],[x+1,y+1,lv[i+1]])}})
   box(pale,x-1.7,y-1.7,x+1.7,y+1.7,T-1,T-.75);rail([[x+1.6,y-1.6,T-.75],[x+1.6,y+1.6,T-.75],[x-1.6,y+1.6,T-.75],[x-1.6,y-1.6,T-.75],[x+1.6,y-1.6,T-.75]],1.2);rod('#cfd6d6',[x,y,T+1],[x,y,T+1.9],.75,12)
   tube(pipe,.26,[x,y,ROOF+1.6],[x+2.4,y,ROOF+1.6],[4.4,y,H])
  }
 })

 // ── Propulsion ────────────────────────────────────────────────────────────
 const CRANK=4.6,ENGINE=[-112,-104.1]
 // Two engines side by side. Length, width and height follow the maker's table.
 part('L2-0',PLACE.shaft,()=>both(s=>{
  const [a,b]=ENGINE,c=9,z=CRANK,bays=span(a+.9,b-.35,5)
  within(([x,y,h])=>[c*M+(x-c*M)*s,y,h],()=>{
   box(tint(paint,.82),c-2.39,a,c+2.39,b,z-2.45,z-.1)
   skin(paint,[a+.5,b].map(y=>[[c-2.1,y,z-.1],[c-1.75,y,z+4.7],[c+1.75,y,z+4.7],[c+2.1,y,z-.1]]));for(const y of [a+.5,b])face(tint(paint,.94),[c-2.1,y,z-.1],[c-1.75,y,z+4.7],[c+1.75,y,z+4.7],[c+2.1,y,z-.1])
   for(let i=0;i<5;i++){const y=(bays[i]+bays[i+1])/2;for(const q of [-1,1])face(tint(paint,.8),[c+q*2.06,y-.45,z+.5],[c+q*2.06,y+.45,z+.5],[c+q*1.9,y+.45,z+2.9],[c+q*1.9,y-.45,z+2.9])
    rod('#c2cccb',[c,y,z+7.7],[c,y,z+9.3],.62,14);rod('#8f9ba0',[c,y,z+9.3],[c,y,z+10.7],.36,10);tube('#b9c3c6',.24,[c,y,z+9.1],[c-1.7,y,z+9.6])}
   box(tint(paint,1.05),c-1.55,a+.5,c+1.55,b,z+4.7,z+7.7)
   turned('#c8b794',[c-2.5,a+.6,z+9.5],[c-2.5,b,z+9.5],[[0,.5],[.3,.9],[7,.9],[7.3,.5]],16)
   turned(tint(paint,1.1),[c-2.7,a+.6,z+5.6],[c-2.7,b,z+5.6],[[0,.6],[.3,.95],[7,.95],[7.3,.6]],16)
   turned('#a7b1b6',[c-2.6,a-1.4,z+8],[c-2.6,a+1.1,z+8],[[0,.5],[.3,1.05],[1.2,1.1],[1.5,.7],[2.5,.85]],18)
   for(const h of [2.9,6,8.3]){for(const q of [-1,1])box('#cdd4d1',q>0?c+1.7:c-3.5,a+.3,q>0?c+2.9:c-1.8,b+.3,z+h,z+h+.14);rail(along(c+2.85,a+.3,b+.3,z+h+.14,2),1,'#e2c45a',.05)}
   rod('#8f9ba0',[c,a-.55,z],[c,a,z],1.55,20)
  })
 }))
 // The gas cooler of the recirculation system stands beside each engine.
 part('L2-1',PLACE.shaft,()=>both(()=>{
  const x=14.2,y=-109.6,z=CRANK+1.2
  box('#dfe3e1',x-1.25,y-1.6,x+1.25,y+1.6,z,z+7.6,{top:'#eef0ee'});for(const h of [1.4,3.6,5.8])face('#c3cccb',[x+1.28,y-1.1,z+h],[x+1.28,y+1.1,z+h],[x+1.28,y+1.1,z+h+.9],[x+1.28,y-1.1,z+h+.9])
  tube('#c8b794',.62,[x,y,z+7.6],[x,y,z+8.8],[11.5,y-2.6,z+8.8],[11.5,-112.6,z+7.2]);tube('#aebabd',.55,[x-.6,y+1.9,z+1],[x-.6,y+2.8,z+1],[x-.6,y+2.8,z+5],[11.9,y+2.8,z+5])
  box('#7fa3b5',x-1.1,y+3.6,x+1.1,y+5.9,z-1,z+.8);for(const d of [-.5,.5])rod('#5f8296',[x+d,y+4.2,z+.8],[x+d,y+4.2,z+1.7],.28,8)
 }))
 const PROP=-135.4
 part('L2-2',PLACE.shaft,()=>both(s=>{
  const x=9,z=CRANK
  rod('#c3cacd',[x,-113.2,z],[x,PROP+1.6,z],.36,14);for(const y of [-113.4,-119.6,-126])rod('#98a4a9',[x,y-.25,z],[x,y+.25,z],.75,16)
  rod('#8f9ba0',[x,-132.9,z],[x,-126.8,z],.72,16);for(const y of [-116.2,-123]){box('#7d8a90',x-.9,y-.5,x+.9,y+.5,z-1.5,z+.1);rod('#8f9ba0',[x,y-.5,z],[x,y+.5,z],.68,14)}
  turned(bronze,[x,PROP+1.1,z],[x,PROP-1.9,z],[[0,.62],[.5,.82],[1.7,.8],[2.4,.55],[3,.12]],18)
  // Four blades. Pitch falls and the blade leans back towards the tip.
  const R=4.1,P=7.8
  for(let k=0;k<4;k++){
   const g=span(.18,1,9).map(t=>{const r=t*R,c=R*(.33*Math.sin(Math.PI*Math.min(1,(t+.16)/1.18))**.8+.02),f=Math.atan(P/(2*Math.PI*r)),th=k*Math.PI/2+.5*(t-.2)**2
    return [-1,-.5,0,.5,1].map(u=>{const a=th*1+(u*c*Math.cos(f)/r)*.92;return [x+s*r*Math.sin(a)*1,PROP+u*c*Math.sin(f)*.55-(t**2)*.35+(1-u*u)*.12,z+r*Math.cos(a)]})})
   skin((i,j)=>tint(bronze,j<2?1.06:.96),g)
  }
 }))
 part('L2-3',PLACE.shaft,()=>both(()=>{
  const x=9,y=-139.6
  const foil=(a,b,t)=>[[x,a],[x+t,a-(a-b)*.3],[x+t*.8,a-(a-b)*.55],[x+.06,b],[x-.06,b],[x-t*.8,a-(a-b)*.55],[x-t,a-(a-b)*.3]]
  const lo=foil(y+1.9,y-3.4,.62),hi=foil(y+2.3,y-3.9,.8);skin(red,[lo.map(([u,v])=>[u,v,.9]),hi.map(([u,v])=>[u,v,10.2])],{closed:true});face(tint(red,1.08),...hi.map(([u,v])=>[u,v,10.2]));face(tint(red,.8),...lo.map(([u,v])=>[u,v,.9]))
  for(const h of [3.4,6])face(tint(red,.88),[x+.66,y-2,h],[x+.66,y+.8,h],[x+.66,y+.8,h+.14],[x+.66,y-2,h+.14])
  rod('#b9c1c4',[x,y,10.2],[x,y,16.6],.42,14)
  // Steering gear: four rams turn the tiller.
  box('#6f8f83',x-2.6,y-2,x+2.6,y+2,15.2,15.8);rod('#8fb0a4',[x,y,15.8],[x,y,17.2],.9,16);for(const v of [-1.35,1.35]){rod('#d5dcdc',[x-2.4,y+v,16.5],[x+2.4,y+v,16.5],.28,10);for(const q of [-1,1])rod('#7fa396',[x+q*1.1,y+v,16.5],[x+q*2.5,y+v,16.5],.5,12)}
 }))

 // ── Power and control ─────────────────────────────────────────────────────
 part('L3-0',PLACE.power,()=>{for(const [x,y] of [[14,-92],[5,-92],[-5,-92],[-14,-92]]){
  const z=11.9
  box('#6b7f88',x-1.3,y-5.8,x+1.3,y+5.9,z,z+.7);box('#86a8b6',x-1.05,y-5.4,x+1.05,y+1.6,z+.7,z+2.7);for(const v of span(y-4.8,y+1,7)){box('#dbe1e2',x-.5,v-.3,x+.5,v+.3,z+2.7,z+3.5);face('#6d8b99',[x+1.08,v-.3,z+1],[x+1.08,v+.3,z+1],[x+1.08,v+.3,z+1.9],[x+1.08,v-.3,z+1.9])}
  rod('#c8b794',[x-.95,y-5.2,z+3.3],[x-.95,y+1.4,z+3.3],.3,10);turned('#a7b1b6',[x,y-6.6,z+3.1],[x,y-5,z+3.1],[[0,.4],[.3,.75],[1.1,.75],[1.6,.45]],14)
  turned('#d98b3a',[x,y+2,z+1.9],[x,y+5.5,z+1.9],[[0,1],[.25,1.25],[3.1,1.25],[3.5,.9]],18);box('#c87d30',x-.6,y+2.6,x+.6,y+4.8,z+3,z+3.7)
 }})
 part('L3-1',PLACE.power,()=>both(()=>{const x=9,z=CRANK,y=-119.6;turned('#d98b3a',[x,y-1.5,z],[x,y+1.5,z],[[0,1.35],[.25,1.75],[2.75,1.75],[3,1.35]],22);box('#7d8a90',x-1.35,y-1.2,x+1.35,y+1.2,z-2.2,z-1.1);box('#c87d30',x+.6,y-.9,x+2,y+.9,z+1.1,z+2)}))
 part('L3-2',PLACE.board,()=>{
  const z=19.2
  for(const [y,n] of [[-83.4,9],[-79.6,9]])for(let i=0;i<n;i++){const x=-9+i*2;box('#d8ddda',x,y-.6,x+1.9,y+.6,z,z+2.3,{top:'#e6e9e7'});face('#39434c',[x+.35,y+.62,z+1.4],[x+1.55,y+.62,z+1.4],[x+1.55,y+.62,z+1.9],[x+.35,y+.62,z+1.9]);for(const d of [.5,.95,1.4])dot('#e2a23f',[x+d,y+.63,z+1],.09,'y',6)}
  box('#4a565f',10.6,-83.6,12.2,-79.2,z,z+1.1);skin('#6fa4bd',[[[10.7,-83.4,z+1.15],[10.7,-79.4,z+1.15]],[[11.6,-83.4,z+2],[11.6,-79.4,z+2]]])
 })

 // ── Hull equipment ────────────────────────────────────────────────────────
 part('L4-1',PLACE.air,()=>{
  // Air leaves through boxes across the flat bottom and forms a carpet below the ship.
  for(const [y,x] of [[78,0],[74,7],[70,13.5]])for(const s of x?[-1,1]:[1]){const c=s*x;box('#8fa2ab',c-3,y-1.1,c+3,y+1.1,.45,1.2,{top:'#a9bac1'});for(const d of [-2,0,2])dot('#4a5a63',[c+d,y,1.22],.42,'z',10)}
  for(const s of [-1,1])tube('#b9c7cd',.32,[0,92,1.6],[s*7,84,1.6],[s*7,74,1.6],[s*7,74,.9]),tube('#b9c7cd',.32,[s*7,84,1.6],[s*13.5,80,1.6],[s*13.5,70,1.6],[s*13.5,70,.9])
  tube('#b9c7cd',.38,[0,114,9.4],[0,110,9.4],[0,108,1.6],[0,78,1.6],[0,78,.9])
  // The compressors stand in the machinery space at the bow.
  box('#9fb0b4',-7.4,113.6,7.4,120.6,7.6,7.9);for(const x of [-4.8,0,4.8]){box('#5f7480',x-1.6,114.2,x+1.6,119.8,7.9,8.5);turned('#5f9fbb',[x,114.6,9.8],[x,117.6,9.8],[[0,.8],[.3,1.15],[2.7,1.15],[3,.7]],16);box('#dfe5e6',x-1.1,118,x+1.1,119.6,8.5,10.8);tube('#b9c7cd',.26,[x,114.5,9.8],[x,113.8,9.4],[0,113.8,9.4])}
 })
 part('L4-2',PLACE.water,()=>{
  const z=3.2,y=-82
  for(const x of [13.5,16.2]){box('#6f8f83',x-1,y-4,x+1,y+4,z,z+.5);for(const v of [-2.7,0,2.7]){rod('#4f93a3',[x,y+v-1.1,z+1.5],[x,y+v+1.1,z+1.5],.7,14);rod('#d7dddd',[x,y+v-1.3,z+1.5],[x,y+v-1.1,z+1.5],.85,14);rod('#d7dddd',[x,y+v+1.1,z+1.5],[x,y+v+1.3,z+1.5],.85,14)}}
  box('#dfe5e6',12.6,y-7,17,y-5.2,z,z+2.5,{top:'#eef1f0'});for(const x of [13.6,15,16.2])face('#39434c',[x-.4,y-5.17,z+1.4],[x+.4,y-5.17,z+1.4],[x+.4,y-5.17,z+2],[x-.4,y-5.17,z+2])
  tube('#4f93a3',.45,[14.8,y+4,z+1.5],[14.8,y+5.2,z+1.5],[14.8,y+5.2,z+4])
 })

 // ── Deckhouse ─────────────────────────────────────────────────────────────
 const FRONT=-77.3
 part('L5-1',PLACE.bridge,()=>{
  const back=-91.8,tiers=8,h=2.9,W=17
  box(white,-W,back,W,FRONT,DECK,DECK+tiers*h,{top:green,side:white})
  for(let i=1;i<tiers;i++){const z=DECK+i*h;both(()=>{box(pale,W,back+.4,W+2.6,back+4.6,z-.15,z+.05);rail([[W+2.5,back+.5,z],[W+2.5,back+4.5,z]],1)
   if(i>1)windowsSide(W+.04,z+.95,back+6.4,FRONT-2.4,3,.95,1)});if(i>2)windowsFront(FRONT+.04,z+.95,i>6?-14.5:-12.6,i>6?14.5:12.6,i>6?10:7,.95,1);face('#dfe4e1',[-W,FRONT+.03,z-.1],[W,FRONT+.03,z-.1],[W,FRONT+.03,z+.05],[-W,FRONT+.03,z+.05]);both(()=>face('#dfe4e1',[W+.03,back,z-.1],[W+.03,FRONT,z-.1],[W+.03,FRONT,z+.05],[W+.03,back,z+.05]))}
  // Bridge wings reach the sides of the ship.
  const B=DECK+tiers*h
  both(()=>{
   box(white,W,FRONT-5.4,22.9,FRONT+.9,B-.5,B+.05,{top:green});skin(white,[[FRONT-4.4,FRONT+.3].map(y=>[W,y,B-4.6]),[FRONT-4.4,FRONT+.3].map(y=>[W+2.4,y,B-2.1]),[FRONT-4.4,FRONT+.3].map(y=>[22.4,y,B-.5])]);face(white,[W,FRONT+.3,B-4.6],[W+2.4,FRONT+.3,B-2.1],[22.4,FRONT+.3,B-.5],[W,FRONT+.3,B-.5])
   face(white,[13,FRONT+.9,B],[22.9,FRONT+.9,B],[22.9,FRONT+.9,B+1.25],[13,FRONT+.9,B+1.25]);face(tint(white,.95),[22.9,FRONT+.9,B],[22.9,FRONT-5.4,B],[22.9,FRONT-5.4,B+1.25],[22.9,FRONT+.9,B+1.25]);face(white,[17,FRONT-5.4,B],[22.9,FRONT-5.4,B],[22.9,FRONT-5.4,B+1.25],[17,FRONT-5.4,B+1.25])
  })
  // Wheelhouse with a band of windows, and the deck with the compass above it.
  const g=[[B,0],[B+1.3,0],[B+3.3,.5],[B+4,.5]].map(([z,d])=>[[13,FRONT-12],[13,FRONT-2],[10.6,FRONT-.2],[-10.6,FRONT-.2],[-13,FRONT-2],[-13,FRONT-12]].map(([x,y])=>[x+Math.sign(x)*d*.6,y+(y>FRONT-3?d:0),z]))
  skin((i)=>i===1?glass:white,g,{closed:true});for(const x of span(-10,10,8))face(white,[x-.14,FRONT-.17,B+1.3],[x+.14,FRONT-.17,B+1.3],[x+.14,FRONT+.34,B+3.3],[x-.14,FRONT+.34,B+3.3])
  both(()=>{for(const y of span(FRONT-11,FRONT-3,5))face(white,[13.03,y-.14,B+1.3],[13.03,y+.14,B+1.3],[13.34,y+.14,B+3.3],[13.34,y-.14,B+3.3])})
  box(white,-14,FRONT-12.6,14,FRONT+1,B+4,B+4.4,{top:green});rail([[13.8,FRONT-12.4,B+4.4],[13.8,FRONT-6,B+4.4],[13.8,FRONT+.8,B+4.4],[5,FRONT+.8,B+4.4],[-5,FRONT+.8,B+4.4],[-13.8,FRONT+.8,B+4.4],[-13.8,FRONT-12.4,B+4.4]])
  const C=B+4.4,y=FRONT-9
  rod(white,[0,y,C],[0,y,C+8.4],.55,12,.4);both(()=>tube(white,.18,[3,y-1.5,C],[.4,y,C+5.6]));box(pale,-2.2,y-1.3,2.2,y+1.9,C+5.6,C+5.85);rail([[2.1,y-1.2,C+5.85],[2.1,y+1.8,C+5.85],[-2.1,y+1.8,C+5.85],[-2.1,y-1.2,C+5.85]],1);box('#f4f5f3',-2,y+1,2,y+1.35,C+6.9,C+7.25);box('#f4f5f3',-1.5,y-.2,1.5,y+.1,C+8.5,C+8.8);rod(white,[0,y,C+8.4],[0,y,C+10.5],.16,8)
  both(()=>{rod(white,[9.4,y+2,C],[9.4,y+2,C+6],.28,10);tube(white,.1,[8.2,y+.8,C],[9.4,y+2,C+4]);rod('#f7f8f6',[11.4,y-1.6,C],[11.4,y-1.6,C+1.2],.35,8);turned('#f7f8f6',[11.4,y-1.6,C+1.1],[11.4,y-1.6,C+3.2],[[0,.5],[.5,1.02],[1.2,1],[1.8,.6],[2.1,.1]],14)})
 })
 part('L5-2',PLACE.casing,()=>{
  const A=-122,F=-91.9,Z=37.6,Y=-101.5,U=44
  box(white,-17.5,A,17.5,F,DECK,Z,{top:green,side:white});box(white,-12.2,A,12.2,Y,Z,U,{top:green,side:white})
  both(()=>{rail(along(17.3,A+.3,F-.3,Z,5.5));rail(along(12,A+.3,Y-.3,U,5))
   box(pale,17.5,A+1,20.4,F+12,32.2,32.45,{top:'#a9bdb2'});rail(along(20.3,A+1.2,F+11.8,32.45,6));for(const y of span(A+4,F+10,5))tube(white,.24,[20,y,DECK],[20,y,32.2])
   for(const y of [-117.5,-112.5,-107.5])for(const z of [39])face('#b7a891',[12.24,y-1.9,z],[12.24,y+1.9,z],[12.24,y+1.9,z+3.6],[12.24,y-1.9,z+3.6])
   windowsSide(17.54,34.2,-118,-95,5,1,1);windowsSide(17.54,27.6,-116,-96,4,1.1,2,'#cdd5d2')})
  for(const x of [-9.5,-4.8,4.8,9.5]){face('#b7a891',[x-1.9,A-.04,38.7],[x+1.9,A-.04,38.7],[x+1.9,A-.04,42.8],[x-1.9,A-.04,42.8]);if(Math.abs(x)<5)face('#b7a891',[x-1.9,A-.04,32.6],[x+1.9,A-.04,32.6],[x+1.9,A-.04,35.8],[x-1.9,A-.04,35.8])}
  // Funnel: two large pipes from the main engines, four from the generators, two from the boilers.
  const ring=z=>[[7,-120],[7,-110],[6.2,-108.3],[4.4,-107.5],[-4.4,-107.5],[-6.2,-108.3],[-7,-110],[-7,-120]].map(([x,y])=>[x,y,z])
  skin(i=>[white,white,black][i],[U,47.6,54.2,56.8].map(ring),{closed:true});face(dark,...ring(56.8))
  both(()=>{for(const y of [-117.5,-113.8])for(const z of [48.4,51.3])for(let k=0;k<5;k++)face('#c3cbca',[7.04,y-1.3,z+k*.46],[7.04,y+1.3,z+k*.46],[7.04,y+1.3,z+k*.46+.24],[7.04,y-1.3,z+k*.46+.24]);rod(black,[2.1,-114,56.8],[2.1,-114,61.4],.85,16);for(const y of [-118.4,-116.8])rod(black,[4.9,y,56.8],[4.9,y,59.6],.42,12);rod(black,[4.6,-110.4,56.8],[4.6,-110.4,60],.6,12)})
 })

 // What stands on the trunk or hangs on the deckhouse belongs to them.
 part('L5-0',PLACE.trunk,()=>{
  both(()=>{for(const y of [-60,-34,44])bollard(21.9,y,DECK+.05);winch(20.3,96,DECK+.05,1.5)})
  // Foremast, and the cranes that lift the hoses at the manifold.
  rod(white,[0,95,ROOF],[0,95,45],.5,12,.35);both(()=>tube(white,.14,[1.9,93.4,ROOF],[.2,95,41]));for(const z of [39.5,43]){box(pale,-1.5,93.7,1.5,96.3,z,z+.2);rail([[1.4,93.8,z+.2],[1.4,96.2,z+.2],[-1.4,96.2,z+.2],[-1.4,93.8,z+.2]],.9)}
  both(s=>{const x=10.2,y=24.5-(s<0?3:0);rod(white,[x,y,ROOF],[x,y,41.5],.75,14);rod(pale,[x,y,41.5],[x,y,42.5],1.15,14);tube(white,.42,[x,y,42.2],[x+.4,y-10,43.4],[x+1,y-19,42.4]);tube('#8f9aa0',.1,[x+1,y-19,42.4],[x+1,y-19,39.8])})
 })
 part('L5-1',PLACE.bridge,()=>{
  // Lifeboats on both sides.
  both(()=>{const y=-84,x=22.3,z=30.6;turned(boat,[x,y-4.6,z],[x,y+4.6,z],[[0,.3],[.8,1.05],[2.2,1.45],[7,1.45],[8.4,1.05],[9.2,.3]],14);box(boat,x-.8,y-2.6,x+.8,y+2.2,z+1,z+1.9);windowsSide(x+.83,z+1.25,y-2,y+1.6,4,.6,.4);for(const v of [-3.2,3.2])tube('#dfe4e2',.24,[x-2.3,y+v,32.4],[x-1.6,y+v,34.6],[x,y+v,34.2],[x,y+v,z+1.2])})
 })
 part('L5-2',PLACE.casing,()=>{
  // Cranes for stores behind the bridge.
  both(()=>{rod(white,[13.8,-95.5,37.6],[13.8,-95.5,43.4],.7,14);tube(white,.36,[13.8,-95.5,43.2],[14.8,-104.5,44.2],[15.6,-112,43.2])})
 })
 return ship.rows
}
