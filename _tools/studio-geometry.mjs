// Apple Mac Studio (2025). Independent schematic elevations based on the
// service exploded view. All dimensions except the outside are illustrative.
import {orthographic} from './orthographic.mjs'
export function studio(keys){
 const {surface,frames,shapes,rows,defs,color,ramp,alloy,gold,ice,steel,silver,dark,brass,carbon,piece,face,wire,block,circle,barrel,bolts}=orthographic(0)
 // Several drawn pieces may belong to one entry. A bundled piece takes the
 // offset of the neighbour that it is fixed to, so the two move as one.
 const part=(n,offset,draw)=>piece(keys[n],offset,draw)
 const lid=[0,0,-116],supply=[0,0,-84],frame=[0,0,-45],board=[0,0,3],flash=[-71,67,9]
 const ink='#25292f',pcb='#353a40',edge='#717c88',pad='#d6b478',grey='#a7b1bb'
 const top=ramp('studio-lid','#c8cdd2','#eef1f2','#d8dce0','#c3c8cc')
 const black=ramp('black','#25282e','#525860','#292e33')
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
  if(h<10)face(a,edge,edge,edge,0,false)
  face(b,base,fill,'#939ca5',.36)
 }
 function ring(radius,z,thickness,shade){
  const a=circle(0,0,z,radius,96),b=circle(0,0,z,radius-thickness,96)
  for(let i=0;i<96;i++){const j=(i+1)%96;face([a[i],a[j],b[j],b[i]],shade,shade,shade,.22)}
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
 part(1,lid,()=>ring(74,-.7,6,ink))
 part(2,lid,()=>ring(73,-.35,4,grey))
 part(3,lid,()=>{
  barrel(0,0,0,81,6.1,carbon,87.5,black)
  const intake=(a,r,z)=>[r*Math.cos(a),r*Math.sin(a),z]
  for(let i=0;i<168;i++){
   const a=i*Math.PI/84
   for(const z of [1.55,3.2,4.85]){
    const pt=Array.from({length:7},(_,j)=>{
     const t=j*2*Math.PI/7,h=z+.67*Math.sin(t)
     return intake(a+(z===3.2?.0187:0)+.008*Math.cos(t),81.3+h*1.07,h)
    })
    face(pt,ink,ink,'none',0,i<63||i>=147)
   }
  }
  cover(195,22,6.1,1.4,grey,alloy)
  for(const r of [76,79,82,85])for(let i=0;i<136;i++){
   const a=(i+r%2*.5)*Math.PI/68
   face(circle(Math.cos(a)*r,Math.sin(a)*r,7.6,1,6),ink,ink,'none',0)
  }
  barrel(0,0,7.6,70,.4,grey)
 })
 part(4,supply,()=>{
  barrel(0,0,8,71,1,ink)
  for(let i=-3;i<=3;i++){
   const x=i*15
   for(let j=-2;j<=2;j++)if(Math.hypot(x,j*21)<57)block(x,j*21,9,12,17,7,(i+j)%2?ink:steel)
  }
  barrel(0,0,16,71,2,grey,71,alloy)
  for(const x of [-59,59])for(let y=-21;y<=21;y+=3)wire(carbon,.54,[x-3,y,18.1],[x+3,y,18.1])
  bolts(0,0,18.1,94,94)
 })
 part(5,supply,()=>block(70,5,6,7,25,14,ink))
 part(6,frame,()=>{
  for(const s of [-1,1]){
   block(0,s*86,19,168,7,5,grey,alloy)
   block(s*86,0,19,7,166,5,steel)
   for(const y of [-78,78])barrel(s*79,y,18,4,10,steel,4,alloy)
  }
 })
 part(7,frame,()=>{block(0,0,20,157,109,2,grey,alloy);bolts(0,0,22,144,98)})
 for(const [n,x,y,dx,dy] of [[8,-88,32,-54,8],[9,33,90,27,42],[37,87,-15,46,-15]]){
  part(n,[dx,dy,-20],()=>{
   const h=n===9
   block(x,y,27,h?46:4,h?4:45,7,ink)
   block(x,y,34,h?43:2,h?2:43,1,steel)
   wire(ink,.7,[x,y,29],[x*.65,y*.65,30],[x*.39,y*.64,32])
  })
 }
 part(30,supply,()=>{for(const x of [67,71])block(x,12,16,2,14,15,brass,gold)})
 part(33,supply,()=>wire(ink,1.4,[63,-18,12],[71,-22,17],[68,-24,33]))
 part(34,frame,()=>{block(66,57,23,33,24,8,ink);barrel(66,57,31,10,1,grey);barrel(66,57,32,8,1,ink)})
 part(36,board,()=>{
  block(0,0,32,162,154,2,pcb)
  for(let x=-74;x<=74;x+=12)for(let y=-66;y<=66;y+=14){
   if(Math.abs(x)<41&&Math.abs(y)<37)continue
   block(x,y,34,8,9,1.5,ink)
   for(const a of [-2,0,2])block(x+a,y+5.5,34,1.2,1.5,1,brass,gold)
  }
  bolts(0,0,34.2,86,70)
 })
 part(32,flash,()=>{
  block(-47,32,28,38,46,2,pcb)
  for(const x of [-55,-39])block(x,32,30,14,26,2,ink)
  for(let i=-15;i<=15;i+=1.6)block(-47+i,52,30,1,5,.3,pad)
 })
 part(31,flash,()=>block(-47,32,32,36,42,.35,carbon))
 part(40,board,()=>barrel(66,28,27,8,3.2,steel,8,alloy))
 part(35,board,()=>barrel(66,28,30.3,8.6,1.1,ink))
 // Use the very same openings on the service modules and on the metal
 // enclosure. A recessed connector ends just behind the 98.5 mm face.
 const usb=x=>[x,23,3.6,9,1.78],thunderbolt=x=>[x,28,3.6,9,1.75]
 const connectors=[
  // part, board centre, width, height, openings (x, z, width, height, radius)
  [14,-25,35,4,[[-25,23,27.4,2.7,1.2]]],
  [15,-59,28,11,[-66,-52].map(usb)],
  [18,53,42,10,[68,58,49,39].map(thunderbolt)],
  [19,22,18,14,[[22,28,14,11,1]]],
  [23,0,23,20,[[-6,30,10,10,4.96],[5,30,10,10,4.96],[0,22,10,10,4.96]]],
  [24,-44,56,15,[[-22,28,5.4,13,1],[-35,28,5.4,13,1],[-52,28,15,5,1],[-68,28,4,4,2]]],
  [25,-77,8.4,9,[[-77,28,8,8,4]]]
 ]
 for(const [n,x,w,h,slots] of connectors){
  const front=n===14||n===15,s=front?1:-1,z=(front?23:n===23?26:28)-h/2
  const depth=20,lip=n===25?97.8:98.3,y=s*(lip-depth/2)
  part(n,[x*.5,s*110,1],()=>{
   block(x,y,z-2,w,depth,2,pcb)
   block(x,y,z,w,depth,h,steel,alloy)
   for(const [cx,cz,...profile] of slots)port(cx,s*(lip+.05),cz,...profile)
  })
 }
 for(const [n,x,y] of [[10,-25,76],[11,-25,55],[12,-25,65],[13,-59,70],[16,-59,88],[17,50,-70],[20,9,-74],[21,9,-64],[22,9,-54],[26,-44,-76],[27,-55,-64],[28,-34,-64],[29,-44,-54]]){
  const cable=[12,21,27,28].includes(n)
  part(n,board,()=>{
   const base=n===16?28.5:34
   block(x,y,base,cable?9:17,cable?22:6,1,cable?ink:steel,cable?black:alloy)
   if(cable)for(let i=-3;i<=3;i++)block(x+i,y+9,35,.48,3,.23,brass)
   else bolts(x,y,base+1.2,13,3)
  })
 }
 // The processor and its memory share one package. The base configuration
 // (14-core CPU, 36 GB) carries three memory chips; the fourth place is empty.
 // They come after the connectors: once raised, they stand in front of them.
 part('chip',[0,0,20],()=>{
  block(0,0,34,76,63,2,'#375850');block(0,0,36,46,45,3,steel,alloy)
  block(31,11,36,12,20,.3,'#2d4a43')
 })
 part('memory',[0,0,20],()=>{for(const [x,y] of [[-31,-11],[-31,11],[31,-11]])block(x,y,36,12,20,2,'#4b545f')})
 // Apple names an aluminium chassis for the thermal module of this model.
 part('thermal',[0,0,126],()=>{
  block(0,0,39,50,48,1.2,edge,alloy)
  for(const x of [-36,36]){
   block(x,-13,40.2,69,103,1.8,grey,alloy)
   for(let j=-32;j<=32;j+=2)block(x+j,-13,42,.8,102,13,grey)
  }
 })
 part(38,[0,0,206],()=>{
  block(0,-62,55,154,41,28,ink)
  for(let j=-74;j<=74;j+=2)block(j,-82,56,.6,3,26,edge)
  for(const x of [-39,39]){
   barrel(x,5,55,38,24,ink)
   barrel(x,5,79,37,2,carbon)
   barrel(x,5,81,30,1,ink)
   const p=(a,r)=>[x+Math.cos(a)*r,5+Math.sin(a)*r,83]
   for(let i=0;i<44;i++){
    const a=i*Math.PI/22
    face([p(a,14),p(a+.32,29),p(a+.36,29),p(a+.06,14)],edge,edge,carbon,.21)
   }
   barrel(x,5,82,14,3,ink,13,black)
   barrel(x,5,85,3,.45,steel)
  }
 })
 part(39,[0,0,432],()=>{
  cover(197,22,7.5,87.5,'#c8cdd0',top)
  for(const [n,,,,slots] of connectors){
   const y=n===14||n===15?98.6:-98.7
   for(const [x,z,...profile] of slots)port(x,y,z,...profile)
  }
  wire('#fffefa',1,[66,98.75,23],[66.1,98.75,23])
  // The rear perforations are also visible in a rotated view.
  for(let i=-74;i<=74;i+=3.8)for(let j=49;j<=89;j+=3.8){
   const a=i+(Math.floor(j/3.8)%2)*1.9
   face(circle(a,j,0,1.25,6).map(([x,z])=>[x,-98.7,z]),carbon,carbon,'none',0,false)
  }
  // Inlaid mark, oriented toward the front connector row.
  const mark=pts=>face(pts.map(([x,y])=>[x+1,y+2.5,95.1]),ink,black,ink,.35)
  mark([[0,-10],[7,-12],[12,-11],[15,-8],[12,-6],[10,-2],[11,3],[15,6],[12,12],[8,16],[5,16],[0,14],[-6,16],[-10,15],[-14,9],[-17,2],[-17,-5],[-14,-10],[-8,-12]])
  mark([[0,-12],[1,-17],[5,-20],[9,-21],[8,-17],[5,-14]])
 })
 return {art:{alignedOrbit:true,together:true,frames,shapes,defs:defs.join('')},rows}
}
