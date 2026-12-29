// Rear view, connector down. x from the left, y from the top, z from the
// display face, in mm. Outer dimensions are published. Inner landmarks are
// fitted to repair photographs, not metrology. See _tools/phone-art.md.
import {orthographic} from './orthographic.js'
import {phoneHinge,splitLeaves,articulate,spine} from './hinge.js'
import {foldables,drawFoldable} from './foldables.js?v=duo2'
import {galaxyS26,galaxyS26Ultra,iphone18Pro} from './phones-2026.js?v=phone29'
import {iphone16,galaxyS25} from './phones-earlier.js?v=phone29'
export const layouts={
 ...foldables,
 'iphone-16':{
  size:[71.6,147.6,7.8,11.5],finish:['#939fed','#5362aa','#d5dafa'],apple:true,
  model:'iphone-16',parts:iphone16,lenses:[[13.62,13.62,8],[13.62,31.34,8]],flash:[30.01,22.48],mike:[20.54,22.48,.5],eye:[28.3,8.18],
  hump:{foot:[1.4,1.4,26,43.6,12],top:[3.79,3.97,23.45,41,9.6],rise:1.85,glass:3.48},mark:[35.92,72.19,1.33],lead:[[51,59.6],[55,57.6],[58.4,57.6]],
  keys:[[1,34.08,6.9],[1,48.23,11.2],[1,62.43,11.2],[-1,55.33,17.7],[-1,96.23,17.1,true]],
  ends:{hole:[11.55,2.255,1.35],holes:[5,3],feet:[56],right:[15.6,131.9],left:[15.6,131.9],top:[15.3],tray:[104.1,19.64]},
  band:11.7,gap:-.05,cell:[5.4,46,54.2,127],haptic:[55.6,117,65,136],sim:[55.5,93.5,67,112],
  note:'왼쪽의 직사각형 배터리 옆으로 기판이 길게 뻗어 있습니다. 오른쪽 아래에는 진동을 만드는 탭틱 엔진이 세로로 놓여 있습니다.'
 },
 'iphone-16-plus':{
  size:[77.8,160.9,7.8,12],finish:['#93c5c1','#4b797a','#daf1e9'],apple:true,
  model:'iphone-16-plus',parts:iphone16,lenses:[[13.62,13.62,8],[13.62,31.34,8]],flash:[30.01,22.48],mike:[20.55,22.48,.5],eye:[31.5,8.19],
  hump:{foot:[1.4,1.4,26,43.6,12],top:[3.79,3.96,23.45,41,9.6],rise:1.85,glass:3.48},mark:[38.99,78.72,1.4],lead:[[54.4,65.6],[60,57.6],[64.8,57.6]],
  keys:[[1,34.08,6.9],[1,48.23,11.2],[1,62.43,11.2],[-1,55.33,17.7],[-1,109.48,17.1,true]],
  ends:{hole:[11.95,2.255,1.35],holes:[6,4],feet:[62.2],right:[15.7,145.2],left:[15.7,145.2],top:[15.2],tray:[104.1,19.64]},
  band:11.7,gap:-.05,cell:[5.1,45.9,60.8,139.7],haptic:[62,117,71,138],sim:[62,93,74,112],
  note:'아이폰 16보다 넓고 긴 배터리가 본체 왼쪽을 채웁니다. 오른쪽의 긴 기판 아래에는 탭틱 엔진이 세로로 놓여 있습니다.'
 },
 'iphone-16-pro':{
  size:[71.5,149.6,8.25,11.8],finish:['#d9bfa5','#927c6a','#f6e5d4'],apple:true,pro:true,
  model:'iphone-16-pro',parts:iphone16,lenses:[[14.17,14.17,8.1],[14.17,33.41,8.1],[32.16,23.79,8.1]],flash:[32.16,10.22],mike:[38,34.14,.375],eye:[28,7.71],
  hump:{foot:[1.4,1.4,45,46.3,14],top:[4.7,4.7,41.56,42.88,10.4],rise:2.05,glass:4.28},mark:[35.83,73.12,1.38],lead:[[50.8,59],[55.4,50],[59.3,50]],
  keys:[[1,34.08,6.9],[1,48.23,11.2],[1,62.43,11.2],[-1,55.33,17.7],[-1,98.19,17.1,true]],
  ends:{hole:[11.51,2.255,1.35],holes:[5,3],feet:[55.9],right:[15.7,134],left:[15.7,134],top:[15.2],tray:[90.17,16.34]},
  band:10.9,gap:-.07,skip:[29,30],
  cell:[5.7,46.2,62.3,129],elbow:[44.5,100.4],haptic:[41,130,60,139],
  note:'금속으로 감싼 L자형 배터리가 기판 아래까지 이어집니다. 위쪽에는 후면 카메라 세 개와 거리를 재는 라이다 센서가 있습니다.'
 },
 'iphone-18-pro':{
  size:[71.9,150,8.75,11.8],finish:['#d8d9dc','#85888f','#fcfcfd'],apple:true,pro:true,own:iphone18Pro,
  lenses:[[14.1,13.5,7.75],[14.1,33,7.75],[32.4,23.2,7.75]],flash:[58.4,13.2],
  keys:[[1,34.3,6],[1,47.6,10.5],[1,62.7,10.5],[-1,55.5,17],[-1,97,15]],
  ends:{holes:[5,5],feet:[],right:[15.5,134],left:[15.5,134],top:[]},
  note:'알루미늄 본체와 카메라 부분이 한 덩어리입니다. 화면 쪽에서 기판과 카메라를 먼저 넣고, 배터리가 붙은 냉각판 겸 받침을 그 위에 나사로 고정합니다. 뒷면은 유리로 닫습니다. 유심 칸이 있는 국내 모델은 배터리가 이보다 조금 작습니다.'
 },
 'galaxy-s26-ultra':{
  size:[78.1,163.6,7.9,8.6],finish:['#cfdeea','#7f95a8','#f4fafe'],parts:galaxyS26Ultra,ultra:true,apart:{battery:[-41,40,51],board:[39,-39,76],camera:[-16,-27,62]},
  lenses:[[14.5,14.4,8.5],[14.5,32.8,8.5],[14.5,51.2,8.5],[33,32.9,4.6]],flash:[33.1,23.9],sensor:[33,14.5,4.6],island:[4.7,4.2,25.3,61.8],rise:2.1,glass:1.8,mark:[39.05,130.9,1.17],
  blocks:[[8,8.6,19.8,21.3],[5.5,24,24.2,42],[7,43.4,25.2,59.2],[27,28.1,38.2,38.8]],front:[34.6,3.2,43.8,13.2],
  cell:[5.4,67.2,68.4,141.2],coil:[38.6,86.2,21.4],band:14.5,eye:5.2,keys:[[-1,41,20],[-1,67.2,13.4]],
  ends:{feet:[12.8,65.1],speaker:57,sim:21.6,pins:[31],right:[14.7],left:[14.7,148.4],top:[51.3],pen:71.9},
  note:'뒷면의 카메라 세 개는 높이 솟은 받침 위에 놓이고, 3배 망원 카메라는 그 옆에 따로 있습니다. 배터리 위를 지나는 넓은 케이블 두 개 중 오른쪽은 화면으로, 두 갈래로 갈라지는 왼쪽은 하단 충전 기판으로 이어집니다. 배터리 오른쪽의 긴 관에는 S펜이 들어갑니다.'
 },
 'galaxy-s26':{
  size:[71.7,149.6,7.2,8.4],finish:['#cfe0ec','#7f95a8','#f4fafe'],parts:galaxyS26,apart:{battery:[-41,40,51],board:[37,-37,67]},
  lenses:[[13.7,13.9,7.3],[13.6,29.9,7.3],[13.7,46,7.3]],flash:[29.6,21.8],island:[3.6,3.9,23.9,55.9],mark:[36,119],
  cell:[5.7,58.4,67.9,127.4],coil:[35.8,80.9,19.5],band:12,eye:6.2,keys:[[-1,35.4,20],[-1,62,13]],
  ends:{feet:[10.4,61.3],speaker:19.1,sim:52.6,pins:[42.6],right:[13.8,136],left:[13.8],top:[45.7]},
  note:'후면 카메라 세 개가 한 줄의 받침 위에 놓입니다. 기판 아래로 넓은 배터리가 이어집니다. 왼쪽 검은 케이블은 화면으로, 아래에서 둘로 갈라지는 오른쪽 검은 케이블과 주황색 배선은 하단 충전 기판으로 이어집니다.'
 },
 'galaxy-s25':{
  size:[70.5,146.9,7.2,8.2],finish:['#b2c6dd','#76879e','#e7f3ff'],
  model:'galaxy-s25',parts:galaxyS25,apart:{battery:[-41,40,51],board:[37,-37,67]},lenses:[[12.8,12.5,6.9],[12.9,28.7,6.9],[12.7,44.7,6.9]],flash:[26.9,20.5],
  blocks:[[5.8,6,19.6,19,4.4,'round'],[5.3,21,20.6,36.3,5.8],[6.8,39,18.6,50.3,4.4]],
  keys:[[-1,36.2,19],[-1,60.9,10.3]],ends:{speaker:18.4,sim:52.2,pins:[42.1],feet:[9.7,60.5],right:[12.5,134.3],left:[12.4],top:[44.3]},
  cell:[5.2,53,66,122],coil:[35.2,76.8,20.9],band:14.3,eye:5.5,mark:[35.25,114.4,1.2],
  note:'왼쪽에 카메라 세 개가 세로로 놓여 있습니다. 배터리 위를 지나는 넓은 케이블 두 개 중 오른쪽은 충전 기판을, 왼쪽은 화면을 메인보드에 연결합니다.'
 },
 'galaxy-s25-plus':{
  size:[75.8,158.4,7.3,8.6],finish:['#c9cbd0','#84878f','#f6f7f9'],
  model:'galaxy-s25-plus',parts:galaxyS25,apart:{battery:[-41,40,51],board:[37,-37,67]},lenses:[[13.1,12.8,7.15],[13.5,29.7,7.15],[13.1,46.9,7.15]],flash:[28,21.4],
  blocks:[[6,6.2,20.2,19.6,4.5,'round'],[6,22.2,21,37.3,5.8],[7.3,41.5,18.9,52.3,4.4]],
  keys:[[-1,38.4,19.8],[-1,63.1,10.7]],ends:{speaker:20.9,sim:54.5,pins:[44.9],feet:[12.4,63.3],right:[12.8,145.6],left:[12.8],top:[47.1]},
  cell:[5.6,53.5,71.6,132.5],coil:[37.7,81.3,21.4],band:14.7,eye:5.4,mark:[37.9,125.6,1.2],
  note:'갤럭시 S25보다 긴 배터리가 가운데에 놓여 있습니다. 배터리 위를 지나는 넓은 케이블 두 개 중 오른쪽은 충전 기판을, 왼쪽은 화면을 메인보드에 연결합니다.'
 },
 'galaxy-s25-ultra':{
  size:[77.6,162.8,8.2,4.6],finish:['#c3bdb1','#897f73','#f1eee7'],
  model:'galaxy-s25-ultra',parts:galaxyS25,apart:{battery:[-41,40,51],board:[37,-37,67]},ultra:true,lenses:[[14.1,14.5,7.8],[14.1,33,7.8],[14.1,51,7.8],[30.9,31.9,4.75]],flash:[31,23.8],
  blocks:[[7.6,8.2,19.8,20.1,4.6],[5.6,23.4,23.6,41.9,6.6],[7.5,43.5,37.5,58,5.8,'long'],[25.5,27,36.9,38.2,4]],
  keys:[[-1,41.5,20],[-1,67.2,10.8]],ends:{speaker:55.4,sim:21.4,pins:[30.6],feet:[12.7,63.4],right:[13.9],left:[14,148.9],top:[51.6]},
  cell:[6.1,61,66.6,137.5],coil:[38.5,84.2,21.4],band:14.5,eye:5.3,mark:[38.8,130.4,1.2],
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
  const ends=layout.ends
  for(const x of ends.feet)port(x,h+.03,z,.82,d-1.65,.1,rim)
  for(const y of ends.right)port(w+.03,y,z,.88,d-1.65,.1,rim,edge,true)
  // The far sides show only when the handset is turned.
  const far=p=>face(p,rim,rim,edge,.1,false),lo=z-(d-1.65)/2,hi=z+(d-1.65)/2
  for(const y of ends.left)far([[-.03,y-.44,lo],[-.03,y+.44,lo],[-.03,y+.44,hi],[-.03,y-.44,hi]])
  for(const x of ends.top)far([[x-.41,-.03,lo],[x+.41,-.03,lo],[x+.41,-.03,hi],[x-.41,-.03,hi]])
  port(mid,h+.04,z,9.3,3.26,1.5,ink,shine)
  port(mid,h+.08,z,6.82,.83,.39,steel,rim)
  port(mid,h+.11,z,5.85,.43,.19,graphite)
  if(apple){
   for(const s of [-1,1]){
    port(mid+s*6.8,h+.05,z,1.42,1.42,.7,edge,shine)
    const [from,step,wide]=ends.hole||[10,2.37,1.49];for(let i=0;i<ends.holes[+(s>0)];i++)port(mid+s*(from+i*step),h+.04,z,wide,wide,wide/2-.005,ink,rim)
   }
  }else{
   port(ends.speaker,h+.035,z,11.2,1.78,.8,ink,shine)
   for(const x of ends.pins)port(x,h+.04,z,.92,.92,.45,ink)
   port(ends.sim,h+.05,z,15,2,.74,paint,rim)
   if(ultra)port(ends.pen||w-6.35,h+.08,z,6.9,4.12,2,rim,bright)
  }
  // Power and volume keys are on the right from the front of a Galaxy.
  if(ends.tray)port(w+.04,ends.tray[0],z,ends.tray[1],2.4,1.1,paint,edge,true)
  for(const [side,y,W,flush] of layout.keys){
   if(flush){far(corners(-W/2,-1.5,W/2,1.5,0,1.4,5).map(([u,v])=>[side>0?w+.04:-.04,y+u,z+v]));continue}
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
 const own=layout.parts(layout,tools)
 // The display faces down when the handset is viewed through the rear glass.
 part('front',()=>{
  slab(.28,.28,w-.28,h-.28,0,.62,r-.28,ink,glass,ink)
  patch(1.5,1.5,w-1.5,h-1.5,.68,'#182438',glass,r-1.5)
  for(const z of [-.04,.72]){
   const [x,y]=apple?layout.eye:[mid,layout.eye||5.1]
   if(apple)slab(mid-10.36,y-3.03,mid+10.36,y+3.03,z,z+.01,3,'#05070c')
   disk(x,y,apple&&z<0?z-.02:z+.02,apple?1.88:1.72,'#050608',lens,'#465064',.24)
  }
 })
 part('oled',own.oled)
 part('frame',own.floor)
 const powerCell=()=>{
  const [x,y,X,Y]=cell,z=deck-.43
  const silver='#dedcd3'
  slab(x,y,X,Y,bed+.34,z,2.05,silver,ice,steel)
  patch(x+.81,y+.81,X-.81,Y-.81,z+.035,silver,ice,1.36,steel,.13)
  for(const a of [x+.44,X-.8])fleck(a,y+2,z+.06,.29,Y-y-4,bright)
  matrix(mid-3,y+12,z+.1,.48,'#4c5052')
  serial(mid-11,y+22,z+.125,28,ink)
  for(let j=0;j<3;j++)serial(mid-12,y+31+4*j,z+.125,26,'#454647')
  for(let i=0;i<32;i++)fleck(mid-8+i*.55,Y-14,z+.1,.15+i%3*.08,4,ink)
  for(let i=0;i<7;i++)fleck(x+1,y+3+i*3.3,z+.11,1.6,2.2,edge)
  for(const dx of [-6,0,6])disk(mid+dx,Y-19,z+.1,1.8,silver,ice,edge,.23)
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
 if(own.motor)part('frame',own.motor)
 if(own.fold)part('board',own.fold)
 if(!apple)part('usb',own.usb)
 part('board',own.board)
 if(own.lead&&!own.over)part('battery',own.lead)
 // The tube of the pen stands nearer than the battery and the boards.
 if(own.silo)part('frame',own.silo)
 if(apple)part('usb',own.usb)
 // Paint the near edge over the seated USB socket and the pen channel.
 part('frame',rails)
 // The camera blocks are below the rear glass. Their protective bezels
 // sit above it, but both travel with the optics when the camera is picked.
 part('camera',own.camera)
 // On an Ultra the battery lead and the narrow cable run nearer than the camera modules.
 if(own.over){part('battery',own.lead);part('board',own.over)}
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
  // Flat rings. Round wires as thin as this leave specks on the glass above them.
  const winding=(r,col)=>{
   const a=circle(x,y,z,r-.148,52),b=circle(x,y,z,r+.148,52)
   for(let i=0;i<52;i++){const j=(i+1)%52;face([a[i],a[j],b[j],b[i]],col,col,'none',0,false)}
   surface([...circle(x,y,z,r,52),[x+r,y,z]],'none',col,.296)
  }
  if(apple){
   for(let i=0;i<36;i++){
    if((layout.skip||[31,32]).includes(i))continue
    const p=(a,r)=>[x+Math.cos(a)*r,y+Math.sin(a)*r,z-.09]
    const t=i*Math.PI/18+(layout.gap||0),T=t+.154
    face([p(t,24),p(T,24),p(T,27.2),p(t,27.2)],steel,alloy,edge,.08)
   }
   patch(x-3,y+31.6,x+3,y+50.8,z,steel,alloy,.61)
  }
  own.sheet?.()
  const band=layout.band||6
  ring(x,y,z-.04,R,band,graphite)
  for(let i=0;i<Math.round(band/.75);i++)winding(R-.46-i*.67,i%2?'#ae724a':'#d4945f')
  if(!own.sheet)flex(layout.lead||[[x+R*.56,y-R*.61],[x+R*.7,y-R*.92],[x+R*.7,y-R-5]],2.6,z,copper)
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
   const t=.59*k,u=.55*k,type={S:[7,4,7,1,7],A:[2,5,7,5,5],M:[17,27,21,17,17],U:[5,5,5,5,7],N:[9,13,11,9,9],G:[7,4,5,5,7]}
   let x=cx-10.05*k
   for(const ch of 'SAMSUNG'){
    const a=type[ch],n=Math.max(...a).toString(2).length
    for(let j=0;j<5;j++)for(let i=0;i<n;i++)if(a[j]&(1<<(n-1-i)))fleck(x+t*i,cy+j*u,z,t+.03,u+.02,c)
    x+=(n*.59+.87)*k
   }
  }
 }
 part('cover',()=>{
  slab(.48,.48,w-.48,h-.48,d-.54,d-.25,r-.48,ink,black)
  slab(.76,.76,w-.76,h-.76,d-.25,d,r-.76,paint,ceramic,grip,rim,.11)
  const k=layout.mark?.[2]||1;emblem(d+.065,undefined,layout.mark?layout.mark[1]+(apple?1.365*k:0):undefined,k)
  if(layout.hump){
   // The glass rises to the camera plateau in one slope.
   const {foot,top,rise}=layout.hump,at=([x,y,X,Y,R],z)=>corners(x,y,X,Y,z,R,9)
   face(at(foot,d+.03),paint,ceramic,rim,.12);wall(at(foot,d+.04),at(top,d+rise),paint,grip);face(at(top,d+rise),paint,ceramic,shine,.2)
   disk(layout.mike[0],layout.mike[1],d+rise+.05,layout.mike[2],ink)
  }
  if(layout.island)slab(...layout.island,d+.02,d+(layout.rise||1),10.1,paint,ceramic,grip,shine,.2)
  const [x,y]=flash,z=d+(pro?layout.hump.rise+.08:.13)
  disk(x,y,z,pro?3.46:apple?3.14:2.41,steel,satin,rim,.23)
  disk(x,y,z+.06,pro?2.88:apple?2.6:1.98,'#f5eee0',ice,bright,.12)
  for(const t of [-.58,.58])disk(x+t,y,z+.13,.57,'#f6e2bb')
  // The range finder of the newer Ultra stands up like the lens below it.
  if(layout.sensor){const [X,Y,R]=layout.sensor;tube(X,Y,d+.02,d+1.29,R,graphite,black,black,R-.17);disk(X,Y,d+1.32,R-.5,ink,glass,edge,.16,48)}
  else if(pro||ultra){
   const y=pro?38.4:14.45
   disk(x,y,z+.09,pro?3.46:4.2,ink,black,rim,.32)
   disk(x,y,z+.15,pro?2.8:2.9,ink,lens)
   disk(x-1,y-1,z+.22,.55,edge)
  }
 })
 part('camera',()=>optics(d+(layout.island?(layout.rise||1)+.01:layout.hump?layout.hump.rise+.02:.02),layout.glass||layout.hump&&layout.hump.glass-layout.hump.rise))
 function optics(base,step){
  for(const [i,[x,y,R]] of lenses.entries()){
   // The fourth lens of an Ultra stands on the glass, beside the others.
   const alone=ultra&&i===3,z=alone?d+.02:base,lift=alone?undefined:step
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
