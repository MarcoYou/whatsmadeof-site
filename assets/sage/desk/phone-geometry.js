// Rear view, connector down. x from the left, y from the top, z from the
// display face, in mm. Outer dimensions are published. Inner landmarks are
// fitted to repair photographs, not metrology. See _tools/phone-art.md.
import {orthographic} from './orthographic.js'
import {phoneHinge,splitLeaves,articulate,spine} from './hinge.js'
import {foldables,drawFoldable} from './foldables.js?v=duo2'
import {galaxyS26,iphone18Pro} from './phones-2026.js?v=phone26'
export const layouts={
 ...foldables,
 'iphone-16':{
  size:[71.6,147.6,7.8,11.5],finish:['#939fed','#5362aa','#d5dafa'],apple:true,
  lenses:[[13.1,13.7,7.8],[13.1,31.5,7.8]],flash:[26.4,22.6],
  cell:[5.4,46,54.2,127],board:[55,45,68,114],haptic:[55.6,117,65,136],sim:[55.5,93.5,67,112],
  note:'왼쪽의 직사각형 배터리 옆으로 기판이 길게 뻗어 있습니다. 오른쪽 아래에는 진동을 만드는 탭틱 엔진이 세로로 놓여 있습니다.'
 },
 'iphone-16-plus':{
  size:[77.8,160.9,7.8,12],finish:['#93c5c1','#4b797a','#daf1e9'],apple:true,
  lenses:[[13.2,13.3,7.8],[13.2,31,7.8]],flash:[26.5,22.2],
  cell:[5.1,45.9,60.8,139.7],board:[61,42,74,114],haptic:[62,117,71,138],sim:[62,93,74,112],
  note:'아이폰 16보다 넓고 긴 배터리가 본체 왼쪽을 채웁니다. 오른쪽의 긴 기판 아래에는 탭틱 엔진이 세로로 놓여 있습니다.'
 },
 'iphone-16-pro':{
  size:[71.5,149.6,8.25,11.8],finish:['#d9bfa5','#927c6a','#f6e5d4'],apple:true,pro:true,
  lenses:[[14,14,8.55],[14,33.3,8.55],[32,23.5,8.55]],flash:[32,9],
  cell:[5.7,46.2,62.3,129],elbow:[44.5,100.4],board:[45.5,34,67.5,99.5],haptic:[41,130,60,139],
  note:'금속으로 감싼 L자형 배터리가 기판 아래까지 이어집니다. 위쪽에는 후면 카메라 세 개와 거리를 재는 라이다 센서가 있습니다.'
 },
 'iphone-18-pro':{
  size:[71.9,150,8.75,11.8],finish:['#d8d9dc','#85888f','#fcfcfd'],apple:true,pro:true,own:iphone18Pro,
  lenses:[[14.1,13.5,7.75],[14.1,33,7.75],[32.4,23.2,7.75]],flash:[58.4,13.2],
  keys:[[1,34.3,6],[1,47.6,10.5],[1,62.7,10.5],[-1,55.5,17],[-1,97,15]],
  ends:{holes:[5,5],feet:[],right:[15.5,134],left:[15.5,134]},
  note:'알루미늄 본체와 카메라 부분이 한 덩어리입니다. 화면 쪽에서 기판과 카메라를 먼저 넣고, 배터리가 붙은 냉각판 겸 받침을 그 위에 나사로 고정합니다. 뒷면은 유리로 닫습니다. 유심 칸이 있는 국내 모델은 배터리가 이보다 조금 작습니다.'
 },
 'galaxy-s26':{
  size:[71.7,149.6,7.2,8.4],finish:['#cfe0ec','#7f95a8','#f4fafe'],parts:galaxyS26,apart:{battery:[-41,40,51],board:[37,-37,67]},
  lenses:[[13.7,13.9,7.3],[13.6,29.9,7.3],[13.7,46,7.3]],flash:[29.6,21.8],island:[3.6,3.9,23.9,55.9],mark:[36,119],
  cell:[5.7,58.4,67.9,127.4],coil:[35.8,80.9,19.5],band:12,eye:6.2,keys:[[-1,35.4,20],[-1,62,13]],
  ends:{speaker:19.1,sim:52.6,pins:[42.6],right:[13.8,136],left:[13.8],top:[45.7]},
  note:'후면 카메라 세 개가 한 줄의 받침 위에 놓입니다. 기판 아래로 넓은 배터리가 이어집니다. 왼쪽 검은 케이블은 화면으로, 아래에서 둘로 갈라지는 오른쪽 검은 케이블과 주황색 배선은 하단 충전 기판으로 이어집니다.'
 },
 'galaxy-s25':{
  size:[70.5,146.9,7.2,8.2],finish:['#b2c6dd','#76879e','#e7f3ff'],
  lenses:[[12.8,13,6.9],[12.8,29,6.9],[12.8,44.8,6.9]],flash:[26.9,20.5],
  cell:[5,56,66,122],board:[21,3,66,52],shield:[29,24,56,46],sub:[27,123,66,143],coil:[35,76,21],
  cables:[[[35,49],[35,56],[22,68],[21,90],[15,113],[15,128]],[[54,49],[54,67],[45,105],[45,128]]],
  note:'왼쪽에 카메라 세 개가 세로로 놓여 있습니다. 배터리 위를 지나는 두 개의 넓은 케이블이 상단 기판과 하단 충전부를 연결합니다.'
 },
 'galaxy-s25-plus':{
  size:[75.8,158.4,7.3,8.6],finish:['#c9cbd0','#84878f','#f6f7f9'],
  lenses:[[12.9,13,7.15],[12.9,29.7,7.15],[12.9,46.8,7.15]],flash:[28,21.4],
  cell:[5,57,72,133],board:[21,3,72,53],shield:[31,23,60,47],sub:[29,134,72,154],coil:[38,82,21.5],
  cables:[[[35,51],[35,57],[26,70],[26,93],[17,120],[17,139]],[[56,51],[55,94],[45,115],[46,138]]],
  note:'갤럭시 S25보다 긴 배터리가 가운데에 놓여 있습니다. 위쪽 메인보드와 아래쪽 충전 기판 사이로 두 개의 넓은 케이블이 이어집니다.'
 },
 'galaxy-s25-ultra':{
  size:[77.6,162.8,8.2,4.6],finish:['#c3bdb1','#897f73','#f1eee7'],ultra:true,
  lenses:[[14.1,14.5,7.8],[14.1,33,7.8],[14.1,51,7.8],[31,33,5.7]],flash:[31,23.8],
  cell:[6,66,67,138],board:[22,4,73,60],shield:[43,23,64,48],sub:[5,139,49,158],coil:[38,83,22],
  cables:[[[38,57],[38,62],[24,73],[24,126],[20,139]],[[46,57],[46,63],[35,80],[35,126],[27,139]],[[57,58],[57,72],[60,82],[60,105],[57,114],[57,143]]],
  note:'왼쪽 카메라 세 개 중 맨 아래 5배 망원 카메라는 렌즈 뒤에서 빛을 꺾어 옆으로 보냅니다. 배터리 오른쪽 긴 공간에는 S펜이 들어갑니다.'
 }
}
export function phoneDrawing(id){
 const layout=layouts[id]
 if(!layout)throw new Error('Unknown phone variant')
 const {apple,pro,ultra,size:[w,h,d,r],finish:[paint,rim,shine],lenses,flash,cell,board,haptic,sim,shield,sub,coil,cables}=layout
 const {piece,face,wire,surface,frames,rows,shapes,defs,ramp,color,circle,alloy,ice,gold}=orthographic(0)
 const ink='#1b2028',edge='#48505c',steel='#afb9c0',bright='#ebeff2',graphite='#343840',pcb=apple?'#202631':'#17636d'
 const mid=w/2,bed=2.05,deck=d-1.35
 const satin=ramp('ph-satin','#f1f1ee','#9fa6ad','#e7e8e6','#babec1','#f9f9f8')
 const ceramic=ramp('ph-back',shine,paint,color(paint,.98),color(paint,1.08))
 const grip=ramp('ph-rail',rim,shine,paint,rim,shine,paint)
 const black=ramp('ph-film','#212631','#424752','#242730','#31353c')
 const glass=ramp('ph-glass','#080c14','#1d2939','#354152','#0f151e','#1d2332')
 const lens=ramp('ph-lens','#010307','#191d34','#060816','#183545','#04070d')
 const weld=ramp('ph-weld','#bdab87','#f6eac8','#d1c8ac','#e6deca')
 const copper='#bb753c'
 const SHAPE={cover:'L0-0',frame:'L0-1',board:'L1-0',camera:'L1-1',battery:'L1-2',usb:'L1-3',oled:'L2-0',front:'L2-1'}
 const offsets={front:[36,-36,-109],oled:[24,-24,-74],frame:[12,-12,-20],usb:[-45,43,19],battery:[-35,34,51],board:[32,-32,67],camera:[-24,-19,62],cover:[-46,46,166],...layout.apart}
 const part=(name,fn,offset=offsets[name])=>piece(SHAPE[name],offset,fn)
 function corners(x,y,X,Y,z,R,n=6){
  const a=Math.min(R,(X-x)/2,(Y-y)/2)
  if(!a)return [[x,y,z],[X,y,z],[X,Y,z],[x,Y,z]]
  const p=[]
  for(const [i,[u,v]] of [[X-a,Y-a],[x+a,Y-a],[x+a,y+a],[X-a,y+a]].entries()){
   for(let j=0;j<=n;j++){
    const t=(i+j/n)*Math.PI/2
    p.push([u+a*Math.cos(t),v+a*Math.sin(t),z])
   }
  }
  return p
 }
 function wall(a,b,base,fill){
  // One projected strip for the near wall prevents thin white facets at high zoom.
  const lo=[],hi=[]
  const n=a.length
  for(let i=0;i<n;i++){
   const j=(i+1)%n,dx=a[j][0]-a[i][0],dy=a[j][1]-a[i][1]
   const t=Math.atan2(-dx,dy)
   face([a[i],a[j],b[j],b[i]],color(base,.78+.18*Math.cos(t-1.5)),base,base,0,false)
  }
  for(let i=Math.round(n*7/8);i<=Math.round(n*11/8);i++){
   lo.push(a[i%n]);hi.push(b[i%n])
  }
  surface([...lo,...hi.reverse()],fill,edge,.105)
 }
 function slab(x,y,X,Y,z,Z,R,col,fill=col,side=color(col,.72),line=edge,stroke=.13){
  const n=R>3?9:R>1?4:2
  const a=corners(x,y,X,Y,z,R,n),b=corners(x,y,X,Y,Z,R,n)
  face(a,col,col,col,0,false)
  if(Z>z)wall(a,b,col,side)
  face(b,col,fill,line,stroke)
 }
 const patch=(x,y,X,Y,z,col,fill=col,R=.15,line=col,s=.05)=>face(corners(x,y,X,Y,z,R,2),col,fill,line,s)
 function disk(x,y,z,R,col,fill=col,stroke=col,k=.06,n=28){
  face(circle(x,y,z,R,n),col,fill,stroke,k)
 }
 function tube(x,y,z,Z,R,col,fill=col,side=grip,R2=R){
  const a=circle(x,y,z,R,44),b=circle(x,y,Z,R2,44)
  face(a,col,col,col,0,false)
  wall(a,b,col,side)
  face(b,col,fill,edge,.115)
 }
 function screw(x,y,z,R=.86){
  disk(x,y,z,R,steel,alloy,ink,.13,12)
  disk(x,y,z+.02,R*.48,edge,edge,ink,.04,6)
  wire(bright,.07,[x-R*.4,y-.2,z+.045],[x+R*.4,y+.2,z+.045])
 }
 function fleck(x,y,z,ww,hh,col){
  face([[x,y,z],[x+ww,y,z],[x+ww,y+hh,z],[x,y+hh,z]],col,col,col,0)
 }
 function serial(x,y,z,W,col){
  for(const [i,k] of [.33,.98,.87,.97,.62].entries())fleck(x,y+i*.54,z,k*W,i===0?.32:.16,col)
 }
 function matrix(x,y,z,unit,col){
  for(let i=0;i<12;i++)for(let j=0;j<12;j++)if((i*j+i*3+j*j*5)%13<6)fleck(x+i*unit,y+j*unit,z,unit,unit,col)
 }
 function trace(x,y,z,n,dx){
  for(let i=0;i<n;i++){
   const u=x+dx*i
   fleck(u,y,z,.47,1.08,i%4?'#d2a768':steel)
   fleck(u,y+.13,z+.02,.47,.64,i%4?'#e7d4a7':graphite)
  }
 }
 function flex(path,width,z,col,border){
  const belt=(thick,zz,c)=>{
   const sides=path.map(([x,y],i)=>{
    const a=path[Math.max(0,i-1)],b=path[Math.min(i+1,path.length-1)]
    const t=Math.atan2(b[0]-a[0],b[1]-a[1]),dx=thick*Math.cos(t)/2,dy=-thick*Math.sin(t)/2
    return [[x+dx,y+dy,zz],[x-dx,y-dy,zz]]
   })
   for(let i=1;i<sides.length;i++){
    const [a,b]=sides[i-1],[A,B]=sides[i]
    face([a,b,B,A],c,c,c,.075)
   }
  }
  if(border)belt(width+.32,z-.015,border)
  belt(width,z,col)
 }
 // Ports and antenna breaks on the milled vertical walls.
 function port(x,y,z,W,H,R,col,stroke=edge,right=false){
  const rotate=([u,v])=>right?[x,y+u,z+v]:[x+u,y,z+v]
  face(corners(-W/2,-H/2,W/2,H/2,0,R,5).map(rotate),col,col,stroke,.11)
 }
 function rails(){
  for(const x of [0,w])for(const [start,end] of [[r, h-r]]){
   const X=x===0?1.45:w-1.45
   face([[X,start,bed],[X,end,bed],[X,end,d-.48],[X,start,d-.48]],rim,rim,edge,.08,false)
  }
  const a=corners(0,0,w,h,1.2,r,9),b=corners(0,0,w,h,d-.48,r,9)
  wall(a,b,paint,grip)
  const c=corners(1.65,1.65,w-1.65,h-1.65,d-.48,r-1.65,9)
  for(let i=0;i<a.length;i++){
   const j=(i+1)%a.length
   face([b[i],b[j],c[j],c[i]],paint,paint,paint,0,false)
  }
  for(const [p,col,t] of [[b,shine,.21],[c,rim,.15]])surface([...p,...[p[0]]],'none',col,t)
  const z=(d+.72)/2
  const ends=layout.ends||{}
  for(const x of ends.feet||[r+2,w-r-2])port(x,h+.03,z,.82,d-1.65,.1,rim)
  for(const y of ends.right||[r+4,h-19])port(w+.03,y,z,.88,d-1.65,.1,rim,edge,true)
  // The far sides show only when the handset is turned.
  const far=p=>face(p,rim,rim,edge,.1,false),lo=z-(d-1.65)/2,hi=z+(d-1.65)/2
  for(const y of ends.left||[])far([[-.03,y-.44,lo],[-.03,y+.44,lo],[-.03,y+.44,hi],[-.03,y-.44,hi]])
  for(const x of ends.top||[])far([[x-.41,-.03,lo],[x+.41,-.03,lo],[x+.41,-.03,hi],[x-.41,-.03,hi]])
  port(mid,h+.04,z,9.3,3.26,1.5,ink,shine)
  port(mid,h+.08,z,6.82,.83,.39,steel,rim)
  port(mid,h+.11,z,5.85,.43,.19,graphite)
  if(apple){
   for(const s of [-1,1]){
    port(mid+s*6.8,h+.05,z,1.42,1.42,.7,edge,shine)
    for(let i=0;i<(ends.holes?ends.holes[+(s>0)]:s>0?5:3);i++)port(mid+s*(10+i*2.37),h+.04,z,1.49,1.49,.74,ink,rim)
   }
  }else{
   port(ends.speaker||(ultra?mid+13:mid-13),h+.035,z,11.2,1.78,.8,ink,shine)
   for(const x of ends.pins||[mid-7,mid+6.7])port(x,h+.04,z,.92,.92,.45,ink)
   port(ends.sim||(ultra?mid-22:mid+21),h+.05,z,15,2,.74,paint,rim)
   if(ultra)port(w-6.35,h+.08,z,6.9,4.12,2,rim,bright)
  }
  // Power and volume keys are on the right from the front of a Galaxy.
  for(const [side,y,W] of layout.keys||(apple?[[1,34,7],[1,48,11],[1,62,11],[-1,54,16],[-1,h-35,15]]:[[-1,45,21],[-1,68,10]])){
   const x=side>0?w+.21:-.21
   slab(x-.38,y-W/2,x+.38,y+W/2,z-1.12,z+1.12,.35,rim,alloy,rim)
   port(x+.4*side,y,z,W,2.25,1,paint,edge,true)
  }
 }
 if(layout.hinge){
  drawFoldable(layout,{part,face,wire,surface,color,ramp,alloy,ice,gold,ink,edge,steel,bright,graphite,pcb,
   satin,ceramic,grip,black,glass,lens,weld,copper,corners,wall,slab,patch,disk,tube,screw,fleck,serial,
   matrix,trace,flex,port,chip,shieldCan,ring,emblem,optics})
  return sheet()
 }
 const tools={part,face,wire,surface,color,ramp,circle,alloy,ice,gold,ink,edge,steel,bright,graphite,pcb,satin,ceramic,grip,black,glass,lens,weld,copper,
  corners,wall,slab,patch,disk,tube,screw,fleck,serial,matrix,trace,flex,port,chip,shieldCan,ring,rails,emblem,optics,pieces:()=>rows.length}
 if(layout.own){
  const inner=layout.own(layout,tools)
  return {...sheet(),partial:frames[1].filter(([,i])=>i!==inner)}
 }
 const own=layout.parts?.(layout,tools)||{}
 // The display faces down when the handset is viewed through the rear glass.
 part('front',()=>{
  slab(.28,.28,w-.28,h-.28,0,.62,r-.28,ink,glass,ink)
  patch(1.5,1.5,w-1.5,h-1.5,.68,'#182438',glass,r-1.5)
  for(const z of [-.04,.72]){
   if(apple)slab(mid-10,3.9,mid+10,9.55,z,z+.01,2.82,'#05070c')
   disk(mid+(apple?7:0),apple?6.72:layout.eye||5.1,z+.02,apple?1.88:1.72,'#050608',lens,'#465064',.24)
  }
 })
 part('oled',own.oled||(()=>{
  slab(.75,.75,w-.75,h-.75,.73,1.28,r-.75,'#1b242c',black)
  slab(2,2,w-2,h-2,1.28,1.33,r-1.9,'#87929c',alloy)
  patch(3.1,3.1,w-3.1,h-3.1,1.34,ink,black,r-3)
  patch(4,11,w-4,h-10,1.36,graphite,black,2)
  if(apple)patch(mid-10,3.9,mid+10,9.55,1.4,ink,glass,2.7)
  disk(apple?mid+7:mid,apple?6.75:5.1,1.43,1.8,ink,lens,steel,.12)
  flex([[mid,h-5],[mid,h-22],[mid+10,h-32],[mid+10,h-64]],11,1.45,'#131922',edge)
  patch(mid+4,h-66,mid+16,h-63,1.51,copper,gold)
  trace(mid+4.8,h-65,1.54,12,.88)
  matrix(11,h-17,1.42,.35,'#bcbdb2')
  serial(17,h-16,1.46,11,steel)
 }))
 part('frame',own.floor||(()=>{
  slab(0,0,w,h,1.25,bed,r,rim,satin,grip)
  patch(1.65,1.65,w-1.65,h-1.65,bed+.03,ink,black,r-1.65)
  patch(2.3,2.3,w-2.3,h-2.3,bed+.06,steel,satin,r-2.3)
  patch(3.5,3.5,w-3.5,h-3.5,bed+.09,ink,black,r-3.5)
  const [u,v,U,V]=cell
  patch(u-.4,v-.4,U+.4,V+.4,bed+.12,steel,alloy,1.6)
  patch(u+2,v+1,U-2,V-1,bed+.15,'#997043',gold,1.4)
  for(let y=v+5;y<V-2;y+=6)fleck(u+3,y,bed+.18,U-u-6,.27,'#ffe5ab')
  for(const x of [3.04,w-3.05]){
   for(const y of [r+1,22,41,h*.5,h-47,h-20,h-r-1])screw(x,y,d-.68,.72)
   for(const y of [h*.42,h*.65])patch(x-.52,y,x+.52,y+7,d-.63,'#ac9750',gold)
  }
  if(ultra){
   slab(67.4,53,75.2,160.8,2.45,deck,2.5,ink,black)
   slab(68.25,56,74.2,161,deck+.04,deck+.2,2.5,edge,black)
   patch(69.8,142,72.7,155,deck+.28,ink,glass,1.4)
   patch(68.35,157,74,160.4,deck+.28,steel,alloy,1.1)
   for(const y of [72,96,130])fleck(68.6,y,deck+.22,5.2,.29,edge)
  }
 }))
 const powerCell=()=>{
  const [x,y,X,Y]=cell,z=deck-.43
  if(pro){
   // Two convex volumes share one uninterrupted stamped L-shaped skin.
   const [u,v]=layout.elbow
   slab(x,y,u,Y,bed+.31,z,2.7,steel,satin)
   slab(u-4,v,X,Y,bed+.31,z,2.6,steel,satin)
   const arc=(a,b,start,R=2.2)=>Array.from({length:7},(_,k)=>{
    const t=(start+k/6)*Math.PI/2
    return [a+R*Math.cos(t),b+R*Math.sin(t),z+.045]
   })
   const top=[...arc(x+2.2,y+2.2,2),...arc(u-2.2,y+2.2,3),...arc(u+2.2,v-2.2,1).reverse(),
    ...arc(X-2.2,v+2.2,3),...arc(X-2.2,Y-2.2,0),...arc(x+2.2,Y-2.2,1)]
   surface(top,satin,'#5b5e60',.29)
   surface(top,'none','#f7f9f8',.12)
   fleck(x+2,y+9,z+.1,3.2,3.2,'#9e907c')
   for(const a of [12,30,48])patch(a,Y-2.8,a+7.8,Y+.18,z+.13,ink,black,.55)
   serial(8,Y-8,z+.13,26,'#6c6b69')
  }else{
   const silver=apple?ink:'#dedcd3'
   slab(x,y,X,Y,bed+.34,z,2.05,silver,apple?black:ice,apple?ink:steel)
   patch(x+.81,y+.81,X-.81,Y-.81,z+.035,silver,apple?black:ice,1.36,apple?'#56585a':steel,.13)
   for(const a of [x+.44,X-.8])fleck(a,y+2,z+.06,.29,Y-y-4,apple?'#656970':bright)
   if(apple){
    patch(x+.44,Y-6,X-.44,Y-1,z+.055,ink,black,.6)
    serial(x+3,Y-14,z+.1,29,'#95969b')
    matrix(X-7,Y-15,z+.1,.29,'#87898c')
    disk(x+4.7,Y-16,z+.11,1.4,'#888e94')
   }else{
    matrix(mid-3,y+12,z+.1,.48,'#4c5052')
    serial(mid-11,y+22,z+.125,28,ink)
    for(let j=0;j<3;j++)serial(mid-12,y+31+4*j,z+.125,26,'#454647')
    for(let i=0;i<32;i++)fleck(mid-8+i*.55,Y-14,z+.1,.15+i%3*.08,4,ink)
    for(let i=0;i<7;i++)fleck(x+1,y+3+i*3.3,z+.11,1.6,2.2,edge)
    for(const dx of [-6,0,6])disk(mid+dx,Y-19,z+.1,1.8,silver,ice,edge,.23)
   }
  }
 }
 part('battery',own.battery?()=>own.battery(powerCell):powerCell)
 function chip(x,y,X,Y,z,c=ink){
  patch(x,y,X,Y,z,c,black,.45,'#787d84',.12)
  disk(x+.65,y+.65,z+.04,.22,steel)
  if(X-x>5&&Y-y>5)serial(x+.9,y+1.7,z+.04,(X-x)*.7,'#858a91')
 }
 function shieldCan(x,y,X,Y,z,fill=satin){
  slab(x,y,X,Y,z-.48,z,.87,'#c4beb1',fill,edge,edge,.16)
  for(const u of [x+.77,X-.77])for(const v of [y+.81,Y-.81])disk(u,v,z+.05,.17,edge)
 }
 // Cable ends lie on the lower board of the S26.
 if(own.eye)part('camera',own.eye)
 if(own.fold)part('board',own.fold)
 if(own.usb)part('usb',own.usb)
 part('board',own.board||(()=>{
  const [x,y,X,Y]=board,z=deck-.33
  if(ultra){
   // Clearance for the 3× camera, the folded telephoto and the S Pen.
   slab(x,y,40,22,bed+.25,z-.46,2,pcb)
   slab(39,y,X,52,bed+.26,z-.46,1.8,pcb)
   slab(39,49,67,Y,bed+.26,z-.45,1.7,pcb)
   slab(23,20,30,25,bed+.28,z-.43,1,pcb)
  }else{
   if(apple)slab(pro?21:24,3.5,w-4.8,pro?13:44.8,bed+.25,z-.46,3,pcb)
   slab(x,y,X,Y,bed+.26,z-.46,1.8,pcb)
  }
  if(apple){
   slab(23,5,w-6,13,bed+.42,z,1.8,ink,black)
   shieldCan(25,5.45,mid+10,11.4,z+.05)
   patch(30,5.3,mid+5,11.9,z+.1,ink,black,1)
   if(pro){
    slab(49,4.2,64,35,bed+.56,z-.28,2.3,pcb)
    slab(53,4,64,18,bed+.49,z,1.3,ink,black)
    shieldCan(55.6,20,63.8,28.8,z+.14)
    patch(50,10,54,32,z+.15,ink,black,1.6)
    chip(47,60,63.4,87,z)
    for(const a of [49,54.5])patch(a,63,a+4.7,85,z+.05,graphite,black,.6)
    shieldCan(61,88,66,97,z+.1)
    trace(57.5,47,z,8,.82)
    trace(57.5,49,z,8,.82)
    flex([[65,95],[65,110],[65,134]],3.2,z,ink,steel)
    for(const v of [41,54,88,97])shieldCan(47,v,53,v+3.2,z+.05)
   }else{
    slab(24,13,w-5,23,bed+.48,z,1,ink,black)
    shieldCan(w-46.6,24,w-5.4,44,z)
    chip(w-40.6,27.2,w-8,39,z+.11)
    patch(37,37,w-14,42.5,z+.14,ink,black,.5)
    patch(x+1.7,46,X-1.2,91.5,z,ink,black,.85)
    for(const v of [51,62,69,76,82])shieldCan(x+1.5+(v%2)*4,v,x+5+(v%2)*4,v+4,z+.16)
    shieldCan(...sim,z+.13)
    flex([[x+8,111],[x+8,116],[x+10,121]],3,z,ink,steel)
    trace(x+2,90,z+.11,9,1)
    trace(24,14,z+.07,10,.81)
   }
   for(const v of [46,58,73,86,Y-2])screw(X-1.35,v,z+.15)
   for(const u of [24,mid+13,w-10])screw(u,4.8,z+.28)
   for(const v of [15,21,30,40])trace(w-6.17,v,z+.08,3,.6)
  }else{
   // Top shields, microphone, camera flex connectors and board-to-board runs.
   slab(23,4,w-7,18,bed+.6,z,2,ink,black)
   shieldCan(w-29,6,w-9,16.7,z+.18,weld)
   disk(w-14,10,z+.27,2.45,ink,lens,bright,.29)
   chip(23,7,29,16,z+.16)
   const [a,b,A,B]=shield
   shieldCan(a,b,A,B,z+.04,weld)
   patch(a+.6,b+.6,A-.6,B-.6,z+.1,'#ded5bd',weld,.58,steel,.12)
   patch(a+1,B-9,a+5,B-1,z+.15,'#d9b748',gold)
   for(const [u,v] of [[a+3,b+2],[a+8,b+6],[A-2,b+13],[A-5,B-4]])disk(u,v,z+.23,.35,edge)
   for(let v=23;v<44;v+=3.5){
    trace(A+1,v,z+.1,6,.77)
    trace(a-5,v,z+.1,5,.75)
   }
   for(const v of [24,37])chip(A+1.1,v,A+5.4,v+4.5,z+.23)
   for(const u of [a-1,A-4])screw(u,B+2.2,z+.2)
   flex([[X+1,28],[X-2,28],[X-4,31],[A+1,31]],3.1,z+.4,copper,'#ffce7f')
   if(!ultra)flex([[7,54],[21,54],[26,48],[26,42]],2.5,z+.23,copper,'#f5b65b')
   else{
    patch(40,48,59,52,z+.1,'#668875',undefined,.5)
    shieldCan(39,54,61,58,z+.1)
   }
   for(const [i,path] of cables.entries()){
    const W=ultra?i===2?11.8:8.8:i?w>74?15:12.7:11.9
    const [u,v]=path[0]
    flex(path,W,deck+.21,graphite,ink)
    for(const dx of [-W*.36,W*.28,W*.37])wire('#4f535c',.063,...path.map(([a,b])=>[a+dx,b,deck+.255]))
    patch(u-W/2,v-2,u+W/2,v+1,deck+.32,steel,alloy,.25)
    trace(u-W/2+.5,v-1.75,deck+.35,8,W/9)
    const [U,V]=path.at(-1)
    patch(U-W/2,V-.4,U+W/2,V+2.5,deck+.29,steel,alloy,.2)
    const tip=path.length===4?1:2,yy=path[tip][1]+1,xx=path[tip][0]
    face([[xx-2.45,yy+3,deck+.31],[xx+2.45,yy+3,deck+.31],[xx,yy,deck+.31]],bright,bright,bright,0)
    fleck(xx-.65,yy+3,deck+.31,1.3,3.5,bright)
    serial(U-3,V-5,deck+.3,5.3,steel)
   }
   const ant=ultra?[[38,49],[32,49],[26,59],[12,72],[12,118],[18,128],[12,138],[12,144]]:
    w>74?[[67,51],[67,97],[57,118],[57,138]]:[[X-2,50],[X-2,cell[3]-13],[X-4,cell[3]-9],[X-10,cell[3]-5],[X-10,cell[3]+6]]
   flex(ant,4.3,deck+.32,'#245367',edge)
   for(const k of [ant.slice(-2),ultra?ant.slice(0,3):ant.slice(0,2).map(([x,y],i)=>[x,i?59:y])])flex(k,4.3,deck+.355,'#b08c40')
   for(const dx of [-1.6,1.6])wire('#c0a462',.09,...ant.map(([x,y])=>[x+dx,y,deck+.39]))
  }
 }))
 if(!own.usb)part('usb',()=>{
  const z=deck-.18
  if(apple){
   const [a,b,A,B]=haptic
   slab(a,b,A,B,bed+.38,z,1.17,steel,alloy)
   patch(a+.5,b+.5,A-.5,B-.5,z+.05,ink,pro?satin:black,.86,bright,.15)
   serial(a+1.4,(b+B)/2,z+.11,A-a-3,pro?edge:steel)
   if(pro)shieldCan(46,139,55,146,z)
   const x=pro?25:mid-9,y=cell[3]+1
   slab(5,y,x,h-4,bed+.38,z-.35,3.45,ink,black)
   shieldCan(10,y+1.71,x-1.25,h-6,z)
   flex([[x-5,y+3],[mid-3,y+4],[mid,h-6]],5.5,z-.48,ink,edge)
   flex([[mid+3,h-6],[mid+10,h-7],[w-11,h-6]],4.1,z-.53,ink,edge)
   if(!pro)shieldCan(mid+9,h-10,mid+19,h-3.96,z)
   for(const x of [8,mid-11,mid+8,w-10])screw(x,h-5.2,z+.06)
  }else{
   const [x,y,X,Y]=sub
   slab(x,y,X,Y,bed+.38,z-.3,2.14,pcb)
   for(const u of [x+4,X-8]){
    trace(u,y+5,z,5,.8)
    trace(u,y+8,z,6,.88)
    chip(u,y+10,u+4.4,y+13,z+.09)
   }
   shieldCan(ultra?50:6,y+5,ultra?65:26,Y-1.2,z-.03)
   if(!ultra)patch(7,y+3,24,y+9,z+.13,pcb,undefined,1.2)
   for(const u of [x+2,X-3,mid-9,mid+8])screw(u,Y-3,z+.13)
   for(const u of [x+12,X-4])screw(u,y+3,z+.03)
   if(ultra)patch(49,142,63,146,z+.17,ink,black,.48)
  }
  slab(mid-5.8,h-11,mid+5.8,h-2.1,bed+.3,z,.74,steel,satin)
  for(const a of [-7,7]){
   patch(mid+a-1.11,h-10,mid+a+1.11,h-2.94,z+.015,steel,alloy)
   screw(mid+a,h-5.3,z+.075)
  }
  trace(mid-4.72,h-11.86,z+.08,13,.72)
  // The module's receptacle meets the aperture in the frame.
  port(mid,h-2.04,(d+.7)/2,9.04,3.01,1.46,ink,steel)
  port(mid,h-2.01,(d+.7)/2,6.6,.78,.3,steel)
 })
 // Paint the near edge over the seated USB socket and the pen channel.
 part('frame',rails)
 // The camera blocks are below the rear glass. Their protective bezels
 // sit above it, but both travel with the optics when the camera is picked.
 part('camera',own.camera||(()=>{
  const z=deck-.06
  if(apple){
   slab(4,5,pro?26:24,44.6,bed+.3,z,4,'#bbb7b1',satin)
   if(pro){
    slab(22,14,49,34,bed+.32,z,2.68,steel,satin)
    chip(26,17,45,31,z+.14)
    for(const y of [19.6,23.4,27.2])disk(43,y,z+.2,1.4,edge,glass,bright,.12)
    shieldCan(27,35,39,44,z)
    patch(29,36,35,43,z+.14,ink,black,.7)
    for(const y of [38,41])disk(32,y,z+.19,.93,ink,lens,steel,.07)
   }
  }else{
   for(const [i,[x,y,R]] of lenses.entries()){
    const L=ultra&&i===2?38.3:x+R+.62
    slab(x-R-.8,y-R-.65,L,y+R+.66,bed+.39,z,1.4,steel,weld)
    patch(x-R+.48,y-R+.47,x+R-.48,y+R-.47,z+.05,ink,black,.93)
   }
   if(ultra){
    patch(23.2,44,35.7,57.6,z+.11,steel,weld,.82)
    flex([[37,49],[31,49],[27,56],[25,60]],4.3,z+.3,'#b69537',edge)
    chip(27,10,35,19,z+.18)
   }
  }
  for(const [x,y,R] of lenses)tube(x,y,z+.05,z+.59,R*.74,ink,glass,black)
  for(const [x,y] of [[5,pro?16:22.4],[19.9,apple?42.8:51],[19.9,8]])screw(x,y,z+.13,.75)
 }))
 function ring(x,y,z,R,W,col,parts=68){
  const a=circle(x,y,z,R,parts),b=circle(x,y,z,R-W,parts)
  for(let i=0;i<parts;i++){
   const j=(i+1)%parts
   face([a[i],a[j],b[j],b[i]],col,col,col,.05)
  }
 }
 // Coil and magnetic alignment ring on the inside of the back. Keep them
 // with the cover, but lift the Galaxy charging sheet separately in the spread.
 part('cover',()=>{
  const [x,y,R]=coil||[mid,h/2,21],z=d-(own.sheet?.66:.81)
  const winding=(r,col)=>wire(col,.148,...circle(x,y,z,r,52),[x+r,y,z])
  if(apple){
   for(let i=0;i<36;i++){
    if(i===32||i===33)continue
    const p=(a,r)=>[x+Math.cos(a)*r,y+Math.sin(a)*r,z-.09]
    const t=i*Math.PI/18,T=t+.154
    face([p(t,24),p(T,24),p(T,27.2),p(t,27.2)],steel,alloy,edge,.08)
   }
   patch(x-2.95,y+31,x+2.95,y+43,z,steel,alloy,.61)
  }
  own.sheet?.()
  const band=layout.band||6
  ring(x,y,z-.04,R,band,graphite)
  for(let i=0;i<Math.round(band/.75);i++)winding(R-.46-i*.67,i%2?'#ae724a':'#d4945f')
  if(!own.sheet)flex([[x+R*.56,y-R*.61],[x+R*.7,y-R*.92],[x+R*.7,y-R-5]],2.6,z,copper)
 },[-45,44,102])
 function emblem(z,cx=layout.mark?.[0]??mid,cy=layout.mark?.[1]??(apple?h*.495:h-20),k=1){
  const c=apple?rim:color(rim,.84)
  if(apple){
   // The inset is on the rear glass, not on the battery.
   const pts=[[-.3,-4.4],[2.2,-5.1],[3.8,-4.8],[5.1,-3.7],[4,-2.7],[3.45,-1.22],[3.62,.2],[4.22,1.36],[5.62,2.39],[4.7,4.25],[3.1,6],[2.3,6.1],[.1,5.44],[-2.13,6],[-3.4,5.79],[-5,3.5],[-6,.7],[-5.9,-1.6],[-5.55,-3],[-4.25,-4.39],[-2.96,-4.98],[-1.57,-4.96]]
   const at=([u,v])=>[cx+u*k,cy+v*k,z]
   for(let i=0;i<pts.length;i++)face([at([0,0]),at(pts[i]),at(pts[(i+1)%pts.length])],c,c,c,0,false)
   surface(pts.map(at),c)
   face([[0,-5],[.12,-6.4],[1.3,-7.99],[3.2,-8.83],[3,-7.19],[1.98,-5.74]].map(at),c,c,c,0)
  }else{
   const type={S:[7,4,7,1,7],A:[2,5,7,5,5],M:[17,27,21,17,17],U:[5,5,5,5,7],N:[9,13,11,9,9],G:[7,4,5,5,7]}
   let x=cx-10.05
   for(const ch of 'SAMSUNG'){
    const a=type[ch],n=Math.max(...a).toString(2).length
    for(let j=0;j<5;j++)for(let i=0;i<n;i++)if(a[j]&(1<<(n-1-i)))fleck(x+.59*i,cy+j*.55,z,.62,.57,c)
    x+=n*.59+.87
   }
  }
 }
 part('cover',()=>{
  slab(.48,.48,w-.48,h-.48,d-.54,d-.25,r-.48,ink,black)
  slab(.76,.76,w-.76,h-.76,d-.25,d,r-.76,paint,ceramic,grip,rim,.11)
  emblem(d+.065)
  if(apple){
   if(pro)slab(3.64,3.65,42.9,43.94,d+.05,d+1.59,9.86,paint,ceramic,grip,shine,.21)
   else slab(4,4.3,22.42,40.7,d+.04,d+1.29,9.15,rim,grip,grip,shine,.21)
  }
  if(layout.island)slab(...layout.island,d+.02,d+1,10.1,paint,ceramic,grip,shine,.2)
  const [x,y]=flash,z=d+(pro?1.71:.13)
  disk(x,y,z,pro?3.49:apple?2.98:2.41,steel,satin,rim,.23)
  disk(x,y,z+.06,pro?2.88:apple?2.42:1.98,'#f5eee0',ice,bright,.12)
  for(const t of [-.58,.58])disk(x+t,y,z+.13,.57,'#f6e2bb')
  if(apple&&!pro)disk(13.1,22.6,d+1.36,.57,ink)
  if(pro||ultra){
   const y=pro?38:14.45
   disk(x,y,z+.09,pro?3.46:4.2,ink,black,rim,.32)
   disk(x,y,z+.15,pro?2.8:2.9,ink,lens)
   disk(x-1,y-1,z+.22,.55,edge)
   if(pro)disk(38,34.5,z+.12,.7,ink)
  }
 })
 part('camera',()=>optics(d+(layout.island?1.01:apple?pro?1.57:1.23:.02)))
 function optics(z,lift){
  for(const [i,[x,y,R]] of lenses.entries()){
   const Z=z+(lift??(pro?2.2:apple?2.03:ultra&&i===3?1.27:2.26))
   tube(x,y,z,Z-.27,R,apple?rim:graphite,apple?grip:black,apple?grip:black,R-.17)
   tube(x,y,Z-.28,Z,R-.21,apple?paint:ink,apple?grip:black,grip,R-.38)
   disk(x,y,Z+.018,R-.49,ink,glass,apple?bright:edge,.16,48)
   disk(x,y,Z+.08,R-1.06,'#080b12',glass,'#020305',.16)
   // Separate optical stops and AR reflections from the removable outer ring.
   const a=R*(i===1?.65:i===0?.53:.56)
   disk(x,y,Z+.14,a,'#080e18',lens,'#424c5a',.12)
   disk(x,y,Z+.18,a*.75,'#03060b',lens,'#0d1221',.23)
   disk(x,y,Z+.2,a*.49,'#080b14',lens,ink,.13)
   disk(x-a*.33,y-a*.24,Z+.25,a*.218,'#404d79','#404d79','#576895')
   disk(x-a*.4,y-a*.29,Z+.28,a*.087,'#9caed1')
   disk(x+a*.35,y+a*.27,Z+.25,a*.12,'#244759')
   const arc=Array.from({length:12},(_,j)=>[x+(R-.77)*Math.cos(3.52+.075*j),y+(R-.77)*Math.sin(3.52+.075*j),Z+.14])
   wire('#7b8390',.088,...arc)
  }
 }
 return sheet()
 function sheet(){
  const hinge=layout.hinge&&{...phoneHinge(layout),splitLeaves,articulate,spine}
  return {variant:id,hinge,skinKeys:layout.own?[SHAPE.cover,SHAPE.frame]:[SHAPE.cover],alignedOrbit:true,frames,shapes,defs:defs.join(''),solidRows:rows,
   description:layout.note,labelsByKey:layout.labelsByKey,notesByKey:layout.notesByKey}
 }
}
