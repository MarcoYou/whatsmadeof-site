'use strict';
const $=id=>document.getElementById(id);
const countries={
 PL:['폴란드',19.3,52],HU:['헝가리',19.4,47.2],
 KR:['한국',127.7,36.2],PH:['필리핀',121.3,14.8],US:['미국',-99,38],VN:['베트남',106,16.8],
 CN:['중국',107,34.7],JP:['일본',138.6,36.2],KURE:['구레',132.56,34.25],
 MY:['말레이시아',113.2,3.5],HK:['홍콩',114.2,22.3],SG:['싱가포르',103.8,1.35],TW:['대만',120.9,23.7]
};
const regionName=new Intl.DisplayNames('ko',{type:'region'});
for(const [iso,point] of Object.entries(tradeSnapshot.points)){
 countries[iso]??=[iso==='CD'?'콩고민주공화국':regionName.of(iso),...point];
}
const coords=id=>countries[id].slice(1);
const nameOf=id=>countries[id][0];
const routeName=r=>nameOf(r.start)+' → '+nameOf(r.end);
const labels={kr:'한국 수출 · FOB',jp:'일본 수출 · 신고 개수',un:'수입국 신고 · CIF',psa:'가공 후 IC 수출 · FOB'};
const codes={kr:'HSK',jp:'일본',un:'HS',psa:'PSCC'};
const money=(r,i)=>{
 if(r.values[i]==null)return '미수록';
 if(isMaterial()&&r.values[i]<1e4)return r.values[i].toLocaleString('ko-KR',{maximumFractionDigits:2})+'달러';
 const n=r.values[i],unit=r.unit==='NO';
 const [scale,suffix]=unit?[1e4,'만 개']:n>=1e8?[1e8,'억 달러']:[1e4,'만 달러'];
 return (n/scale).toLocaleString('ko-KR',{maximumFractionDigits:2})+suffix;
};
const kinds=Object.keys(atlas.products);
// Use relative links for the static server and the production clean URLs.
const localLink=target=>target.replace(/^([^#]+)/,'$1.html');
const related={
 battery:[['배터리 공장','explore.html#scene/cells/coat','assets/ai/coater.svg'],['공정도','battery-process.html#coat','assets/ai/stacker.svg']],
 dram:[['반도체 공장','explore.html#scene/fab/probe','assets/ai/probe.svg'],['DDR5 구조도','semiconductor-ddr5-rdimm.html','assets/compare/rdimm-flow.svg']],
 memory:[['반도체 공장','explore.html#scene/fab/test','assets/ai/bonder.svg'],['HBM 적층 공정','memory-process.html#hbm-3','assets/compare/semiconductor-hbm.svg']],
 phone:[['스마트폰 공장','explore.html#scene/phone/smt'],['모바일 칩','explore.html#scene/phone/mobilechip']],
 tire:[['충전 중인 전기차','explore.html#scene/network/ev'],['배터리 공장','explore.html#scene/cells/pack']],
 robot:[['첨단 제조 단지','explore.html#scene/works'],['공장 내 운반 설비','explore.html#scene/fab/transport']],
 silicon:[['태양광 발전','explore.html#scene/renewable/solar'],['실리콘 웨이퍼','ai-wafer.html','assets/ai/wafer.svg']]
};
function nearby(){
 if(isMaterial())return;
 const mark='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 7L12 2L21 7V17L12 22L3 17Z M3 7L12 12L21 7 M12 12V22"/></svg>';
 $('nearby').innerHTML=related[key].map(([label,url,src])=>
  '<a href="'+url+'">'+(src?'<img src="'+src+'" alt="">':mark)+label+'</a>').join('');
}
function saveRoute(fragment){
 history.replaceState(null,'','#'+fragment);
 tell({at:fragment});
 try{sessionStorage.setItem('wmo.globe',fragment)}catch{}
}
// 위쪽 메뉴와 주소는 바깥 화면(explore.js)이 맡는다. 여기서는 고른 경로를 알리고 이동을 부탁한다
const framed=parent!==self;
const tell=message=>{if(framed)parent.postMessage({globe:message},'*')};
if(framed){
 document.addEventListener('click',e=>{
  const a=e.target.closest('a[href]');
  if(!a||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  const [,page,to]=a.getAttribute('href').match(/^(explore(?:\.html)?)?#(.+)$/)||[];
  if(!to)return;
  e.preventDefault();tell({go:page?to:'globe/'+to});
 });
 addEventListener('message',({source,data})=>{
  if(source!==parent||!data)return;
  if(data.theme)document.documentElement.dataset.theme=data.theme;
  if(data.open)location.replace('#'+data.open);
 });
}
let siteIndex=null;
let key='dram',idx=0,year=1;
const isMaterial=()=>Object.hasOwn(materials,key);
const product=()=>isMaterial()?materials[key]:atlas.products[key],row=()=>product().rows[idx];
const link=(url,name)=>`<a href="${url}">${name} ↗</a>`;
const place=code=>code==='PH'&&!isMaterial()?'필리핀(후공정)':nameOf(code);
const area=$('map'),canvas=$('earth'),ctx=canvas.getContext('2d');
const projection=Geo.geoOrthographic().precision(.4),grid=Geo.geoGraticule10(),path=Geo.geoPath(projection,ctx);
let W,H,R,cx,cy,lon,lat,zoom,drag=null;
function home(){
 if(isMaterial()){
  [lon,lat]=Geo.geoInterpolate(coords(row().start),coords(row().end))(.5);
  zoom=1;return;
 }
 [lon,lat,zoom]=key==='battery'?[142,62,1]:key==='memory'?[120,21,1.65]:[166,29,1];
}
function focusRoute(){
 const a=coords(row().start),b=coords(row().end);
 [lon,lat]=Geo.geoInterpolate(a,b)(.5);
 zoom=Math.min(5,.75/Math.sin(Geo.geoDistance(a,b)/2));
 zoom=Math.max(1,Math.min(zoom,zoom*Math.min(1,area.clientWidth/area.clientHeight)));
 draw();
}
function chooseRoute(i,zoomIn=false){
 idx=i;render();
 if(isMaterial())return;
 if(zoomIn)focusRoute();
 else if([row().start,row().end].some(id=>!visible(id))) {home();draw()}
}
function changeProduct(k,update=true){
 resetFilters();key=k; idx=0;home();render();
 if(update)$('choices').querySelector('[aria-pressed=true]').scrollIntoView({block:'nearest',inline:'nearest'});
}
function render(){
 siteIndex=null;modeButtons();
 chainNavigation();
 $('trade').after($('sites'));
 $('extraSources').textContent='';
 document.querySelector('aside').scrollTop=0;
 const p=product(),r=row(),yr=atlas.years[year];
 const group=$('sector').value;
 const choices=kinds.filter(k=>!group||atlas.products[k].industry===group);
 $('choices').innerHTML=choices.map(k=>`<button data-kind="${k}" aria-pressed="${(isMaterial()?'battery':key)===k}">${atlas.products[k].title}</button>`).join('');
 $('year').value=String(year);
 $('route').textContent=place(r.start)+' → '+place(r.end);
 $('metric').textContent=money(r,year);
 $('desc').textContent=p.note;
 $('links').innerHTML=p.links.map(([name,url])=>link(localLink(url),name)).join('');
 if(key==='memory'||key==='dram')$('links').innerHTML+=link('chip.html','HBM3E 구조와 생산 거점');
 if(key==='memory')$('links').innerHTML+=link('chip.html#country/IC','한국 6개 도시')+link('chip.html#country/HI','히로시마·구레');
 if(key==='battery'||key==='cathode')$('links').innerHTML+=link('zoom.html','NCM 셀 분해도');
 nearby();
 if(isMaterial())materialDetails();
 else{
 $('category').textContent=yr+'년 · '+labels[r.kind];
 $('code').textContent=codes[r.kind]+' '+r.code;
 let delta=r.values[1]/r.values[0]*100-100;
 $('delta').textContent=r.months?`신고된 ${r.months[year]}개월 합계 · 미수록 월 제외`:
  year?`전년 대비 ${delta>0?'+':''}${delta.toFixed(1)}%　·　2024년 ${money(r,0)}`:'2024년 연간 신고액';
 $('table').textContent=p.title+' 경로';
 $('list').innerHTML=p.rows.map((v,i)=>`<button data-route="${i}" aria-pressed="${idx===i}">
 <span><i class="${(v.kind==='psa'||v.kind==='jp')?'post':''}"></i>${routeName(v)}</span><b>${money(v,year)}</b>${v.months?'<small>신고된 '+v.months[year]+'개월 합계</small>':''}</button>`).join('');
 $('method').textContent=r.kind==='un'?'UN Comtrade에서 수입국이 신고한 원산지별 연간 수입액을 사용합니다. 운임과 보험료를 포함한 미국 달러 기준입니다.':r.kind==='jp'?'구레 세관의 미실장 메모리 수출 신고 개수를 더했습니다. 기록이 없는 달은 0으로 처리하지 않습니다.':r.kind==='psa'?'필리핀 PSA의 위탁가공 후 집적회로 수출액을 목적지별로 합산했습니다. 모든 원산지가 포함됩니다.':'한국 관세청에서 목적지별 월간 수출액을 연간으로 합산했습니다. 본선인도가격 기준입니다.';
 $('legend').innerHTML=key==='dram'?'<span><i></i>디램 수출</span><span><i class="post"></i>가공 후 IC 수출</span>':key==='memory'?'<span><i></i>복합구조칩</span><span><i class="post"></i>미실장 메모리</span>':'<span><i></i>'+p.title+' · 원산지 → 수입국</span>';
 if(key==='battery')$('legend').innerHTML='<span><i></i>리튬이온 축전지 · 원산지 → 수입국</span>';
 }
 $('sites').innerHTML='<h3>관련 생산 거점</h3>'+p.sites.map(([name,town,url,x,y,task],i)=>
  '<div class="site"><button data-plant="'+i+'">⌖ '+name+' · '+town+'<small>'+task+'</small></button>'+link(url,'근거')+'</div>').join('')+
  '<p class="sub">지명은 해당 기업의 생산 사례입니다. 국가 통계로 개별 공장의 거래량을 구분할 수 없습니다.</p>';
 $('hint').innerHTML=`<strong>${routeName(r)}</strong><br><span>드래그로 회전 · 국가 이름으로 경로 선택</span>`;
 saveRoute(key+'/'+yr+'/'+idx);
 if(isMaterial())focusRoute();else draw();
}
function visible(id){
 const pt=coords(id),[x,y]=projection(pt);
 return Geo.geoDistance([lon,lat],pt)<Math.PI/2&&x>=0&&x<W&&y>=0&&y<H;
}
function paint(obj,fill,stroke,width=1){
 ctx.beginPath();path(obj);
 if(fill){ctx.fillStyle=fill;ctx.fill()}
 if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}
}
function shade(colors){
 const g=ctx.createRadialGradient(cx-.27*R,cy-.37*R,.08*R,cx,cy,R);
 colors.forEach(([pos,c])=>g.addColorStop(pos,c));return g;
}
function draw(){
 W=area.clientWidth;H=area.clientHeight;
 if(!W||!H)return;
 const scale=Math.min(2,devicePixelRatio||1);
 if(canvas.width!==Math.round(W*scale)||canvas.height!==Math.round(H*scale)){
  canvas.width=Math.round(W*scale);canvas.height=Math.round(H*scale)
 }
 ctx.setTransform(scale,0,0,scale,0,0);ctx.clearRect(0,0,W,H);
 R=Math.min(W*.455,H*.435)*zoom;cx=W*.5;cy=H*.495;
 projection.translate([cx,cy]).rotate([-lon,-lat,0]).scale(R);
 const halo=ctx.createRadialGradient(cx,cy,R*.99,cx,cy,R*1.14);
 halo.addColorStop(0,'#4aacf43b');halo.addColorStop(1,'#4aacf400');ctx.fillStyle=halo;ctx.fillRect(0,0,W,H);
 paint({type:'Sphere'},shade([[0,'#214e75'],[.72,'#12375e'],[.97,'#092441'],[1,'#255682']]),'#6fadd8',1.2);
 paint(Geo.land,shade([[0,'#628fa4'],[.68,'#40728a'],[1,'#204461']]),'#6995ac',.7);
 paint(Geo.lines,null,'#1e415b',.75);
 paint(grid,null,'#b1d5fc24',.65);
 if(siteIndex===null)drawFlows();else drawPlants();
}

function drawFlows(){
 const rows=isMaterial()?visibleFlows():product().rows;
 if(!rows.length){$('flight').innerHTML='';$('tags').innerHTML='';return}
 const nodes=[...new Set(rows.flatMap(v=>[v.start,v.end]))].filter(visible);
 const hot=id=>[row().start,row().end].includes(id);
 let svg='',html='';
 for(const v of [...rows.filter(x=>x!==row()),row()]){
  const [a,b]=[v.start,v.end];
  if(!nodes.includes(a)||!nodes.includes(b))continue;
  const [x,y]=projection(coords(a)),[u,w]=projection(coords(b));
  const len=Math.hypot(x-u,y-w),up=Math.min(125,len*.29);
  const bend=key==='memory'?(v.kind==='jp'?-0.32:0.32):0.25;
  const mx=(x+u)/2+(w-y)*bend,my=Math.max(35,(y+w)/2-up);
  const path='M'+x+' '+y+'Q'+mx+' '+my+' '+u+' '+w;
  const second=v.kind==='psa'||v.kind==='jp',color=second?'#ffc374':'#64e3ff';
  const active=v===row();
  svg+=`<path d="${path}" fill="none" stroke="#062337" stroke-width="${active?5:3}" opacity=".48"/>
  <path d="${path}" fill="none" stroke="${color}" stroke-width="${active?3:1.8}" opacity="${active?1:isMaterial() ? .45 : .82}" ${second?'stroke-dasharray="5 4"':''}/>`;
  svg+='<path d="'+path+'" stroke="transparent" fill="none" stroke-width="12" data-arc="'+product().rows.indexOf(v)+'"/>';
  if(active){
   const t=.65,q=1-t,angle=Math.atan2(q*(my-y)+t*(w-my),q*(mx-x)+t*(u-mx))*180/Math.PI;
   svg+=`<path d="M-6 -5L6 0L-6 5L-3 0Z" transform="translate(${x*q*q+2*mx*q*t+u*t*t} ${y*q*q+2*my*q*t+w*t*t}) rotate(${angle})" fill="white"/>`;
  }
 }
 const boxes=[],compact=W<550;
 const pins=nodes.map(id=>({id,pt:projection(coords(id))})).sort((a,b)=>a.pt[1]-b.pt[1]);
 const separate=(x,y,w,h,r)=>x+w+3<r.x||r.x+r.w+3<x||y+h+3<r.y||r.y+r.h+3<y;
 for(const {id,pt:[x,y]} of pins){
  const text=id==='PH'&&!isMaterial()?'필리핀 · 후공정':nameOf(id);
  const width=isMaterial()?20+text.length*(compact?11:12):compact?(id==='PH'&&!isMaterial()?94:18+text.length*11):(id==='PH'&&!isMaterial()?111:24+text.length*12),height=compact?26:28;
  let best=null;
  for(const offset of [0,-32,32,-64,64,-96,96,-128,128]){
   for(const side of (['CN','VN','HK','SG','MY','KR','US'].includes(id)?[-1,1]:[1,-1])){
    const left=Math.max(5,Math.min(W-width-5,x+(side>0?22:-width-22)));
    const top=Math.min(H-height-55,Math.max(50,y+offset-height/2));
    if(!boxes.every(b=>separate(left,top,width,height,b)))continue;
    const hits=pins.filter(p=>!separate(left,top,width,height,{x:p.pt[0]-6,y:p.pt[1]-6,w:12,h:12})).length;
    const cost=hits*500+Math.abs(offset)+Math.abs(left+width/2-x)*.08;
    if(!best||cost<best.cost)best={x:left,y:top,w:width,h:height,cost};
   }
  }
  if(!best)continue;
  boxes.push(best);
  const ax=Math.min(Math.max(x,best.x),best.x+width),ay=best.y+height/2;
  svg+=`<path d="M${x} ${y}L${ax} ${ay}" fill="none" stroke="#dbf4ff" stroke-opacity=".72" stroke-width="1"/>`;
  html+=`<button style="left:${best.x}px;top:${best.y}px;width:${width}px;height:${height}px" class="${hot(id)?'hot':''}" data-place="${id}" aria-label="${nameOf(id)} 연결 경로 선택">${text}</button>`;
 }
 for(const {id,pt:[x,y]} of pins){
  if(hot(id))svg+=`<circle cx="${x}" cy="${y}" r="9" fill="#83faff40" stroke="#e5fcff" stroke-opacity=".8"/>`;
  svg+=`<circle cx="${x}" cy="${y}" r="${hot(id)?4.5:3.8}" fill="${hot(id)?'#fff':'#ffcb7e'}" stroke="#103050" stroke-width="1.3"/>`;
 }
 $('flight').innerHTML=svg;$('tags').innerHTML=html;
}
$('sector').innerHTML='<option value="">모든 업종</option>'+[...new Set(kinds.map(k=>atlas.products[k].industry))].map(x=>`<option>${x}</option>`).join('');
$('year').innerHTML=atlas.years.map((x,i)=>`<option value="${i}">${x}년</option>`).join('');
$('sector').onchange=e=>changeProduct(kinds.find(k=>atlas.products[k].industry===e.target.value)||'dram');
$('choices').onclick=e=>{if(e.target.dataset.kind)changeProduct(e.target.dataset.kind)};
$('selectors').onchange=filterChanged;
$('year').onchange=e=>{
 const selected=siteIndex;
 year=+e.target.value;
 if(isMaterial()&&!subset().includes(row()))resetFilters();
 render();
 if(selected!==null)showPlant(selected,isMaterial());
};
$('list').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 chooseRoute(+b.dataset.route,true);
 if(innerWidth<=840)window.scrollTo(0,0);
};
$('tags').onclick=e=>{
 if(e.target.dataset.plant!=null)return showPlant(+e.target.dataset.plant);
 const place=e.target.dataset.place;
 const matches=(isMaterial()?visibleFlows():product().rows).map(v=>[v.start,v.end].includes(place)?product().rows.indexOf(v):-1).filter(i=>i>=0);
 if(matches.length)chooseRoute(matches[(matches.indexOf(idx)+1)%matches.length]);
};
$('focus').onclick=()=>{
 if(siteIndex===null)return focusRoute();
 if(key!=='battery')return showPlant(siteIndex);
 const [, , ,x,y]=product().sites[siteIndex];
 lon=x;lat=y;zoom=6;draw();
};
$('reset').onclick=()=>{if(siteIndex!==null&&(key==='battery'||isMaterial()))return showPlant(siteIndex);home();draw()};
function magnify(f){zoom=Math.max(.72,Math.min(7,zoom*f));draw()}
$('in').onclick=()=>magnify(1.32);$('out').onclick=()=>magnify(1/1.32);
canvas.onwheel=e=>{if(!e.ctrlKey&&innerWidth<=840)return;e.preventDefault();magnify(Math.exp(-e.deltaY*.0015))};
canvas.onpointerdown=e=>{
 if(drag||!e.isPrimary||e.button!==0)return;
 drag={pointer:e.pointerId,x:e.clientX,y:e.clientY,lon,lat};
 canvas.setPointerCapture(e.pointerId);
};
let frame;
canvas.onpointermove=e=>{
 if(drag?.pointer!==e.pointerId)return;
 lon=((drag.lon-(e.clientX-drag.x)*75/R+540)%360)-180;
 lat=Math.max(-85,Math.min(85,drag.lat+(e.clientY-drag.y)*75/R));
 if(!frame)frame=requestAnimationFrame(()=>{frame=0;draw()});
};
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
 if(drag?.pointer===e.pointerId)drag=null;
};
function openRoute(){
 let route=location.hash.slice(1);
 if(route==='return'){
  route='';
  try{route=sessionStorage.getItem('wmo.globe')||''}catch{}
 }
 const [initial,y,i,mode,plant]=route.split('/');
 resetFilters();
 key=kinds.includes(initial)||Object.hasOwn(materials,initial)?initial:'dram';
 year=atlas.years.includes(y)?atlas.years.indexOf(y):atlas.years.length-1;
 idx=Number.isInteger(+i)&&product().rows[+i]?+i:0;
 $('sector').value='';
 home();render();
 globeSize.observe(area);
 $('choices').querySelector('[aria-pressed=true]').scrollIntoView({block:'nearest',inline:'nearest'});
 if(mode==='site'&&product().sites[+plant])showPlant(+plant);
}
const globeSize=new ResizeObserver(draw);
window.addEventListener('hashchange',openRoute);
openRoute();


function modeButtons(){
 document.body.classList.toggle('plant',siteIndex!==null);
 $('routes').setAttribute('aria-pressed',String(siteIndex===null));
 $('plants').setAttribute('aria-pressed',String(siteIndex!==null));
 $('focus').textContent=siteIndex===null?'경로 확대':'거점 확대';
}
function showPlant(i,focus=true){
 const sites=product().sites;
 siteIndex=i;
 if(isMaterial()){
  $('trade').before($('sites'));
  for(const button of $('sites').querySelectorAll('button'))button.setAttribute('aria-pressed',String(+button.dataset.plant===i));
 }
 document.querySelector('aside').scrollTop=0;
 const [owner,town,url,x,y,task,,zoomPath]=sites[i];
 if(focus&&key==='battery'){
  [lon,lat,zoom]=[73,48,1.12];
 }else if(focus){
  lon=x;lat=y;
  zoom=sites.length===1?3.6:key==='memory'?2.6:6.8;
 }
 $('legend').innerHTML='<span>◆ 생산 거점 · 지역 기준</span>';
 $('hint').innerHTML='<strong>'+town+'</strong><br><span>'+task+'</span>';
 $('category').textContent=product().title+' · 관련 생산 거점';
 $('code').textContent='';
 $('route').textContent=owner;
 $('metric').textContent=town;
 $('delta').textContent=task;
 $('desc').textContent='표시는 해당 지역의 대표 위치입니다. 공장별 거래 상대와 출하량은 국가 통계에서 확인되지 않습니다.';
 $('links').innerHTML=link(url,'거점 근거')+product().links.map(([label,target])=>link(localLink(target),label)).join('');
 if(key==='memory'&&i===0)$('links').innerHTML+=link('chip.html#company/HI','히로시마 팹 확대');
 if(key==='cathode'&&zoomPath)$('links').innerHTML+=link('zoom.html#company/'+zoomPath,'공장과 공정 확대');
 for(const b of $('list').children)b.setAttribute('aria-pressed','false');
 if(isMaterial()){
  const iso=sites[i][6];
  const any=product().rows.some(r=>r.values[year]&&[r.start,r.end].includes(iso));
  const sister=Object.keys(materials).find(k=>k!==key&&materials[k].sites.some(s=>s===sites[i]||url===evidence.eco&&s[2]===url));
  if(sister){
   const j=materials[sister].sites.findIndex(s=>s===sites[i]||url===evidence.eco&&s[2]===url);
   $('links').innerHTML+=link('#'+sister+'/'+atlas.years[year]+'/0/site/'+j,materials[sister].title+' 거점');
  }
  if(any){
   const shortcut=document.createElement('button');
   shortcut.id='countryTrade';
   shortcut.textContent=nameOf(iso)+' 교역만 보기 →';
   shortcut.onclick=()=>siteTrade(iso);
   $('links').prepend(shortcut);
  }else $('desc').textContent+=' 이 연도에는 해당 국가의 교역이 수록되지 않았습니다.';
 }
 saveRoute(key+'/'+atlas.years[year]+'/'+idx+'/site/'+i);
 modeButtons();draw();
}
function drawPlants(){
 const sites=product().sites;
 let svg='',html='';
 for(const [i,[owner,town,url,x,y]] of sites.entries()){
  if(isMaterial()&&i!==siteIndex)continue;
  if(Geo.geoDistance([lon,lat],[x,y])>Math.PI/2)continue;
  const [a,b]=projection([x,y]);
  if(a<0||b<0||a>W||b>H)continue;
  const w=Math.min(W-16,town.length*13+28),h=30;
  const left=Math.min(W-w-6,Math.max(6,a-w/2));
  const top=i%2===0?Math.min(H-88,b+42):Math.max(56,b-78);
  svg+=`<path d="M${a} ${b}L${left+w/2} ${top+15}" stroke="#eff9ff" stroke-width="1.4"/><rect x="${a-5}" y="${b-5}" width="10" height="10" transform="rotate(45 ${a} ${b})" fill="${i===siteIndex?'#65ffdc':'#c5dff8'}" stroke="#122d4f" stroke-width="2"/>`;
  html+=`<button class="${i===siteIndex?'hot':''}" data-plant="${i}" style="width:${w}px;left:${left}px;top:${top}px">${town}</button>`;
 }
 $('flight').innerHTML=svg;$('tags').innerHTML=html;
}
$('plants').onclick=()=>{
 const match=isMaterial()?product().sites.findIndex(s=>[row().start,row().end].includes(s[6])):-1;
 showPlant(Math.max(0,match));
};
$('routes').onclick=()=>{home();render()};
$('sites').onclick=e=>{
 const item=e.target.closest('[data-plant]');
 if(!item)return;
 showPlant(+item.dataset.plant);
 if(innerWidth<=840)window.scrollTo(0,0);
};
$('flight').onclick=e=>{if(e.target.dataset.arc!=null)chooseRoute(+e.target.dataset.arc)};
