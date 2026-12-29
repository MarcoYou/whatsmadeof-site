// Hyundai Ioniq 5, long range all wheel drive (2027 model year). Millimetres:
// x to the left of the car, y to the nose (axles at 1500 and -1500), z up.
// Outside: the maker's dimension sheet. Underneath: the maker's straight view
// from above of the opened platform. Frame and cabin: its emergency guide.
// Heights inside the drive units and places noted in vehicle-art.md are estimates.
import {kit,table,span,lerp,mix,tint} from './car-kit.mjs'

const AXLE=1500,TRACK=[814,818.5],WHEEL=369,HUB=366
const paint='#d6d1c9',shade='#bdb8b0',clad='#7b7f84',dark='#2a2d32',rubber='#24262a',glass='#39424d'
const steel='#b9bfc4',cast='#aeb4b9',silver='#d9dde0',black='#33363c',orange='#ef7f22',copper='#c67a3e',seat='#c9c5c0'

// Where a group stands in the opened view: units to the right and up on the
// page. Two columns, in the order of the other car.
const on=(right,up)=>[right,-right,up*Math.sqrt(3)].map(v=>Math.round(v*Math.SQRT1_2*1000)/1000)
const PLACE={shell:on(0,268),body:on(0,138),lid:on(0,60),iccu:on(0,82),cells:on(0,14),tray:on(0,-22),gear:on(0,-104),
 cabin:on(172,262),floor:on(172,261.9),wires:on(172,150),cool:on(232,96),front:on(220,-46),back:on(112,-52)}
const above=(p,up)=>[p[0],p[1],p[2]+up]

export function ioniq5(){
 const car=kit(),{part,both,face,tube,skin,sheet,upright,across,flat,slab,soft,turned,rod,beam,rail,dot,within,corners}=car
 const circle=(n,f)=>span(0,1,n).map(t=>f(t*2*Math.PI))
 const bolts=(pts,z,r=9,c='#e3e6e8')=>pts.forEach(([x,y])=>dot(c,[x,y,z],r,'z',6))

 // ── Battery ───────────────────────────────────────────────────────────────
 const pack=[[-307,1054],[307,1054],[615,838],[615,-899],[300,-1067],[-300,-1067],[-615,-899],[-615,838]]
 const inset=d=>pack.map(([x,y])=>[x*(1-d/615),y-Math.sign(y)*d])
 const columns=[[448,836],[15,403],[-420,-32],[-852,-464]]
 // Four columns of eight modules. Twelve pouch cells stand on edge in each one.
 part('L0-0',PLACE.cells,()=>{
  for(const [y,Y] of columns)for(const s of [-1,1])for(let i=0;i<4;i++){
   const x=s>0?14+i*138:-14-(i+1)*138,X=x+134
   slab('#4a4e55',x,y,X,Y,186,282,0,{top:'#565b63',side:'#3c4046'})
   for(let k=1;k<6;k++)face('#3a3e44',[x+k*22.3-1.6,y+10,283],[x+k*22.3+1.6,y+10,283],[x+k*22.3+1.6,Y-10,283],[x+k*22.3-1.6,Y-10,283])
   face('#e4e8ea',[x,(y+Y)/2-4,283.6],[X,(y+Y)/2-4,283.6],[X,(y+Y)/2+4,283.6],[x,(y+Y)/2+4,283.6])
   for(const e of [x+22,X-22])slab(copper,e-11,y+2,e+11,y+24,283,291,0)
   for(const e of [x+4,X-4])slab('#8d939a',e-4,y,e+4,Y,186,284.5,0)
  }
  // The copper bars that link the modules run along the middle.
  tube(orange,7,[0,840,290],[0,-850,290])
 })
 part('L0-1',PLACE.tray,()=>{
  sheet('#a9b0b6',pack,flat,168,176,{top:'#c3c9cd'})
  skin(i=>tint('#a9b0b6',i?1:.9),[pack.map(([x,y])=>[x,y,168]),pack.map(([x,y])=>[x,y,300])],{closed:true})
  skin('#8f969c',[inset(26).map(([x,y])=>[x,y,300]),inset(26).map(([x,y])=>[x,y,177])],{closed:true})
  skin('#c2c8cc',[pack.map(([x,y])=>[x,y,300]),inset(26).map(([x,y])=>[x,y,300])],{closed:true})
  // Coolant runs in flat channels under the modules.
  for(const [y,Y] of columns)for(const x of span(-520,520,8))slab('#d5dadd',x-46,y+16,x+46,Y-16,177,182,18)
  for(const y of [425,-9,-442])slab('#99a0a6',-588,y-14,588,y+14,177,240)
  both(()=>{slab('#6b7278',616,-880,690,820,200,232,0);for(const y of span(-840,780,9))dot('#e3e6e8',[655,y,233],10)})
 })
 // The lid goes up on its own, so that the modules can be seen.
 part('L0-1',PLACE.lid,()=>{
  const lid=inset(3)
  sheet('#3f444b',lid,flat,301,309,{top:'#4a5058',side:'#33373d'})
  slab('#565c65',-104,-1010,104,880,309,316,14)
  for(const s of [-1,1])for(const y of [425,-9,-442]){
   slab('#575d66',s>0?205:-560,y-30,s>0?560:-205,y+30,309,314,12)
   for(const k of [90,250])slab('#50565f',s>0?150:-420,y-k-40,s>0?420:-150,y-k-20,309,312,8)
  }
  bolts([-9,425,-442].flatMap(y=>[[218,y],[-218,y]]),317,15);bolts([[372,825],[-372,825]],311,15)
  both(()=>{for(const y of span(-860,800,14))dot('#cfd4d8',[600,y,310],8)});for(const x of span(-250,250,4)){dot('#cfd4d8',[x,1040,310],8);dot('#cfd4d8',[x,-1054,310],8)}
 })
 // Contactors, fuse and the battery controller at the rear end of the pack.
 part('L0-2',PLACE.cells,()=>within(([x,y,z])=>[x,-y,z],()=>{
  soft('#5c626b',-250,868,186,60,1010,272,12,{top:'#6d747e'})
  for(const x of [-190,-110,-30])turned('#d8dcdf',[x,940,272],[x,940,292],[[0,30],[20,30]],14)
  slab(orange,80,880,240,1000,186,262,10,{top:'#f79a4a'})
  slab('#e8ebed',110,912,210,968,262,270,6)
 }))
 const iccu=()=>{
  soft('#a7adb2',-222,-800,338,222,-512,452,14,{top:'#ced3d6'})
  slab('#dfe3e5',-196,-776,196,-536,452,458,14);slab('#b7bdc2',-196,-660,20,-655,458,460);slab('#b7bdc2',16,-660,21,-536,458,460)
  for(const x of span(-206,206,6))for(const y of [-794,-518])dot('#8b9298',[x,y,454],8)
  for(const [x,y] of [[-236,-590],[238,-700]])turned(orange,[x,y,392],[x+Math.sign(x)*46,y,392],[[0,30],[30,30],[46,22]],12)
  for(const x of [60,130])turned('#8f969c',[x,-510,372],[x,-470,372],[[0,15],[40,15]],10)
  slab('#2f3338',-120,-510,-20,-484,360,410,4)
 }
 part('L0-3',PLACE.iccu,iccu)

 // ── Drive units ───────────────────────────────────────────────────────────
 const back=[[-1800,300],[-1790,470],[-1700,548],[-1560,546],[-1440,490],[-1385,400],[-1390,290],[-1460,232],[-1600,226],[-1740,246]]
 const fore=[[1850,330],[1846,480],[1770,552],[1640,556],[1500,500],[1420,410],[1430,290],[1500,236],[1660,236],[1800,262]]
 const rim=o=>{const c=[0,1].map(i=>o.reduce((s,p)=>s+p[i],0)/o.length);return o.map(p=>mix(p,c,.11))}
 // The motor is cut open towards the reader, as in the maker's own section.
 function motor(cy,cz,x0,x1,R,gear){
  const from=.76,to=1.52,a=[x0,cy,cz],b=[x1,cy,cz],L=x1-x0
  turned(i=>i%2?tint(cast,.92):cast,a,b,[[0,R-14],[10,R],[L*.3,R],[L*.34,R+7],[L*.64,R+7],[L*.68,R],[L-10,R],[L,R-14]],26,{from,to,caps:false})
  turned('#4a4f57',[x0+46,cy,cz],[x1-46,cy,cz],[[0,R-20],[L-92,R-20]],26,{from:from+.02,to:to-.02,caps:false})
  turned('#5d636c',[x0+46,cy,cz],[x1-46,cy,cz],[[0,R-52],[L-92,R-52]],26,{caps:false})
  // Flat copper bars bent like hairpins stand out at both ends of the core.
  for(const [x,k] of [[x0+46,-1],[x1-46,1]])for(const t of span(0,1,30).slice(1)){
   const q=t*2*Math.PI,at=(r,d,w)=>[x+k*d,cy+r*Math.sin(q+w),cz+r*Math.cos(q+w)]
   face(t*30%2<1?copper:'#dd9658',at(R-24,0,0),at(R-24,30,.09),at(R-48,30,.09),at(R-48,0,0))
  }
  turned('#c9ced2',[x0+60,cy,cz],[x1-60,cy,cz],[[0,30],[4,R-60],[L-124,R-60],[L-120,30]],22)
  rod('#e8ebed',[x0+8,cy,cz],[x1+20,cy,cz],24,12)
  gear()
 }
 const unitBack=()=>motor(-1628,392,-218,92,138,()=>{
  // Two stage reduction gear and differential on the left, output on the wheel centre.
  sheet(cast,back,upright,96,238,{top:'#c2c8cc',side:'#a2a9ae'})
  for(const [y,z,r] of [[-1628,392,96],[-1500,366,104]])turned('#b7bdc2',[238,y,z],[262,y,z],[[0,r],[18,r-8],[24,r-40]],18)
  for(const [y,z] of rim(back))dot('#e3e6e8',[239.5,y,z],9,'x',6)
  turned('#8b9298',[262,-1500,366],[300,-1500,366],[[0,42],[38,36]],14);turned('#8b9298',[-218,-1500,366],[-256,-1500,366],[[0,42],[38,36]],14)
  rod('#a4abb0',[-218,-1500,366],[96,-1500,366],34,12)
  turned('#2f3338',[170,-1775,470],[170,-1835,470],[[0,52],[40,52],[60,36]],14)
  slab(cast,-210,-1530,90,-1400,262,300,20)
 })
 part('L1-0',PLACE.back,unitBack)
 function inverter(x,y,X,Y,z,Z,plug){
  soft('#a7adb2',x,y,z,X,Y,Z,16,{top:'#d3d8da'});slab('#e4e8ea',x+22,y+22,X-22,Y-22,Z,Z+6,16)
  for(const u of span(x+14,X-14,4))for(const v of [y+9,Y-9])dot('#7d848a',[u,v,Z+1],7)
  // A window shows the power modules on their cooler.
  slab('#2f3338',x+46,y+40,X-46,Y-40,Z+6,Z+7,6)
  for(let i=0;i<3;i++){const u=lerp(x+58,X-58,(i+.5)/3),w=(X-x-116)/3-10;slab('#3f7f6d',u-w/2,y+54,u+w/2,Y-54,Z+7,Z+11,3);slab('#dfe4e6',u-w/2+7,y+66,u+w/2-7,Y-66,Z+11,Z+15,3)}
  plug()
 }
 part('L1-1',above(PLACE.back,14),()=>inverter(-130,-1524,182,-1306,482,552,()=>{slab(orange,150,-1440,232,-1376,496,542,8);turned('#3a5bb0',[232,-1408,519],[246,-1408,519],[[0,24],[14,24]],12)}))
 part('L1-2',PLACE.front,()=>{
  motor(1690,424,-190,96,118,()=>{
   sheet(cast,fore,upright,96,210,{top:'#c2c8cc',side:'#a2a9ae'})
   for(const [y,z,r] of [[1690,424,86],[1500,366,92]])turned('#b7bdc2',[210,y,z],[232,y,z],[[0,r],[16,r-8],[22,r-36]],18)
   for(const [y,z] of rim(fore))dot('#e3e6e8',[211.5,y,z],9,'x',6)
   turned('#8b9298',[232,1500,366],[268,1500,366],[[0,40],[36,34]],14);rod('#a4abb0',[-190,1500,366],[96,1500,366],32,12);turned('#8b9298',[-190,1500,366],[-226,1500,366],[[0,40],[36,34]],14)
   // The coupling that lets the front axle roll freely.
   turned('#3a3e44',[150,1428,370],[150,1360,370],[[0,44],[46,44],[70,28]],14)
   slab(cast,-150,1600,70,1780,540,590,18)
  })
  inverter(-132,1584,104,1806,590,662,()=>{slab(orange,-20,1540,50,1592,606,650,6)})
 })

 // ── Running gear ──────────────────────────────────────────────────────────
 function wheel(cx,cy){
  // Tyre 255/45 R20 and the five-blade wheel of the present model.
  const at=(d,r,q)=>[cx+d,cy+r*Math.sin(q),HUB+r*Math.cos(q)],n=40
  const ring=(d,r)=>circle(n,q=>at(d,r,q))
  skin((i,j)=>i===5||i===6?(j%2?'#2b2d31':'#1f2124'):i<3||i>8?'#303338':rubber,[ring(-112,262),ring(-126,290),ring(-122,336),ring(-100,360),ring(-40,WHEEL),ring(-36,WHEEL),ring(0,WHEEL),ring(36,WHEEL),ring(100,360),ring(122,336),ring(126,290),ring(112,262)])
  skin('#4a4e54',[ring(-112,262),ring(-60,232),ring(70,236),ring(104,258),ring(112,262)])
  skin('#d3d7da',[ring(112,262),ring(116,256),ring(113,249)]);skin('#2b2e33',[ring(113,249),ring(92,244)])
  for(let k=0;k<5;k++){
   const a=k*2*Math.PI/5+.12,line=(r,q,d)=>at(d,r,a+q)
   const lead=[[44,-.75],[110,-.18],[180,-.02],[249,.06]],trail=[[50,.55],[110,.42],[180,.44],[249,.56]]
   skin('#34373c',[lead.map(([r,q],i)=>line(r,q,100+i*2)),mix2(lead,trail,.5).map(([r,q],i)=>line(r,q,92+i*4)),trail.map(([r,q],i)=>line(r,q,96+i*3))])
   skin('#e0e3e5',[lead.map(([r,q],i)=>line(r,q,101+i*2.2)),lead.map(([r,q],i)=>line(r,q+7/r,102+i*2.2))])
   for(const t of [.3,.45,.6,.75])skin('#4d5157',[mix2(lead,trail,t).slice(1).map(([r,q],i)=>line(r,q,97+i*4)),mix2(lead,trail,t+.035).slice(1).map(([r,q],i)=>line(r,q,97+i*4))])
  }
  turned('#3c4046',[cx+60,cy,HUB],[cx+112,cy,HUB],[[0,62],[40,58],[52,40]],20);dot('#c3c8cc',[cx+113,cy,HUB],30,'x',16)
  for(let k=0;k<5;k++)dot('#c3c8cc',at(105,47,k*2*Math.PI/5+.5),8,'x',6)
 }
 const mix2=(a,b,t)=>a.map(([r,q],i)=>[lerp(r,b[i][0],t),lerp(q,b[i][1],t)])
 part('L2-3',PLACE.gear,()=>both(()=>{wheel(TRACK[0],AXLE);wheel(TRACK[1],-AXLE)}))
 function brake(x,y,r,k){
  turned('#c6cbce',[x-16,y,HUB],[x+16,y,HUB],[[0,r],[32,r]],34);turned('#8b9298',[x+16,y,HUB],[x+22,y,HUB],[[0,r-58],[6,r-64]],24)
  for(const q of span(0,1,20).slice(1))dot('#9aa1a6',[x+17,y+(r-24)*Math.sin(q*6.283),HUB+(r-24)*Math.cos(q*6.283)],5,'x',5)
  const g=d=>span(-.44,.44,6).flatMap(q=>[[y+k*(r+20)*Math.cos(q),HUB+(r+20)*Math.sin(q)]]).concat(span(.44,-.44,6).map(q=>[y+k*(r-66)*Math.cos(q),HUB+(r-66)*Math.sin(q)]))
  sheet('#7b8288',g(),upright,x-46,x+46,{top:'#959ca2',side:'#6a7177'})
 }
 part('L2-2',PLACE.gear,()=>{both(()=>{brake(752,AXLE,162,-1);brake(752,-AXLE,162,1)})
  // Electric brake booster at the bulkhead, in front of the driver.
  soft('#4a4f57',300,1230,640,470,1350,770,14);turned('#8b9298',[385,1350,710],[385,1470,710],[[0,52],[80,52],[120,34]],16);soft('#eef0f1',320,1290,772,450,1350,840,12)})
 const coil=(x,y,z0,z1,r,turns,lean=0)=>{const p=t=>[x+lean*t+r*Math.cos(t*turns*6.2832),y+r*Math.sin(t*turns*6.2832),lerp(z0,z1,t)];tube('#26292d',8,...span(0,1,turns*10).map(p))}
 const arm=(a,b,w=34,h=26,c=black)=>rail(c,[a,b],w,h)
 part('L2-0',PLACE.gear,()=>{
  both(()=>{
   // Front: strut, lower arm and knuckle.
   rod('#2b2e33',[690,1512,430],[655,1522,640],30,12);rod('#c3c8cc',[655,1522,640],[647,1526,800],13,8)
   coil(652,1524,600,800,68,5,-6);turned('#30343a',[654,1523,590],[654,1523,602],[[0,84],[12,84]],18)
   sheet(silver,[[-92,-58],[92,-58],[0,96]].map(([u,v])=>[647-u*.9,1526+v]),flat,806,820);turned('#2f3338',[647,1526,820],[647,1526,842],[[0,40],[22,26]],14)
   rail(black,[[690,1500,262],[520,1545,240],[372,1610,236]],70,34);rail(black,[[640,1490,256],[500,1360,238],[372,1330,236]],60,32)
   soft('#53585f',660,1440,250,730,1560,470,18)
   // Rear: five separate links hold the hub from the subframe.
   arm([700,-1420,250],[330,-1360,232],52,34);arm([700,-1590,240],[330,-1620,226],74,40)
   arm([690,-1440,500],[400,-1400,500]);arm([690,-1560,505],[410,-1610,500]);arm([700,-1340,330],[470,-1190,300],40,30)
   coil(560,-1606,262,470,58,4);turned('#30343a',[560,-1606,470],[560,-1606,486],[[0,70],[16,60]],16)
   rod('#2b2e33',[640,-1640,300],[618,-1632,560],26,12);rod('#c3c8cc',[618,-1632,560],[609,-1628,690],12,8);slab(silver,560,-1652,658,-1604,690,706,18);turned('#2f3338',[609,-1628,706],[609,-1628,726],[[0,28],[20,18]],12)
   soft('#53585f',670,-1580,250,730,-1420,500,18)
  })
  // Subframes carry the drive units and the inner ends of the arms.
  both(()=>{rail('#3b3f45',[[540,2010,250],[395,1890,232],[365,1700,226],[372,1420,226],[430,1260,250]],78,56);rail('#3b3f45',[[560,-1230,300],[420,-1330,262],[350,-1500,250],[380,-1700,250],[520,-1880,280]],84,60)
   turned('#5d636c',[430,1250,218],[430,1250,286],[[0,42],[68,42]],16);for(const [x,y] of [[565,-1215],[525,-1890]])turned('#5d636c',[x,y,250],[x,y,330],[[0,50],[80,50]],16)})
  rail('#3b3f45',[[-380,1340,222],[380,1340,222]],96,44);rail('#3b3f45',[[-370,1905,232],[370,1905,232]],70,48)
  rail('#3b3f45',[[-370,-1330,262],[370,-1330,262]],80,56);rail('#3b3f45',[[-400,-1812,262],[400,-1812,262]],80,56)
  tube('#1f2226',11,[-600,1880,300],[-470,1975,290],[470,1975,290],[600,1880,300]);tube('#1f2226',10,[-600,-1800,420],[-470,-1905,400],[470,-1905,400],[600,-1800,420])
 })
 part('L2-1',PLACE.gear,()=>{
  rod('#a4abb0',[-330,1348,300],[330,1348,300],33,14);both(()=>{turned('#26292d',[330,1348,300],[470,1356,300],[[0,40],[20,34],[40,40],[60,33],[80,38],[100,31],[120,35],[140,20]],12);rod('#c3c8cc',[470,1356,300],[690,1392,310],11,8)})
  turned('#5d636c',[110,1290,300],[270,1290,300],[[0,46],[130,46],[160,34]],16);soft('#4a4f57',80,1240,276,170,1330,350,10)
  tube('#8b9298',13,[215,1345,330],[290,1180,480],[330,1060,640])
 })
 // Drive shafts. At the rear the shaft and the wheel bearing are one unit.
 part('L2-4',PLACE.gear,()=>both(s=>{
  for(const [y,x0] of [[AXLE,s>0?268:226],[-AXLE,s>0?300:256]]){
   const a=[x0,y,366],b=[734,y,HUB],L=734-x0
   turned(i=>i===3||i===4||i===5?'#aab1b6':'#2f3338',a,b,[[0,34],[8,46],[60,42],[100,20],[L*.5,17],[L-150,20],[L-110,40],[L-50,48],[L-26,44],[L,36]],16)
   if(y<0)turned('#c3c8cc',[700,y,HUB],[748,y,HUB],[[0,74],[20,74],[24,58],[48,58]],20)
  }
 }))

 // ── Cooling and heating ───────────────────────────────────────────────────
 part('L3-0',PLACE.cool,()=>{
  slab('#4a4f57',-350,2168,350,2204,300,668,0,{top:'#5d636c'})
  sheet('#8d949a',corners(-322,322,322,648,0),across,2204,2208,{top:'#a9b0b6'})
  for(const z of span(334,636,17))face('#6b7279',[-318,2209,z],[318,2209,z],[318,2209,z+5],[-318,2209,z+5])
  both(()=>slab('#33373d',350,2150,384,2210,310,660,8))
  sheet('#33373d',corners(-316,316,316,650,0),across,2128,2166);turned('#2b2e33',[0,2128,482],[0,2084,482],[[0,150],[34,150],[44,130]],30)
  for(let k=0;k<7;k++){const a=k*6.283/7,q=(r,b)=>[r*Math.cos(a+b),2082,482+r*Math.sin(a+b)];face('#4a4f57',q(36,0),q(134,.18),q(136,.62),q(38,.8))}
  turned('#5d636c',[0,2084,482],[0,2070,482],[[0,40],[14,34]],16)
 })
 part('L3-1',PLACE.cool,()=>{
  turned(i=>i%2?'#a9b0b6':'#bcc2c6',[-420,1700,330],[-420,1930,330],[[0,46],[10,58],[80,58],[84,64],[96,64],[100,58],[190,58],[205,48],[230,30]],22)
  slab('#8b9298',-470,1716,-372,1840,386,428,10);slab(orange,-452,1840,-392,1872,392,424,6)
  for(const y of [1730,1890])rod('#8b9298',[-478,y,330],[-512,y,346],13,10)
 })
 part('L3-2',PLACE.cool,()=>{
  // Valve block, chiller and pumps of the heat pump, with their pipes.
  soft('#c3c8cc',-520,1380,560,-330,1500,690,12);for(const [x,y] of [[-480,1420],[-400,1420],[-440,1470]])turned('#2f3338',[x,y,690],[x,y,742],[[0,24],[40,24],[52,14]],12)
  soft('#a9b0b6',-560,1540,520,-420,1620,650,8);for(const z of span(536,634,8))slab('#8b9298',-562,1538,-418,1622,z,z+4,8)
  for(const [x,y,z] of [[-300,1900,360],[340,1960,380]]){turned('#33373d',[x,y,z],[x,y+92,z],[[0,44],[30,46],[60,36],[92,36]],16);turned('#8b9298',[x,y,z],[x,y-22,z],[[0,18],[22,18]],10)}
  soft('#e9ecee',340,1560,690,520,1760,850,22);turned('#30343a',[430,1660,850],[430,1660,880],[[0,34],[30,34]],14)
  tube('#2f3338',14,[-340,2140,610],[-420,2020,600],[-440,1760,560],[-490,1620,560]);tube('#2f3338',14,[330,2140,360],[380,2050,372],[300,1840,330],[-180,1880,330],[-300,1890,360])
  tube('#c3c8cc',9,[-420,1930,340],[-540,1880,420],[-540,1560,500],[-450,1500,600]);tube('#c3c8cc',9,[-420,1700,346],[-430,1560,470],[-380,1500,560])
  tube('#2f3338',13,[440,1740,700],[420,1880,560],[345,1990,425]);tube('#2f3338',13,[-430,1440,565],[-390,1660,470],[-300,1890,385])
  tube('#2f3338',13,[430,1560,720],[420,1400,560],[330,1240,360],[180,1080,320])
 })

 // ── Body structure ────────────────────────────────────────────────────────
 const bodyUp=PLACE.body
 part('L4-0',bodyUp,()=>{
  // Flat floor above the battery.
  slab(steel,-705,-520,705,1010,330,340,0,{top:'#c8cdd1'})
  for(const x of [-480,-290,290,480])slab('#b1b8bd',x-34,-480,x+34,960,340,350,14)
  for(const [y,h] of [[560,52],[120,58],[-330,52]])slab('#a4abb1',-690,y-38,690,y+38,340,340+h,10)
  slab('#b5bbc0',-118,-300,118,1000,340,356,20)
  // Raised floor behind the rear seat, over the rear drive unit.
  skin(steel,[[[-725,-520,340],[725,-520,340]],[[-725,-560,460],[725,-560,460]],[[-700,-830,474],[700,-830,474]],[[-690,-900,640],[690,-900,640]],[[-590,-1240,668],[590,-1240,668]],[[-560,-2080,668],[560,-2080,668]]])
  slab('#dde1e4',-150,-1700,150,-1480,668,672,30);for(const x of [-400,400])slab('#a9b0b5',x-60,-2040,x+60,-1300,668,680,20)
  both(()=>{
   // Front rails run back from the bumper, spread and join the sill.
   rail('#b4bac0',[[535,2175,520],[535,1990,520],[470,1900,520],[470,1420,520],[470,1240,480],[556,1064,390],[700,985,300]],80,120)
   rail('#a9b0b5',[[745,985,270],[750,-860,270]],140,140)
   rail('#b4bac0',[[720,-820,300],[596,-970,370],[500,-1200,550],[500,-1420,590],[500,-2130,590]],86,110)
   // Shotgun rail above the front wheel, strut tower and rear wheelhouse.
   beam('#b9bfc4',[[640,2150,560],[690,2060,650],[720,1960,790],[745,1760,900],[752,1500,960],[745,1240,985],[735,1060,985]],60,70)
   const tower=[[846,600,60,90],[806,566,62,110],[788,524,60,150],[720,516,68,190],[560,508,72,230]].map(([z,x,a,b])=>span(0,1,10).map(t=>[x+a*Math.cos(t*6.283),1522+b*Math.sin(t*6.283),z]))
   skin('#c3c8cd',tower);face('#c9ced2',...tower[0].slice(1))
   const house=(x,r)=>span(-.02,1.02,12).map(t=>[x,-1500+r*Math.cos(t*Math.PI),HUB+r*Math.sin(t*Math.PI)])
   skin('#bcc2c7',[house(745,448),house(582,448)]);face(tint('#bcc2c7',.86),...house(582,448))
  })
  rail('#a4abb1',[[-640,2205,2],[640,2205,2]].map(([x,y])=>[x,y-Math.abs(x)*.045,520]),58,110)
  rail('#a4abb1',[[-600,-2170,590],[600,-2170,590]],52,110)
  rail('#b1b8bd',[[-700,1090,905],[700,1090,905]],70,150);skin('#adb4b9',[[[-690,1060,830],[690,1060,830]],[[-690,1040,560],[690,1040,560]],[[-690,1000,340],[690,1000,340]]])
 })
 part('L4-1',bodyUp,()=>{
  both(()=>{
   const out=table([[200,735],[430,748],[700,766],[1000,752],[1100,734],[1300,664],[1551,566]])
   const line=(pts,w,h)=>beam('#aeb5bb',pts.map(([y,z])=>[out(z),y,z]),w,h)
   // Ring round the doors: pillar, windscreen post, roof rail, sill.
   line([[985,300],[980,520],[955,760],[930,1010]],78,150);line([[960,980],[760,1112],[560,1284],[380,1404],[130,1482],[-219,1500],[-852,1496],[-1223,1478]],60,70)
   line([[-150,360],[-150,600],[-190,900],[-235,1200],[-300,1490]],70,i=>[210,150,120,110,120][i])
   line([[1010,330],[400,322],[-300,322],[-1000,330]],96,170)
   line([[-960,420],[-1080,620],[-1190,850],[-1300,1070],[-1270,1220],[-1130,1380],[-1010,1480]],60,i=>[150,140,140,130,110,100,80][i])
   // Rear quarter and the post beside the tailgate.
   beam('#b9bfc4',[[520,-1223,1470],[540,-1420,1384],[586,-1760,1176],[610,-2020,1020],[620,-2080,900],[616,-2090,690]],56,70);beam('#b9bfc4',[[720,-1300,1030],[708,-1620,1000],[664,-1880,950],[612,-2060,890]],46,74)
   sheet('#c3c8cd',[[-1290,1060],[-1400,860],[-1620,850],[-1850,740],[-2090,760],[-2040,980],[-1690,1200],[-1420,1366]],upright,586,598)
  })
  for(const [y,z,w] of [[400,1440,140],[60,1520,60],[-290,1530,120],[-700,1530,60],[-1160,1512,130]])rail('#a9b0b5',[[-560,y,z],[560,y,z]],w,28)
  rail('#a9b0b5',[[-580,-2130,700],[580,-2130,700]],56,120)
 })

 // ── Electrics ─────────────────────────────────────────────────────────────
 part('L5-0',PLACE.wires,()=>{
  const cable=(r,...p)=>tube(orange,r,...p)
  cable(15,[110,1012,250],[118,1120,262],[210,1260,330],[230,1420,480],[190,1500,610],[70,1545,628],[20,1552,628])
  cable(17,[-66,-1070,262],[-60,-1150,320],[150,-1230,420],[330,-1290,470],[355,-1370,500],[300,-1408,519],[246,-1408,519])
  cable(13,[284,-700,392],[420,-720,380],[500,-860,372],[470,-1060,330],[180,-1090,280],[60,-1072,262])
  cable(12,[-282,-590,392],[-430,-640,400],[-500,-900,560],[-530,-1240,712],[-540,-1700,740],[-610,-1950,850],[-700,-1890,900])
  cable(15,[-690,-1880,850],[-560,-1800,700],[-340,-1560,650],[-180,-1440,560],[-130,-1410,530]);cable(9,[0,1000,250],[-120,1240,300],[-330,1500,380],[-430,1716,408])
  for(const p of [[110,1014,250],[-66,-1072,262],[60,-1074,262]])soft('#f08c35',p[0]-34,p[1]-22,p[2]-26,p[0]+34,p[1]+22,p[2]+26,8)
 })
 part('L5-1',PLACE.wires,()=>{
  // Computers for screens and driving aids behind the dashboard, body and vehicle controllers.
  soft('#6d747e',-120,980,760,80,1080,850,8,{top:'#8b9298'});for(const x of span(-104,64,8))slab('#5d636c',x,990,x+8,1070,850,858)
  soft('#4a4f57',430,880,520,600,980,640,8,{top:'#5d636c'});soft('#4a4f57',-560,930,520,-400,1010,610,8,{top:'#5d636c'})
  soft('#6d747e',200,1180,700,290,1240,800,6);for(const [x,y,z] of [[-480,962,612],[515,930,642]])slab('#3f7f6d',x-46,y-24,x+46,y+24,z,z+3)
 })
 part('L5-2',PLACE.wires,()=>{
  soft('#26292d',-44,610,1406,44,700,1440,8);turned('#7fb0dd',[0,700,1420],[0,712,1418],[[0,15],[12,11]],12)
  soft('#26292d',-60,2278,372,60,2306,452,6);dot('#5b87b4',[0,2307,412],22,'y')
  both(()=>{soft('#26292d',620,-2140,560,696,-2104,640,6);soft('#26292d',596,2150,470,668,2184,548,6);turned('#26292d',[985,720,1118],[985,720,1100],[[0,16],[18,12]],10)})
  turned('#26292d',[0,2318,752],[0,2338,748],[[0,15],[20,12]],10);turned('#26292d',[0,-2286,900],[0,-2304,892],[[0,14],[18,11]],10)
 })
 part('L5-3',PLACE.wires,()=>{slab('#3a3e44',190,1590,430,1765,600,770,8,{top:'#2c2f34'});for(const x of [230,390])turned(x>300?'#b9bfc4':'#b34b3a',[x,1740,770],[x,1740,790],[[0,10],[20,9]],10);slab('#e8d9a8',250,1610,370,1690,770,772)})
 part('L5-4',PLACE.wires,()=>{
  const at=(u,v,d)=>[-764+d,-1880+u,905+v]
  sheet('#3a3e44',corners(-78,-92,78,92,26,3),([u,v],t)=>at(u,v,t),40,0,{top:'#2c2f34'})
  for(const [v,r] of [[34,40]])skin('#8b9298',[circle(18,q=>at(r*Math.cos(q),v+r*Math.sin(q),-2)),circle(18,q=>at((r-6)*Math.cos(q),v+(r-6)*Math.sin(q),-3))])
  for(const [u,v] of [[-15,46],[15,46],[0,32],[-19,24],[19,24]])dot('#c9a35a',at(u,v,-3),5,'x',6)
  for(const u of [-20,20])dot(orange,at(u,-44,-3),14,'x',12)
 })

 // ── Cabin ─────────────────────────────────────────────────────────────────
 const inside=PLACE.cabin
 const lean=(py,pz,deg)=>([x,y,z])=>{const c=Math.cos(deg*Math.PI/180),s=Math.sin(deg*Math.PI/180);return [x,py+(y-py)*c-(z-pz)*s,pz+(y-py)*s+(z-pz)*c]}
 part('L6-0',inside,()=>{
  const chair=cx=>{
   const W=246
   for(const s of [-1,1])slab('#3a3e44',cx+s*170-16,-60,cx+s*170+16,420,356,392,4)
   soft('#6a6e74',cx-W+26,-40,392,cx+W-26,440,470,30)
   soft(seat,cx-W+50,-50,470,cx+W-50,470,590,46,{top:'#d6d2cd'});for(const s of [-1,1])soft(tint(seat,.95),s>0?cx+W-74:cx-W,-60,460,s>0?cx+W:cx-W+74,430,622,34)
   for(const k of [-1,1])slab('#b7b2ac',cx+k*62-2,0,cx+k*62+2,440,590,592)
   within(lean(-70,560,18),()=>{
    soft(seat,cx-W+44,-150,560,cx+W-44,-40,1160,50,{top:'#d6d2cd'});for(const s of [-1,1])soft(tint(seat,.95),s>0?cx+W-70:cx-W+8,-150,600,s>0?cx+W-8:cx-W+70,-8,1080,34)
    for(const k of [-1,1])face('#b7b2ac',[cx+k*62-2,-39,620],[cx+k*62+2,-39,620],[cx+k*62+2,-39,1090],[cx+k*62-2,-39,1090])
    for(const k of [-1,1])rod('#c3c8cc',[cx+k*50,-95,1150],[cx+k*50,-95,1220],8,6);soft(seat,cx-128,-140,1206,cx+128,-50,1380,40)
   })
  }
  both(()=>chair(382))
  // Rear bench on rails, split six to four.
  for(const [x,X] of [[-600,60],[64,600]]){
   soft(seat,x,-960,474,X,-470,628,44,{top:'#d6d2cd'})
   within(lean(-960,600,24),()=>{soft(seat,x,-1030,590,X,-920,1160,44,{top:'#d6d2cd'});for(const [h,w] of x<0?[[-340,125],[-52,100]]:[[332,125]])soft(seat,h-w,-1020,1170,h+w,-938,1300,34)})
  }
  for(const x of [-405,-250,-130,130,250,405])slab('#b7b2ac',x-2,-930,x+2,-490,628,630)
 })
 part('L6-1',inside,()=>{
  within(lean(760,980,-12),()=>{
   // Two 12.3 inch panels under one sheet of glass, facing the driver.
   soft('#f0f1f1',-150,776,908,590,812,1086,14);slab('#1c1f24',-138,772,578,778,920,1074,6)
   for(const [x,X,c] of [[-122,196,'#2f5f86'],[232,560,'#22405c']]){const y=771;face(c,[x,y,932],[X,y,932],[X,y,1062],[x,y,1062])
    if(x<0)for(let k=0;k<5;k++)face('#7fb0dd',[x+20+k*56,y-1,984],[x+58+k*56,y-1,984],[x+58+k*56,y-1,1022],[x+20+k*56,y-1,1022])
    else for(const u of [300,480])skin('#a9d0f2',[circle(16,q=>[u+46*Math.cos(q),y-3,997+46*Math.sin(q)]),circle(16,q=>[u+34*Math.cos(q),y-3,997+34*Math.sin(q)])])}
  })
 })
 part('L6-2',inside,()=>{
  const c=[382,560,930],q=(r,a,d=0)=>[c[0]+r*Math.cos(a),c[1]-d*.92-r*Math.sin(a)*.4,c[2]+r*Math.sin(a)*.92-d*.4]
  tube('#33363c',15,...circle(28,a=>q(182-(Math.sin(a)<-.72?16:0),a)));skin('#4a4e54',[circle(14,a=>q(74,a,14)),circle(14,a=>q(60,a,30))]);face('#565b62',...circle(14,a=>q(60,a,30)).slice(1))
  for(const a of [.12,Math.PI-.12,-1.75,-1.39])tube('#565b62',14,q(66,a,12),q(172,a,2));for(const k of [-24,-8,8,24])dot('#d9dde0',[382+k,532,922],4,'y',6)
  rod('#33363c',[382,585,920],[382,820,820],36,12);rod('#26292d',[382,640,910],[200,650,930],8,6);rod('#26292d',[382,640,910],[560,650,930],8,6)
 })
 part('L6-3',inside,()=>{
  // The blower and heat exchangers stand in front of the bulkhead, not in the cabin.
  soft('#4a4f57',-330,1120,600,150,1370,960,26,{top:'#565b63'});turned('#3a3e44',[-210,1240,960],[-210,1240,1010],[[0,120],[40,120],[50,90]],22)
  for(let k=0;k<12;k++){const a=k*6.283/12;face('#6d747e',[-210+50*Math.cos(a),1240+50*Math.sin(a),1011],[-210+104*Math.cos(a+.1),1240+104*Math.sin(a+.1),1011],[-210+104*Math.cos(a+.3),1240+104*Math.sin(a+.3),1011],[-210+50*Math.cos(a+.3),1240+50*Math.sin(a+.3),1011])}
  slab('#a9b0b6',-90,1150,120,1340,960,972,8);for(const x of span(-80,104,10))slab('#8b9298',x,1156,x+5,1334,972,976)
 })

 // ── Outer panels ──────────────────────────────────────────────────────────
 outside(car);return car.rows
}

function outside(car){
 const {part,both,face,tube,skin,sheet,upright,soft,dot,slab,turned}=car
 const shell=PLACE.shell
 // Half widths and heights measured along the car.
 const nose=table([[0,2365],[250,2356],[450,2324],[620,2262],[740,2178],[820,2090],[880,1985],[905,1900]])
 const tail=table([[0,-2290],[300,-2280],[520,-2246],[680,-2184],[790,-2100],[860,-2000],[898,-1890]])
 const belt=table([[1000,1056],[600,1078],[-200,1106],[-970,1136],[-1420,1150]])
 const char=table([[1000,872],[600,900],[-190,945],[-970,990],[-1420,1010],[-2100,1030]])
 const sill=table([[1010,330],[-1080,404]])
 const beltX=table([[1080,812],[600,832],[-600,832],[-1000,818],[-1420,790]])
 const charX=table([[1010,914],[0,918],[-600,912],[-1000,898],[-1420,868],[-1800,806],[-2100,748]])
 // The arches are a little taller than they are long.
 const OUT=524,IN=444
 const hi=y=>{const z=table([[950,1064],[680,1232],[486,1372],[290,1452],[0,1517],[-390,1530],[-970,1515],[-1210,1326],[-1420,1150]])(y);return [table([[1064,815],[1232,744],[1372,676],[1452,662],[1530,650]])(z),y,z]}
 const arch=(k,r,q,x)=>[x,k*(AXLE+(r-24)*Math.cos(q)),HUB+r*Math.sin(q)]
 const reach=z=>(OUT-24)*Math.sqrt(Math.max(0,1-((z-HUB)/OUT)**2))
 part('L7-0',shell,()=>{
  // Bonnet: one clamshell that reaches down to the wheel arches.
  const ys=[2300,2180,2000,1800,1600,1400,1240,1130]
  const mid=table([[2335,826],[2200,900],[2000,982],[1800,1040],[1600,1076],[1400,1098],[1130,1104]])
  const crease=table([[2300,596],[2180,640],[2000,700],[1800,745],[1600,772],[1400,790],[1130,796]])
  const creaseZ=table([[2300,822],[2180,872],[2000,934],[1800,994],[1600,1036],[1400,1064],[1130,1088]])
  const seamX=table([[2300,700],[2180,776],[2000,874],[1880,900],[1700,912],[1500,914],[1400,908],[1240,866],[1130,824]])
  const seamZ=table([[2300,825],[2180,822],[2000,832],[1880,842],[1700,874],[1500,892],[1400,890],[1240,990],[1130,1076]])
  const lip=y=>x=>y>2290?Math.min(y,nose(x)-30):y
  both(side=>{
   skin((i,j)=>j===4?paint:tint(paint,1.01),ys.map(y=>{
    const c=crease(y),cz=creaseZ(y),m=mid(y),s=seamX(y),sz=seamZ(y),at=(x,z)=>[x,lip(y)(x),z]
    return [at(0,m),at(c*.34,m-2),at(c*.68,lerp(m,cz,.42)),at(c,cz),at(lerp(c,s,.5),lerp(cz,sz,.36)),at(s,sz)]
   }))
   // Wing: a strip between the seam and the arch, then the panel behind the wheel.
   const front=[1985,1900,1800,1700,1600,1500,1400]
   skin(paint,[front.map(y=>[seamX(y)+1,y,seamZ(y)]),front.map(y=>{const u=(y-AXLE)/(OUT-24);return [y>1950?900:918,y,Math.min(seamZ(y)-2,HUB+OUT*Math.sqrt(Math.max(0,1-u*u)))]})])
   skin(paint,[[[826,1126,1078],[868,1240,990],[908,1400,890],arch(1,OUT,1.95,918),arch(1,OUT,2.2,920),arch(1,OUT,2.5,920),arch(1,OUT,2.8,916),arch(1,OUT,3.14,910)],
    [[808,1010,1056],[862,1006,960],[914,1003,870],[915,1002,800],[914,1002,700],[912,1002,600],[908,1002,480],[902,1002,330]]])
   skin(paint,[[[800,1136,1090],[826,1126,1078]],[[772,1078,1094],[808,1010,1056]]])
   // Doors, with the slanting crease between shoulder and sill.
   const slant=table([[960,866],[0,690],[-600,540],[-900,448],[-1080,420]])
   const rowZ=(k,y)=>[belt(y),char(y),lerp(char(y),slant(y),.55),slant(y),Math.min(slant(y),sill(y)+78),sill(y)][k]
   const door=(a,b,n,cut)=>skin((i,j)=>[paint,tint(paint,1.03),tint(paint,.88),tint(paint,.97),tint(clad,1.15)][i],[0,1,2,3,4,5].map(k=>span(a,cut?cut(k):b,n).map(y=>
    [[beltX(y),charX(y),charX(y)-20,charX(y)+4,908,898][k],y,rowZ(k,y)])))
   // The rear edge of the back door follows the wheel arch.
   const edge=k=>{let y=-1300;if(k<2)return [-1428,-1424][k];for(let i=0;i<24;i++)y=lerp(y,Math.min(-1002,-AXLE+reach(rowZ(k,y))),.6);return y}
   door(1000,-190,8);door(-190,0,8,edge)
   // Fill the curve between the back door and the wheel arch.
   const rim=table([[1010,-1424],[930,-1390],[858,-1329],...span(840,400,11).map(z=>[z,-AXLE+reach(z)])]),end=[0,1,2,3,4,5].map(k=>{const y=edge(k);return [[beltX(y),charX(y),charX(y)-20,charX(y)+4,908,898][k],y,rowZ(k,y)]})
   const along=z=>{for(let i=2;i<6;i++)if(z>=end[i][2]||i===5)return mix(end[i-1],end[i],Math.min(1,(end[i-1][2]-z)/(end[i-1][2]-end[i][2])))}
   const zs=[1009,980,955,930,900,880,858,820,780,740,700,660,620,580,540,500,460,430]
   skin((i)=>zs[i]>880?paint:zs[i]>600?tint(paint,.94):tint(paint,.9),zs.map(z=>{const a=along(z);return [a,[a[0]+3,rim(z),z]]}))
   // Grooves above the sill.
   for(const k of [0,1,2,3]){const g=k*24+8,at=(y,h)=>[916,y,sill(y)+g+h];face(tint(clad,.74),at(660-k*50,0),at(660-k*50,8),at(-740+k*34,8),at(-740+k*34,0))}
   for(const [y,z] of [[24,922],[-1130,978]]){sheet(tint(paint,.93),[[y-108,z-18],[y+96,z-24],[y+96,z+10],[y-108,z+16]],upright,charX(y)-2,charX(y)+5)}
   const seam=(...p)=>tube('#6f6c68',2.2,...p)
   seam([beltX(1000),1001,belt(1000)],[charX(1000)+2,1002,872],[912,1003,600],[902,1004,332]);seam([beltX(-190),-190,belt(-190)],[charX(-190)+2,-190,945],[916,-186,600],[902,-182,362])
   seam([beltX(-1428)+2,-1430,1150],[charX(-1424)+2,-1428,1008],[914,-1330,862])
   // Rear quarter: from the door over the wheel to the tail.
   const top=table([[-1430,1010],[-2110,1030]]),qs=[1.92,1.7,1.48,1.26,1.05,.86,.671]
   const low=qs.map((q,i)=>arch(-1,OUT,q,[914,918,920,919,916,912,906][i]))
   skin(paint,[span(-1430,-2110,6).map(y=>[charX(y),y,top(y)]),span(-1390,-2090,6).map((y,i)=>[lerp(908,800,(i/6)**2),y,lerp(930,890,i/6)]),low])
   face(tint(paint,.97),[800,-2090,890],[790,tail(790)+4,890],[850,tail(850)-2,692],low.at(-1))
   skin(tint(clad,1.28),[[[850,tail(850)-2,692],[904,-AXLE-reach(692),692]],[[850,tail(850)-4,572],[902,-AXLE-reach(572),572]],[[850,tail(850)+10,520],[902,-AXLE-reach(520),520]]])
   skin(tint(paint,.97),[[[742,tail(742)+22,1036],[742,tail(742)+22,918]],[[749,-2109,1031],[792,-2086,900]]]);face(tint(paint,.97),[742,tail(742)+22,918],[792,-2086,900],[790,tail(790)+4,890],[742,tail(742)+3,900])
   // Between the pillar, the foot of the rear window and the tailgate.
   skin(paint,[[[690,-2000,1118],[724,-2060,1072],[749,-2110,1031]],[[632,tail(790)+136,1112],[711,tail(790)+28,1062],[750,tail(790)+24,1036]]]);face(dark,[712,-1930,1130],[690,-2000,1118],[680,-2030,1152],[668,-1930,1182]);face(dark,[690,-2000,1118],[632,tail(790)+136,1112],[680,-2030,1152])
   if(side<0)tube('#8d8982',2.4,...[[-1970,840],[-1826,850],[-1826,985],[-1970,995],[-1970,840]].map(([y,z])=>{const f=z>920,x0=charX(y),x1=lerp(908,800,((-1390-y)/700)**2);return [(f?lerp(x1,x0,(z-900)/125):x1+4)+3,y,z]}))
   // Upper quarter with the broad rear pillar.
   skin(paint,[[[790,-1420,1150],[748,-1700,1146],[712,-1930,1130],[690,-2000,1118]],[[charX(-1424),-1424,1010],[charX(-1700),-1700,1019],[charX(-1930),-1930,1026],[charX(-2110),-2110,1030]]])
   skin(paint,[[[652,-990,1520],[634,-1230,1548]],[[704,-1210,1330],[656,-1440,1408]],[[790,-1420,1150],[712,-1930,1130]]])
   face(paint,[634,-1230,1548],[588,-1268,1541],[600,-1460,1513],[622,-1560,1470],[656,-1440,1408])
   skin(dark,[[[656,-1440,1408],[620,-1560,1470],[596,-1740,1500]],[[684,-1690,1268],[640,-1660,1390],[600,-1700,1450]],[[712,-1930,1130],[690,-1930,1160],[668,-1930,1180]]])
   // Roof side and windscreen post.
   const upper=t=>[lerp(770,610,t),lerp(1080,404,t),lerp(1092,1500,t)+22*Math.sin(t*Math.PI)+2]
   skin(paint,[[...[0,.15,.3,.45,.6,.8,1].map(upper),[611,150,1534],[612,0,1558],[606,-500,1568],[596,-1000,1556],[590,-1270,1541]],
    [[816,1012,1062],...[950,850,730,600,470].map(y=>{const [x,,z]=hi(y);return [x+3,y,z-4]}),...[290,120,0,-390,-1000].map(y=>{const [x,,z]=hi(y);return [x+3,y,z-4]}),[634,-1230,1548]]])
   // Dark liners close the wheel housings.
   for(const k of [1,-1]){const ring=x=>[[x,k*AXLE+k*500,300],[x,k*AXLE+k*420,250],...span(0,Math.PI,12).map(q=>[x,k*(AXLE+420*Math.cos(q)),HUB+432*Math.sin(q)]),[x,k*AXLE-k*420,250],[x,k*AXLE-k*500,300]];skin('#2e3136',[ring(864),ring(590)]);face('#26292d',...ring(590))}
   // Wheel arch lips.
   for(const k of [1,-1])skin((i,j)=>i===1?clad:tint(clad,i?.7:.9),[span(-.09,3.23,18).map(q=>arch(k,OUT,q,850)),span(-.09,3.23,18).map(q=>arch(k,OUT,q,941)),span(-.09,3.23,18).map(q=>arch(k,IN,q,945)),span(-.09,3.23,18).map(q=>arch(k,IN-14,q,860))])
   skin((i)=>[clad,'#3b3e43','#303338','#2a2d31'][i],[span(1078,-1078,6).map(y=>[902,y,sill(y)]),span(1078,-1078,6).map(y=>[906,y,sill(y)-26]),span(1078,-1078,6).map(y=>[900,y,214]),span(1078,-1078,6).map(y=>[830,y,190])])
   for(const y of [1078,-1078])face('#303338',[902,y,sill(y)],[906,y,sill(y)-26],[900,y,214],[830,y,190],[700,y,190],[700,y,sill(y)])
  })
  both(()=>skin(tint(paint,.9),[[0,203,405,596,700].map(x=>[x,Math.min(2300,nose(x)-30),table([[0,846],[203,844],[405,836],[596,823],[700,826]])(x)]),[0,203,405,596,700].map(x=>[x,nose(x)-33,800])]))
  // Front face, level by level.
  const levels=[[832,-26,1],[742,-34,1],[700,2,1],[640,-4,1],[540,-6,1.004],[512,-2,1.004],[440,-16,1],[300,-10,1],[212,-60,.985]]
  const xs=[0,250,450,620,740,820,880]
  const faceF=(z,d,k)=>[...xs.map(x=>[x*k,nose(x)+d,z]),[z>800?900:912*k,Math.max(AXLE+reach(z),z>800?1960:0),Math.max(z,296)]]
  both(()=>skin((i,j)=>i===0?(j>4?paint:null):i===1?(j>5?paint:tint(paint,.95)):i<4?paint:i===4?(j<5?clad:paint):i<7?(j<3?'#24272b':paint):clad,levels.map(l=>faceF(...l))))
  // A silver blade slants outwards on each side of the lower grille.
  both(()=>{
   const at=(x,z,d)=>[x,nose(x)+d,z],t=span(0,1,6)
   skin('#24272b',[0,.5,1].map(m=>t.map(k=>at(lerp(615,Math.max(616,574+k*206),m),lerp(484,304,k),3))))
   skin(silver,[0,.25,.5,.75,1].map(m=>t.map(k=>at(556+m*84+k*206,lerp(lerp(478,500,m),304,k),9))));skin(tint(silver,.8),[t.map(k=>at(640+k*206,lerp(500,304,k),9)),t.map(k=>at(652+k*204,lerp(500,304,k),-4))])
  })
  sheet('#eef0f1',[[-262,506],[262,506],[262,616],[-262,616]],([u,v],t)=>[u,t,v],2354,2366)
  // Emblem on the bonnet lip.
  tube('#c4beb5',4,...span(0,1,18).map(t=>[60*Math.cos(t*6.283),2244-30*Math.sin(t*6.283),mid(2244-30*Math.sin(t*6.283))+3]))
  // Tailgate and rear face.
  const back=[[1112,136,.80],[1062,28,.90],[1036,24,.95],[920,24,1],[900,2,1],[712,6,1],[690,22,1],[672,-2,1],[572,-4,1],[520,10,1],[440,6,1],[330,6,1],[268,60,.98]]
  const xr=[0,300,520,680,790,850]
  const faceR=(z,d,k)=>[...xr.map(x=>[x*k,tail(x)+d,z]),...(z>560?[]:[[902,-AXLE-reach(z),Math.max(z,296)]])]
  both(()=>{
   skin((i,j)=>i===2?null:i===5?'#4a4d52':i===6||i===7?tint(clad,1.28):j===4&&i<5?paint:paint,back.slice(0,9).map(([z,d,k])=>xr.slice(0,z>900?5:6).concat(z>900?[790]:[]).map(x=>[x*k,tail(x)+d,z])))
   skin((i,j)=>[clad,i===1&&j<4?'#26292d':clad,i===2&&j<4?tint(clad,.8):clad,tint(clad,.72)][i],back.slice(8).map(l=>faceR(...l)))
   tube('#6f6c68',2.2,[560,tail(560)+20,918],[566,tail(566)-1,890],[568,tail(568)+4,706])
   skin(clad,[[[850,tail(850)+22,690],[904,-1916,690]],[[850,tail(850)-4,560],[902,-AXLE-reach(560),560]]])
  })
  sheet('#eef0f1',[[-262,580],[262,580],[262,680],[-262,680]],([u,v],t)=>[u,t,v],-2286,-2298)
  // Spoiler with its two humps, painted roof behind the glass.
  both(()=>{
   skin(paint,[[[0,-1010,1592],[330,-1010,1588],[596,-1010,1554]],[[0,-1270,1574],[330,-1270,1572],[590,-1270,1540]]])
   skin((i,j)=>paint,[[[0,-1270,1574],[60,-1270,1574],[190,-1270,1572],[420,-1270,1570],[590,-1270,1540]],[[0,-1480,1548],[60,-1480,1550],[190,-1490,1574],[420,-1480,1562],[600,-1460,1512]],[[0,-1800,1506],[60,-1800,1508],[190,-1796,1516],[420,-1770,1514],[606,-1720,1500]]])
   skin(dark,[[[0,-1800,1506],[190,-1796,1516],[420,-1770,1514],[606,-1720,1500]],[[0,-1770,1478],[190,-1766,1482],[420,-1736,1480],[606,-1690,1462]],[[0,-1560,1470],[190,-1560,1470],[420,-1550,1468],[600,-1540,1458]]])
  })
  sheet('#3a3d42',[[-1000,1590],[-1185,1586],[-1172,1646],[-1140,1652]],upright,-9,9)
  // Door mirrors.
  both(()=>{soft('#3a3d42',880,660,1112,1004,770,1190,24);slab('#3a3d42',820,690,900,730,1096,1118,6)})
 })
 part('L7-1',shell,()=>{
  both(()=>{
   // Windscreen, glass roof and rear window.
   const front=table([[0,1335],[300,1318],[520,1262],[680,1170],[770,1080]]),frontZ=table([[0,1098],[520,1100],[770,1092]])
   const peak=table([[0,520],[300,496],[480,452],[610,404]]),peakZ=table([[0,1540],[300,1534],[480,1520],[610,1500]])
   const xs=[0,.25,.5,.75,1]
   skin(glass,span(0,1,5).map(t=>xs.map(k=>{const a=k*770,b=k*610,z=lerp(frontZ(a),peakZ(b),t);return [lerp(a,b,t),lerp(front(a),peak(b),t),z+Math.sin(t*Math.PI)*22]})))
   const roof=table([[520,1540],[300,1576],[0,1598],[-400,1605],[-1010,1592]]),side=table([[404,1500],[0,1556],[-500,1566],[-1000,1554]])
   skin('#333b45',span(0,1,5).map(t=>xs.map(k=>{const y=lerp(lerp(520,404,k*k),-1010,t),x=k*lerp(610,596,t);return [x,y,lerp(roof(y),side(y),k**2.6)]})))
   skin(glass,[[0,-1572,1458],[0,-1800,1340],[0,-2010,1222],[0,-2120,1150]].map(([,y,z],i)=>[0,.5,.85,1].map(k=>[k*[560,622,668,680][i],y+k**3*[60,90,110,90][i],z+k**3*[8,10,6,2][i]])))
   skin(dark,[[0,.5,.85,1].map(k=>[k*680,-2120+k**3*90,1150+k**3*2]),[0,.5,.85,1].map(k=>[k*690,tail(k*690)+142-k*20,1108])])
   skin(dark,[[[560,-1512,1466],[622,-1710,1350],[668,-1900,1228],[680,-2030,1152]],[[596,-1740,1500],[604,-1712,1440],[668,-1926,1186],[690,-2000,1122]]])
   // Side glass with a dark frame, divided at the middle pillar.
   const lo=y=>[beltX(y)-2,y,belt(y)+2]
   const col=(y,Y,c,n)=>skin(c,span(0,1,3).map(t=>span(y,Y,n).map(v=>mix(lo(v),hi(v),t))))
   col(950,-126,glass,9);col(-126,-330,'#24272c',2);col(-330,-1080,glass,6);col(-1080,-1420,'#24272c',3)
   tube('#24272c',7,...span(950,-1420,14).map(v=>hi(v)));tube('#1f2226',5,...span(950,-1420,8).map(v=>lo(v)))
  })
  tube('#1d2024',6,[-420,1300,1112],[60,1290,1118],[80,1330,1106])
 })
 part('L7-2',shell,()=>{
  // Square pixel lamps in one dark band across the nose.
  const at=(x,z,d=0)=>[x,nose(x)-31+d,z]
  both(()=>{
   const xs=[0,250,450,620,740,828]
   skin((i,j)=>j<2?'#26292d':'#1f2328',[xs.map(x=>at(x,824)),xs.map(x=>at(x,742))])
   for(const [a,b] of [[486,656],[694,814]]){
    const box=(x,X,z,Z,c,d)=>skin(c,[z,Z].map(h=>span(x,X,Math.ceil((X-x)/24)).map(u=>at(u,h,d))))
    box(a,b,750,766,'#f7fafc',6);box(a,a+20,750,816,'#f7fafc',6);box(b-20,b,750,816,'#f7fafc',6);box(a+30,b-30,776,814,'#4a5460',5);for(const k of [0,1])box(a+44+k*((b-a)/2-32),a+44+k*((b-a)/2-32)+(b-a)/2-56,784,808,'#aebccb',7)
   }
   // Tail lamps: rows of small squares.
   const br=(x,z,d=0)=>[x,tail(x)+23-d,z]
   const xt=[0,300,520,680,744]
   skin('#2a2226',[xt.map(x=>br(x,1034)),xt.map(x=>br(x,922))])
   for(let r=0;r<4;r++)for(let c=0;c<14;c++){const x=382+c*25.5,z=940+r*22;if(c===6)continue;face(c%7>4&&r%3===0?'#a8262c':'#d8343a',br(x,z,4),br(x+19,z,4),br(x+19,z+15,4),br(x,z+15,4))}
   for(let r=0;r<4;r++)for(let c=0;c<14;c++){const x=10+c*25.5,z=940+r*22;if(c<9&&(r===1||r===2))continue;face('#4a3f45',br(x,z,3),br(x+17,z,3),br(x+17,z+13,3),br(x,z+13,3))}
   sheet('#c8343a',[[300,424],[470,424],[470,446],[300,446]],([u,v],t)=>[u,tail(u)+t,v],-2,-8)
  })
  slab('#c8343a',-330,-1806,330,-1796,1492,1500)
 })
 part('L7-3',PLACE.cabin,()=>{
  // Dashboard, sliding console and cargo floor: parts that only finish the cabin.
  const top=[[-690,1010],[-600,1130],[-300,1220],[0,1240],[300,1220],[600,1130],[690,1010],[690,800],[-690,800]]
  sheet('#5b5f66',top,([u,v],t)=>[u,v,t],930,990,{top:'#666b72'});skin('#53575e',[[[-690,800,990],[690,800,990]],[[-690,770,900],[690,770,900]],[[-680,820,720],[680,820,720]],[[-660,900,560],[660,900,560]]])
  both(()=>face('#4c5057',[690,1010,990],[690,770,900],[680,820,720],[660,900,560],[670,1010,760]))
  slab('#8b9096',-660,764,-190,772,900,916);slab('#2f3338',-150,760,180,772,830,888,6)
  soft('#53575e',-100,-190,356,100,500,560,34);soft(seat,-96,-180,560,96,190,640,34,{top:'#d6d2cd'});slab('#2b2e33',-86,240,86,486,560,572,14);for(const y of [310,400])dot('#1f2226',[40,y,573],32,'z',14)
  soft('#53575e',-250,1790,800,190,2010,880,30)
 })
 part('L7-3',PLACE.floor,()=>slab('#4c5057',-560,-2060,560,-1180,690,706,30))
}
