import {orthographic} from './orthographic.mjs'
// One geometric definition for the fixed drawing, assembly and the orbit mesh.
// Local x is along the hinge, y is across the bus, z points out of its antenna face.
// Distances are in drawing units. These are explanatory sections, not shop drawings.
export function starlink(){
 const {frames,shapes,rows,defs,round,color,ramp,alloy,gold,ice,steel,silver,dark,brass,carbon,piece,face,wire,block,circle,barrel,bolts}=orthographic(-70)
 const lower=[0,0,-152],electronics=[0,0,-18],drive=[130,0,-24],radio=[0,0,114],panel=[0,0,210]
 // The single wing is tilted about its hinge. Its backsheet and rails have thickness.
 const wing=(x,h,t)=>[x,-70-.48*h+.877*t,22+.877*h+.48*t]
 piece('L4-1',panel,()=>{
  for(let i=0;i<4;i++){
   block(0,34+i*53,-2.6,329,52,2.6,carbon,dark,wing)
   for(const x of [-163,163])block(x,34+i*53,0,2,52,1.3,steel,alloy,wing)
   for(const h of [8.6,59.4])block(0,h+i*53,0,324,1.15,1.2,steel,alloy,wing)
  }
  for(const x of [-145,-69,69,145])for(const h of [60,113,166])
   block(x,h,0,8,3,.9,steel,alloy,wing)
 })
 piece('L4-2',panel,()=>{
  // Bevelled cells and a restrained reflection across the entire wing.
  for(let i=3;i>=0;i--){
   const base=10+53*i
   for(let j=0;j<24;j++){
    const x=(j-11.5)*13.4
    for(let k=0;k<4;k++){
     const y=base+12.17*k
     const gloss=Math.exp(-Math.pow((x+.57*y-52)/55,2))
     const col=color('#273e5b',.73+gloss*.61+.085*Math.cos(i*3+j*7+k*1.1))
     const rect=[[-5.7,0],[5.7,0],[6.48,.78],[6.48,11.04],[5.7,11.8],[-5.7,11.8],[-6.48,11.04],[-6.48,.78]]
     face(rect.map(([a,b])=>wing(x+a,y+b,.45)),col,col,'#627896',.19)
    }
    for(const dx of [-3.27,3.27])wire('#8393a7',.083,wing(x+dx,base,.67),wing(x+dx,base+48,.67))
   }
   for(const x of [-80.4,0,80.4]){
    wire('#202c39',.96,wing(x,base,.72),wing(x,base+48,.72))
    wire('#bf9960',.28,wing(x,base,.82),wing(x,base+48,.82))
    for(const y of [base,base+47])block(x,y,.88,3.7,1.6,.5,steel,alloy,wing)
   }
  }
 })
 piece('L4-0',panel,()=>{
  for(const x of [-137,-84,84,137]){
   block(x,-70,12,20,12,10,carbon)
   block(x,5,0,10,12,2,steel,alloy,wing)
   for(const dx of [-6,6])wire(steel,3,[x+dx-3.5,-70,22],[x+dx+3.5,-70,22])
   wire(brass,1.6,[x-2,-70,22],[x+2,-70,22])
  }
  for(const x of [-137,-84,84,137]){
   for(const d of [-1,1]){
    wire('#384754',1.6,[x+4*d,-68,21],wing(x+20*d,9,.4))
    wire('#aeb9c7',.53,[x+4*d,-68,22.4],wing(x+20*d,9,1.6))
   }
   block(x,-64,22,10,6,1.5,steel,alloy)
   bolts(x,-64,23.6,7,3)
  }
  for(const x of [-20,-13,13,20])wire(brass,1.2,wing(x,9,1),[x,-59,21],[x,-52,15])
 })
 // Bus and stiffeners
 piece('L0-2',lower,()=>{
  for(const x of [-110,0,110]){
   block(x,0,-3,104,133,3,silver,ice)
   for(let i=-44;i<=44;i+=11)wire(steel,.55,[x+i,-62,-3.2],[x+i,61,-3.2])
  }
 })
 piece('L0-0',lower,()=>{
  block(0,0,0,346,144,5,steel,alloy)
  block(0,0,5,332,132,1.8,'#8d9aaa')
  for(let x=-150;x<=150;x+=30)block(x,0,6.8,3,132,1.2,steel)
  for(const y of [-62,-24,24,62])block(0,y,7.8,330,2.6,.6,steel)
 })
 piece('L0-1',lower,()=>{
  for(const y of [-69,69]){
   block(0,y,5,346,6,16,steel,alloy)
   for(let i=-166;i<165;i+=12){
    block(i,y+Math.sign(y)*3.3,9,8,.8,7,dark)
    block(i,y+Math.sign(y)*3.7,9,6,.4,1.4,steel)
   }
   for(let i=-160;i<=160;i+=20)face(circle(i,y,21.2,1.2,8),carbon)
  }
  for(const x of [-170,170]){
   block(x,0,5,6,132,16,steel,alloy)
   for(const y of [-56,-8,44])block(x+Math.sign(x)*3,y,7,3,15,10,carbon)
  }
 })

 // Service electronics share the mounting plane under the RF deck.
 piece('L1-0',electronics,()=>{
  for(const x of [-127,-81]){
   block(x,-4,8.5,42,106,10,dark)
   for(let y=-49;y<43;y+=12)block(x,y,18.5,40,10,1.1,carbon)
   for(const dx of [-14,14])block(x+dx,-4,19.6,3,105,1,steel,alloy)
   block(x,53,12,15,8,5,brass,gold)
  }
 })
 piece('L1-1',electronics,()=>{
  block(-6,-4,8.5,92,110,3,steel,alloy)
  block(-6,-4,11.5,87,103,2,'#305e58')
  for(let i=-42;i<39;i+=6)for(const y of [-45,41])
   block(i,y,13.5,3,7,2,brass)
  for(const x of [-27,11])for(const y of [-21,15]){
   block(x,y,13.5,29,25,3,dark)
   block(x,y,16.5,21,17,1.2,steel,alloy)
   bolts(x,y,17.9,16,12)
  }
 })
 piece('L1-2',electronics,()=>{
  for(const y of [-32,23]){
   block(70,y,8.5,48,51,1.8,steel)
   barrel(70,y,10.3,22,6,dark)
   barrel(70,y,16.3,20,2,steel,19,alloy)
   barrel(70,y,18.3,9,1.7,carbon)
   barrel(70,y,20,4,.7,brass)
  }
 })
 // End-on instruments. Angle, barrel wall and front face are shared by the
 // mesh and the print. A stroked centreline has no silhouette in the bounds.
 function axial(x,y,z,tracker=false){
  const vector=(u,v,t)=>tracker?[x-t,y+u,z+v]:[x+u,y+t,z+v]
  const ring=(t,r)=>circle(0,0,0,r,32).map(([u,v])=>vector(u,v,t))
  return (t,length,r,col,r2=r,paint=col)=>{
   const a=ring(t,r),b=ring(t+length,r2)
   face(a,color(col,.62),undefined,undefined,0,false)
   // The local camera at -70 degrees looks along negative X and positive Y.
   for(let i=0;i<a.length;i++){
    const j=(i+1)%a.length,angle=2*Math.PI*(i+.5)/a.length
    const light=.76+.22*Math.sin(angle)+.06*Math.cos(angle)
    const visible=Math.sin(angle)+(tracker?1.282:-.598)*Math.cos(angle)>0
    const tint=color(col,light)
    face([a[i],a[j],b[j],b[i]],col,tint,tint,.09,visible)
   }
   face(b,col,paint,'#42505c',.12)
  }
 }
 piece('L1-3',electronics,()=>{
  block(-156,10,9,15,29,10,steel)
  block(-157,10,19,12,27,1,carbon)
  bolts(-157,10,20.1,8.4,23)
  const tube=axial(-162,10,14,true)
  tube(0,3,7.4,carbon);tube(3,1,5.9,dark)
  for(const t of [4,6,8,10]){tube(t,.6,6.3,carbon);tube(t+.6,1.4,5.9,dark)}
  tube(12,5,6.1,carbon,7.4);tube(17,1,7.5,steel)
  tube(18,.2,6.6,'#151f2c');tube(18.2,.2,5.3,'#24465e')
  tube(18.4,.15,4.6,'#101c2a');tube(18.6,.1,3.6,'#28435c')
  axial(-180.7,11,15.2,true)(0,.1,.75,'#acced9')
 })
 // The feedthroughs go from both end caps to one regulator on the same plate.
 piece('L2-0',drive,()=>{
  block(130,-24,8.5,60,73,2,steel)
  bolts(130,-24,10.6,54,65)
  for(const x of [116,144]){
   for(const y of [-41,-3])block(x,y,10.5,16,5,3,carbon)
   const tube=axial(x,-52,16)
   tube(0,2,2.2,steel,4.6);tube(2,2,4.6,steel,5.5)
   tube(4,5,5.5,steel)
   for(const y of [9,47]){
    tube(y,1,5.9,dark);tube(y+1,2,6.05,carbon);tube(y+3,1,5.9,dark)
    tube(y+4,y===9?34:5,5.5,steel)
   }
   tube(56,2,5.5,steel,5.1);tube(58,2,5.1,steel,3.5)
   tube(60,1.1,3.5,steel,2);tube(61,3,2.2,brass);tube(64,2,1.45,steel)
  }
 })
 piece('L2-1',drive,()=>{
  block(130,21,10,15,12,10,carbon)
  block(130,21,20,12,9,1.4,brass,gold)
  bolts(130,21,21.5,9,6)
  for(const x of [116,144]){
   wire(steel,1.15,[x,14,16],[x,18,16],[x+(x===116?2:-2),20,16],[130,20,16])
   const s=x===116?-1:1
   block(130+9*s,20,14,3,4,4,brass)
   block(130+11*s,20,14.5,1.5,3,3,dark)
  }
  axial(130,26,16)(0,3,2.5,brass)
  axial(130,29,16)(0,5,1.52,steel)
  barrel(130,21,21.4,3,2,dark)
  barrel(130,21,23.4,1.8,1,steel)
 })
 piece('L2-2',drive,()=>{
  block(131,46,8.6,42,34,4,carbon)
  for(const x of [114,148])block(x,49,12.6,5,22,9,steel)
  bolts(131,49,21.7,34,18)
  const tube=axial(131,34,16)
  tube(0,6,4,steel,8);tube(6,11,9,carbon,11)
  tube(17,3,11,steel)
  for(const t of [20,24,28,32,36]){tube(t,2,12,dark);tube(t+2,t===36?1:2,11,steel)}
  tube(39,3,12.5,steel);tube(42,2,13,carbon)
  tube(44,.6,11.7,silver);tube(44.6,.3,10,'#1a2634')
  tube(44.9,.2,8.4,'#755e4b');tube(45.1,.2,6.6,dark)
  tube(45.3,1.1,4.2,steel);tube(46.4,.3,3,carbon)
  wire(brass,.68,[148,53,21.5],[148,68,22],[141,75,22])
  axial(141,75,22)(0,6,1.4,steel)
 })
 piece('L3-0',radio,()=>{
  block(0,0,21,340,134,3,carbon)
  block(0,0,24,342,136,2.2,steel,alloy)
  for(const y of [-63,63])block(0,y,26.2,338,4,1.5,silver)
  // Stand-offs, mounting seams, fins and cable shields share a rigid deck.
  for(const y of [-64,64]){
   for(let x=-164;x<=164;x+=9)face(circle(x,y,27.8,.79,8),carbon,carbon,'none',0)
   wire(dark,.52,[-166,y,27.8],[166,y,27.8])
  }
  for(const x of [-145,145])for(const y of [-43,43]){
   block(x,y,26.2,35,24,2.5,carbon)
   for(let i=-14;i<=14;i+=2.25)block(x+i,y,28.7,.95,20,2.8,steel)
   for(const dir of [-1,1])block(x+16*dir,y,28.7,1.6,22,2,brass,gold)
   bolts(x,y,31.8,31,20)
  }
 })
 piece('L3-3',radio,()=>{
  for(const sign of [-1,1])for(const y of [-55,55]){
   const end=sign*154
   wire(brass,1.1,[end,0,27.9],[end+sign*11,0,27.9],[end+sign*11,y,27.9],[sign*107,y,27.9])
   block(sign*118,y,26.3,10,6,4,brass,gold)
  }
 })
 piece('L3-1',radio,()=>{
  const surface=ramp('sl-ceramic','#a8b3bd','#e3e7e6','#c4ced4','#dbe3e8')
  for(const x of [57,-57])for(const y of [-30,30]){
   block(x,y,26.2,111,58,2.8,carbon)
   block(x,y,29,109,56,2.2,steel,alloy)
   block(x,y,31.2,106,53,.65,silver,surface)
   for(const s of [-1,1]){
    block(x+s*52.6,y,31.9,.8,53,.66,steel,alloy)
    block(x,y+s*26,31.9,105,.9,.66,steel,alloy)
    for(let j=-4;j<=4;j++)face(circle(x+11*j,y+s*25,32.2,.48,6),carbon,carbon,'none',0)
   }
   for(let i=-39;i<=39;i+=13)wire('#92a0ac',.11,[x+i,y-24,32],[x+i,y+24,32])
   for(let i=-12;i<=12;i+=12)wire('#92a0ac',.11,[x-51,y+i,32],[x+51,y+i,32])
   bolts(x,y,32.1,100,47)
  }
 })
 piece('L3-2',radio,()=>{
  for(const x of [143,-143]){
   barrel(x,0,26.2,13,3,carbon)
   barrel(x,0,29.2,8,4.8,steel,21,alloy)
   face(circle(x,0,34.1,19),carbon,carbon,'#edf4fa')
   // Concave reflector with progressively lighter outer facets.
   for(let i=0;i<24;i++){
    const point=(n,r,z)=>[x+r*Math.cos(n*Math.PI/12),r*Math.sin(n*Math.PI/12),z]
    const col=color('#c5cfd8',.91+.24*Math.cos(i*.262-.68))
    face([point(i,17.8,36),point(i+1,17.8,36),point(i+1,5,34.3),point(i,5,34.3)],col,col,col,.26)
   }
   barrel(x,0,34.5,4,.8,dark)
   for(let a=0;a<6;a++){
    const t=a*Math.PI/3
    wire(dark,.52,[x+18*Math.cos(t),18*Math.sin(t),34.3],[x,0,48])
   }
   barrel(x,0,47,3,4,brass,3,gold)
  }
 })
 return {art:{alignedOrbit:true,frames,shapes,defs:defs.join('')},rows}
}
