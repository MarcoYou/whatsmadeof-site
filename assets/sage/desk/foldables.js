// Coordinates in mm with the unfolded external faces up. USB-C points down.
// Service photos, device orientation and simplified assemblies: _tools/phone-art.md.
const labelsByKey={
 'L0':'외장과 힌지','L0-0':'후면과 커버 화면','L0-1':'프레임과 힌지',
 'L2':'내부 화면','L2-0':'플렉시블 OLED','L2-1':'화면 보호층'
}
const notesByKey={
 'L0':'힌지가 두 프레임을 연결하고 화면을 접을 때 구부러지는 부분을 지지합니다.',
 'L0-0':'제품을 접어도 바깥쪽 커버 화면으로 알림을 확인할 수 있습니다.',
 'L0-1':'두 프레임을 힌지로 잇고, 가운데를 지나는 얇은 케이블로 양쪽 기판을 연결합니다.',
 'L1':'메인보드와 카메라 모듈, 배터리 두 개, 충전 단자로 구성됩니다.',
 'L2':'힌지 위를 가로지르는 한 장의 화면입니다.',
 'L2-0':'유연한 발광층이 힌지를 따라 구부러집니다.',
 'L2-1':'접히는 화면 위를 덮어 표면을 보호합니다.'
}
export const foldables={
 'iphone-duo':{
  size:[164.6,117.8,5.2,12.1],finish:['#303e5b','#1c263b','#7786a2'],apple:true,hinge:'vertical',
  lenses:[[14.2,14.7,8.55],[32.3,14.7,8.55]],flash:[48.8,20],usb:123.4,inner:[49.1,10.1],outer:[154.3,10],
  cells:[[5.2,30.8,69.8,99.6],[95,18,161,99]],coil:[39,61,21],
  note:'힌지 왼쪽의 L자형 배터리가 로직보드를 감싸고, 오른쪽 커버 화면 아래에는 더 큰 배터리가 있습니다.',
  labelsByKey,notesByKey:{...notesByKey,'L1-2':'왼쪽 L자형 셀과 오른쪽의 큰 셀을 금속 케이스로 감쌌습니다. 두 셀이 힌지 양쪽의 공간을 나눠 씁니다.',
   'L1-0':'왼쪽 카메라 옆에 로직보드가 있고 오른쪽 하단에 입출력 기판이 있습니다.',
   'L1-1':'후면에 48MP 메인 카메라와 초광각 카메라가 가로로 놓입니다.',
   'L1-3':'오른쪽 프레임 아래 USB-C 단자로 전원과 데이터를 주고받습니다.'}
 },
 'galaxy-z-flip8':{
  size:[75.4,166.9,6.1,6.9],finish:['#efbfd3','#b57891','#ffe9f0'],hinge:'horizontal',
  lenses:[[10.8,10.9,6.5],[25.4,10.9,6.85]],flash:[36.4,10.9],usb:37.7,inner:[53.5,10.4],
  cells:[[8,43,65,71.6],[7.6,96.1,69.8,146.5]],coil:[37.7,121.8,21.5],
  note:'위쪽 커버 화면 뒤에는 카메라와 작은 배터리가 있습니다. 아래쪽의 큰 배터리 위로 충전 기판과 연결되는 케이블이 지나갑니다.',
  labelsByKey,notesByKey:{...notesByKey,'L1-2':'가로 힌지 위아래에 배터리를 나눠 넣었습니다. 두 셀의 합산 용량은 4,300mAh입니다.',
   'L1-0':'위쪽의 메인보드에서 힌지 너머 아래쪽 충전 기판으로 신호를 보냅니다.',
   'L1-1':'커버 화면 왼쪽 위에 초광각과 광각 카메라가 가로로 놓입니다.'}
 },
 'galaxy-z-fold8':{
  size:[161.4,123.9,4.5,4.45],finish:['#c5bfd6','#8e88a3','#f3eefa'],hinge:'vertical',
  lenses:[[16.9,15.3,7.23],[16.9,31.2,7.23]],flash:[16.9,42.5],usb:41,inner:[41,8],outer:[121,6.5],
  cells:[[7,50,70,109],[93,23,145,103]],coil:[40,79,23],
  note:'왼쪽 카메라 아래로 두 갈래 케이블이 무선 충전 코일을 둘러쌉니다. 오른쪽 커버 화면 뒤에는 배터리와 기다란 기판이 있습니다.',
  labelsByKey,notesByKey:{...notesByKey,'L1-2':'세로 힌지 양옆에 배터리가 하나씩 있습니다. 두 셀의 합산 용량은 4,800mAh입니다.',
   'L1-0':'왼쪽 위 메인보드에서 두 갈래 케이블이 원을 그리며 아래쪽 충전 기판으로 이어집니다.',
   'L1-1':'왼쪽의 세로 카메라 두 개 중 위는 초광각, 아래는 광각입니다. 모두 50MP입니다.',
   'L1-3':'왼쪽 아래 USB-C 단자와 충전 기판을 통해 전원과 데이터를 주고받습니다.'}
 }
}

export function drawFoldable(model,tools){
 const {part,face,wire,surface,color,ramp,alloy,ice,gold,ink,edge,steel,bright,graphite,pcb,
  satin,ceramic,grip,black,glass,lens,weld,copper,corners,wall,slab,patch,disk,tube,screw,fleck,serial,
  matrix,trace,flex,port,chip,shieldCan,ring,emblem,optics}=tools
 const {size:[w,h,d,r],finish:[paint,rim,shine],lenses,flash,usb,inner,outer,apple,cells,coil}=model
 const flip=model.hinge==='horizontal',fold=!flip&&!apple
 const seam=flip?h/2:w/2,span=flip?w:h
 const z=d-1.21,bed=1.45
 const movement=flip?
 {front:[42,-42,-121],oled:[29,-29,-75],frame:[15,-15,-22],usb:[-51,50,14],battery:[-49,48,45],board:[28,-28,73],camera:[-9,10,77],coil:[-56,56,129],cover:[-55,55,195]}:
 {front:[54,-54,-155],oled:[41,-41,-93],frame:[27,-27,-29],usb:[-73,73,18],battery:[-70,70,71],board:[36,-36,84],camera:[-18,18,67],coil:[-103,103,152],cover:[-58,58,219]}
 const layer=(key,draw,offset=key)=>part(key,draw,movement[offset])
 const obsidian=ramp('ph-outside','#070d19','#152338','#24324a','#0d1523','#161e32')
 const foldMetal=ramp('ph-hinge','#38404c','#c8cfd5','#6a707c','#f4f5f2','#848d9f','#4e5566')
 const titanium=ramp('ph-cell','#e1e2dd','#b7b9b7','#c8c9c8','#e1e1e0')
 const blue='#3c5684',board=apple?'#302f33':'#184a58'
 // Only the outside corners are round. Corners at the pivot run almost square.
 const halves=flip?[[0,0,w,seam-.4],[0,seam+.4,w,h]]:[[0,0,seam-.4,h],[seam+.4,0,w,h]]
 function outline(i,inset,Z){
  const [x,y,X,Y]=halves[i],n=9
  const R=Math.max(.75,r-inset),a=Math.max(.4,1.25-inset)
  const radii=flip?(i?[R,R,a,a]:[a,a,R,R]):(i?[R,a,a,R]:[a,R,R,a])
  return radii.flatMap((v,j)=>corners(x+inset,y+inset,X-inset,Y-inset,Z,v,n).slice(j*(n+1),(j+1)*(n+1)))
 }
 function plate(i,inset,Z,H,base,fill,side,line){
  const p=outline(i,inset,Z),q=outline(i,inset,H)
  face(p,base,base,base,0,false)
  wall(p,q,base,side)
  face(q,base,fill,line,.13)
 }
 // The inner flexible display spans both chassis halves without a gap.
 layer('front',()=>{
  slab(.42,.42,w-.42,h-.42,0,.44,r-.42,ink,glass,ink)
  const active=corners(1.8,1.8,w-1.8,h-1.8,-.016,r-1.8,10)
  face(active,'#101723',glass,ink,0,false)
  const [x,y]=inner
  for(const Z of [-.11,.49]){
   if(apple&&Z<0)continue
   disk(x,y,Z+(.1*Math.sign(Z)),1.75,'#020305',lens,edge,.09)
  }
  const line=flip?[[2,seam,-.024],[w-2,seam,-.024]]:[[seam,2,-.024],[seam,h-2,-.024]]
  wire('#202738',.095,...line)
 })
 layer('oled',()=>{
  slab(.62,.62,w-.62,h-.62,.5,.86,r-.6,ink,black)
  for(const i of [0,1]){
   const [x,y,X,Y]=halves[i]
   face(outline(i,1.5,.88),steel,alloy,edge,.09)
   face(outline(i,3,.92),graphite,black,edge,.1)
   const a=x+(X-x)*.54,b=Y-5
   flex([[a,b],[a,b-13],[a-7,b-19],[a-7,b-30]],9,.96,ink,edge)
   trace(a-11,b-31,.99,12,.72)
   serial(x+8,Y-12,1,12,steel)
   matrix(x+8,Y-9,1,.33,steel)
  }
  const across=(u,v)=>flip?[v,seam+u,1.03]:[seam+u,v,1.03]
  for(let i=-8;i<=8;i++)wire(i%2?edge:steel,.17,across(i*.48,3),across(i*.48,span-3))
  disk(...inner,1.05,2.2,ink,lens,steel,.13)
 })
 layer('frame',()=>{
  for(const i of [0,1]){
   plate(i,0,1.01,bed,rim,grip,grip,edge)
   face(outline(i,1.24,bed+.02),graphite,black,rim,.16)
   face(outline(i,2.28,bed+.05),steel,satin,edge,.1)
   face(outline(i,3.27,bed+.08),graphite,black,edge,.1)
   const [a,b,A,B]=cells[i]
   patch(a+.4,b+.5,A-.5,B-.4,bed+.13,steel,alloy,1.1)
   for(const x of [a+2,A-5])patch(x,b+2,x+2.6,B-2,bed+.19,'#ae997f',weld,.6)
   for(let j=0;j<7;j++)fleck(a+6,b+5+j*(B-b-10)/6,bed+.22,A-a-12,.13,bright)
   const [x,y,X,Y]=halves[i]
   for(const u of [x+3,X-3])for(const v of [y+10,(y+Y)/2,Y-11])screw(u,v,z+.22,.7)
  }
  hinge()
  if(flip)shieldCan(27,88,49,93.5,z+.19)
 })
 function hinge(){
  // The centre line and linkages use a local axis for both hinge directions.
  const xy=(a,b)=>flip?[b,a+seam]:[seam+a,b]
  function bar(x,y,X,Y,Z,H,base,fill,R=.56){
   slab(...xy(x,y),...xy(X,Y),Z,H,R,base,fill)
  }
  const W=flip?5.4:apple?10:7.15
  bar(-W,.82,W,span-.82,bed+.2,z-.43,'#515969',foldMetal)
  for(const dx of [-W+.64,-1.62,0,1.62,W-.64])bar(dx-.4,2,dx+.4,span-2,z-.42,z-.24,steel,alloy)
  for(const end of [false,true]){
   const b=end?span-(flip?19:34):2,B=end?span-2:flip?19:34
   for(const s of [-1,1]){
    const u=s*(W/2+1.1)
    bar(u-1.9,b,u+1.9,B,z-.3,z+.02,steel,foldMetal)
    for(const v of [b+2,B-2])screw(...xy(u,v),z+.12,.74)
    for(let j=0;j<3;j++){
     const v=b+4+j*(B-b-7)/3
     bar(u-1.32,v,u+1.32,v+1.35,z+.08,z+.19,graphite,black,.3)
    }
   }
   for(let j=0;j<4;j++){
    const t=b+(B-b)*j/4
    bar(-2.25,t,2.25,t+(B-b)/4-.3,z-.19,z+.14,steel,alloy)
    bar(-.87,t+.52,.87,t+(B-b)/4-.79,z+.16,z+.24,edge,black,.27)
   }
  }
  for(const v of [span/2-6,span/2+6]){
   bar(-W-1,v-5,W+1,v+5,z-.17,z+.07,ink,black)
   for(let j=-3;j<4;j+=2)wire(edge,.1,[...xy(-W,v+j),z+.1],[...xy(W,v+j),z+.1])
  }
 }
 // Use convex rectangles for the solid parts of the stepped cases and a
 // single continuous metal stamping for the corresponding top projection.
 layer('battery',()=>{
  for(const [i,[x,y,X,Y]] of cells.entries()){
   const Z=z-.38
   if(apple){
    const left=i===0
    const volumes=left?[[x,y,42.1,Y],[39,70.5,X,Y]]:[[x,y,154,95],[150,29,X,95],[x,92,122,Y]]
    const contour=left?[[x,y],[42.1,y],[42.1,70.5],[X,70.5],[X,Y],[x,Y]]:
      [[x,y],[154,y],[154,29],[X,29],[X,95],[122,95],[122,Y],[x,Y]]
    for(const box of volumes)slab(...box,bed+.32,Z,1.4,'#bcbdbd',titanium)
    // Short chamfers leave room for the connector in each inside corner.
    const points=contour.flatMap(([a,b],j)=>{
     const near=k=>{
      const [u,v]=contour[(j+k+contour.length)%contour.length]
      return [a+1.22*Math.sign(u-a),b+1.22*Math.sign(v-b),Z+.05]
     }
     return [near(-1),near(1)]
    })
    surface(points,titanium,ink,.26)
    surface(points,'none',bright,.105)
    fleck(x+3,Y-13,Z+.08,4.1,4.1,'#c8c3ba')
    serial(x+4,Y-6,Z+.09,21,'#908e8a')
    matrix(x+29,Y-6,Z+.1,.26,'#8b8c8d')
    for(const a of [x+5,x+19])patch(a,Y-1.7,a+8,Y+.1,Z+.07,ink,black,.47)
   }else{
    slab(x,y,X,Y,bed+.32,Z,1.4,'#d8d9d8',ice,steel)
    patch(x+.9,y+.9,X-.9,Y-.9,Z+.03,'#d7d9de',ice,1.15,bright,.14)
    const H=Y-y,u=fold&&i?X-10:x+5
    patch(u-3,y+3,u+7,y+H*.5,Z+.14,blue,undefined,1.1)
    for(let a=0;a<3;a++)fleck(u-1,y+4+a*.75,Z+.18,6,.28,bright)
    matrix(X-10,Y-11,Z+.11,.44,graphite)
    for(let a=0;a<(H>40?4:2);a++)serial(x+14,y+6+4*a,Z+.09,23,edge)
    for(let j=0;j<28;j++)fleck(x+11+j*.57,Y-8,Z+.09,j%3?.2:.39,3,edge)
    if(fold&&i){
     patch(94,24,143,41,Z+.21,ink,black,.6)
     patch(94,40,128,95,Z+.22,ink,black,.5)
     face([[127,40,Z+.22],[143,40,Z+.22],[127,60,Z+.22]],ink,black,edge,.1)
     patch(98,26,113,28,Z+.24,edge)
     for(const x of [109,118])fleck(x,91,Z+.25,6,1,steel)
    }
   }
  }
 })
 function socket(x,y,W){
  patch(x,y,x+W,y+3.3,z+.26,graphite,black,.46)
  trace(x+1,y+.96,z+.31,Math.floor((W-1.5)/.62),.62)
  fleck(x+1,y+.5,z+.32,W-2,.29,steel)
 }
 function speaker(x,y,X,Y){
  slab(x,y,X,Y,bed+.33,z-.04,1.27,ink,black)
  shieldCan(x+3,y+1.5,X-3,Y-1.6,z+.07)
  for(const u of [x+1.51,X-1.5])screw(u,(y+Y)/2,z+.15,.74)
  for(let j=0;j<6;j++)fleck((x+X)/2-4+j*1.45,Y-3.7,z+.19,.64,1.28,graphite)
 }
 function deviceCamera(x,y){
  slab(x-4.4,y-4.26,x+4.4,y+4.26,bed+.27,z,apple?2.5:1.22,steel,alloy)
  disk(x,y,z+.12,3.3,graphite,black,ink,.14)
  disk(x,y,z+.15,2.12,ink,lens,bright,.14)
  disk(x-.65,y-.6,z+.18,.54,'#727e93')
 }
 // Camera, logic and charging boards are fitted independently per model.
 layer('board',()=>{
  function panel(x,y,X,Y){
   slab(x,y,X,Y,bed+.27,z-.32,1.24,board,board,edge)
  }
  if(apple){
   panel(43,4.1,70,69.6)
   panel(46,3.6,68,11)
   panel(67,23,74,95)
   patch(47,12,65,68,z,ink,black,1.22)
   shieldCan(44,28,62,68,z+.1)
   patch(44.4,29,61.6,67.5,z+.19,'#5d6065',black,1)
   shieldCan(45,15,55,27,z+.1)
   chip(55,5,66,22,z)
   for(let i=0;i<3;i++){
    const v=27+i*12.6
    shieldCan(58.5,v,66.4,v+7.8,z+.24)
    trace(61,v+9.45,z+.29,8,.8)
    socket(65,v+1.6,8)
   }
   for(const y of [7,18,26,66,74,91])screw(69,y,z+.18)
   panel(95,3.3,157,16)
   speaker(96,4.9,144.4,16.8)
   deviceCamera(...outer)
   deviceCamera(...inner)
   flex([[68,12],[68,20],[72,24],[72,58],[75,63]],3,z+.3,graphite,steel)
   flex([[143,12],[147,12],[152,16],[155,19],[155,26]],3,z+.13,ink,edge)
  }else if(flip){
   panel(4,17.4,67,42.3)
   panel(31.9,4.6,43,20)
   panel(59.5,6,63.4,20)
   panel(3.8,6,6.4,30)
   deviceCamera(...inner)
   shieldCan(10.8,22.1,54.7,36.6,z+.02)
   shieldCan(56.5,21,69,33,z+.08,weld)
   patch(27,21,45,31,z+.18,steel,satin,.6)
   for(const x of [8,25,40,56]){
    chip(x,37,x+5.1,41,z+.1)
    trace(x+5.7,37,z+.1,6,.67)
   }
   for(const v of [23,26,30,34])trace(5,v,z+.18,5,.7)
   flex([[17,43],[18,51],[34,58],[36,81]],10,z+.1,graphite,ink)
   flex([[35,42],[36,52],[39,55],[39,81]],14,z+.14,ink,edge)
   flex([[9,39],[10,61],[17,68],[17,76],[26,77]],2.5,z+.17,copper,ink)
   socket(10,43,13);socket(28,43,15)
   serial(32,56,z+.23,9,steel)
   for(const u of [5,22,59,66])screw(u,40.6,z+.31,.7)
   shieldCan(27,74,48,79,z+.03)
   flex([[36,94],[37,105],[37,138],[44,146],[44,152]],13,z+.14,ink,edge)
   flex([[50,93],[44,104],[44,130],[52,140],[52,150]],6,z+.19,graphite,edge)
  }else{
   panel(25,4.2,70,46)
   panel(5,4,28,9)
   panel(4,7,8.7,39)
   panel(8,40,27,47)
   shieldCan(26,21.7,68,38.7,z+.03,weld)
   shieldCan(45,11,56,22,z+.17)
   shieldCan(57,7,68,20,z+.04,weld)
   patch(26.6,22,67,38,z+.17,steel,satin,1)
   for(const [x,y] of [[27,33],[40,27],[36,21]])patch(x,y,x+6.6,y+4.3,z+.28,'#b29849',gold)
   for(const y of [5,9,14,17,40])trace(26.5,y,z+.29,12,.77)
   for(const x of [12,37,55])socket(x,42,12)
   deviceCamera(...inner)
   // Pairs of flexes bend around the charging winding on the left cell.
   const arcs=[[39,45],[36,52],[23,59],[16,68],[13,78],[15,89],[19,99],[18,112]]
   const turn=[[50,45],[52,53],[62,62],[67,72],[67,84],[62,95],[54,102],[41,111]]
   for(const path of [arcs,turn])flex(path,6,z+.32,ink,graphite)
   flex([[12,44],[15,51],[28,51],[30,45]],2.4,z+.35,copper,ink)
   flex([[8,63],[12,66],[12,89],[16,98],[16,111]],1.9,z+.36,copper)
   serial(64.3,71,z+.37,4.3,bright)
   panel(146,11,157,115)
   panel(92.8,4,134,21.8)
   shieldCan(94,5,105,20,z+.06)
   speaker(126,4,149,21.1)
   deviceCamera(...outer)
   for(const v of [21,31,70,85,96]){
    shieldCan(148,v,155,v+8,z+.08,weld)
    trace(147,v+8.8,z+.18,9,.86)
   }
   chip(147,44,156,69,z+.22)
   flex([[109,11],[100,11],[95,16],[95,31],[89,32]],2.44,z+.26,copper,graphite)
   for(const a of [8,24,42,57,68])screw(a,5.6,z+.29,.78)
  }
 })
 layer('usb',()=>{
  function lower(x,y,X,Y){
   slab(x,y,X,Y,bed+.24,z-.25,1.7,board)
   for(const a of [x+2,X-2])screw(a,y+1.85,z+.03)
   for(let a=x+3.5;a<X-6;a+=9.8){
    chip(a,y+3,a+5.8,y+7,z)
    trace(a,y+1,z+.08,8,.73)
   }
  }
  if(apple){
   lower(94,100,156.5,113.7)
   lower(123.7,95.7,158.4,102)
   speaker(5,100.4,38,114.5)
   shieldCan(44,101.2,70,110,z+.05)
   patch(46,102,64,109,z+.16,ink,black,.55)
   serial(49,104,z+.21,10,steel)
   chip(55,111,68,114.5,z)
   for(const u of [95,109,127,146])shieldCan(u,100.6,u+10.8,105.8,z+.11)
   socket(104,108,11);socket(133,106,10)
  }else if(flip){
   lower(23,147,68,162.8)
   speaker(6.2,148,23,161.6)
   socket(32,147,17)
   serial(34,120,z+.29,6,bright)
  }else{
   lower(6,110,53,120)
   shieldCan(54,110,68,119,z+.14)
   patch(54.9,110.7,61.5,118.4,z+.27,ink,black,.55)
   speaker(95.1,104,141,120)
   socket(144,106,11)
   flex([[137,99],[141,99],[145,108],[151,108]],3,z+.24,graphite,ink)
  }
  slab(usb-5.8,h-10,usb+5.8,h-1.52,bed+.22,z+.24,.93,steel,alloy)
  trace(usb-4.71,h-11.69,z+.23,13,.71)
  for(const x of [usb-7.22,usb+7.22])screw(x,h-5,z+.28)
  port(usb,h-1.5,d*.53,8.3,2.36,1.15,ink,steel)
 })
 // Near edge last so the tray and port recess remain behind the rim.
 layer('frame',()=>{
  for(const i of [0,1]){
   const low=outline(i,0,1.02),high=outline(i,0,d-.4),lip=outline(i,1.46,d-.4)
   wall(low,high,paint,grip)
   for(let j=0;j<high.length;j++){
    const k=(j+1)%high.length
    face([high[j],high[k],lip[k],lip[j]],paint,grip,rim,0,false)
   }
   for(const [arr,col] of [[high,shine],[lip,rim]])surface([...arr,arr[0]],'none',col,.15)
  }
  const Z=d*.54
  for(const x of [r+2,w-r-2])port(x,h+.03,Z,.85,d-1.35,.14,rim)
  port(usb,h+.04,Z,9.17,2.68,1.34,ink,bright)
  port(usb,h+.08,Z,6.74,.84,.38,steel,rim)
  if(apple){
   for(const a of [10.6,110.6,134.6]){
    for(let i=0;i<5;i++)port(a+i*2.18,h+.04,Z,1.25,1.25,.61,ink,rim)
   }
   for(const x of [21,35])slab(x,-.54,x+11,.13,Z-.92,Z+.92,.5,rim,grip)
  }else{
   port(flip?usb-15:112,h+.035,Z,13,1.6,.78,ink,shine)
   for(const x of [usb+8.34,usb+12.4])port(x,h+.04,Z,.83,.83,.4,ink)
  }
  for(const v of [r+6,h-r-6])port(w+.02,v,Z,.88,d-1.42,.1,rim,edge,true)
  if(flip)for(const y of [seam-9,seam+9])port(w+.04,y,Z,.68,d-1.6,.12,rim,edge,true)
  const x=-.24
  for(const [y,W] of apple?[[42.5,19],[69,18]]:flip?[[28,19],[53,16]]:[[31,17],[56,16]]){
   slab(x-.4,y-W/2,x+.4,y+W/2,Z-1,Z+1,.35,rim,alloy,rim)
   port(x-.42,y,Z,W,2,1,paint,edge,true)
  }
 })
 layer('camera',()=>{
  if(apple)slab(4.8,4.2,41.9,28.8,bed+.3,z-.18,4.2,steel,satin)
  for(const [i,[x,y,R]] of lenses.entries()){
   const a=R+(i===0?.5:1.35)
   slab(x-a,y-a,x+a,y+a,bed+.34,z+.35,2.21,steel,alloy)
   patch(x-a+.65,y-a+.65,x+a-.65,y+a-.65,z+.39,ink,black,1.8)
   tube(x,y,z+.43,d-.31,R*.73,ink,glass,black)
   screw(x-a+1,y+a-1,z+.46,.55)
   screw(x+a-1,y-a+1,z+.46,.55)
  }
  if(fold)flex([[22,13],[25,13],[29,9]],3.15,z+.2,copper,edge)
  if(apple)shieldCan(34.7,24,41,28.8,z+.35)
 })
 // Reveal the winding in the exploded position. Both the winding and the
 // rear faces belong to the outer panel group when switching transparency.
 layer('cover',()=>{
  const [x,y,R]=coil,Z=d-.67
  if(apple){
   for(let i=0;i<34;i++){
    const t=i*Math.PI/18
    const dot=(a,b)=>[x+b*Math.cos(a),y+b*Math.sin(a),Z]
    face([dot(t,23),dot(t,27),dot(t+.162,27),dot(t+.162,23)],steel,alloy,edge,.12)
   }
   patch(x-2.8,y+29,x+2.8,y+41,Z,steel,alloy,.73)
  }else{
   ring(x,y,Z-.15,R+1.4,4,ink)
  }
  ring(x,y,Z-.07,R,7,graphite)
  for(let j=0;j<9;j++){
   const a=R-.55-j*.71
   const points=Array.from({length:53},(_,k)=>[x+a*Math.cos(k*Math.PI/26),y+a*Math.sin(k*Math.PI/26),Z+.01])
   wire(j%2?'#c78455':'#895538',.17,...points)
  }
  flex([[x-3,y-R+5],[x-3,y-R-1],[x+4,y-R-6],[x+4,y-R-8]],4.3,Z+.13,copper,ink)
 },'coil')
 layer('cover',()=>{
  const back=flip?1:0,screen=1-back
  plate(back,.5,d-.49,d-.23,ink,black,edge,edge)
  plate(back,.69,d-.23,d,paint,ceramic,grip,rim)
  if(apple)emblem(d+.042,40,60)
  // The external OLED is shown asleep, with the camera apertures exposed.
  plate(screen,.36,d-.49,d,ink,glass,grip,rim)
  face(outline(screen,1.92,d+.05),'#131d2b',obsidian,'#04080c',.37)
  if(outer){
   disk(...outer,d+.09,2.13,ink,black,edge,.12)
   disk(...outer,d+.15,1.61,ink,lens,ink,.13)
   disk(outer[0]-.56,outer[1]-.49,d+.21,.35,'#5d7187')
  }
  if(apple){
   slab(3,4.3,60.5,26.6,d+.03,d+1.63,11,paint,grip,grip,shine,.16)
   patch(46.8,10.42,50.8,11.81,d+1.72,graphite,black,.69,rim,.2)
  }else if(fold){
   slab(6.8,5.1,27.2,48.1,d+.02,d+1.06,10.1,paint,ceramic,grip,shine,.22)
  }
  const [x,y]=flash,H=d+(apple?1.79:fold?1.17:.16)
  disk(x,y,H,2.52,steel,satin,rim,.17)
  disk(x,y,H+.08,1.96,'#f5ecdd',ice,bright,.09)
  for(const dx of [-.48,.48])disk(x+dx,y,H+.13,.63,'#fbe4b1')
 })
 layer('camera',()=>optics(d+(apple?1.62:fold?1.06:.13),apple?2.05:fold?2.36:1.83))
}
