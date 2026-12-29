// Apple Mac Studio (2026, M5 Max). Upright, in millimetres: x to the right,
// y to the front, z up. Places and outlines were measured on Apple's service
// photos of this model and on a published teardown. Heights inside the housing
// and everything below the heat spreader of the chip are illustrative.
import {orthographic} from './orthographic.mjs'
export function studio(keys){
 const {surface,frames,shapes,rows,defs,color,ramp,alloy,gold,steel,brass,piece,face,wire,block,circle}=orthographic(0)
 // Several drawn pieces may belong to one entry. A bundled piece takes the
 // offset of the neighbour that it is fixed to, so the two move as one.
 const part=(n,offset,draw)=>piece(keys[n],offset,draw)
 const ink='#25292f',pcb='#2f333b',slate='#3b4048',coal='#30343b',edge='#717c88',copper='#c98b5a',white='#dfe4e8'
 const top=ramp('studio-lid','#c8cdd2','#eef1f2','#d8dce0','#c3c8cc')
 const black=ramp('black','#3a3f47','#565c66','#3d424a','#474d56')
 const matte=ramp('studio-matte','#41464e','#4e545d','#3c4149','#444a53')
 const nickel=ramp('studio-nickel','#c9ced3','#f1f3f4','#d3d8dc','#e6e9ec')
 const orange=ramp('studio-copper','#a8693c','#edb58a','#c98b5a','#d79c6d')

 // Paint what is farther from the eye first. The eye looks along (-1,-1,-1).
 const later=(a,b)=>[0,1,2].some(i=>a.box[i+3]<=b.box[i]+1e-6)&&![0,1,2].some(i=>b.box[i+3]<=a.box[i]+1e-6)
 function arrange(items){
  const left=items.flat(9)
  while(left.length){
   const i=left.findIndex(a=>!left.some(b=>b!==a&&later(b,a)))
   left.splice(Math.max(0,i),1)[0].draw()
  }
 }
 const item=(x,y,z,w,d,h,draw)=>({box:[x-w/2,y-d/2,z,x+w/2,y+d/2,z+h],draw})
 const box=(x,y,z,w,d,h,col,fill,after)=>item(x,y,z,w,d,h,()=>{block(x,y,z,w,d,h,col,fill);after?.(z+h)})
 // A shield can: a metal wall and a black film on top.
 const can=(x,y,z,w,d,h=2.6)=>item(x,y,z,w,d,h,()=>{
  block(x,y,z,w,d,h-.4,'#a9b0b7');block(x,y,z+h-.4,w-.7,d-.7,.4,'#444952',matte)
 })
 const plate=(x,y,z,w,d,col,fill=col,line='none',weight=0)=>face([[x-w/2,y-d/2,z],[x+w/2,y-d/2,z],[x+w/2,y+d/2,z],[x-w/2,y+d/2,z]],col,fill,line,weight)
 const shade=(nx,ny)=>.73+.1*Math.cos(Math.atan2(ny,nx)-.3)
 // A plate or a body of any outline. Its top may be hollow at the edges, so the
 // turning model gets triangles and the print one clean surface.
 function prism(outline,z,h,col,fill=col,line='#495564',weight=.4){
  let area=0
  outline.forEach(([x,y],i)=>{const [u,v]=outline[(i+1)%outline.length];area+=x*v-u*y})
  const pts=area>0?outline:[...outline].reverse()
  const sides=pts.map((a,i)=>{
   const b=pts[(i+1)%pts.length],n=Math.hypot(b[0]-a[0],b[1]-a[1])||1
   return {a,b,nx:(b[1]-a[1])/n,ny:(a[0]-b[0])/n,far:a[0]+a[1]+b[0]+b[1]}
  }).sort((a,b)=>a.far-b.far)
  for(const {a,b,nx,ny} of sides){
   const paint=color(col,shade(nx,ny))
   face([[...a,z],[...b,z],[...b,z+h],[...a,z+h]],paint,paint,paint,.4,nx+ny>1e-6)
  }
  for(const tri of ears(pts)){
   face(tri.map(p=>[...p,z+h]),col,col,'none',0,false)
   face(tri.map(p=>[...p,z]),color(col,.6),undefined,'none',0,false)
  }
  surface(pts.map(p=>[...p,z+h]),fill,line,weight)
 }
 // A flat figure of any outline, for marks and labels.
 function figure(outline,z,col,fill=col,line='none',weight=0){
  let area=0
  outline.forEach(([x,y],i)=>{const [u,v]=outline[(i+1)%outline.length];area+=x*v-u*y})
  for(const tri of ears(area>0?outline:[...outline].reverse()))face(tri.map(p=>[...p,z]),col,col,'none',0,false)
  surface(outline.map(p=>[...p,z]),fill,line,weight)
 }
 function ears(outline){
  const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),out=[],p=[...outline]
  while(p.length>3){
   const i=p.findIndex((b,k)=>{
    const a=p[(k+p.length-1)%p.length],c=p[(k+1)%p.length]
    return cross(a,b,c)>1e-9&&!p.some(q=>q!==a&&q!==b&&q!==c&&cross(a,b,q)>=0&&cross(b,c,q)>=0&&cross(c,a,q)>=0)
   })
   const k=i<0?0:i
   out.push([p[(k+p.length-1)%p.length],p[k],p[(k+1)%p.length]]);p.splice(k,1)
  }
  return [...out,p]
 }
 const arc=(x,y,r,from,to,n)=>Array.from({length:n+1},(_,i)=>{const a=(from+(to-from)*i/n)*Math.PI/180;return [x+r*Math.cos(a),y+r*Math.sin(a)]})
 const rounded=(x,y,w,d,r,n=4)=>[[1,1,0],[-1,1,90],[-1,-1,180],[1,-1,270]].flatMap(([s,t,a])=>arc(x+s*(w/2-r),y+t*(d/2-r),r,a,a+90,n))
 const drum=(x,y,z,r,h,col,fill=col,n=20)=>prism(arc(x,y,r,0,360-360/n,n-1),z,h,col,fill,'#53616e',.35)
 const can2=(x,y,z,r,h,col,fill,n)=>item(x,y,z,2*r,2*r,h,()=>drum(x,y,z,r,h,col,fill,n))
 const dot=(x,y,z,r,col,line='none',n=10)=>face(circle(x,y,z,r,n),col,col,line,line==='none'?0:.25)
 const screw=(x,y,z,r=2.1,col=ink)=>{dot(x,y,z,r,col,'#8b949d',12);dot(x,y,z+.04,r*.42,'#0f1114','none',6)}
 // A cylinder that lies along y: the large capacitors of the power supply.
 const roll=(x,y,z,r,len,col)=>item(x,y,z,2*r,len,2*r,()=>{
  const n=16,at=(i,Y)=>[x+r*Math.cos(i*2*Math.PI/n),Y,z+r+r*Math.sin(i*2*Math.PI/n)]
  for(let i=0;i<n;i++){
   const a=(i+.5)*2*Math.PI/n,paint=color(col,.72+.5*Math.max(0,Math.sin(a))+.12*Math.cos(a))
   face([at(i,y-len/2),at(i+1,y-len/2),at(i+1,y+len/2),at(i,y+len/2)],paint,paint,paint,.1,Math.cos(a)+Math.sin(a)>0)
  }
  face(Array.from({length:n},(_,i)=>at(i,y+len/2)),color(col,.8),undefined,'#59616b',.3)
 })

 function contour(w,r,z){
  return Array.from({length:4},(_,i)=>Array.from({length:13},(_,j)=>{
   const a=(i+j/12)*Math.PI/2,t=w/2-r
   return [t*(i===0||i===3?1:-1)+Math.cos(a)*r,t*(i<2?1:-1)+Math.sin(a)*r,z]
  })).flat()
 }
 // Align the front, base and top to the 197 mm square. The sidewall
 // follows the visible half-contour from the left tangent to the right.
 const band=[[0,'#9ba3ab'],[.018,'#c1c7cd'],[.045,'#d4d9dd'],[.12,'#c6ccd1'],
  [.365,'#b6bdc3'],[.436,'#c0c6cc'],[.46,'#d5dbe0'],[.478,'#edf0f1'],
  [.496,'#c8cdd0'],[.53,'#9ea6ad'],[.558,'#949ca4'],[.918,'#aab2b8'],
  [.969,'#b5bdc4'],[.988,'#c8cdd1'],[1,'#a8b0b7']]
 defs.push('<linearGradient id="studio-side">'+band.map(([offset,tone])=>'<stop offset="'+offset+'" stop-color="'+tone+'"/>').join('')+'</linearGradient>')
 function cover(w,r,z,h,base,fill){
  const a=contour(w,r,z),b=contour(w,r,z+h)
  for(let i=0;i<a.length;i++){
   const j=(i+1)%a.length,theta=(i/13+.5/13)*Math.PI/2
   const flat=i%13===12,d=flat?(i<13?.95:.76):.85+.104*Math.sin(theta-.7)+.09*Math.sin(3*theta)
   const col=color(base,d)
   face([a[i],a[j],b[j],b[i]],col,col,col,0,false)
  }
  const front=arr=>arr.slice(45).concat(arr.slice(0,20))
  surface([...front(a),...front(b).reverse()],'url(#studio-side)','#858d93',.28)
  if(h<10)face(a,color(base,.9),undefined,undefined,0,false)
  face(b,base,fill,'#939ca5',.36)
 }
 function ring(radius,z,thickness,paint){
  const a=circle(0,0,z,radius,96),b=circle(0,0,z,radius-thickness,96)
  for(let i=0;i<96;i++){const j=(i+1)%96;face([a[i],a[j],b[j],b[i]],paint,paint,paint,.22)}
 }
 function port(x,y,z,w,h,r){
  const p=[]
  for(let i=0;i<4;i++)for(let j=0;j<=5;j++){
   const a=(i+j/5)*Math.PI/2
   p.push([x+(w/2-r)*(i===0||i===3?1:-1)+r*Math.cos(a),y,z+(h/2-r)*(i<2?1:-1)+r*Math.sin(a)])
  }
  face(p,ink,'#1d2126','#9ea4aa',.4,y>0)
  if(y<0)return
  if(h>w)wire('#696f76',.34,[x,y+.16,z-h*.32],[x,y+.16,z+h*.32])
  else wire('#656970',.29,[x-w*.34,y+.16,z],[x+w*.34,y+.16,z])
 }
 // Apple's mark, seen from the front, as smooth curves in a square of 24 units.
 const fruit=[[12.152,6.896],[11.204,6.896,9.737,5.818,8.192,5.856],[6.152,5.883,4.282,7.039,3.231,8.87],[1.114,12.545,2.685,17.973,4.75,20.96],[5.763,22.414,6.958,24.05,8.542,23.999],
  [10.062,23.934,10.632,23.012,12.477,23.012],[14.308,23.012,14.827,23.999,16.437,23.96],[18.074,23.934,19.113,22.48,20.113,21.012],[21.269,19.324,21.749,17.687,21.775,17.597],
  [21.736,17.584,18.593,16.376,18.555,12.74],[18.529,9.7,21.035,8.246,21.152,8.181],[19.723,6.091,17.529,5.857,16.762,5.805],[14.762,5.649,13.087,6.895,12.152,6.895]]
 const leaf=[[15.53,3.83],[16.373,2.818,16.93,1.403,16.775,0],[15.568,.052,14.113,.805,13.243,1.818],[12.463,2.714,11.789,4.156,11.97,5.532],[13.308,5.636,14.685,4.844,15.529,3.831]]
 const curve=list=>list.flatMap((c,i)=>{
  if(!i)return []
  const [x0,y0]=list[i-1].slice(-2),[x1,y1,x2,y2,x3,y3]=c
  return Array.from({length:7},(_,k)=>{const t=k/7,u=1-t;return [u*u*u*x0+3*u*u*t*x1+3*u*t*t*x2+t*t*t*x3,u*u*u*y0+3*u*u*t*y1+3*u*t*t*y2+t*t*t*y3]})
 })
 const mark=(x,y,z,k,paint)=>{for(const list of [fruit,leaf])figure(curve(list).map(([u,v])=>[x+k*1.6*(u-12),y+k*1.6*(v-12.6)]),z,ink,paint,ink,.2*k)}
 // How far the back wall stands from the middle, also where its corners bend.
 const wall=x=>Math.abs(x)<=76.5?98.5:76.5+Math.sqrt(Math.max(0,484-(Math.abs(x)-76.5)**2))
 // Where each layer goes when the machine is taken apart.
 const lid=[0,0,-168],supply=[0,0,-122],frame=[0,0,-70],board=[0,0,0],chip=[-200,14,-20],flash=[108,-8,18]
 const thermal=[0,0,78],blower=[0,0,166]

 // ---------------------------------------------------------------- bottom cover
 // From below: a silver disc, the black foot around it, and a slope with the holes
 // that let the air in. The plate closes the housing.
 part(1,lid,()=>ring(76,-.7,7,ink))
 part(2,lid,()=>ring(74,-.35,4,'#a7b1bb'))
 part(3,lid,()=>{
  const silver='#c8cdd0',low=circle(0,0,0,77,96),high=circle(0,0,5.9,91,96)
  face(low,silver,undefined,undefined,0,false)
  for(let i=0;i<96;i++){const j=(i+1)%96,a=(i+.5)*Math.PI/48;face([low[i],low[j],high[j],high[i]],color(silver,.86+.08*Math.cos(a-.4)),undefined,'none',0,false)}
  for(const r of [79.4,82.4,85.4,88.4])for(let i=0;i<132;i++){
   const a=(i+(r*10|0)%2*.5)*Math.PI/66,z=(r-77)*5.9/14-.12
   face(Array.from({length:6},(_,k)=>{const t=k*Math.PI/3,R=r+.95*Math.cos(t);return [R*Math.cos(a)-.95*Math.sin(t)*Math.sin(a),R*Math.sin(a)+.95*Math.sin(t)*Math.cos(a),z+.95*Math.cos(t)*5.9/14]}),ink,undefined,'none',0,false)
  }
  cover(194,21.5,5.9,1.3,silver,top)
  for(const r of [78,81,84,87])for(let i=0;i<136;i++){
   const a=(i+r%2*.5)*Math.PI/68
   dot(Math.cos(a)*r,Math.sin(a)*r,7.24,1,ink,'none',6)
  }
  prism(arc(0,0,74,0,355,71),7.2,.4,silver,top)
 })

 // ---------------------------------------------------------------- power supply
 // The insulating plate faces the bottom cover, the parts stand towards the board.
 part(4,supply,()=>{
  const notch=a=>[...arc(0,0,76,a+3,a+87,18),...arc(76*Math.cos((a+90)*Math.PI/180),76*Math.sin((a+90)*Math.PI/180),4,a+4,a-184,6)]
  prism(arc(0,0,76,0,355,71),8.4,1.4,ink)
  prism([0,90,180,270].flatMap(notch),9.8,1.6,pcb,ramp('studio-psu','#343943','#3f4550','#2f343d','#383d47'))
  const z=11.4,wound=(x,y,w,d,h)=>[box(x,y,z,w,d,h,'#363b43',black),box(x-w/2-1.2,y,z,2.2,d*.5,h*.6,copper,orange),box(x+w/2+1.2,y,z,2.2,d*.5,h*.6,copper,orange)]
  for(let i=0;i<70;i++){
   const a=i*2.4,r=70-(i*7)%24,x=r*Math.cos(a),y=r*Math.sin(a)
   if(Math.abs(x)>8&&Math.abs(y)>8)plate(x,y,z+.04,i%3?1.9:3.2,i%3?1.1:2,i%4?'#c9ae83':'#8d959e')
  }
  arrange([
   roll(0,-22,z,8.6,41,'#454a53'),roll(0,27,z,8.6,41,'#454a53'),
   item(-41,-36,z,21,21,11,()=>{
    drum(-41,-36,z,10.6,3,ink);drum(-41,-36,z+3,10,7,'#c07b45',orange,28)
    for(let i=0;i<28;i++){const a=i*Math.PI/14;wire('#8f5429',.22,[-41+4.4*Math.cos(a),-36+4.4*Math.sin(a),z+10.1],[-41+9.8*Math.cos(a),-36+9.8*Math.sin(a),z+10.1])}
    dot(-41,-36,z+10.15,4.3,'#1b1e23','none',18)
   }),
   box(-38,-55,z,18,10,11,'#b9c0c7',alloy),box(-20,-54,z,12,13,13,'#2b2f36',black),
   wound(36,-54,26,18,17),box(35,-31,z,30,18,14,'#363b43',black),box(38,0,z,38,29,16,'#343941',matte,t=>{for(let i=-15;i<=15;i+=3)plate(38+i,0,t+.03,1.1,27,'#555c66')}),
   box(30,24,z,16,13,12,'#3a3f47',black),box(49,24,z,13,13,12,'#3a3f47',black),
   [35.4,42.2].flatMap(y=>[21,28.4,35.8,43.2,50.6].map(x=>can2(x,y,z,3.2,9,'#9aa2aa',nickel,14))),
   wound(-57,15,20,26,16),wound(-27,-9,32,11,13),box(-24,11,z,22,15,11,'#3a3f47',black),box(-25,28,z,22,10,10,'#3a3f47',black),wound(-27,48,22,22,16),
   [[-56,38],[-62,32],[-47,44]].map(([x,y])=>can2(x,y,z,3,8,'#3f444c','#5d646d',14)),
   box(14,-66,z,4,11,9,ink),
   [[25,57],[37,51]].map(([x,y])=>item(x,y,z,9,9,2,()=>{drum(x,y,z,4.6,1.6,brass,gold,20);dot(x,y,z+1.65,1.8,'#6d4a17','none',12)}))
  ])
 })
 part(5,supply,()=>prism(rounded(31,55,21,12,4),7.7,.6,'#5b626c',matte,'#8d959e',.35))

 // ------------------------------------------------------- inner frame and plate
 part(6,frame,()=>{
  const z=12,col='#43484f'
  arrange([
   ...[-1,1].flatMap(s=>[
    item(0,s*89,z,170,8,5,()=>{block(0,s*89,z,170,8,5,col,matte);for(const x of [-60,-34,34,60])plate(x,s*89,z+5.04,20,2.4,'#23262b')}),
    item(s*89,0,z,8,170,5,()=>{block(s*89,0,z,8,170,5,col,matte);for(const y of [-60,-34,34,60])plate(s*89,y,z+5.04,2.4,20,'#23262b')})]),
   ...[[1,1],[1,-1],[-1,1],[-1,-1]].map(([s,t])=>item(s*83,t*83,z,15,15,5,()=>{prism(rounded(s*83,t*83,15,15,6),z,5,col,matte);screw(s*85,t*85,z+5.06,2.3,'#1c1f24')})),
   ...[[0,1],[0,-1],[1,0],[-1,0]].map(([u,v])=>item(u*80,v*80,z+5,u?20:9,v?20:9,12,()=>{
    for(const r of [76,83])drum(u*r,v*r,z-.5,2.7,5.5,'#c3c9cf',nickel,14);block(u*80,v*80,z+5,u?20:9,v?20:9,3,col,matte);if(v>=0)block(u*70,v*70,z+8,u?4:9,v?4:9,11.4,col,matte);screw(u*83,v*83,z+8.06,1.7,'#1c1f24')
   }))
  ])
 })
 // The plate leaves the mains socket, the storage and the speaker free.
 part(7,frame,()=>{
  const outline=[...arc(0,0,73,-15,30,9),[63.2,37.5],[5.5,37.5],[5.5,68],...arc(0,0,73,90,205,22),[-57,-31],[-49,-38],[-43,-59],...arc(0,0,73,236,254,4),[-20,-51],[18,-51],...arc(0,0,73,286,338,10)]
  prism(outline,31.4,1.1,'#4a4f57',matte)
  surface(rounded(0,0,72,64,12).map(p=>[...p,32.55]),'none','#6b727b',.7)
  surface(rounded(0,0,69,61,11).map(p=>[...p,32.55]),'none','#30343a',.5)
 })

 // ------------------------------------------------------------------- antennas
 // The gold strip that radiates looks down, through the gap around the bottom cover.
 for(const [n,x,y,dx,dy] of [[37,-94.6,-46,-46,-14],[9,46,94.6,14,46],[8,94.6,-46,46,-14]]){
  part(n,[dx,dy,-40],()=>{
   const front=n===9,w=front?72:4.6,d=front?4.6:72
   plate(x,y,19.95,front?66:2.4,front?2.4:66,brass,gold)
   block(x,y,20,w,d,4,'#3b3f46',black);block(x,y,24,front?w-4:3.4,front?3.4:d-4,11,'#b9c0c7',nickel)
   for(const t of [-24,0,24])if(front||x>0)face(front?circle(x+t,30,0,1.6,12).map(([a,b])=>[a,y+1.75,b]):circle(y+t,30,0,1.6,12).map(([a,b])=>[x+1.75,a,b]),'#6b727b','#7b838c','#59616b',.2)
   wire(ink,.7,front?[x-34,y-2,30]:[x*.98,y+34,30],front?[x-46,y-9,31]:[x*.93,y+44,31],front?[x-52,y-20,32]:[x*.86,y+50,32])
  })
 }

 // ------------------------------------------- parts below the board, seated on it
 part(34,frame,()=>{
  prism([...rounded(-72,-57,29,41,3)],25,13.4,'#363a42',matte);for(const [x,y] of [[-61,-74],[-83,-40]])screw(x,y,38.5,1.8,'#a7afb7')
 })
 const cell=[0,0,-56]
 part(40,cell,()=>drum(-64.6,-45.7,36.2,8,3,steel,alloy,28))
 part(35,cell,()=>{drum(-64.6,-45.7,35.2,9.4,1,ink,black,28)})
 part(30,supply,()=>{
  for(const [x,y] of [[23.5,61],[37,57]])drum(x,y,24,4.7,2.2,'#c3c9cf',nickel,20)
  block(30,60,20,5,5,14,ink);for(const [x,y] of [[21.5,70.6],[35,70.6]])drum(x,y,33,4.7,2.2,'#c3c9cf',nickel,20)
 })
 part(33,supply,()=>{wire(ink,1.5,[14,-66,22],[13,-44,27],[12,-20,30]);block(12,-17,28,8,6,5,ink)})
 // Below the board: the plate that presses the chip up, and the bracket with four
 // arms that the thermal module is screwed to through the board.
 part('clamp',[0,0,-34],()=>{
  for(const [u,v] of [[1,1],[1,-1],[-1,1],[-1,-1]]){const n=Math.hypot(27,12),a=12/n*3,b=27/n*3;prism([[u*17+a,v*13-b*u*v],[u*44+a,v*25-b*u*v],[u*44-a,v*25+b*u*v],[u*17-a,v*13+b*u*v]],34.6,1.2,'#3b4048',matte)}
  for(const [u,v] of [[1,1],[1,-1],[-1,1],[-1,-1]]){drum(u*44,v*25,34.2,5,1.9,'#3b4048',matte,18);drum(u*44,v*25,36.1,3,3.2,'#c3c9cf',nickel,16)}
  prism(rounded(0,0,38,30,4),34.6,1.2,'#3b4048',matte)
  prism(rounded(0,0,38,59,3),37.4,1.2,'#b4bbc2',nickel)
  for(const u of [-1,1]){prism(rounded(u*21.5,0,12,44,3),37.4,1.2,'#b4bbc2',nickel);plate(u*22.6,0,38.65,5,22,ink,matte);for(const v of [-17,17])screw(u*23.5,v,38.7,1.9)}
  plate(0,0,38.66,33,36,ink,matte);for(const v of [-24,24])plate(0,v,38.66,33,7,ink,matte)
 })

 // ----------------------------------------------------------------- logic board
 const outline=[[34,-76],[34,-85.5],[84,-85.5],[84.8,-84],[84.8,75],[-45,75],[-45,82],[-69,82],[-69,75],[-84.8,75],[-84.8,-76]]
 part(36,board,()=>{
  const z=41
  // The lower side: sockets for storage and cables, cans, the four port chips.
  arrange([
   box(-47,60,34.6,9,29,4.9,white,nickel),box(43,62,34.6,5,29,4.9,ink),
   can(58,-71,36.9,45,12),can(0,-43,36.9,46,21),can(-41,-53,36.9,18,27),can(49,-1,36.9,32,32),can(-49,-1,36.9,32,32),can(62,27,36.9,23,24),can(0,52,36.9,24,24),
   [[71,-58],[56.5,-58],[43,-58],[78,-47]].map(([x,y])=>box(x,y,38.3,8.5,8.5,1.2,ink)),box(-64,62,38.3,9,9,1.2,ink)
  ])
  prism(outline,39.5,1.5,pcb,ramp('studio-board','#363b45','#404652','#2f343d','#383e48'))
  for(const [x,y] of [[-81,-60],[80,-60],[-81.5,57],[80,58],[-81.5,68],[80,68]]){dot(x,y,z+.03,3.3,brass,'#8d6323',18);dot(x,y,z+.06,1.6,'#c9d0d6','none',12)}
  for(const u of [-1,1])for(const v of [-1,1]){dot(u*44,v*25,z+.03,3.4,'#d3d9de','#717a84',16);dot(u*44,v*25,z+.06,2.5,'#1b1e23','none',14);dot(u*23.5,v*17,z+.03,1.9,'#d3d9de','#717a84',12);dot(u*23.5,v*17,z+.06,.8,'#1b1e23','none',8)}
  for(const [x,y] of [[22,69],[35,69]]){dot(x,y,z+.03,4,brass,'#8d6323',18);dot(x,y,z+.06,1.7,'#6d4a17','none',12)}
  surface(rounded(0,0,38,60,2,3).map(p=>[...p,z+.02]),'none','#5d6671',.35)
  for(let i=0;i<10;i++)for(let j=0;j<17;j++)if(i<3||i>6||j<5||j>11)plate(-15.3+i*3.4,-27.2+j*3.4,z+.03,1.2,1.2,'#a98a5c')
  // Small parts in rows where the photos show them.
  const rows=[[-78,-70,9,4],[-40,-68,7,3],[42,-80,11,5],[42,-66,9,3],[-60,-14,3,2],[30,40,5,4],[-34,62,3,4],[54,48,5,2],[-22,-24,2,5],[72,20,3,4],[-80,14,2,3],[4,-70,6,2]]
  for(const [x,y,n,m] of rows)for(let i=0;i<n;i++)for(let j=0;j<m;j++)if((i*7+j*5)%4)plate(x+i*3.3,y+j*3,z+.03,(i+j)%3?1.9:1.1,(i+j)%3?1:1.7,['#c9ae83','#939ba4','#b39a74','#6e7680'][(i+2*j)%4])
  arrange([
   can(0,-45,z,47,23),can(0,55,z,40,24),can(-47,0,z,38,40),can(48,0,z,39,40),can(-68,-34,z,24,22),can(-66,31.5,z,23,23),can(65,-32.5,z,22,22),can(65,32,z,24,23),
   box(76.5,4,z,12,15,1.8,'#b9c0c7',nickel),box(22,-63,z,11,11,1.3,ink,black),box(-49,54,z,4.5,20,3.6,ink),box(47,57,z,4.5,20,3.6,ink),
   [56,64,72].map(x=>box(x,-78,z,5,5,1.4,ink,black)),box(-30,-66,z,8,4,2,ink),box(-62,60,z,7,7,1.2,ink,black),
   [-79,-72].map(x=>box(x,-66,z,4.6,3,2,'#4a4f57','#5d646d'))
  ])
 })

 // -------------------------------------------------------------------- storage
 // One module of 512 GB: two flash chips below, a shield can above. The second
 // socket of the board stays empty.
 part(31,flash,()=>{
  // The film over the storage, with the three tabs that fold around its socket.
  prism([[43,47.5],[79,47.5],[79,76.5],[43,76.5],[43,73],[39,73],[39,66],[43,66],[43,58],[39,58],[39,51],[43,51]],34.4,.3,'#5b626c',matte,'#8d959e',.35)
  wire('#8d959e',.2,[46,50,34.75],[76,50,34.75],[76,74,34.75],[46,74,34.75],[46,50,34.75])
 })
 part(32,flash,()=>{
  const z=36.6,x=64
  arrange([72,61.5].map(X=>[box(X,69.5,z-1.3,8.7,12.3,1.3,'#b9c0c7',nickel),box(X,54,z-.5,8.7,12.3,.5,ink)]))
  prism([[x-20,48],[x-17,46.5],[x+20,46.5],[x+20,58.5],...arc(x+19,62,3.4,270,90,8),[x+20,65.5],[x+20,77.5],[x-17,77.5],[x-20,76]],z,1.1,pcb,ramp('studio-ssd','#363b45','#434955','#31363f','#3a404a'))
  prism([[x-26,49.5],[x-20,49.5],[x-20,74.5],[x-26,74.5],[x-26,69],[x-22.5,68.4],[x-22.5,66.8],[x-26,66.2]],z,1.1,pcb)
  for(let y=50.6;y<74;y+=1.25)if(Math.abs(y-67.6)>1.7)plate(x-24.3,y,z+1.14,3.2,.75,brass,gold)
  for(let i=0;i<7;i++){plate(x+15.6,49.5+i*1.9,z+1.14,1.8,1,'#c9ae83');plate(x+15.6,66.8+i*1.5,z+1.14,1.6,.9,'#939ba4')}
  arrange([box(x-4,62,z+1.1,30,25,1.4,'#b3bac1',nickel)])
  dot(x+17.5,49.2,z+1.14,1,brass,'none',8)
 })

 // ---------------------------------------------------------------------- ports
 // Use the very same openings on the service modules and on the metal
 // enclosure. A recessed connector ends just behind the 98.5 mm face.
 const usb=x=>[x,23,3.6,9,1.78],thunderbolt=x=>[x,28,3.6,9,1.75]
 const connectors=[
  // part, openings (x, z, width, height, radius)
  [14,[[-25,23,27.4,2.7,1.2]]],[15,[-66,-52].map(usb)],[18,[68,58,49,39].map(thunderbolt)],[19,[[22,28,14,11,1]]],
  [23,[[-6,30,10,10,4.96],[5,30,10,10,4.96],[0,22,10,10,4.96]]],
  [24,[[-22,28,5.4,13,1],[-35,28,5.4,13,1],[-52,28,15,5,1],[-68,28,4,4,2]]],[25,[[-83,28,8,8,4]]]
 ]
 const slots=Object.fromEntries(connectors),out=n=>[slots[n][0][0]*.35,(n===14||n===15?1:-1)*96,-34]
 const open=n=>{for(const [x,z,...profile] of slots[n])port(x,(n===14||n===15?1:-1)*98.35,z,...profile)}
 // A connector shell that ends at the wall. On the back the board of the port
 // stands behind it, so its far side is the one that shows.
 const shell=(x,z,w,h,depth,s,col='#aab1b8')=>box(x,s*(98.3-depth/2),z-h/2,w,depth,h,col,nickel)
 part(14,out(14),()=>{arrange([box(-25,82,18.6,31,30,1.2,pcb),box(-25,85,19.8,29,26,4.6,'#aab1b8',nickel),box(-25,69,19.8,12,3,2,ink)]);open(14)})
 part(15,out(15),()=>{arrange([box(-59,80,17.4,24,4,12,'#8d959e',alloy),...slots[15].map(([x,z])=>shell(x,z,6.4,12,18,1))]);open(15)})
 part(18,out(18),()=>{arrange([slots[18].map(([x,z])=>[shell(x,z,7,13,17,-1),item(x,-79.4,20,8,3,17,()=>{block(x,-79.4,20,8,3,17,'#8d959e',alloy);for(const h of [22.4,34.6]){const p=circle(x,h,0,1.5,12).map(([a,b])=>[a,-77.85,b]);face(p,'#d7dce0','#e6e9ec','#59616b',.25)}})])]);open(18)})
 part(19,out(19),()=>{arrange([shell(22,28,18,16,22,-1),item(22,-74.6,17.5,32,3,21,()=>{block(22,-74.6,17.5,32,3,21,pcb);for(const [u,h] of [[11,33],[18,33],[11,27],[18,27]])face([[u-2.6,-73,h-2.2],[u+2.6,-73,h-2.2],[u+2.6,-73,h+2.2],[u-2.6,-73,h+2.2]],ink,'#454b54','#59616b',.2)})]);open(19)})
 part(23,out(23),()=>{arrange([shell(0,27,27,23,34,-1)]);wire(ink,2.1,[2,-64,27],[5,-55,27],[10,-50,24]);block(12,-47,21,8,9,6,ink,black);open(23)})
 part(24,out(24),()=>{arrange([shell(-22,28,8.4,16,19,-1),shell(-35,28,8.4,16,19,-1),shell(-52,28,18,8,19,-1),shell(-68,28,8.4,9,19,-1),item(-45,-77.6,17,60,3,22,()=>{block(-45,-77.6,17,60,3,22,pcb);face([[-70,-76,20],[-23,-76,20],[-23,-76,36],[-70,-76,36]],'#4a4f57','#4a4f57','#6b727b',.3);wire('#c3c9cf',1.3,[-18.4,-76,28],[-18.4,-71,28])})]);open(24)})
 part(25,out(25),()=>{const p=(r,y)=>circle(-83,28,0,r,20).map(([a,b])=>[a,y,b]);for(let i=0;i<20;i++){const a=p(4.4,-96.8)[i],b=p(4.4,-96.8)[(i+1)%20];face([a,b,[b[0],-90,b[2]],[a[0],-90,a[2]]],'#aab1b8','#aab1b8','#aab1b8',.1,b[2]>a[2]||b[0]>a[0])}face(p(4.4,-90),'#b9c0c7',nickel,'#59616b',.3);wire(ink,.8,[-83,-90,28],[-82,-82,31],[-76,-76,33]);open(25)})
 // The brackets and flat cables that hold these ports to the board.
 for(const [n,host,x,y,w,d] of [[10,14,-25,62,18,4],[11,14,-25,54,18,4],[12,14,-25,58,9,14],[13,15,-59,68,16,4],[16,15,-59,74,20,3],[17,18,54,-72,40,4],[20,19,22,-64,16,4],[21,19,22,-68,10,8],[22,19,30,-71,10,3],[26,24,-36,-66,22,4],[27,24,-54,-70,9,9],[28,24,-30,-70,9,9],[29,24,-58,-64,20,4]]){
  const cable=[12,21,27,28].includes(n)
  part(n,out(host),()=>{
   block(x,y,cable?32:33,w,d,cable?.6:1.6,cable?ink:'#3b3f46',cable?'#3d424a':black)
   if(!cable&&n!==16&&n!==22)for(const s of [-1,1])dot(x+s*(w/2-1.8),y,34.65,1.1,'#c3c9cf','none',10)
  })
 }

 // ------------------------------------------------------------- chip and memory
 // Apple states two dies in one package. The heat spreader hides them, so their
 // outlines, and the places of the memory at both ends, are illustrative.
 part('chip',chip,()=>{
  prism(rounded(0,0,37,59,1.6,3),41,1.3,'#3b4038',ramp('studio-sub','#3c4a43','#4a5a51','#36433d','#425149'))
  for(let i=0;i<15;i++)for(const y of [-12.9,12.9])plate(-15.4+i*2.2,y,42.34,1.2,.8,i%3?'#c9ae83':'#939ba4')
  plate(9,-21,42.33,14.6,12.6,'#33403a','#33403a','#6f8279',.3)
  arrange([box(-9.2,0,42.3,12.4,22,1,'#59606f',ramp('studio-cpu','#5b6475','#8791a4','#5a6273','#737d90'),t=>{for(const [x,y,w,d] of [[-12,-7,5,6],[-6.4,-7,4.6,6],[-9.2,1.4,10.4,6.4],[-9.2,8.2,10.4,3.4]])plate(x,y,t+.03,w,d,'#6d7688','#7b8598','#4b5362',.18)}),
   box(7,0,42.3,18.6,22,1,'#4c5465',ramp('studio-gpu','#4c5568','#747f95','#4a5265','#626c80'),t=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++)plate(.2+i*4.5,-8.1+j*5.4,t+.03,3.8,4.6,'#5c6578','#68728a','#3e4555',.18)})])
 })
 // 460 of the full 614 GB/s: three of four places.
 part('memory',chip,()=>arrange([[-9,-21],[-9,21],[9,21]].map(([x,y])=>box(x,y,42.3,15,13,1.1,'#2d3138',ramp('studio-dram','#30343c','#454b55','#2c3037','#383d46'),t=>{plate(x-1.6,y-2.6,t+.03,8,.7,'#7d858e');plate(x-2.4,y-.6,t+.03,6.4,.7,'#7d858e');dot(x-6,y+4.8,t+.03,.7,'#7d858e','none',8)}))))
 part('spreader',[-200,14,30],()=>{
  prism(rounded(0,0,36.6,58.4,1.8,3),42.6,1.5,'#c3c9cf',nickel);mark(0,0,44.14,.27,ink)
  for(let i=0;i<4;i++)for(let j=0;j<4;j++)if((i*3+j*5)%4)plate(-1.8+i*1.2,21+j*1.2,44.14,1.05,1.05,'#6b727b')
 })

 // -------------------------------------------------------------- thermal module
 // A cast plate with a copper foot, and the stack of fins at the back wall.
 part('thermal',thermal,()=>{
  const z=45.4,t=3,cast='#474c55',rib=(x1,y1,x2,y2,w)=>{const n=Math.hypot(x2-x1,y2-y1),u=(y2-y1)/n*w/2,v=(x1-x2)/n*w/2;return [[x1+u,y1+v],[x2+u,y2+v],[x2-u,y2-v],[x1-u,y1-v]]}
  for(const v of [-23.5,23.5])block(0,v,44.2,37,11,1.2,'#a9b0b7',alloy)
  block(0,0,44.2,37,34,1.2,copper,orange)
  prism(rounded(0,-49,172,78,4),z,t,cast,matte)
  for(const [x,y] of [[-88,-58],[88,-58]])drum(x,y,z,5,3.4,'#c3c9cf',nickel,20)
  prism(rounded(0,0,100,66,8),z,t,cast,matte)
  for(const s of [-1,1])prism(rib(s*36,24,s*80,66,12),z,t,cast,matte)
  prism(rib(0,30,0,70,12),z,t,cast,matte)
  prism(rounded(0,70,168,9,3),z,t,cast,matte)
  for(const s of [-1,1]){prism(rib(s*81,-14,s*81,68,8),z,t,cast,matte);drum(s*86,70,z,5,3.4,'#c3c9cf',nickel,20)}
  for(const [x,y] of [[-44,-25],[44,-25],[-44,25],[44,25]])drum(x,y,z+t,3.4,1.6,'#c3c9cf',nickel,16)
  const back=-86,front=-39,low=z+t,high=89
  for(let i=0;i<88;i++)block(-82.7+i*1.9,(back+front)/2,low,.6,front-back,high-low,i%2?'#5a616b':'#68707b')
  for(const s of [-1,1])block(s*84.6,(back+front)/2,low,1.4,front-back,high-low,'#3f444c',matte)
  block(0,(back+front)/2-1,high,171,front-back+2,1,'#464b54',matte)
  prism(rounded(0,front+3,173,8.4,3),high+.4,1.4,'#57534c','#5f5a52')
 })

 // ------------------------------------------------------------------------ fan
 // One plastic body holds two blowers. Both push the air to the back.
 part(38,blower,()=>{
  const z=50.5,h=37.5,half=[...arc(48.5,42,42,176,-38,26),[77.4,9],[75.4,3],[76.6,-5],[81,-13],[86,-20],[86,-29]]
  const body=[...half,...half.map(([x,y])=>[-x,y]).reverse()]
  drum(0,69,z+20,5.4,14,'#363a42',black,16)
  // Two mouths blow into the fins at the back.
  for(const s of [-1,1]){
   const mouth=(x0,x1,z0,z1,y,col)=>face([[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]],col,undefined,'none',0,false)
   mouth(s*2,s*83,z+2.6,z+h-2.6,-29.05,'#0f1114');mouth(s*5,s*80,z+5,z+7,-29.1,'#2a2e34');mouth(s*5,s*80,z+h-7,z+h-5,-29.1,'#22252a')
   wire('#565c66',.35,[s*2,-29.2,z+2.6],[s*83,-29.2,z+2.6],[s*83,-29.2,z+h-2.6],[s*2,-29.2,z+h-2.6],[s*2,-29.2,z+2.6])
  }
  prism(body,z,h,'#41464f',ramp('studio-fan','#454a53','#5a606a','#40454d','#4c525b'),'#23262b',.5)
  // The seam between the two half shells, with its clips.
  const seam=half.slice(3,-1)
  wire('#23262b',.35,...seam.map(p=>[...p,z+17]))
  wire('#23262b',.35,...arc(-48.5,42,42.1,120,40,14).map(p=>[...p,z+17]))
  for(const [x,y] of [[73,76.6],[88,55],[24,76.6],[-30,80],[-66,80]])block(x,y,z+12.6,5,5,8.6,'#3a3f47',black)
  const t=z+h
  wire('#23262b',.6,[0,41,t+.1],[0,-28,t+.1])
  for(const s of [-1,1]){
   const x=s*48.5,y=42
   dot(x,y,t+.05,24.5,'#363b43','#5f6670',40);dot(x,y,t+.1,22.6,'#15171b','#23262b',40)
   for(let i=0;i<54;i++){
    const a=i*Math.PI/27,p=(r,d)=>[x+r*Math.cos(a+d),y+r*Math.sin(a+d),t+.16]
    face([p(18,0),p(22,.05),p(22,.09),p(18,.045)],'#646b76','#6c7480','none',0)
   }
   dot(x,y,t+.2,17.6,'#22252a','#30343b',36);dot(x,y,t+.26,10.4,'#3f444d','#59606a',28);dot(x-1.4,y-1.4,t+.3,6.4,'#4d535d','none',24)
  }
  // The same two inlets on the lower side, where three curved arms hold each hub.
  for(const s of [-1,1]){
   const x=s*48.5,y=42,under=(r,Z,col)=>face(circle(x,y,Z,r,32),col,undefined,'none',0,false)
   under(24,z-.05,'#363b43');under(21.5,z-.1,'#0f1114');under(9.5,z-.2,'#41464f')
   for(let k=0;k<3;k++){const p=(r,d)=>{const a=k*2*Math.PI/3+d*s;return [x+r*Math.cos(a),y+r*Math.sin(a),z-.15]};for(let q=0;q<4;q++){const r0=9+q*3.2,r1=r0+3.2;face([p(r0,q*.16),p(r1,(q+1)*.16),p(r1,(q+1)*.16+.24),p(r0,q*.16+.3)],'#41464f',undefined,'none',0,false)}}
  }
  // A small bridge between the two round bodies carries the front screw.
  block(0,69,t-6,27,9,3,'#30343b',black)
  for(const [x,y] of [[0,69],[76.5,3],[-76.5,3]]){drum(x,y,t-3,4.4,3.2,'#2b2f36',black,16);screw(x,y,t+.32,2.4,'#8f979f')}
 })

 // -------------------------------------------------------------------- housing
 part(39,[0,0,322],()=>{
  cover(197,22,7.5,87.5,'#c8cdd0',top)
  // The lip around the lower opening closes the narrow gap beside the bottom cover.
  const wide=contour(197,22,7.5),narrow=contour(186,17,7.5)
  wide.forEach((p,i)=>{const j=(i+1)%wide.length;face([p,wide[j],narrow[j],narrow[i]],'#565a5f',undefined,'none',0,false)})
  for(const [n,list] of connectors)for(const [x,z,...profile] of list)port(x,n===14||n===15?98.6:-wall(x)-.2,z,...profile)
  wire('#fffefa',1,[66,98.75,23],[66.1,98.75,23])
  // The rear perforations are also visible in a rotated view.
  for(let i=0;i<48;i++)for(let j=0;j<14;j++)
   face(circle(-89.3+i*3.8+(j%2)*1.9-.95,41+j*3.75,0,1.25,6).map(([x,z])=>[x,-wall(x)-.2,z]),ink,ink,'none',0,false)
  mark(0,0,95.1,1,black)
 })
 return {art:{alignedOrbit:true,together:true,apart:[keys.chip],frames,shapes,defs:defs.join('')},rows}
}
