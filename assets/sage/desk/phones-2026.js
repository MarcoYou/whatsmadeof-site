// The handsets of 2026. Rear view in mm, connector down, z from the display to
// the back, as in phone-geometry.js. Landmarks were read from repair photographs
// laid under a five millimetre grid of the published size. See _tools/phone-art.md.

// Flat parts of any outline: a cut corner, an L, a window. The mesh gets triangles
// between the corners of the outline, the print gets one closed shape.
export function platework({face,surface,color,corners,wire}){
 const area=p=>p.reduce((s,[x,y],i)=>{const [u,v]=p[(i+1)%p.length];return s+x*v-u*y},0)
 const turned=(p,sign)=>Math.sign(area(p))===sign?p:[...p].reverse()
 function soft(points,R=1,n=3){
  return points.flatMap((p,i)=>{
   const far=q=>{const a=q[0]-p[0],b=q[1]-p[1],l=Math.hypot(a,b),t=Math.min(R,l*.48)/l;return [p[0]+a*t,p[1]+b*t]}
   const a=far(points[(i+points.length-1)%points.length]),b=far(points[(i+1)%points.length])
   return Array.from({length:n+1},(_,k)=>{const t=k/n,s=1-t;return [0,1].map(j=>s*s*a[j]+2*s*t*p[j]+t*t*b[j])})
  })
 }
 const box=(x,y,X,Y,R=1,n=5)=>corners(x,y,X,Y,0,R,n).map(p=>p.slice(0,2))
 // Triangles use the corners of the outline only. Strips would leave joints that
 // the turned view reads as edges.
 const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
 function joined(outline,holes){
  // Tie each hole to the nearest corner it can see.
  let ring=outline
  const right=p=>Math.max(...p.map(q=>q[0]))
  for(const [n,hole] of [...holes].sort((a,b)=>right(b)-right(a)).entries()){
   const all=[ring,...[...holes].sort((a,b)=>right(b)-right(a)).slice(n)].flatMap(p=>p.map((a,i)=>[a,p[(i+1)%p.length]]))
   const clear=(p,q)=>all.every(([a,b])=>a===p||b===p||a===q||b===q||cross(p,q,a)*cross(p,q,b)>=0||cross(a,b,p)*cross(a,b,q)>=0)
   let best
   for(let i=0;i<ring.length;i++)for(let j=0;j<hole.length;j++){
    const l=Math.hypot(ring[i][0]-hole[j][0],ring[i][1]-hole[j][1])
    if((!best||l<best[0])&&clear(ring[i],hole[j]))best=[l,i,j]
   }
   const [,i,j]=best
   ring=[...ring.slice(0,i+1),...hole.slice(j),...hole.slice(0,j+1),...ring.slice(i)]
  }
  return ring
 }
 function triangles(loops){
  const p=joined(loops[0],loops.slice(1)).filter((q,i,a)=>{const n=a[(i+1)%a.length];return Math.hypot(q[0]-n[0],q[1]-n[1])>1e-7}),out=[]
  const same=(a,b)=>Math.abs(a[0]-b[0])<1e-7&&Math.abs(a[1]-b[1])<1e-7
  while(p.length>3){
   let ear=-1,most=-1
   for(let i=0;i<p.length;i++){
    const a=p[(i+p.length-1)%p.length],b=p[i],c=p[(i+1)%p.length],turn=cross(a,b,c)
    if(turn<=1e-9)continue
    if(p.some(q=>!same(q,a)&&!same(q,b)&&!same(q,c)&&cross(a,b,q)>=-1e-9&&cross(b,c,q)>=-1e-9&&cross(c,a,q)>=-1e-9))continue
    // The plumpest ear first keeps long slivers away.
    const long=Math.max(Math.hypot(a[0]-b[0],a[1]-b[1]),Math.hypot(b[0]-c[0],b[1]-c[1]),Math.hypot(c[0]-a[0],c[1]-a[1]))
    if(turn/long>most){most=turn/long;ear=i}
   }
   if(ear<0){ear=p.findIndex((b,i)=>Math.abs(cross(p[(i+p.length-1)%p.length],b,p[(i+1)%p.length]))<=1e-9);if(ear<0)break;p.splice(ear,1);continue}
   out.push([p[(ear+p.length-1)%p.length],p[ear],p[(ear+1)%p.length]]);p.splice(ear,1)
  }
  if(p.length===3)out.push([...p])
  return out
 }
 function plate(outline,z,Z,col,{fill=col,holes=[],line='#48505c',stroke=.12,edge=col,under=color(col,.8)}={}){
  const loops=[turned(outline,1),...holes.map(p=>turned(p,-1))],at=(p,t)=>p.map(([x,y])=>[x,y,t])
  for(const q of triangles(loops)){
   face(at(q,z),under,under,'none',0,false)
   face(at(q,Z),col,col,'none',0,false)
  }
  for(const p of loops)for(let i=0;i<p.length;i++){
   const [x,y]=p[i],[X,Y]=p[(i+1)%p.length],l=Math.hypot(X-x,Y-y)
   if(l<1e-6)continue
   const u=(Y-y)/l,v=(x-X)/l,c=color(edge,.68+.17*v+.09*u)
   face([[x,y,z],[X,Y,z],[X,Y,Z],[x,y,Z]],c,c,c,.09,u+v>.02)
  }
  surface(at([...loops[0],loops[0][0],...loops.slice(1).flatMap(c=>[...c,c[0],loops[0][0]])],Z),fill)
  if(stroke)for(const p of loops)surface(at(p,Z),'none',line,stroke)
 }
 // A flat cable whose width changes on the way: each stop is [x, y, width].
 function ribbon(path,z,col,line){
  const sides=path.map(([x,y,W],i)=>{
   const [a,b]=[path[Math.max(0,i-1)],path[Math.min(path.length-1,i+1)]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=(b[1]-a[1])/l*W/2,v=-(b[0]-a[0])/l*W/2
   return [[x+u,y+v,z],[x-u,y-v,z]]
  })
  for(let i=1;i<sides.length;i++)face([sides[i-1][0],sides[i][0],sides[i][1],sides[i-1][1]],col,col,col,0,false)
  surface([...sides.map(q=>q[0]),...sides.map(q=>q[1]).reverse()],col,'#1b2028',.1)
  for(const k of [.36,-.3,-.38])wire(line,.06,...sides.map(([a,b])=>[(a[0]+b[0])/2+(a[0]-b[0])*k,(a[1]+b[1])/2+(a[1]-b[1])*k,z+.05]))
 }
 return {plate,soft,box,ribbon}
}

// Galaxy S26. The glass and the side rails come from the shared drawing. The display
// back, the floor, the boards, the cables, the cameras and the charging sheet are here.
export function galaxyS26(layout,tools){
 const {face,surface,ramp,wire,patch,slab,trace,chip,shieldCan,screw,disk,fleck,serial,matrix,port,tube,ink,edge,steel,bright,weld,satin,grip,alloy,gold,black,lens}=tools
 const {size:[w,h,d,r],finish:[,rim],lenses}=layout,mid=w/2,bed=2.05,deck=d-1.35
 const {plate,soft,box,ribbon}=platework(tools)
 const teal='#1d6f7c',tide=ramp('ph-teal','#2a8794','#1c6b78','#237a88'),cream='#ddcfb0',copper='#c07a35',night='#25242f'
 return {
  oled(){
   // Copper foil behind the panel, the fingerprint sensor and the driver board.
   slab(.75,.75,w-.75,h-.75,.73,1.1,r-.75,'#1b242c',black)
   slab(1.5,1.5,w-1.5,h-1.5,1.1,1.16,r-1.5,'#e5bbb0',ramp('ph-foil','#f0cdc3','#e2b4a8','#efc9bf','#dcab9e'),undefined,'#c99487')
   plate(box(6.6,139.4,63.8,147.2,1),1.16,1.21,ink,{fill:black})
   plate(soft([[3.8,129.6],[65.4,129.6],[65.8,138],[63.4,140],[3.8,140]],1.2),1.16,1.26,'#17191e',{fill:black})
   plate(soft([[46.6,108],[56,108],[60,112],[60,122.4],[56.6,126],[42.8,126],[42.4,132],[34.6,132],[34.6,123.6],[38.4,120.2],[53,120.2],[54.4,119],[54.4,117.6],[46.6,117.6]],1.4),1.16,1.25,'#17191e',{fill:black})
   slab(31,107.3,45,118.4,1.16,1.34,.4,'#8d8880','#a29c93');patch(41.6,107.6,44.8,118.1,1.36,'#5d574b',undefined,.2);patch(45,107.8,47.6,117.8,1.36,copper,gold,.3)
   patch(7.6,133,19.9,135.3,1.29,'#b59a66',gold,.3);trace(8.4,133.6,1.32,12,.93);patch(21.6,130.6,31,138,1.29,'#36549b','#4668b4',.8);slab(33.8,131.6,42.6,137.6,1.26,1.46,.8,steel,satin)
   for(const [x,y,X,Y] of [[46.4,132.4,50.2,136.4],[53,131.6,60,137],[61.4,132,63.8,136]])patch(x,y,X,Y,1.29,'#0f1115',undefined,.3,'#4b515b',.08)
   patch(31.6,14.8,40,20.4,1.2,'#22252b',black,1.4);patch(33,16,36,19,1.23,'#6d6a4c',undefined,.3)
   disk(mid,6.2,1.2,2.4,'#6b625d',undefined,'#6b625d');disk(mid,6.2,1.23,1.7,ink,lens,steel,.12)
  },
  floor(){
   // The plate that spreads the heat is larger on the display side than in the battery bay.
   plate(soft([[6.4,17],[8.2,15],[8.2,9.8],[15.6,9.8],[20.4,16.8],[29.6,18.4],[30,22],[44.6,22],[46.8,19.2],[62,19.2],[64.8,21.6],[64.8,31.4],[62.2,34.4],[62.2,46.4],[64.8,47],[64.8,53],[59.4,54.5],[57.5,57.6],[57.5,104.7],[28,104.7],[26,107.4],[26,115.6],[14.3,115.6],[14.3,56.6],[11.4,54.5],[5.6,54.5]],1.4),1.13,1.19,'#6e7078',{under:'#7b7d85'})
   plate(box(1.3,1.3,w-1.3,h-1.3,r-1.3,8),1.19,1.25,night,{under:night,stroke:0})
   slab(0,0,w,h,1.25,bed,r,rim,satin,grip)
   plate(box(1.65,1.65,w-1.65,h-1.65,r-1.65,9),bed+.01,bed+.03,night,{stroke:0})
   patch(5.2,55.6,67.8,127.8,bed+.06,'#2f2e3b',undefined,1.4,'#494857',.14)
   plate(box(17.8,54.4,55.7,103.7,.8),bed+.06,bed+.12,'#b7b4ac',{fill:satin})
   patch(4.6,129.6,25.8,138.8,bed+.06,'#15161b',undefined,.8);patch(29.6,2.7,43,14.4,bed+.06,'#15161b',undefined,1)
  },
  battery(draw){
   draw()
   // The battery's own lead turns up to its socket on the main board.
   plate(soft([[62.4,49.6],[65.7,49.6],[65.7,52.2],[66.6,53.2],[67.9,53.2],[67.9,58.6],[64.6,58.6],[62.9,55.2],[62.4,53.6]],.8),deck-.42,deck-.3,copper,{fill:'#c98540',line:'#7d4a1e'})
  },
  // The left cable dives through the floor to the display, below the loudspeaker.
  fold(){const top=deck+.1,dark='#24272d';face([[8.7,131.2,top],[20.3,131.2,top],[20.3,133.2,1.6],[8.7,133.2,1.6]],dark,dark,ink,.1);patch(8.5,131.7,20.8,135.2,1.62,steel,alloy,.3,edge,.1)},
  board(){
   const z=deck-.33
   // The shield on the display side is bare metal with heat paste over the processor.
   plate(soft([[30,19.8],[57.4,19.8],[58.4,27.2],[60.8,29],[63.2,30],[63.2,43.4],[61.2,46],[61.2,50],[43,50],[41,47.8],[35.4,47.8],[34.4,43.6],[30,43.6]],.8),bed+.12,bed+.26,'#a9abb0',{under:'#a9abb0'})
   plate(soft([[37,27.6],[46,26.4],[54,30],[55,42],[48,44.6],[38,43.6],[34.6,36]],2.4),bed+.09,bed+.12,'#cfcfd2',{under:'#cfcfd2',stroke:0})
   plate(soft([[19,3.2],[29.3,3.2],[30,13],[34,13.4],[40.5,16],[41.6,18.6],[58,18.6],[60.6,21],[61.6,27.4],[63.7,30],[63.7,42.6],[67.7,44],[67.7,50.8],[42,50.8],[41,48.8],[38,48.8],[37,51],[25,51],[22.6,46],[23.4,27],[25.6,25],[25.6,22.6],[23.4,21.6],[23.2,17.6],[20.6,17.4]],1.1),bed+.26,z-.46,teal,{fill:tide})
   // Antenna carrier with the ear speaker, above the bare board.
   plate(soft([[20.6,3.4],[66,3.4],[66,16.4],[64.9,17],[64.9,23.4],[59.6,21.8],[58.6,20.4],[55.4,20.4],[55,22.8],[37.2,22.9],[35.8,25.6],[28.4,25.6],[27,27],[23,27],[22.8,19.6],[20.6,18.4]],1),z-.44,z+.02,ink,{fill:black,holes:[box(26.8,18.8,33.4,24.8,1)]})
   plate(soft([[42.6,7.6],[61.6,7.6],[63.6,9.2],[63.6,18.4],[42.6,18.4]],1),z+.02,z+.24,steel,{fill:satin})
   disk(60.8,14.9,z+.27,1.7,'#c9ccd8',alloy,edge,.12);patch(44.1,14.2,47.2,17,z+.26,'#d3d5d8',alloy,.8,edge,.1)
   disk(29.6,21.9,z-.2,2.7,'#e9e4d3','#f6f1e2',edge,.16)
   // Two shields on the rear side, the marked one stands apart.
   plate(soft([[24.4,28],[26,27.1],[36.4,26.2],[36.8,23.9],[41.3,23.9],[41.3,34.6],[38.4,35.5],[24.4,35.5]],.9),z-.44,z+.06,cream,{fill:weld})
   plate(soft([[41.9,27.2],[50.6,27.2],[50.6,36],[53,37.4],[57.5,38.6],[57.5,46.7],[26.5,46.7],[26.5,36.5],[39.4,36.5],[41.9,35]],.9),z-.44,z+.06,cream,{fill:weld})
   chip(51.6,27,54.8,32.2,z);chip(51.4,33.6,54.4,36.8,z);chip(60.4,30.8,63,33.2,z)
   for(const [x,y,n] of [[45,24.2,6],[56.2,29.4,4],[56.2,32.2,4],[59,40.2,3]])trace(x,y,z+.04,n,.8)
   patch(55.6,21,59.4,25,z+.07,'#3f8fa8',undefined,.4);patch(59.8,23.8,62.4,26.4,z+.07,copper,gold,.3)
   shieldCan(62,45.6,66.6,49.6,z+.1);patch(54.6,42,56.8,44,z+.12,'#e0b93d',gold,.2)
   // From the main board: left to the display, right to both sockets of the charging board.
   for(const [x,X] of [[24.9,37.1],[43,55.6]])plate(box(x,47.4,X,50.8,.4),z-.44,deck+.2,steel,{fill:satin})
   const dark='#24272d',vein='#4a4f59',top=deck+.1
   ribbon([[29.5,50.4,11.4],[29.5,63,11.5],[23.2,76,11.8],[21.9,90,12],[14.9,111,11.6],[14.4,121,11.4],[14.5,131.2,11.6]],top,dark,vein)
   ribbon([[51.6,86,13],[51.4,98,12.6],[49.9,111,10.4],[52.2,120,10.4],[53.2,125,10.3],[53.2,131.4,10]],top-.08,dark,vein)
   ribbon([[49.2,50.4,12],[49.2,64,12],[51.3,76,13.4],[51.6,88,13],[38.6,107,12.4],[36.6,119,11.7],[36,125,10.2],[35.9,129.4,7],[35.9,137.6,6.8]],top,dark,vein)
   patch(48.2,131,58.2,134.1,deck+.17,steel,alloy,.3,edge,.1);patch(32.5,137.3,39.3,140.4,deck+.17,steel,alloy,.3,edge,.1)
   face([[25.4,69.7],[29.6,69.7],[27.5,66.5]].map(p=>[...p,deck+.18]),bright,bright,bright,0);fleck(26.7,69.7,deck+.18,1.6,5,bright)
   serial(27,60.2,deck+.18,5.2,'#c9ced6');serial(50,81,deck+.18,6,'#c9ced6')
   ribbon([[58.4,49.6,3.4],[58.6,54,3],[64,63.4,3],[64,102.6,3],[60.6,110,3.3],[60.8,131.4,3.4]],deck+.16,copper,'#eebd7c')
   for(const [x,y,X,Y] of [[56.2,46,60.7,50.8],[58.8,131,63,136.2]])patch(x,y,X,Y,deck+.24,'#d8904a',gold,.9,'#7d4a1e',.12)
  },
  usb(){
   const z=deck-.18
   plate(box(27.9,129,42.6,136.4,.9),bed+.4,z-.05,steel,{fill:satin})
   plate(soft([[42.6,129.4],[66.4,129.4],[66.4,146.2],[26.4,146.2],[26.4,136.6],[42.6,136.6]],1.3),bed+.38,z-.3,teal,{fill:tide})
   // The loudspeaker sits at the lower left of the rear view.
   plate(soft([[5.9,131.4],[21.4,131.4],[22.6,133],[24.3,133],[24.3,143.4],[6.6,143.4],[5.9,141]],1),bed+.38,z+.12,steel,{fill:satin})
   patch(8.4,134.8,19.6,140,z+.15,'#d5d9dc',alloy,1.4,edge,.1)
   patch(43.6,130.4,46.4,133,z-.22,'#c9a35a',gold,.2);trace(48.6,136.6,z-.22,8,.86)
   chip(46,138.4,49.4,141,z-.22);chip(56,139.6,60,142.4,z-.22);patch(43,141,46.4,143.8,z-.2,'#d9b46a',gold,.2)
   for(const [x,y,X,Y] of [[32.5,137.6,39.3,139.7],[48.5,131.2,58,133.4],[59.8,131.3,62.2,135.8]])patch(x,y,X,Y,z-.24,'#c9a35a',gold,.3,edge,.08)
   for(const x of [47.4,51,54.6])patch(x,144.4,x+2.3,145.8,z-.2,'#d9c08a',gold,.2)
   slab(mid-4.9,h-8.4,mid+4.9,h-2.1,bed+.3,z,.74,steel,satin)
   port(mid,h-2.04,(d+.7)/2,9.04,3.01,1.46,ink,steel);port(mid,h-2.01,(d+.7)/2,6.6,.78,.3,steel)
  },
  // The front camera looks at the display and stands below the ear speaker.
  eye(){disk(mid,6.3,1.39,1.9,'#0a0c12',lens);slab(31.3,2.9,41.7,14.3,1.42,4.4,.9,ink,black)},
  camera(){
   // The three rear modules differ in size.
   const z=deck-.06,[a,b,c]=lenses
   plate(soft([[a[0]-5.4,a[1]-7],[a[0]+6,a[1]-7],[a[0]+7.6,a[1]-3],[a[0]+7.6,a[1]+4],[a[0]+4.8,a[1]+6.6],[a[0]-4.4,a[1]+6.6],[a[0]-7.4,a[1]+3],[a[0]-7.4,a[1]-3.4]],1),bed+.39,z,'#a89f93',{fill:weld})
   plate(box(b[0]-7.8,b[1]-7.9,b[0]+8.2,b[1]+7.9,1.2),bed+.39,z,steel,{fill:satin})
   plate(box(c[0]-5.9,c[1]-5.6,c[0]+5.3,c[1]+5.5,.8),bed+.39,z,steel,{fill:satin})
   patch(b[0]-6,b[1]-6.1,b[0]+6.3,b[1]+6.1,z+.05,ink,black,1.4);patch(c[0]-3.9,c[1]-3.8,c[0]+3.9,c[1]+3.8,z+.05,ink,black,.9)
   for(const [[x,y],R] of [[a,5.8],[b,5.9],[c,4.9]])tube(x,y,z+.05,d+1,R,ink,black,black)
  },
  // Charging coil, antenna and shielding are one black sheet from board to board.
  sheet(){
   const z=d-1.09
   plate(soft([[26,26.4],[34.6,26.2],[37,20.4],[42.6,19.6],[42.6,11],[54.6,11],[54.6,18],[59.4,20],[64.6,25],[64.6,46],[67.5,46.6],[67.5,51.8],[63,52.6],[61.8,55],[61.8,128.6],[62.9,129.4],[62.9,134.6],[31,134.6],[31,128.6],[5.6,128.6],[5.6,59.4],[12,56.6],[20.6,54.6],[25.8,50]],1.5),z,z+.05,'#26282d',{fill:black,holes:[box(53.2,27,61,36,.8)],line:'#565b64'})
   patch(38,46.8,42.8,53,z+.08,steel,satin,1)
  }
 }
}

// iPhone 18 Pro. The aluminium body is one piece with the camera plateau, and all but the
// back glass is fitted from the display side. From the display to the back: screen, cooling
// tray, cell, boards and cameras, body, glass.
export function iphone18Pro(layout,tools){
 const {part,face,wire,surface,color,ramp,circle,alloy,ice,gold,ink,edge,steel,bright,graphite,satin,ceramic,grip,black,glass,lens,copper,
  corners,wall,slab,patch,disk,tube,screw,fleck,serial,matrix,trace,flex,port,chip,ring,rails,emblem,optics,pieces}=tools
 const {size:[w,h,d,r],finish:[paint,rim,shine],lenses,flash}=layout,mid=w/2
 const {plate,soft,box}=platework(tools)
 const move={front:[42,-42,-126],oled:[30,-30,-90],battery:[8,-8,-28],usb:[16,50,-26],board:[30,-30,30],camera:[8,-8,46],frame:[-26,26,96],coil:[-46,46,140],cover:[-58,58,178]}
 const layer=(key,draw)=>part(key==='coil'?'cover':key,draw,move[key])
 const rings=(list,R)=>list.map(([x,y])=>circle(x,y,0,R,40).map(p=>p.slice(0,2)))
 const pcb='#2b2829',amber='#8a4b28',dusk=ramp('ph-dusk','#3b3f46','#24272d','#30343b')
 // Rear view, so the island and the front camera stand mirrored.
 const island=[28.5,4.8,44,10.9],eye=[31.4,8]
 const window18=[36,77.3,27]
 layer('front',()=>{
  slab(.28,.28,w-.28,h-.28,0,.62,r-.28,ink,glass,ink)
  patch(1.5,1.5,w-1.5,h-1.5,.68,'#182438',glass,r-1.5)
  for(const z of [-.04,.72]){
   slab(...island.slice(0,2),...island.slice(2),z,z+.01,2.9,'#05070c')
   disk(...eye,z+.02,1.8,'#050608',lens,'#465064',.24)
  }
 })
 layer('oled',()=>{
  slab(.75,.75,w-.75,h-.75,.73,1.2,r-.75,'#1b242c',black)
  slab(2,2,w-2,h-2,1.2,1.25,r-1.9,'#a9b1b8',alloy)
  plate(soft([[24,14],[58,14],[58,60],[64,62],[64,122],[52,122],[52,131],[7,131],[7,52],[24,52]],2),1.25,1.32,ink,{fill:black,line:edge})
  patch(...island,1.34,ink,glass,2.8);disk(...eye,1.37,1.8,ink,lens,steel,.12)
  flex([[61.6,30],[61.6,54]],4,1.36,'#131922',edge);patch(58.6,54,64.6,60,1.4,copper,gold,.4)
  matrix(11,h-17,1.36,.35,'#bcbdb2');serial(17,h-16,1.4,11,steel)
 })
 layer('battery',()=>{
  // A vapour chamber doubles as the screwed tray that carries the cell.
  const tray=soft([[5,9.6],[7,8],[15.6,8],[19.2,13],[47.6,13.4],[52,16.4],[57.4,22.6],[66.8,24],[66.8,119],[52.6,119.2],[50.4,121.6],[50.4,131.6],[6.4,131.6],[5,130]],1.6)
  const left=[20.5,66.4,74.8,110.2,122.3],right=[25.4,72.8,76,98,122.8]
  const holes=[box(12.4,52.6,22.6,60.6,1.4),box(53.2,54.2,67.6,62.4,.6).map(([x,y])=>[Math.min(x,66.1),y]),circle(32.8,38.9,0,1.5,16).map(p=>p.slice(0,2))]
  const pins=[[8.2,51.5,1.2],[63.8,53,1.2],[32.8,38.9,1.2],...left.map(y=>[3.4,y,.9]),...right.map(y=>[68.4,y,.9])]
  // Heads towards the display first: the tabs and the tray cover them in the print.
  for(const [x,y,R] of pins)disk(x,y,1.41,R*.75,steel,'#8f969c',edge,.1,12)
  for(const y of left)plate(box(2,y-1.5,8,y+1.5,1.2),1.54,1.96,'#b4babf',{fill:satin,edge:steel})
  for(const y of right)plate(box(64,y>120?116:y-1.5,69.9,y+1.5,1.2),1.54,1.96,'#b4babf',{fill:satin,edge:steel})
  plate(tray,1.42,1.52,ink,{holes,under:'#30343a'})
  plate(tray,1.52,1.98,'#b4babf',{fill:satin,holes,edge:steel})
  const flat=(x,y)=>x>35&&x<53&&y>42.6&&y<62||x>11&&x<24&&y>51&&y<62||x>51.8&&y>52.8||Math.hypot(x-32.8,y-38.9)<3||y<15.6&&x>18||x>50&&y<26
  for(let i=0;i<14;i++)for(let j=0;j<18;j++){
   const x=9+j*3.35+(i%2)*1.67,y=11+i*3.6
   if(x<65&&!flat(x,y))disk(x,y,2,.62,'#dfe3e6','#e9ecee','#7f878e',.09,8)
  }
  patch(36.4,44.4,51.3,60.9,2.01,'#8d9499',alloy,.5,edge,.12)
  for(const [x,y,R] of pins)disk(x,y,2.02,R*.75,'#8f969c',steel,edge,.1,12)
  const cell=[[6.2,61.2],[31.6,61.2],[33.4,62.9],[66,62.9],[66,119.4],[52.4,119.4],[50,121.6],[50,131.8],[6.2,131.8]],Z=6.8
  plate(box(8,59.4,31,61.8,.5),2.3,Z-.8,ink,{fill:black})
  flex([[13,60],[13,57.6],[17.4,56.2]],3.4,3.9,ink,edge);patch(13.2,54.2,21.4,57.4,3.96,'#c99f4d',gold,.4)
  plate(soft(cell,1.7),2.02,Z,'#c9ccce',{fill:ice,edge:'#aeb4b9',line:'#7d858c'})
  patch(7.6,130.7,25,131.7,Z+.03,ink,black,.4);surface(soft([[7.4,62.6],[30.8,62.6],[32.8,64.3],[64.8,64.3],[64.8,118.2],[51.8,118.2],[48.8,121],[48.8,130.4],[7.4,130.4]],1.4).map(([x,y])=>[x,y,Z+.02]),'none',bright,.2)
  emblem(Z+.05,12.6,113.6,.3);serial(10,119.4,Z+.05,21,'#8b9197')
 })
 layer('board',()=>{
  // Ear speaker beside the cameras, then two stacked boards. The processor faces
  // the cooling tray, on the far side here.
  plate(soft([[46.4,5.3],[54.6,5.3],[54.6,9.4],[58.4,13.6],[63,13.6],[64.6,11.4],[66.2,11.4],[66.3,35.4],[54.5,35.4],[54.5,22.6],[52.1,20.9],[51.6,13],[50.4,12.2],[46.4,12.2]],1.2),4.9,6,ink,{fill:black});patch(56,16,65,33.4,6.04,graphite,dusk,1.2,edge,.12)
  slab(36.4,44.4,51.3,60.9,2.02,2.2,.6,'#c3c7c9',satin)
  for(const [x,y,X,Y] of [[53.5,45,57,54],[58.6,44.4,61.4,48],[26,47.6,31,54.6],[20.6,46.8,25,50.6],[13.4,47.2,19.4,52]])slab(x,y,X,Y,2.06,2.2,.4,ink,black)
  patch(13.4,54,20.4,56.6,2.12,'#c99f4d',gold,.3);patch(59,55.6,61,62,2.12,'#c99f4d',gold,.3)
  const Z=5.3
  plate(soft([[30.6,46.4],[30.6,38],[32.4,36.3],[65.9,36.3],[65.9,62.4],[36.2,62.4],[33.4,59.6],[33.4,57.5],[12,57.5],[6.2,52.6],[6.2,49.8],[9.4,46.4]],1),2.2,Z,pcb,{edge:amber,line:'#6b3a20'})
  // Rear shields, the grey gasket, the socket for the charging coil and the gold pads.
  plate(soft([[33.8,43.9],[57.5,44.2],[65.4,44.3],[65.4,50.9],[61.5,51.2],[61.5,55.5],[65.4,55.8],[65.4,61.8],[35.6,61.8],[33.7,59.5],[33.7,56.7],[30.2,56.4],[30.2,47],[33.8,47]],.8),Z,Z+.5,'#30333a',{fill:dusk,line:'#c4c8cc',stroke:.22})
  slab(22.4,46.8,29.1,57.2,Z,Z+.42,.4,'#9a9da1','#a9acaf')
  plate(soft([[10.6,47],[21.3,47],[21.3,57],[18.8,57],[18.8,52.8],[10.6,52.8]],.7),Z,Z+.4,steel,{fill:satin})
  patch(11.8,53.4,18.2,56.6,Z+.06,'#4a4d54',black,.4,'#c99f4d',.16);trace(12.8,54.4,Z+.1,5,.98)
  for(const [x,y,X,Y] of [[34.8,38,49,42.4],[50.5,36.7,57.8,42.3]])patch(x,y,X,Y,Z+.06,copper,gold,.3)
  for(let i=0;i<8;i++)disk(59.6+(i%4)*1.4,37.4+Math.floor(i/4)*1.4,Z+.04,.4,'#c98d4e')
  for(const [x,y] of [[33,38.4],[63.5,53.2],[8.7,51.5]]){disk(x,y,Z+.52,1.75,steel,alloy,edge,.16);disk(x,y,Z+.55,.95,ink)}
  // Flat cables that run up from the board. The wide one joins the antennas.
  plate(soft([[39,42.2],[39,36],[37.8,34.6],[37.8,30],[41.8,25.4],[42.6,20],[41,15.4],[41,13],[50.3,13],[50.3,24],[47.4,24.6],[47.4,32],[45,33],[45,42.2]],1.2),Z+.6,Z+.7,ink,{fill:black,line:edge})
  plate(soft([[24.7,32],[33,31.2],[36.4,33.2],[41,34.6],[41,38.4],[36.6,37.4],[33,34.8],[25,35.6]],.8),Z+.6,Z+.7,ink,{fill:black,line:edge})
  patch(47,14,49.3,22.3,Z+.74,'#c99f4d',gold,.3);patch(25.4,32.6,28.6,34.8,Z+.74,'#c99f4d',gold,.3)
 })
 layer('usb',()=>{
  const top=6.5
  // Haptic motor, loudspeaker and USB-C with its flex along the edge.
  slab(10.6,132.6,29.9,141.6,2.1,top,.9,steel,alloy);patch(11.2,133.2,29.3,141,top+.04,ink,black,.6,bright,.12);serial(14,136.6,top+.08,12,'#7c828a')
  plate(soft([[52.8,120.8],[67.4,120.8],[67.4,140],[63.4,146.4],[52,146.4],[52,140.2],[33,140.2],[31.4,138.6],[31.4,132.8],[52.8,132.8]],2),2.1,top,ink,{fill:black})
  plate(soft([[57.6,128.6],[61.4,128.6],[64.6,133],[58.6,140.4],[57.6,139]],1),top,top+.06,'#8f8a86',{fill:satin})
  plate(box(8,142.6,64,147.4,1.2),2.4,3.6,ink,{fill:black});slab(30.6,140.8,41.4,147.9,2.2,top-.4,.7,steel,satin)
  slab(66.7,46,67.5,124,2.6,5.4,.3,ink,black,edge)
  port(mid,h-2.04,(d+.7)/2,9.04,3.01,1.46,ink,steel);port(mid,h-2.01,(d+.7)/2,6.6,.78,.3,steel)
 })
 layer('camera',()=>{
  // Front camera, dot projector and the infrared camera look at the display.
  for(const [x,y,R] of [[...eye,2.5],[40.1,8,1.5],[61.2,7.6,2.5]])disk(x,y,1.47,R,'#0a0c12',lens)
  slab(25.9,3.9,37.2,12.1,1.5,4.8,.9,steel,satin);slab(37.8,3.9,45.2,12.1,1.5,4.4,.8,steel,satin);slab(45.2,6.4,57,10.2,1.6,3,.5,steel,alloy)
  tube(61.2,7.6,1.5,4.6,4.5,steel,satin,grip)
  // Rear modules on one steel plate: ultra wide, folded telephoto, main.
  const base=2.3,Z=7
  plate(soft([[7.6,5.6],[20.6,5.6],[23.4,8.6],[23.4,14],[50.6,14],[50.6,35.6],[25.8,35.6],[25.8,46],[3.9,46],[3.9,23.4],[6.2,22.6],[6.2,7.4]],1.2),base,Z,'#a9a6a2',{fill:satin})
  for(const [x,y,X,Y] of [[7.2,6.8,22,20.8],[4.8,24.4,24.8,45],[26.6,14.8,49.8,34.6]])patch(x,y,X,Y,Z+.04,'#c9cbcb',alloy,1.8,edge,.13)
  patch(41.4,16.4,48.6,32.8,Z+.08,graphite,black,.8)
  for(const [x,y,R] of lenses){tube(x,y,Z+.05,d+2.4,R*.86,ink,black,black);disk(x,y,d+2.44,R*.7,'#0b1018',glass,edge,.14)}
 })
 const deckTop=d-.02,floor=d-.8,sill=box(3.2,48.3,68.7,146.6,9,6),[X,Y,R]=window18
 layer('frame',rails)
 // Half open, the floor would hide the cell. The print leaves this step out there.
 const inner=pieces()
 layer('frame',()=>{
  const arc=(cx,cy,R,a,b,n)=>Array.from({length:n+1},(_,i)=>{const t=(a+(b-a)*i/n)*Math.PI/180;return [cx+R*Math.cos(t),cy+R*Math.sin(t)]})
  // Service opening at the upper left, where the coil plugs into the board.
  const access=[[6.9,50.4],[24.8,50.4],...arc(14,57.9,13.4,-34,112,12),[6.9,69.6]]
  plate(sill,floor-.42,floor-.36,ink,{holes:[access],under:'#2a2d33'})
  plate(sill,floor-.35,floor,color(paint,.82),{fill:color(shine,.8),holes:[access],line:rim})
  plate(soft([[27.4,52.4],[46.2,52.4],...arc(X,Y,R,-66,0,14),...arc(57.6,113.5,5.4,0,90,6),[40.5,118.9],[40.5,129.3],[31.4,129.3],[31.4,118.9],...arc(14.2,113.5,5.4,90,180,6),[8.8,71.8],...arc(14,57.9,14.2,100,-22,10)],1.1),floor,floor+.05,'#25282d',{fill:dusk,line:'#0f1114'})
  patch(19.7,142.2,54.3,145.4,floor+.06,ink,black,.8,edge,.1);patch(31.4,138.4,40.8,142,floor+.08,ink,black,.8,edge,.1)
  for(const x of [33.2,39])for(const y of [139.6,140.9])disk(x,y,floor+.12,.32,bright)
 })
 layer('frame',()=>{
  const holes=rings(lenses,8.02)
  plate(box(.02,.02,w-.02,h-.02,r-.02,9),d-.52,d-.44,color(paint,.72),{holes:[sill,...holes],line:rim,stroke:.24})
  plate(box(.5,.5,w-.5,h-.5,r-.5,9),d-.44,deckTop,paint,{fill:ceramic,holes:[sill,...holes],line:color(paint,.86),stroke:.1})
  plate(box(3.3,3.2,68.6,44.6,10.4,8),deckTop,d+.5,paint,{fill:ceramic,holes,line:rim,stroke:.08})
  plate(box(4.1,4,67.8,43.7,9.8,8),d+.5,d+2.7,paint,{fill:ceramic,holes,line:shine,stroke:.2})
  const Z=d+2.72
  for(const [x,y] of lenses)ring(x,y,Z+.04,8.7,.7,shine,48)
  disk(...flash,Z,3.35,rim,satin,shine,.2);disk(...flash,Z+.05,2.75,'#f3ece2',ice,bright,.12);for(const u of [-.6,.6])disk(flash[0]+u,flash[1],Z+.1,.6,'#f4e0bb')
  disk(58.4,23.4,Z,.55,ink);disk(58.4,33.7,Z,3.35,ink,black,rim,.24);disk(58.4,33.7,Z+.05,2.3,ink,lens)
  // Antenna breaks cross the body beside the plateau and near the foot.
  for(const [x,X] of [[.4,3.2],[68.7,w-.4]])for(const y of [15,133.5])patch(x,y,X,y+1.05,d+.01,color(paint,.84),undefined,.05)
 })
 layer('camera',()=>optics(d+2.72,2.05))
 layer('coil',()=>{
  const [x,y]=window18,R=21,z=d-.76
  for(let i=0;i<36;i++){
   // The ring is open towards the socket and stays clear of the board's upper edge.
   if([21,22,25,26,27,28,31,32].includes(i))continue
   const at=(a,q)=>[x+Math.cos(a)*q,y+Math.sin(a)*q,z-.09],t=i*Math.PI/18,T=t+.154
   face([at(t,24.2),at(T,24.2),at(T,27.2),at(t,27.2)],steel,alloy,edge,.08)
  }
  patch(33.1,108.8,39.1,128,z,steel,alloy,.6)
  ring(x,y,z-.04,R,11.4,graphite)
  for(let i=0;i<16;i++)wire(i%2?'#ae724a':'#d4945f',.148,...circle(x,y,z,R-.46-i*.67,52),[x+R-.46-i*.67,y,z])
  flex([[x-R*.62,y-R*.66],[x-R*.84,y-R*.92],[15.4,54.6]],3.2,z,copper);patch(12.2,52.4,18.4,56,z+.04,steel,alloy,.4)
 })
 layer('cover',()=>{
  slab(3.4,48.5,68.5,146.4,d-.62,d-.3,8.8,ink,black);slab(3.5,48.6,68.4,146.3,d-.3,d+.03,8.7,paint,ceramic,grip,rim,.11)
  emblem(d+.08,36,92.6,1.38)
 })
 return inner
}

// Galaxy S26 Ultra. Only the glass, the rails and the body of the battery are shared.
// Read from the maker's repair guide for this very model, laid under a millimetre grid.
export function galaxyS26Ultra(layout,tools){
 const {face,surface,ramp,wire,patch,slab,trace,chip,shieldCan,screw,disk,fleck,serial,matrix,port,tube,ink,edge,steel,bright,weld,satin,grip,alloy,gold,black,glass,lens}=tools
 const {size:[w,h,d,r],finish:[,rim],lenses,flash}=layout,mid=w/2,bed=2.05,deck=d-1.35,top=deck+.1
 const {plate,soft,box,ribbon}=platework(tools)
 const teal='#1d6f7c',tide=ramp('ph-teal','#2a8794','#1c6b78','#237a88'),copper='#c07a35',night='#25242f',dark='#24272d',film={fill:black,line:'#3b4049'}
 const strap=(points,z)=>plate(soft(points,1.4),z-.06,z,dark,{fill:'#262a31',line:ink,under:dark})
 const arrow=(x,y,s=1)=>{face([[x-2.8*s,y+5*s],[x+2.8*s,y+5*s],[x,y]].map(p=>[...p,top+.12]),bright,bright,bright,0);fleck(x-1.1*s,y+5*s,top+.12,2.2*s,5.6*s,bright)}
 return {
  oled(){
   // Copper film, the ultrasonic fingerprint sensor and the panel's own board.
   const z=1.16
   slab(.75,.75,w-.75,h-.75,.73,1.1,r-.75,'#1b242c',black)
   slab(1.5,1.5,w-1.5,h-1.5,1.1,z,r-1.5,'#e0b5a9',ramp('ph-foil','#f0cdc3','#e2b4a8','#efc9bf','#dcab9e'),undefined,'#c99487')
   plate(box(9.4,154.4,68.2,161.2,.8),z,z+.05,ink,film)
   plate(soft([[5.2,143.8],[68.8,143.8],[69.2,145],[69.2,154.6],[9,154.6],[9,153],[4.8,152.6],[4.8,144.4]],.8),z,z+.1,'#17191e',film)
   plate(soft([[26.2,122],[17,122],[13.8,125],[13.8,137],[17.2,140.6],[30,140.8],[30,145],[37.6,145],[37.6,139],[34.4,135],[19.6,134.6],[19.6,128],[26.2,128]],1.6),z,z+.09,'#17191e',film)
   // The sensor is a golden module with a row of contacts above and below.
   plate(box(25.3,118.2,45.2,132.8,.5),z,z+.18,'#6a4a2c',{fill:ramp('ph-sensor','#7a5836','#5b3f26','#6d4e30')})
   for(const x of [30.6,34.9,38.6,42.4])patch(x,119.8,x+1.7,131.2,z+.21,'#a5723a',gold,.2,'#7d4a1e',.06)
   for(const y of [118.7,131.6])for(let i=0;i<14;i++)fleck(26.3+i*1.32,y,z+.21,.74,.7,'#d9b777')
   plate(box(46.8,23.6,66.8,28.4,.6),z,z+.12,copper,{fill:'#d08a3c',line:'#7d4a1e'});plate(box(46,28.2,68,34.1,.4),z,z+.14,'#5a3524',{fill:'#6b4029',line:'#38200f'})
   serial(51.8,29.2,z+.17,14,'#d8c2a8');fleck(46,32.6,z+.17,22,.9,'#a38c6c')
   ribbon([[66,25.4,4],[70.6,24.6,4],[71.4,22.4,3.4]],z+.15,copper,'#eebd7c')
   patch(53,145.4,65.2,148,z+.13,'#b59a66',gold,.3,edge,.08);trace(53.8,146.1,z+.16,12,.9)
   plate(box(29.8,144.8,38.6,151.8,.8),z+.1,z+.3,steel,{fill:satin});matrix(31.4,146.2,z+.33,.3,ink)
   patch(41,145.4,45.8,151.8,z+.13,'#36549b','#4668b4',.6)
   for(const [x,y,X,Y] of [[13,145.6,17.4,151],[18.8,147.4,21.6,150.6],[23.4,148.4,27.4,151.2]])patch(x,y,X,Y,z+.13,'#0f1115',undefined,.3,'#4b515b',.08)
   trace(53.6,150.2,z+.13,13,.94)
   patch(37.4,15,45.8,20,z+.04,'#22252b','#2b2a22',.2,'#55503c',.12)
   disk(mid,layout.eye,z+.04,2.6,'#6b625d',undefined,'#6b625d');disk(mid,layout.eye,z+.07,1.8,ink,lens,steel,.12)
  },
  floor(){
   // Towards the display: a dark graphite plate, bare metal at both ends of it, a blue film beside it.
   for(const p of [[[40.4,24],[44,22.6],[49.6,21.6],[65.8,21.6],[67.8,24],[67.8,37],[40.4,37]],[[15,115],[59.6,115],[52,133],[48.4,137.4],[22,138.4],[17,136],[15,131.6]]])plate(soft(p,1.4),1.13,1.17,'#8c8468',{under:'#8c8468'})
   patch(47.4,7.7,63.6,17.4,1.16,'#0f1014',undefined,1.2,'#8d8f98',.16);disk(mid,layout.eye,1.16,2.6,'#0f1014',undefined,'#4b4d58',.1);patch(20.6,117,48.6,134,1.12,'#8a8779',undefined,1.4,'#b3ac90',.2)
   plate(soft([[34.2,36.6],[68.4,36.6],[71.4,38.4],[71.6,43],[70.4,46],[70.6,50.4],[66,52],[65.2,54],[65.2,65.5],[59.6,76],[59.6,115.4],[15.2,115.4],[15.2,65],[34.2,63.6]],1),1.11,1.16,'#3d3f45',{under:'#3d3f45'})
   plate(soft([[10.2,9.5],[18,9.5],[20.8,12],[23,16],[31,16],[34,17.8],[34.2,22],[36,23],[40.6,23],[40.6,38.5],[39.3,40.3],[34,40.3],[34,61],[31,63.6],[6.5,63.6],[6.2,45],[5.3,43],[5.3,20],[9.5,16]],.8),1.1,1.15,'#9aa6bb',{under:'#9aa6bb'})
   plate(box(.3,.3,w-.3,h-.3,r-.3,9),1.18,bed,rim,{fill:satin,holes:[box(52.2,142.8,66.8,151.8,1.4)],under:night,edge:rim,stroke:0})
   plate(box(1.5,1.5,w-1.5,h-1.5,r-1.5,9),bed+.01,bed+.03,night,{holes:[box(52.2,142.8,66.8,151.8,1.4)],stroke:0})
   patch(5,61,69,141.6,bed+.06,'#2f2e3b',undefined,1.4,'#494857',.14)
   // The vapour chamber shows its olive back in the bay of the battery.
   plate(soft([[18.2,67.4],[30,66.6],[34.2,62],[64.8,62],[64.6,65.4],[57.6,78.8],[57.6,114.4],[50.2,133.6],[48.4,134.6],[21.4,134.6],[19.4,133],[18.8,98.4]],1.6),bed+.06,bed+.14,'#a3987a',{fill:ramp('ph-vapor','#b8ad8d','#968b6c','#a99e7f','#8d8265'),line:'#6d6349'})
   // Seats of the cameras, and the paste between the processor and the plate.
   plate(soft([[5.6,23],[24.2,23],[24.2,26.8],[9,26.8],[9,38.9],[24.2,38.9],[24.2,42],[5.6,42]],.8),bed+.04,bed+.1,'#8c9cc4',{line:'#5f6d92'});patch(8.5,44,25.8,59,bed+.07,'#8a8b90',undefined,.5,'#606268',.1)
   patch(27.4,27.2,41.4,40,bed+.05,'#15161b',undefined,1);patch(32,20,44,27,bed+.05,'#7d7a72',undefined,.8);patch(43.2,27,47.2,35.8,bed+.07,'#8c9cc4',undefined,.6,'#5f6d92',.1)
   patch(52,37,65.6,56,bed+.07,'#c6c7cb',undefined,.8,'#96979c',.1)
   patch(...layout.front.map((v,i)=>v+(i<2?-.6:.6)),bed+.05,'#15161b',undefined,1)
  },
  // The linear motor beside the charging board, and the closed tube of the pen.
  motor(){
   slab(33,142.7,47.5,150.2,bed+.1,deck-.5,.6,'#c9ccd0',satin);patch(33.6,143.3,46.9,149.4,deck-.46,'#22242a',black,.4)
  },
  silo(){
   slab(68.9,52,75.4,161.4,2.45,deck,2.6,'#3b3e49',ramp('ph-silo','#4a4e5b','#383b46','#5a5f6d','#30333d'));slab(69.6,54.6,74.7,161.6,deck+.02,deck+.16,2.4,edge,ramp('ph-silo','#4a4e5b','#383b46','#5a5f6d','#30333d'))
   patch(70.6,143,73.6,155,deck+.24,ink,glass,1.4);patch(69.7,157.6,74.6,161,deck+.24,steel,alloy,1.1);for(const y of [74,98,122])fleck(69.8,y,deck+.18,4.7,.29,edge)
  },
  battery(draw){draw();patch(5.4,60.8,68.4,67.4,deck-.4,'#2f3137',black,1,edge,.1)},
  // Two leads, one from each upper corner of the battery to its own socket.
  lead(){
   ribbon([[11.6,63.4,3.7],[36.6,63.4,3.7],[38.4,61.8,4],[38.4,57,4.2]],deck-.1,copper,'#eebd7c');ribbon([[68,63.4,3.7],[63.2,63.4,3.7],[61.6,61.8,3.7],[61.6,56,3.8]],deck-.1,copper,'#eebd7c')
   for(const [x,y,X,Y] of [[35.6,53,41,57.2],[59,51.8,64.2,56.2]])patch(x,y,X,Y,deck+.02,'#8d8f92',alloy,.4,edge,.12)
  },
  // The right cable dives through the window to the board of the panel.
  fold(){face([[53.2,140,top],[65.2,140,top],[65.2,145.2,1.6],[53.2,145.2,1.6]],dark,dark,ink,.1);patch(53,145.4,65.2,148,1.62,steel,alloy,.3,edge,.1)},
  board(){
   const z=deck-.33
   plate(soft([[42,31],[56,31],[66,36],[66,56],[44,57],[38,50],[38,40]],1.4),bed+.16,bed+.28,'#a9abb0',{under:'#a9abb0'})
   plate(soft([[19.6,3.6],[26.8,3.6],[27.2,7],[28.7,9.4],[30.4,7.4],[30.4,3.7],[33.6,3.7],[33.8,8.6],[35.2,9.8],[35.2,13.6],[36.8,15],[37.3,16.5],[44.8,16.5],[46,18.3],[46.2,20],[66.5,20.2],[68,20.8],[68,31],[67.3,31.6],[67.3,33.2],[69.4,33.7],[70,34.6],[70,37],[68.9,39],[68.8,43.8],[70.4,45],[70.7,48.4],[71.2,49],[70.5,51.4],[68,52],[67.5,57.8],[66,60.2],[35.2,60.2],[34,58.6],[34,55.4],[30.3,55.2],[30.3,46.2],[36.3,45],[36.4,40.4],[39.6,40.2],[39.6,27],[38.5,26.4],[27,26],[25.7,25],[25.6,23],[21.8,22.4],[21.3,20],[21.3,10],[22.4,9.5],[20,7.4],[19.6,6.5]],.7),bed+.28,z-.46,teal,{fill:tide})
   // Small parts, sockets and the code label.
   patch(22.7,4.2,26.1,6.4,z-.42,'#d9c08a',gold,.3);chip(23,10.2,25,12.2,z-.42);trace(23.4,13.6,z-.42,6,.8);matrix(26.7,22,z-.42,.22,'#b8803f');patch(31.6,19.4,36,20.9,z-.4,'#a9a59c',undefined,.3)
   for(const x of [46.6,49.6,52.2])patch(x,20.8,x+1.3,22.9,z-.4,'#d6d8da',alloy,.2,edge,.08);patch(55.2,20.6,57.6,23,z-.38,'#8b8078',undefined,.2)
   for(const [x,y,X,Y] of [[60,21.1,64.9,23.3],[40.3,23.8,43,29],[34,47.7,36.2,52],[37,54,41.6,56],[59,52.4,64.6,55.2],[44,50.2,56.2,52.4]]){patch(x,y,X,Y,z-.36,'#b59a66',gold,.4,edge,.1);patch(x+.6,y+.6,X-.6,Y-.6,z-.33,'#5d5648',undefined,.2)}
   chip(64.4,40.8,66.8,43.9,z-.38);chip(63.9,47.5,66.6,50.2,z-.38);patch(38.1,41,40.4,43.6,z-.36,'#c8c9cb',alloy,.3,edge,.1)
   for(const [x,y,n] of [[40.6,31.6,1],[37.8,46.4,3],[37.8,50.8,5],[58,30.4,8],[49.6,54.8,9],[65.6,45.4,4],[36.8,58.4,6]])trace(x,y,z-.42,n,.8)
   // Laser range finder and flash sit on the upper arm of the board.
   plate(box(30.8,10.6,34.7,19,.5),z-.44,deck+.1,'#8e8266',{fill:weld});for(const y of [12.6,16.6])disk(32.7,y,deck+.13,.7,ink,lens,edge,.1)
   plate(soft([[30.3,21.7],[34.8,21.7],[36.3,23.2],[36.3,26.4],[31.6,26.4],[30.3,25.2]],.4),z-.44,deck,'#efe9d6',{fill:'#f8f3e2'});disk(...flash,deck+.03,1.5,'#f3dfa8')
   plate(soft([[45,24.1],[54.2,24.1],[55.2,25],[55.2,29.7],[57.5,32.6],[64.4,33],[65.1,33.8],[65.1,37.9],[63.3,39.9],[63.3,47.7],[62.5,48.6],[42.3,48.6],[40.9,47.2],[40.9,38.2],[41.9,37],[41.9,32.8],[44.3,30.3],[44.3,25]],.5),z-.46,z+.06,'#ddcfb0',{fill:weld})
   patch(53,33.5,64.2,37.6,z+.09,'#b9b8b3',undefined,.2,edge,.06);wire('#f4efdd',.22,[44.6,33.4,z+.12],[44.6,39.2,z+.12]);for(const [x,y] of [[51.7,25.6],[53.5,32.4],[51.7,33.3]])disk(x,y,z+.1,.32,edge,undefined,edge,.04,8)
   // The digitiser cable comes round the rim, the key cable below it.
   patch(55.7,24.6,66.4,28.5,z-.1,'#d08a3c',gold,.4,'#7d4a1e',.12);patch(66.2,23.6,70.6,30.2,z-.16,copper,'#d9955a',1,'#7d4a1e',.12);patch(63.6,40.2,70,44,z-.2,'#d08a3c',gold,.4,'#7d4a1e',.1)
   patch(37.7,18.8,44.9,22.4,z-.2,'#a5a19a',alloy,.6,edge,.12)
   // Black carrier with the ear speaker and the upper antennas.
   plate(soft([[36,2.6],[72.6,2.6],[75,5.6],[75,31],[71,31],[71,23.4],[67.6,19.8],[46.4,19.8],[45.6,16.4],[37.2,16.2],[36.2,14.6],[35.6,9]],.9),z-.44,z+.08,ink,{fill:black})
   plate(soft([[45.4,8.6],[56,8.6],[57.4,7.2],[62.4,7.2],[63,8.4],[69.2,8.4],[69.2,18.8],[46.6,18.8],[46.6,16],[45.4,15]],.6),z+.08,z+.3,steel,{fill:satin})
   disk(51,12.2,z+.34,.7,ink,undefined,edge,.08);patch(58.3,10.4,60.5,14.2,z+.34,'#d3d5d8',alloy,1,edge,.1);patch(62.4,9.6,66.6,14.6,z+.34,'#7f9cc0','#93b0d2',.7,edge,.1);matrix(50,14,z+.34,.38,'#8b8e92')
   for(const [x,y] of [[15.8,5.7],[28.8,6.2],[45.9,5.3],[69.6,6.2],[44.2,15]])if(x>35)screw(x,y,z+.12,.95)
   // Cables. The white tape holds the wide one on its socket.
   for(const p of [[46.3,56.3,58.7,58.6]])plate(box(...p,.4),z-.44,top-.12,steel,{fill:satin})
   strap([[46.4,55.4],[58.4,55.4],[58.4,60],[65.2,66],[65.2,140.4],[53,140.4],[53,66],[46.4,60.6]],top-.04);arrow(58.8,77.4,.78);serial(56.6,96,top+.02,6,'#c9ced6')
   strap([[43,52],[58,52],[58,65],[52.4,66],[48.6,69.4],[42.2,78.6],[41,82],[41,110.6],[42.8,115.8],[42.8,152.4],[36,152.4],[34.6,144],[33.6,137],[29.2,129.4],[28.6,82],[27.9,82],[27.9,137],[25.8,142.4],[25.8,147.6],[16.2,147.6],[16.2,102.5],[17.4,89],[17.6,79.4],[25,69],[30.4,64.4],[42,64.4]],top+.03)
   plate(soft([[43.6,41],[56,41],[56,52.4],[58.6,53.4],[58.6,64.6],[42,64.6],[42.4,53.4],[43.6,52.4]],.6),top+.04,top+.09,'#eceef0',{fill:'#f3f4f5',line:'#a9adb3'})
   wire(copper,.44,[52.6,53.4,top+.16],[52.6,57.8,top+.16],[45.7,65.4,top+.16],[36,71.7,top+.16],[31.2,76.4,top+.16],[29.8,80,top+.16],[29.8,129,top+.16],[34.4,137,top+.16],[35.2,144.4,top+.16],[39.6,151.6,top+.16])
   arrow(36.4,72.6,1.1);for(let i=0;i<7;i++)fleck(36,88.6+i*5.95,top+.12,4,4.2,bright);serial(20,98,top+.12,6,'#c9ced6')
   patch(16.3,145,25.9,148.8,top+.08,'#3f7d5c',undefined,.3,edge,.1);patch(36,150.4,42.9,154,top+.08,'#2a2d33',alloy,.4,edge,.1)
  },
  over(){
   // The narrow cable lies above all others, along the left side.
   ribbon([[34,49.9,4.6],[29,49.9,4.8],[25.8,52,5],[23.6,56.4,5],[12.6,68.6,5.2],[12.2,72,5],[12.2,146.6,5],[13.8,150.4,5],[19.6,152.1,4.8]],top+.2,copper,'#eebd7c')
   for(const [x,y,X,Y] of [[32.4,47.3,37,52.3],[18.8,149.6,24,154.7]])patch(x,y,X,Y,top+.26,'#d8904a',gold,.8,'#7d4a1e',.12)
  },
  usb(){
   const z=deck-.18,y0=z-.3
   plate(soft([[10,142.4],[31.2,142.4],[32.3,144.5],[32.3,150.6],[47,150.8],[48.3,152.5],[48.3,157],[46.8,158.4],[33.4,158.5],[32.8,159.4],[17.2,159.4],[17,157.9],[7.5,157.9],[7.3,154.3],[4.4,153.8],[4.4,147.4],[8.5,147.3],[8.6,143.2]],.8),bed+.38,y0,teal,{fill:tide})
   for(const [x,y,X,Y] of [[15.6,145.4,25.1,147.8],[18.5,150.2,23.4,152.6],[35.8,151.2,42.9,153.3]]){patch(x,y,X,Y,y0+.06,'#c9a35a',gold,.3,edge,.08);patch(x+.7,y+.6,X-.7,Y-.6,y0+.09,'#5d5648',undefined,.2)}
   chip(10.7,147.2,14,150.2,y0+.06);chip(20.6,154.8,22.4,157,y0+.06);chip(25.2,155.2,26.6,157,y0+.06);patch(30.1,154.8,32.9,158.2,y0+.08,'#8d877f',undefined,.2,edge,.08)
   patch(27.4,145.2,28.8,147.2,y0+.08,'#d6d8da',alloy,.2,edge,.08);for(const x of [25.1,27])patch(x,149.4,x+1.4,151.6,y0+.08,'#d9c08a',gold,.2)
   for(const x of [18.2,22,25.8])patch(x,158.2,x+3.2,159.2,y0+.1,'#d9c08a',gold,.4);patch(10.1,157,13.4,157.8,y0+.1,'#d9c08a',gold,.3)
   for(const [x,y] of [[32.6,152.5],[45.9,152.5]])screw(x,y,y0+.1,1.4);for(const [x,y] of [[30.8,149.6],[11,154]])disk(x,y,y0+.1,1,ink,undefined,'#b08a4a',.4,16)
   slab(mid-4.4,h-8.4,mid+4.6,h-2.1,bed+.3,z,.74,steel,satin)
   port(mid,h-2.04,(d+.7)/2,9.04,3.01,1.46,ink,steel);port(mid,h-2.01,(d+.7)/2,6.6,.78,.3,steel)
   // The loudspeaker at the lower right. Its black carrier, which hides the board, is left out.
   plate(soft([[50.4,150],[67.4,150],[67.4,158.2],[49,158.2],[49,154.8],[50.4,154.4]],.7),bed+.38,z+.12,steel,{fill:satin});for(const x of [52.8,55,59.4,61.6])patch(x,150.8,x+.7,154.6,z+.15,'#f1f3f4',undefined,.3,edge,.06)
  },
  eye(){disk(mid,layout.eye,1.39,1.9,'#0a0c12',lens);slab(...layout.front,1.42,deck-.5,.9,ink,black)},
  camera(){
   // Three pale frames hook into each other: the wide pair, the three times and the long five times module.
   const z=deck-.06
   plate(soft([[14,4],[18.4,4],[19.2,7.2],[22.2,8.2],[22.4,9.8],[21.2,10],[21,21.4],[25.4,22.8],[25.6,26.5],[39.2,26.7],[39.2,39.6],[35.9,39.8],[35.9,43.6],[34.3,45],[29.8,45.2],[29.8,60.4],[25.4,60.8],[7,60.8],[6,59.6],[6,53],[4.7,50],[4.7,47.6],[3.4,45.6],[3.4,43],[4.1,41.6],[3.9,19.4],[5.4,15.4],[5.5,10.6],[6.9,10.2],[7,8],[13,7.6]],.6),bed+.39,z-.5,'#c9beb2',{fill:ramp('ph-bracket','#ddd3c8','#bdb1a4','#d6cbbf')})
   wire('#8f8478',.13,[5.2,42.6,z-.47],[25.4,42.6,z-.47],[25.4,27,z-.47]);wire('#8f8478',.13,[26.2,42.6,z-.47],[35.8,42.6,z-.47])
   for(const [x,y,X,Y] of layout.blocks){plate(box(x,y,X,Y,.8),z-.5,z,steel,{fill:satin});patch(x+1.7,y+1.7,Math.min(X,x+19)-1.7,Y-1.7,z+.05,ink,black,3)}
   patch(20.2,48.4,24,54.2,z+.07,ink,black,.3);plate(box(25.3,43.4,29.4,59.2,.4),z-.5,z-.04,'#33353c',{fill:black});wire('#8d9096',.16,[27.6,43.8,z],[27.6,58.6,z])
   for(const [x,y] of [[16.2,5.9],[5.3,45.5],[33.4,42.4]])screw(x,y,z-.42,.95);disk(6.3,20.3,z-.44,1.2,ink,undefined,edge,.2)
   for(const [i,[x,y]] of lenses.entries())tube(x,y,z+.05,d+.03,[5,6.6,6,3.8][i],ink,black,black)
  },
  sheet(){
   // Charging coil, near field antenna and shielding in one black sheet. It leaves the cable at the left free.
   const z=d-1.09
   for(const p of [[[43.7,24.4],[50.2,24.4],[50.2,26.8],[46.2,26.8],[46.2,40.2],[43.7,40.2]],[[64,23],[69.6,23],[69.6,30.6],[70.4,33.6],[66,34.4],[64,30]]])plate(soft(p,.5),z-.1,z-.05,steel,{fill:satin})
   plate(soft([[50.2,10.3],[62,10.3],[62.6,14.6],[64.2,16.1],[64.5,29.5],[65.2,33.4],[66.6,34.6],[68.3,35.5],[68.6,51],[69.4,53.2],[73.4,53.6],[73.4,77.8],[66.4,78],[66.4,100.4],[73.5,101],[73.4,125.4],[66.4,126],[66.2,142],[63,143.2],[62.8,148.8],[34.7,148.8],[31.7,146.6],[16,146],[15.3,141.5],[15.3,72.6],[27,61.2],[33.4,60.9],[34.3,59.6],[34.3,56.2],[33,54.9],[33,46.7],[36.9,45.4],[37.6,41.1],[39.6,40.3],[39.6,27.9],[43.6,27.9],[43.6,40.4],[46,40.4],[46,27.1],[49.8,26.5]],.7),z,z+.05,'#26282d',{fill:black,line:'#565b64',holes:[box(66.4,57.5,68.3,66.1,.9)]})
   patch(56.7,69.3,61.7,72.6,z+.08,'#c9a55c',gold,1.5,'#8a6a2c',.1)
  }
 }
}
