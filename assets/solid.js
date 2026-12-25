'use strict';
// 첫 화면 구조도를 돌려 볼 수 있는 입체로 그린다. 층은 아래에서 위로 쌓여 있어, 위에서 볼 때는 아래층부터
// 아래에서 볼 때는 위층부터 칠하면 어느 각도에서도 앞뒤가 맞는다. 처음 각도는 예전 등각 그림과 같다.
const solids={};
const Solid=(()=>{
 const home={yaw:Math.PI/4,pitch:Math.asin(.47)},R2=Math.SQRT2,K=1/Math.cos(home.pitch);
 let yaw,pitch,c,s,cp,sp,g;
 const aim=t=>{({yaw,pitch}=t||home);c=Math.cos(yaw)*R2;s=Math.sin(yaw)*R2;cp=Math.cos(pitch);sp=Math.sin(pitch)};
 const at=(x,y,z)=>[x*c-y*s,(x*s+y*c)*sp-z*K*cp];
 const near=(x,y,z)=>(x*s+y*c)*cp+z*K*sp;
 const mixes=new Map();
 const mix=(a,b,t)=>{
  t=Math.round(t*24)/24;const key=a+b+t;
  if(!mixes.has(key)){const f=(h,i)=>parseInt(h.slice(1+i*2,3+i*2),16);mixes.set(key,'rgb('+[0,1,2].map(i=>Math.round(f(a,i)*(1-t)+f(b,i)*t))+')')}
  return mixes.get(key);
 };
 const poly=pts=>{pts.forEach((p,i)=>g[i?'lineTo':'moveTo'](...p));g.closePath()};
 const flat=(x,y,w,d,z)=>poly([at(x,y,z),at(x+w,y,z),at(x+w,y+d,z),at(x,y+d,z)]);
 const tops=(list,z)=>{for(const [color,rects] of list){g.beginPath();for(const r of rects)flat(...r,z);g.fillStyle=color;g.fill()}};
 // 보이는 옆면만 그린다. 화면 왼쪽을 향하면 밝고 오른쪽을 향하면 어둡다
 const sides=(x,y,w,d,z,h,light,dark,edge)=>{
  const wall=(a,b,m,n,nx,ny)=>{
   if(nx*s+ny*c<=1e-6)return;
   g.beginPath();poly([at(a,b,z),at(m,n,z),at(m,n,z+h),at(a,b,z+h)]);
   g.fillStyle=mix(light,dark,Math.min(1,Math.max(0,.5+(nx*c-ny*s)/2)));g.fill();if(edge)g.stroke();
  };
  wall(x,y+d,x+w,y+d,0,1);wall(x+w,y,x+w,y+d,1,0);wall(x,y,x+w,y,0,-1);wall(x,y,x,y+d,-1,0);
 };
 const paint={
  box(o){
   const {x,y,w,d,z,h,p}=o;
   g.globalAlpha=o.alpha||1;g.strokeStyle='#3b424b';g.lineWidth=1.1;g.lineJoin='round';
   sides(x,y,w,d,z,h,p[1],p[2],o.edge);
   const up=sp>0;
   g.beginPath();flat(x,y,w,d,up?z+h:z);
   // 반투명한 판은 안쪽 무늬 자리를 비워 두 번 겹쳐 칠해지지 않게 한다
   if(o.alpha&&up)flat(...o.tops[0][1][0],z+h);
   g.fillStyle=up?p[0]:p[2];g.fill('evenodd');
   if(o.edge){g.beginPath();flat(x,y,w,d,up?z+h:z);g.stroke()}
   if(o.band)sides(x,y,w,d,z+o.band[0],o.band[1],o.band[2],o.band[3]);
   if(up&&o.tops)tops(o.tops,z+h);
   if(c>1e-6){
    for(const [a,b,color] of o.bars||[]){g.beginPath();poly([at(a,y+d,z),at(a+b,y+d,z),at(a+b,y+d,z+h),at(a,y+d,z+h)]);g.fillStyle=color;g.fill()}
    if(o.word){
     const [a,b,size,text]=o.word;
     g.save();g.transform(c,s*sp,0,K*cp,...at(a,y+d,b));g.font='bold '+size+'px Arial,sans-serif';g.fillStyle='#22262c';g.fillText(text,0,0);g.restore();
    }
   }
   g.globalAlpha=1;
  },
  cyl({x,y,z,h,r,p,edge}){
   const [u,v]=at(x,y,z),t=at(x,y,z+h)[1],b=r*Math.abs(sp),cap=sp>0?t:v;
   if(edge){g.strokeStyle=edge;g.lineWidth=1.2}
   g.beginPath();g.ellipse(u,Math.max(v,t),r,b,0,0,Math.PI);g.ellipse(u,Math.min(v,t),r,b,0,Math.PI,2*Math.PI);g.closePath();
   g.fillStyle=p[1];g.fill();if(edge)g.stroke();
   g.beginPath();g.ellipse(u,cap,r,b,0,0,2*Math.PI);g.fillStyle=p[0];g.fill();if(edge)g.stroke();
  },
  line({a,b,width,color}){g.beginPath();g.moveTo(...at(...a));g.lineTo(...at(...b));g.strokeStyle=color;g.lineWidth=width;g.stroke()},
  face(o){if(sp>0)tops(o.tops,o.z)},
  ball({x,y,z,r,color}){const [u,v]=at(x,y,z);g.drawImage(sprite(color),u-r*1.05,v-r*1.05,r*2.1,r*2.1)},
  // 원자 둘레의 투명한 상자. 겉으로 보이는 윤곽만 칠한다
  cage({x,y,z,r,color}){
   const pts=[];for(const i of [-1,1])for(const j of [-1,1])for(const k of [-1,1])pts.push(at(x+i*r,y+j*r,z+k*r*.95));
   pts.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
   const half=list=>{const h=[];for(const p of list){while(h.length>1&&(h.at(-1)[0]-h.at(-2)[0])*(p[1]-h.at(-2)[1])<=(h.at(-1)[1]-h.at(-2)[1])*(p[0]-h.at(-2)[0]))h.pop();h.push(p)}h.pop();return h};
   g.beginPath();poly([...half(pts),...half(pts.slice().reverse())]);g.fillStyle=color+'22';g.fill();g.strokeStyle=color+'65';g.lineWidth=1;g.stroke();
  }
 };
 const sprites=new Map();
 function sprite(color){
  if(!sprites.has(color)){
   const e=document.createElement('canvas'),q=e.getContext('2d'),n=128;e.width=e.height=n*1.05;
   const m=n*.525,r=n/2,f=q.createRadialGradient(m-.36*r,m-.5*r,0,m-.36*r,m-.5*r,1.56*r);
   f.addColorStop(0,'#fff');f.addColorStop(.36,color);f.addColorStop(1,color+'6b');
   q.beginPath();q.arc(m,m,r-1,0,7);q.fillStyle=f;q.fill();q.strokeStyle=color;q.lineWidth=3;q.stroke();sprites.set(color,e);
  }
  return sprites.get(color);
 }
 const middle=o=>o.a?o.a.map((v,i)=>(v+o.b[i])/2):o.kind==='box'?[o.x+o.w/2,o.y+o.d/2,o.z+o.h/2]:[o.x,o.y,o.z];
 function extent({size:[x,y,z],round}){
  if(round)return [round,round*Math.abs(sp)+z*K*cp];
  const u=x*Math.abs(c)+y*Math.abs(s),v=(x*Math.abs(s)+y*Math.abs(c))*Math.abs(sp)+z*K*cp;return [u,v];
 }
 function draw(root,model,W,H,scale,turn){
  let e=root.firstElementChild;
  if(!e){e=document.createElement('canvas');root.append(e)}
  const q=Math.min(devicePixelRatio||1,2),w=Math.round(W*q),h=Math.round(H*q);
  if(e.width!==w||e.height!==h){e.width=w;e.height=h}
  // 어느 각도로 돌려도 화면 밖으로 나가지 않게, 처음보다 커지는 만큼만 줄인다
  aim();const [u0,v0]=extent(model);aim(turn);const [u,v]=extent(model);
  scale*=Math.min(1,Math.max(W/scale/2*.94,u0)/u,Math.max(H/scale/2*.84,v0)/v);
  g=e.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);g.setTransform(q*scale,0,0,q*scale,w/2,h/2);
  for(const level of sp>0?model.levels:model.levels.slice().reverse()){
   const list=level.length<2?level:level.map(o=>[o.behind?-1e6*Math.sign(c||1):near(...middle(o))-(o.kind==='cage'?.5:0),o]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]);
   for(const o of list)paint[o.kind](o);
  }
  // 이름표가 가리킬 자리. 돌려서 가려지면 같은 부품의 보이는 자리로 옮긴다
  return pin=>{
   aim(turn);
   let p=pin.at[0],faded=!!model.floor&&sp<-.45;
   if(turn){
    if(pin.facing){const i=pin.facing.findIndex(([a,b,d])=>(a*s+b*c)/R2*cp+d*sp>.08);if(i<0)faded=true;else p=pin.at[i]}
    else p=pin.at.reduce((a,b)=>near(...b)>near(...a)?b:a);
   }
   const [x,y]=at(...p);return Object.assign([W/2+x*scale,H/2+y*scale],{faded});
  };
 }
 return {home,draw};
})();
