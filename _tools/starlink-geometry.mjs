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
 piece('L1-3',electronics,()=>{
  block(-156,10,9,15,29,10,steel)
  wire(dark,6.4,[-157,10,14],[-177,10,14])
  wire(steel,7,[-177,10,14],[-181,10,14])
  wire('#17283a',5.7,[-181,10,14],[-182,10,14])
  wire('#5087af',3.8,[-182,10,14],[-183,10,14])
 })
 // Tank, feed and discharge. No propellant or thrust is animated in the product.
 piece('L2-0',drive,()=>{
  block(130,-24,8.5,60,73,2,steel)
  for(const x of [116,144]){
   wire(steel,5.2,[x,-48,15.3],[x,9,15.3])
   for(const y of [-41,-3])wire(carbon,5.65,[x,y-2,15.3],[x,y+2,15.3])
   wire(brass,3,[x,9,16],[x,14,16])
  }
 })
 piece('L2-1',drive,()=>{
  for(const x of [116,144])wire(brass,1.8,[x,14,16],[x,20,16],[130,20,16],[130,34,16])
  block(130,21,10,15,12,10,carbon)
  block(130,21,20,12,9,1.4,brass,gold)
 })
 piece('L2-2',drive,()=>{
  block(131,46,8.6,42,34,11,carbon)
  wire(steel,11,[131,39,15],[131,74,15])
  for(const y of [54,60,66,72])wire(dark,12,[131,y,15],[131,y+2,15])
  wire(steel,13,[131,74,15],[131,78,15])
  wire('#1c2937',10.7,[131,78,15],[131,79,15])
  wire('#639eb4',7.3,[131,79,15],[131,80,15])
  wire(dark,5,[131,80,15],[131,81,15])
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
