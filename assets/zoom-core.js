'use strict';
const $=id=>document.getElementById(id);
const stages=['world','country','city','company','factory','process','product','material','raw'];
let domain,dates;
const companies=c=>domain.companies(c);
const coords=id=>domain.coords(id);
const mapView=raw=>otherCell(state)?componentSupply().mapView():domain.mapView(raw);
const regionNames=new Intl.DisplayNames('ko',{type:'region'});
const region=k=>k==='XW'?'기타 아시아':k==='KR'?'한국':k==='CD'?'콩고민주공화국':regionNames.of(k);
const usd=v=>(v>=1e8?(v/1e8).toFixed(2)+'억':v>=1e4?(v/1e4).toLocaleString('ko-KR',{maximumFractionDigits:1})+'만':v.toLocaleString('ko-KR'))+' 달러';
const won=v=>Math.round(v/1e8).toLocaleString('ko-KR')+'억 원';
const dateText=t=>t.slice(0,4)+'년 '+Number(t.slice(4))+'월';
const middle=a=>(a[0]+a[1])/2;
const action=(type,value)=>' data-action="'+type+'" data-value="'+value+'"';
const fmtLink=(url,label)=>'<a href="'+url+'"'+(url.startsWith('https:')?' target="_blank" rel="noopener"':'')+'>'+label+' ↗</a>';
const range=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const clamp=(x,l=0,h=1)=>Math.min(h,Math.max(l,x));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const lerp=(a,b,t)=>a+(b-a)*t;
const logMix=(a,b,t)=>Math.exp(lerp(Math.log(a),Math.log(b),t));
const smooth=t=>clamp(t)**2*(3-2*clamp(t));
const geo=$('map'),stage=$('stage'),ctx=geo.getContext('2d'),projection=Geo.geoOrthographic().precision(.38);
const path=Geo.geoPath(projection,ctx),grid=Geo.geoGraticule10();
let W,H,clockId,rotation=null,offset=[0,0],turn=null,frame=0,cityScene,hall,sceneCity;
function layer(id,opacity,x,y,scale){
 const root=$(id);
 root.style.opacity=opacity;root.style.visibility=opacity?'visible':'hidden';
 const s=root.firstElementChild;
 if(s&&opacity){
  const a=W/scale,b=H/scale;
  s.setAttribute('viewBox',[x-a/2-offset[0]/scale,y-b/2-offset[1]/scale,a,b].join(' '));
 }
 return pt=>[W/2+(pt[0]-x)*scale+offset[0],H/2+(pt[1]-y)*scale+offset[1]];
}
// 구조도와 소재 확대는 밀리지 않고 가운데에서 돌기만 한다
function solid(id,opacity,scale){
 const root=$(id);
 root.style.opacity=opacity;root.style.visibility=opacity?'visible':'hidden';
 return opacity?Solid.draw(root,solids[id],W,H,scale,turn):null;
}
function projectArt(z){
 const site=cityScene.pins[companies(state.city).indexOf(state.stock)];
 const focus=hall.pins[state.step];
 const c=smooth(z-2),p=smooth(z-4);
 const scale=(x,y)=>Math.min(W/x,H/y);
 const a=layer('city',smooth((z-1.33)/.52)*(1-smooth((z-3.36)/.39)),
  lerp(800,site[0],c),lerp(462,site[1]+48,c),logMix(scale(1240,790),scale(660,465),c)*Math.pow(3.2,Math.max(0,z-3)+Math.min(0,z-2)));
 const b=layer('floor',smooth((z-3.3)/.36)*(1-smooth((z-5.38)/.38)),
  lerp(800,focus[0],p),lerp(450,focus[1]+54,p),logMix(scale(1120,785),scale(475,380),p)*Math.pow(3,Math.min(0,z-4)+Math.max(0,z-5)));

 const product=solid('product',smooth((z-5.32)/.39)*(1-smooth((z-6.28)/.42)),scale(1010,910)*Math.pow(2.7,z-6));
 const d=solid('crystal',smooth((z-6.3)/.4)*(1-smooth((z-7.22)/.44)),scale(1010,860)*Math.pow(3.5,z-7));
 return [a,b,d,product];
}
function paint(feature,fill,line,width){
 ctx.beginPath();path(feature);
 if(fill){ctx.fillStyle=fill;ctx.fill()}
 if(line){ctx.strokeStyle=line;ctx.lineWidth=width;ctx.stroke()}
}
const sphere={type:'Sphere'};
function globe(z){

 const raw=z>7;
 const {center,origin,target,extent,highlight,arcs}=mapView(raw);
 const t=clamp(z),u=clamp(z-1);
 let [lon,lat]=Geo.geoInterpolate(origin,center)(t);
 if(u)[lon,lat]=Geo.geoInterpolate(center,target)(u);
 if(raw)[lon,lat]=origin;
 if(rotation)[lon,lat]=rotation;
 const base=Math.min(W*.44,H*.422);
 const country=Math.min(W/extent[0],H/extent[1]);
 const R=raw?base*Math.pow(4,8-z):logMix(base,country,t)*Math.pow(16,u);
 const cx=W*.5,cy=H*.49;
 projection.translate([cx,cy]).rotate([-lon,-lat]).scale(R);
 ctx.clearRect(0,0,W,H);
 const glow=ctx.createRadialGradient(cx,cy,R*.92,cx,cy,R*1.19);
 glow.addColorStop(0,'#239eed6e');glow.addColorStop(1,'#297cc500');
 ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);
 const gradient=(light,mid,dark)=>{
  const r=Math.min(R,H*1.2);
  const g=ctx.createRadialGradient(cx-.3*r,cy-.4*r,.04*r,cx,cy,r*1.04);
  g.addColorStop(0,light);g.addColorStop(.72,mid);g.addColorStop(1,dark);return g;
 };
 paint(sphere,gradient('#215782','#103656','#071f39'),'#78bde3',1.4);
 if(raw||z<.92||otherCell(state)){
  paint(Geo.land,gradient('#699aac','#427997','#234965'),'#78a7b7',.65);
  paint(Geo.lines,null,'#193d59',.75);
  paint(grid,null,'#b1ddfc29',.65);
 }
 if(!raw&&z>=.78&&!otherCell(state)){
  ctx.save();ctx.globalAlpha=smooth((z-.78)/.14);
  paint(sphere,'#113655');
  for(const k of Object.keys(eastAsia))paint(eastAsia[k],k===highlight?'#377eb0':'#29536d',k===highlight?'#a7e4fa':'#507992',1.1);
  paint(grid,null,'#b1ddfc29',.7);ctx.restore();
 }
 if(raw||z<.7)paint(eastAsia[highlight],'#73ebe2','#c5fff8',.8);
 const visible=id=>Geo.geoDistance([lon,lat],coords(id))<Math.PI/2;
 if(raw||z<.62){
  for(const [a,b,hot] of arcs){
   const arc=Geo.geoInterpolate(a,b);
   const link={type:'LineString',coordinates:Array.from({length:50},(_,i)=>arc(i/49))};
   paint(link,null,'#041e32a8',hot?5:3);
   paint(link,null,hot?'#98ffef':'#83dfffad',hot?3:1.6);
   const pos=arc(.63);
   if(Geo.geoDistance([lon,lat],pos)<1.53){
    const [x,y]=projection(pos),[m,n]=projection(arc(.65));
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(n-y,m-x));ctx.fillStyle=hot?'#fff':'#b9eeff';
    ctx.beginPath();ctx.moveTo(-5,-4);ctx.lineTo(5,0);ctx.lineTo(-5,4);ctx.closePath();ctx.fill();ctx.restore();
   }
  }
 }
 return {lon,lat,R,visible};
}
let camera;
function draw(){
 if(!W||!H||state.view==='process')return;
 const z=depth;
 const show=z<2||z>7;
 geo.style.visibility=show?'visible':'hidden';
 if(show)camera=globe(z);
 const transforms=projectArt(z);
 if(!stage.classList.contains('moving')&&!stage.classList.contains('turning'))pins(transforms);
}
function pins(transforms){
 const {z}=state;
 const needles=[];
 const add=(pt,label,type,value,hot,dx=0,dy=-23,sub='',color='#67efff')=>{
  const [x,y]=pt;
  if(x<0||x>W||y<0||y>H)return;
  needles.push({x,y,label,type,value,hot,dx,dy,sub,color,faded:pt.faded});
 };
 const narrow=W<560;
 if(z===6)componentPins(transforms[3],add);
 else if(otherCell(state))componentSupply().pins(add);
 else domain.populatePins(transforms,add,narrow);
 needles.sort((l,r)=>Number(r.hot)-Number(l.hot));
 $('pins').innerHTML='<svg aria-hidden="true"></svg>'+needles.map(p=>'<button class="pin '+(p.hot?'active':'')+'"'+action(p.type,p.value)+'>'+p.label+(p.sub?'<span>'+p.sub+'</span>':'')+'</button>').join('');
 const boxes=[];let svg='';
 const tags=$('pins').querySelectorAll('button');
 const sizes=[...tags].map(el=>[el.offsetWidth,el.offsetHeight]);
 needles.forEach((p,i)=>{
  const [w,h]=sizes[i];
  let best,score=Infinity;
  for(const dy of [0,-37,37,-74,74,-111,111])for(const dx of [0,-58,58,-110,110]){
   const x=clamp(p.x+p.dx+dx,w/2+6,W-w/2-6),y=clamp(p.y+p.dy+dy,h+51,H-60);
   const rect={l:x-w/2-3,r:x+w/2+3,t:y-h-2,b:y+2};
   if(boxes.some(o=>!(rect.r<o.l||o.r<rect.l||rect.b<o.t||o.b<rect.t)))continue;
   const hits=needles.filter(n=>n.x>rect.l-4&&n.x<rect.r+4&&n.y>rect.t-4&&n.y<rect.b+4).length;
   const cost=hits*1e3+Math.hypot(x-p.x-p.dx,y-p.y-p.dy);
   if(cost<score){best={rect,x,y};score=cost}
  }
  if(!best){tags[i].hidden=true;return}
  boxes.push(best.rect);
  tags[i].style.left=best.x+'px';tags[i].style.top=best.y+'px';
  const lit=z===6||z===7,ink=z>=2&&z<=7?'#0c487e':'#c1efff';
  svg+='<path d="M'+p.x+' '+p.y+'L'+best.x+' '+(best.y-h/2)+'" stroke="'+ink+'" stroke-width="1.4" opacity="'+(p.faded?.25:.9)+'"/>'+
   '<circle opacity="'+(p.faded?.35:1)+'" cx="'+p.x+'" cy="'+p.y+'" r="'+(p.hot?10:6)+'" fill="'+(lit?'#ffffffcc':'#144d72aa')+'" stroke="'+ink+'"/>'+
   '<circle opacity="'+(p.faded?.35:1)+'" cx="'+p.x+'" cy="'+p.y+'" r="'+(p.hot?5:3.7)+'" fill="'+(lit?'#0d99ff':p.color)+'"/>';
 });
 $('pins').firstChild.innerHTML=svg;
}
const item=(id,text,sub,type,value,hot=false)=>'<button class="row '+(hot?'active':'')+'"'+action(type,value)+'><i>'+id+'</i><b>'+text+'</b><span>'+sub+'</span></button>';
const title=(s,t='')=>'<div class="titlebar"><h3>'+s+'</h3>'+t+'</div>';
const metric=(v,label)=>'<div class="metric"><strong>'+v+'</strong><span>'+label+'</span></div>';
const block=(v,text)=>'<div class="block"><b>'+v+'</b><p>'+text+'</p></div>';
const links=(...a)=>'<div class="links">'+a.map(([u,l])=>fmtLink(u,l)).join('')+'</div>';
const bar=(label,n,max)=>'<div class="bar">'+label+'<i><em style="width:'+100*n/max+'%"></em></i><span>'+usd(n)+'</span></div>';
function chart(values,end,format=usd){
 const peak=Math.max(...values,1);
 return '<svg class="chart" viewBox="0 0 310 64" preserveAspectRatio="none" role="img" aria-label="최근 '+values.length+'개월 추이">'+values.map((v,i)=>{
  const h=Math.max(1,v*58/peak),w=310/values.length;
  return '<rect x="'+(i*w+1)+'" y="'+(61-h)+'" width="'+(w-3)+'" height="'+h+'" rx="2" fill="'+(i===values.length-1?'#116dce':'#b0d4ef')+'"><title>'+dates[end-values.length+i+1]+' · '+format(v)+'</title></rect>';
 }).join('')+'</svg><div class="meta"><span>'+dateText(dates[end-values.length+1])+'</span><span>'+dateText(dates[end])+'</span></div>';
}

function showPanel({names,labels,heading,tag,info,status,stamp,actions,source}){
 const {z}=state;
 $('key').textContent=tag;
 $('info').innerHTML='<div class="meta"><b>'+status+'</b><span>'+stamp+'</span><button id="proof" aria-controls="trace">원장 보기 ↓</button></div><h2>'+(heading||labels[z])+'</h2>'+info;
 $('actions').innerHTML=actions;
 $('trace').open=false;
 $('proof').onclick=()=>{
  $('trace').open=true;
  $('trace').scrollIntoView({block:'nearest',behavior:reduced.matches?'instant':'smooth'});
  $('trace').querySelector('summary').focus({preventScroll:true});
 };
 $('records').innerHTML=source+fmtLink('https://www.naturalearthdata.com/','지도 · Natural Earth');
 const extra=otherCell(state);
 $('hint').textContent=z===6||z===7?'끌면 돌아갑니다　·　휠로 확대·축소':'휠로 확대·축소　·　드래그로 이동';
 $('minus').disabled=z===0;
 $('plus').disabled=z===8||z===5||(extra&&z===1);
 $('go').textContent=z===8?(extra?'구조도로':'소재로'):z===6?(extra?'소재 교역 보기 ↗':'소재 확대 ↘'):
  z===7?'원료 수입 보기 ↗':z===5||extra&&z===1?'공정도 보기 ↗':extra?'생산 거점 ↘':names[z+1]+' ↘';
 stage.classList.toggle('art',z>=2&&z<=5);
 stage.classList.toggle('lit',z===6||z===7);
 document.querySelector('aside').scrollTop=0;
}
function update(next,push=true){
 cancelAnimationFrame(clockId);
 const from=depth,old=state;
 if(next.view==='supply'&&next.z!==next.supplyZ){
  next.supplyZ=next.z;
  if(isSite(next.z))next.siteZ=next.z;
 }
 if(domain!==productOf(next).domain){
  domain=productOf(next).domain;dates=domain.dates;
  hall=sceneCity=cityScene=null;
 }
 state=next;products.set(state.product,state);
 if(push&&hash()!==location.hash){
  const previous=products.get(state.product==='cell'?'hbm':'cell');
  history.pushState({previous:previous?hash(previous):''},'',hash());
 }
 const same=old.z===state.z;
 const start=performance.now();
 const animate=old.view===next.view&&old.product===next.product&&old.object===next.object&&Math.abs(old.z-next.z)===1;
 const duration=reduced.matches||!animate?0:520;
 rotation=null;offset=[0,0];
 // 같은 그림에서 부품만 고를 때는 돌려 둔 각도를 지킨다
 if(!same||old.product!==next.product||old.ore!==next.ore||old.view!==next.view)turn=null;
 domain.renderArt();renderWorkspace();
 if(innerWidth<=820&&(!same||old.view!==next.view||old.product!==next.product))window.scrollTo({top:0,behavior:'instant'});
 function tick(now){
  const t=duration?clamp((now-start)/duration):1;
  depth=lerp(from,state.z,smooth(t));
  stage.classList.toggle('moving',t<1);
  draw();
  if(t<1)clockId=requestAnimationFrame(tick);
 }
 tick(start);
}
function move(n){
 const {z}=state;
 if(state.view==='process'){
  select('operation',clamp(state.op+n,0,operations[state.product].length-1));return;
 }
 if(z===6&&n<0){select('view','process');return}
 if(z===5&&n>0)return;
 if(otherCell(state)){
  if(z===6&&n>0){select('level',0);return}
  if(z===8&&n<0){select('level',6);return}
  if(z===1&&n>0)return;
 }
 if(z+n>=0&&z+n<stages.length)select('level',z+n);
}
document.addEventListener('click',e=>{
 const hit=e.target.closest('[data-action]');
 if(hit)select(hit.dataset.action,hit.dataset.value);
});
$('minus').onclick=()=>move(-1);$('plus').onclick=()=>move(1);
$('go').onclick=()=>{
 if(state.z===5||(otherCell(state)&&state.z===1))select('view','process');
 else move(state.z===8?-1:1);
};
$('reset').onclick=()=>{turn=null;update({...state})};
$('object').onchange=e=>select('object',e.target.value);
$('period').onchange=e=>select('date',e.target.value);
window.addEventListener('hashchange',()=>update(decode(),false));
window.addEventListener('keydown',e=>{
 if(e.target.closest('select,input,textarea')||e.metaKey||e.altKey||e.ctrlKey)return;
 if(['ArrowUp','ArrowRight','+','='].includes(e.key)){e.preventDefault();move(1)}
 if(['ArrowDown','ArrowLeft','-','Escape'].includes(e.key)){e.preventDefault();move(-1)}
 if(e.key==='Home'){e.preventDefault();select('level',6)}
});
let last=0,amount=0,locked=0;
stage.addEventListener('wheel',e=>{
 if(state.view==='process')return;
 e.preventDefault();
 const now=performance.now();
 if(now<locked)return;
 if(now-last>190||amount*e.deltaY<0)amount=0;
 last=now;amount+=e.deltaY*(e.deltaMode?28:1);
 if(Math.abs(amount)>=(e.ctrlKey?12:44)){
  move(amount<0?1:-1);amount=0;locked=now+790;
 }
},{passive:false});
const pointers=new Map();
let drag=null,pinch=0,used=false;
function separation(){
 const [[a,b],[x,y]]=[...pointers.values()];return Math.hypot(x-a,y-b);
}
stage.addEventListener('pointerdown',e=>{
 // 이름표 위에서 끌어도 돌아간다. 움직이기 전에는 붙잡지 않아 톡 누르면 전처럼 부품이 골라진다
 const label=(state.z===6||state.z===7)&&e.target.closest('#pins button');
 if(state.view==='process'||(e.target.closest('button')&&!label)||stage.classList.contains('moving'))return;
 pointers.set(e.pointerId,[e.clientX,e.clientY]);if(!label)stage.setPointerCapture(e.pointerId);
 if(pointers.size===2){pinch=separation();release();used=false}
 if(pointers.size===1)drag={x:e.clientX,y:e.clientY,cam:camera,offset,turn:turn||Solid.home};
});
stage.addEventListener('pointermove',e=>{
 if(!pointers.has(e.pointerId))return;
 pointers.set(e.pointerId,[e.clientX,e.clientY]);
 if(pointers.size===2&&!used){
  const r=separation()/pinch;
  if(r>1.18||r<.83){used=true;move(r>1?1:-1)}
 }else if(drag&&pointers.size===1){
  const x=e.clientX-drag.x,y=e.clientY-drag.y;
  if(state.z<=1||state.z===8){
   const {lon,lat,R}=drag.cam;
   rotation=[lon-58*x/R,clamp(lat+58*y/R,-85,85)];
   if(state.z===1){
    const [x0,y0]=mapView(false).center;
    rotation=[clamp(rotation[0],x0-5,x0+5),clamp(rotation[1],y0-4,y0+4)];
   }
  }else if(state.z===6||state.z===7){
   if(!stage.classList.contains('turning')&&Math.hypot(x,y)<4)return;
   if(!stage.classList.contains('turning')){stage.classList.add('turning');stage.setPointerCapture(e.pointerId)}
   turn={yaw:drag.turn.yaw-x*.0085,pitch:clamp(drag.turn.pitch+y*.0085,-1.5,1.5)};
   if(!frame)frame=requestAnimationFrame(()=>{frame=0;draw()});
   return;
  }else offset=[clamp(drag.offset[0]+x,-W*.39,W*.39),clamp(drag.offset[1]+y,-H*.36,H*.36)];
  draw();
 }
});
function release(e){
 // 이름표에서 화면으로 손가락을 넘겨받을 때 생기는 신호는 끝난 것이 아니다
 if(e?.type==='lostpointercapture'&&e.target!==stage)return;
 if(e)pointers.delete(e.pointerId);
 drag=null;
 if(stage.classList.contains('turning')){stage.classList.remove('turning');draw()}
}
for(const event of ['lostpointercapture','pointerup','pointercancel'])stage.addEventListener(event,release);
function resize(){
 W=stage.clientWidth;H=stage.clientHeight;
 const scale=Math.min(2,devicePixelRatio||1);
 geo.width=Math.round(W*scale);geo.height=Math.round(H*scale);ctx.setTransform(scale,0,0,scale,0,0);
 draw();
}
let state=decode(),depth=state.z;
if(history.state?.previous){
 const previous=decode(history.state.previous);
 products.set(previous.product,previous);
}
history.replaceState(history.state,'',hash());
update(state,false);resize();
new ResizeObserver(resize).observe(stage);
