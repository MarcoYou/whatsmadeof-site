'use strict';
const cell=(()=>{
const dates=Object.keys(ledger.months).sort();
const sites={
 PH:{point:[129.36,36.04],plants:{'247540':'CAM5','003670':'포항 양극재 공장'}},
 GY:{point:[127.69,34.94],plants:{'003670':'광양 양극재 공장'}},
 DG:{point:[128.60,35.87],plants:{'066970':'구지 1공장'}},
 CJ:{point:[127.49,36.64],plants:{'247540':'오창 CAM4'}}
};
const processSteps=[
 ['혼합','전구체와 리튬 원료','혼합 분말','니켈·코발트·망간이 들어 있는 전구체에 리튬 원료를 넣고 고르게 섞습니다.'],
 ['소성','혼합 분말','소성한 양극활물질','혼합한 분말을 가열해 리튬과 전구체가 반응하도록 합니다. 이때 리튬이 드나들 수 있는 결정 구조가 만들어집니다.'],
 ['분쇄','소성한 덩어리','입자가 분리된 분말','가열하면서 뭉친 입자를 풀고 크기를 조절합니다. 제품에 따라 세정·표면 처리와 추가 소성을 거칩니다.'],
 ['분급','크기가 섞인 분말','규격에 맞는 양극재','체로 큰 입자와 이물질을 분리합니다. 규격에 맞는 분말은 배터리 셀 공장에서 전극을 만드는 데 씁니다.']
];
const ores={
 lithium:['Li','2836910000','#70f2d8','층 사이를 이동하며 충전과 방전에 참여합니다.'],
 nickel:['Ni','260400','#77bdff','니켈은 높은 에너지 용량을 확보하는 데 기여합니다.'],
 cobalt:['Co','810520','#bd9fff','결정 구조가 안정적으로 유지되도록 돕습니다.'],
 manganese:['Mn','260200','#ffc06e','양극재의 열 안정성을 높이는 데 기여합니다.']
};
const company=k=>ledger.companies[k].name;
const companies=c=>Object.keys(sites[c].plants).filter(k=>ledger.companies[k].sites.includes(c));
function decode(path){
 const [level,c,k,j,m,t,partner]=path.split('/');
 const city=Object.hasOwn(sites,c)?c:'PH';
 const stock=companies(city).includes(k)?k:companies(city)[0];
 return {z:stages.includes(level)?stages.indexOf(level):6,city,stock,step:['0','1','2','3'].includes(j)?+j:1,
  ore:Object.hasOwn(ores,m)?m:'lithium',date:dates.includes(t)?t:dates.at(-1),partner:/^[A-Z]{2}$/.test(partner)?partner:''};
}
const kr=[127.75,36.38];
const coords=id=>id==='KR'?kr:tradeSnapshot.points[id];
const month=()=>ledger.months[state.date];
function flows(){
 if(state.z!==8)return month().partners;
 return importFlows();
}
function importFlows(){
 return tradeSnapshot.rows.filter(([code,,dest,,,v])=>code===ores[state.ore][1]&&dest==='KR'&&v>0)
   .map(r=>[r[1],r[5]]).sort((a,b)=>b[1]-a[1]).slice(0,6);
}
function active(){return flows().find(r=>r[0]===state.partner)||flows()[0]}
function renderArt(){
 if(!hall){
  hall=landscape.powderHall();
  solids.product=landscape.pouchCell();
  $('floor').innerHTML='<svg xmlns="http://www.w3.org/2000/svg">'+hall.art+'</svg>';
  solids.crystal=crystal();
 }
 if(sceneCity!==state.city){
  sceneCity=state.city;
  const labels={'247540':sceneCity==='CJ'?'CAM4':'CAM5','003670':'CAM','066970':'CAM  01'};
  cityScene=landscape.powderCampus(companies(sceneCity).map(k=>labels[k]));
  $('city').innerHTML='<svg xmlns="http://www.w3.org/2000/svg">'+cityScene.art+'</svg>';
 }
}
// 층상 산화물의 개념도. 금속 원자 둘레에 산소를 두고 리튬 층을 사이에 끼운다
function crystal(){
 const keys=Object.keys(ores),level=[],atoms=Object.fromEntries(keys.map(k=>[k,[]]));
 for(let layer=0;layer<5;layer++)for(let j=0;j<5;j++)for(let i=0;i<6;i++){
  const x=(i-2.5)*70.85+(j-2)*5.67,y=(j-2)*66.67-(i-2.5)*9.15,z=layer*97-194;
  const k=layer%2?'lithium':keys[1+(i+j*2)%3],r=layer%2?15:24;
  if(layer%2===0){
   level.push({kind:'cage',x,y,z,r:20,color:ores[k][2]});
   for(const [a,b,c] of [[34.9,-5.1,0],[3.1,33.1,0],[0,0,36]])level.push(
    {kind:'line',a:[x,y,z],b:[x+a,y+b,z+c],width:4,color:'#7c858f97'},{kind:'ball',x:x+a,y:y+b,z:z+c,r:8,color:'#c3ccd6'});
  }
  level.push({kind:'ball',x,y,z,r,color:ores[k][2]});atoms[k].push([x,y,z]);
 }
 // 처음 각도에서 네 이름표가 서로 떨어지는 자리의 원자를 먼저 고른다
 const targets=[[555,418],[710,263],[910,360],[1100,472]];
 const pins=keys.map((k,i)=>{
  const gap=p=>{const [u,v]=landscape.project(...p);return Math.hypot(u-targets[i][0],v-targets[i][1])};
  return {at:atoms[k].filter(p=>p[2]>90).sort((a,b)=>gap(a)-gap(b))};
 });
 return {size:[215,165,205],levels:[level],pins};
}

function mapView(raw){
 const rows=raw?importFlows():month().partners;
 const hot=rows.find(r=>r[0]===state.partner)||rows[0];
 return {center:kr,origin:raw||state.partner?Geo.geoInterpolate(kr,coords(hot[0]))(.5):[143,49],
  target:sites[state.city].point,extent:[.112,.124],highlight:'KOR',
  arcs:rows.slice().reverse().map(([k])=>raw?[coords(k),kr,k===hot[0]]:[kr,coords(k),k===hot[0]])};
}
function populatePins([a,b,d,product],add,narrow){
 const {city,stock,z,step,ore}=state;
 if(z===0||z===8){
  if(camera.visible('KR'))add(projection(kr),'한국','level',1,true,0,-28);
  for(const [k] of flows())if(camera.visible(k))add(projection(coords(k)),region(k),'partner',k,false,0,-17,'',k===active()[0]?'#91ffe9':'#fac674');
 }else if(z===1){
  for(const [key,{point}] of Object.entries(sites)){
   const sign=['PH','DG'].includes(key)?1:-1;
   add(projection(point),ledger.cities[key],'city',key,city===key,sign*(narrow?58:98),key==='DG'||key==='GY'?37:-16,narrow?'':usd(middle(month().areas[key])));
  }
 }else if(z===2){
  companies(city).forEach((k,i)=>add(a(cityScene.pins[i]),company(k),'stock',k,stock===k,0,-25));
 }else if(z===3){
  add(a(cityScene.pins[companies(city).indexOf(stock)]),sites[city].plants[stock],'level',4,true,0,-32);
 }else if(z===4){
  hall.pins.forEach((pt,i)=>add(b(pt),(i+1)+' '+processSteps[i][0],'step',i,i===step,0,i%2&&narrow?68:-22));
 }else if(z===5){
  add(b(hall.pins[step]),'NCM 배터리 셀','level',6,true,0,-24);

 }else{
  Object.keys(ores).forEach((k,i)=>add(d(solids.crystal.pins[i]),ores[k][0]+' · '+materials[k].title,'ore',k,ore===k,i<2?-27:27,i===0||i===3?72:-33,'',ores[k][2]));
 }
}
function panel(){
 const {city:c,stock:k,ore,step,z,date}=state;
 const m=month(),spot=sites[c].plants[k],name=company(k),place=ledger.cities[c],proc=processSteps[step],raw=materials[ore];
 const names=['세계', '한국',place,name,spot,proc[0],'NCM 배터리 셀','NCM 양극재',raw.title];
 const labels=['한국의 양극재 수출','한국 생산 도시',place+' 산업단지',name,spot,proc[0],'NCM 배터리 셀','NCM 양극재',raw.title+' 원료 수입'];
 const i=dates.indexOf(date);
 const series=fn=>chart(dates.slice(Math.max(i-11,0),i+1).map(t=>fn(ledger.months[t])),i);
 let info='',actions='',source='',status='관측',stamp=dateText(date),tag='';
 const kcs='https://www.data.go.kr/data/15100475/openapi.do',kita='https://stat.kita.net/stat/kts/prod/ProdWholeList.screen';
 const dart=no=>'https://dart.fss.or.kr/dsaf001/main.do?rcpNo='+no;
 const kocw='https://kocw-n.xcache.kinxcdn.com/data/document/2024/chungbuk/yunjaejung0205/6.pdf#page=7';
 const doc='https://github.com/MarcoYou/world-export/tree/'+ledger.revision+'/cathode';
 const sid='KCS-284190-'+date.slice(0,4)+' / '+date;
 const code=x=>'<code>'+x+'</code>';
 const [lo,hi,hs6,origin]=m.areas[c];
 const mid=middle(m.areas[c]);
 const [partner,value]=active();
 const co=ledger.companies[k];
 const linkCity=()=>Object.keys(sites).map(key=>item('KR',ledger.cities[key],usd(middle(m.areas[key])),'city',key,c===key)).join('');
 if(z===0){
  tag='양극재 수출 · 상위 '+flows().length+'개국';
  info=metric(usd(m.usd),'전 세계 합계')+'<p>NCM · NCA · NCMA 세 품목의 한국 수출액입니다. 지도에서 한국을 눌러 생산 도시로 들어가세요.</p>'+series(v=>v.usd);
  actions=item('01','한국으로 확대','4개 도시','level',1,true)+
   '<div id="geoList">'+title('수출 목적지','달러 · FOB')+flows().map(([id,n])=>'<button class="row '+(id===partner?'active':'')+'"'+action('partner',id)+'><i>'+id+'</i><b>'+region(id)+'</b><span>'+usd(n)+'</span></button>').join('')+'</div>';
  source=code(sid)+code(m.usd.toLocaleString()+" USD · "+m.kg.toLocaleString()+" kg")+'<p>관세청 월별 목적지 신고액 합계를 전국 원장과 대조했습니다. 화면의 호는 교역 방향을 표시합니다. 실제 운송 항로는 공개되지 않습니다.</p>'+fmtLink(kcs,'관세청 API');
 }else if(z===1){
  status='전국 실측 · 지역 구간 중점';tag='한국 · 도시별 양극재 수출';
  info=metric(usd(m.usd),'전국 수출')+'<p>도시를 선택해 해당 지역의 양극재 생산 기업을 살펴보세요. 전국에서 네 도시만 표시했습니다.</p>'+
   Object.entries(m.mix).map(([l,v])=>bar(l,v,m.usd)).join('');
  actions=title('생산 도시','광역·기초 통계 대조')+linkCity();
  source=code(sid)+code(m.usd.toLocaleString()+" USD · "+m.kg.toLocaleString()+" kg")+Object.entries(ledger.codes).map(([h,v])=>code(v+' · HSK '+h)).join('')+fmtLink(kcs,'관세청')+fmtLink(kita,'K-stat');
 }else if(z===2){
  status=lo===hi?'금액 확인':'범위 추정';tag=place+' · 산업단지 개념도';
  info=metric(usd(mid),lo===hi?'양극재 수출':'수출 구간 중점')+series(v=>middle(v.areas[c]))+
    block(lo===hi?'광역 총계 대조 완료':lo.toLocaleString('ko-KR')+' ~ '+hi.toLocaleString('ko-KR')+' 달러',c==='GY'&&!hi?'해당 월 신고액이 0입니다. 공장 가동 여부는 이 통계로 알 수 없습니다.':'시군구 HS 284190과 광역의 양극재 세 품목을 대조했습니다. 기업별 수출액은 공개되지 않습니다.');
  actions=title('공시로 확인한 기업','주요 사업장')+companies(c).map(id=>item('↘',company(id),sites[c].plants[id],'stock',id,k===id)).join('');
  source=code('area/'+date+':'+c)+code('KITA-284190-'+date+' · '+origin)+'<p>지역 HS6 수출액 '+usd(hs6)+'에서 광역 비양극재 금액을 뺀 값과 0 중 큰 값을 하한으로 삼습니다. 상한은 지역 HS6와 광역 양극재 합 중 작은 값입니다. 건물은 설명용 그림입니다.</p>'+fmtLink(kita,'K-stat 지자체 총괄');
 }else if(z===3){
  status='배분 가정';tag=place+' · 기업 생산 거점';
  const quarter=Object.keys(ledger.actual[k]).filter(q=>ledger.actual[k][q][1].slice(0,6)<=date).sort().at(-1);
  const [v,no]=quarter?ledger.actual[k][quarter]:[];
  info=metric(usd(m.signals[k]),'기업별 수출 신호')+
    '<p>'+Object.entries(ledger.weights[k]).map(([a,b])=>ledger.cities[a]+' '+b*100+'%').join(' + ')+'를 반영한 모형입니다. 실제 기업 신고액과 다를 수 있습니다.</p>'+
    (v?block(quarter+' 연결 매출　'+won(v),'과거 '+ledger.scores[k][1]+'분기 검증 오차율 '+ledger.scores[k][0]+'% · 전체 검증 기간 기준'):'');
  actions=title(place+' 사업장')+item('↘',spot,'공장 내부','level',4,true)+
    (co.sites.length>1?title('다른 생산 도시')+co.sites.filter(x=>x!==c).map(x=>item('↖',ledger.cities[x],sites[x].plants[k],'switch',x)).join(''):'');
  source=code('signal/neutral:'+k+':'+date)+
   Object.entries(ledger.weights[k]).map(([a,w])=>code('area/'+date+':'+a+' · '+middle(m.areas[a]).toLocaleString('ko-KR')+' USD × '+w)).join('')+
   code('합계 '+m.signals[k].toLocaleString('ko-KR')+' USD')+
   (v?code('actual/'+k+':'+quarter+' · '+no.slice(0,8)+' 접수')+fmtLink(dart(no),'매출 원문'):'')+
   fmtLink(dart(co.receipt),'사업장 근거');
 }else if(z===4||z===5){
  status='대표 제조 공정';stamp=place+' · '+name;tag=spot+' · 공정 개념도';
  info=z===4?'<p>원료에서 양극활물질을 만드는 대표 공정입니다. 설비를 선택하면 그 단계에서 재료가 어떻게 바뀌는지 볼 수 있습니다.</p>':
    '<p>'+proc[3]+'</p>'+block('투입　'+proc[1],'결과　'+proc[2]);
  info+='<p class="muted">공시로 확인한 사업장에 설명용 공정을 연결했습니다. 개별 라인의 실제 배치와 생산 품목은 확인되지 않았습니다.</p>';
  actions=(z===5?item('↘','NCM 배터리 셀','제품 구조','level',6,true):'')+title('양극재 제조 순서')+processSteps.map(([n,,o],j)=>item('0'+(j+1),n,o,'step',j,j===step)).join('');
  source=code(k+' · '+c+' · '+spot)+code(co.section)+fmtLink(dart(co.receipt),'사업장 공시')+fmtLink(kocw,'양극재 제조 공정');
 }else if(z===7){
  status='양극 소재 예시';stamp='층상 산화물';tag='NCM · 결정 구조 개념도';
  info=metric('Li(Ni,Co,Mn)O₂','')+'<p>리튬이 드나드는 층과 니켈·코발트·망간이 포함된 산화물 층을 보여줍니다. 색과 개수는 실제 조성비를 나타내지 않습니다.</p>';
  actions=title('금속 원료','한국 수입으로 연결')+Object.keys(ores).map(id=>item(ores[id][0],materials[id].title,materialCodes[ores[id][1]],'ore',id,id===ore)).join('')+
   links(['battery-ncm-pouch.html','셀 구조도'],['battery-process.html#coat','전극 코팅 공정']);
  source=code('NCM · HSK 2841909020')+fmtLink('https://inside.lgensol.com/2026/06/%EC%9D%B8%ED%8F%AC%EA%B7%B8%EB%9E%98%ED%94%BD9-%EC%96%91%EA%B7%B9%EC%9E%ACncm/','LG에너지솔루션 NCM 소개');
 }else{
  const h=ores[ore][1],idx=raw.rows.findIndex(v=>v.code===h&&v.end==='KR'&&v.start===partner);
  status='관세청 수입 신고';stamp='2025년 연간';tag=raw.title+' · 원산지 → 한국';
  info=metric(usd(value),'CIF')+'<p>'+region(partner)+' → 한국 · '+materialCodes[h]+'</p>'+block(ores[ore][3],'연간 원료 교역 통계에는 다른 용도가 포함됩니다. '+spot+'의 실제 납품업체나 조달 물량은 확인할 수 없습니다.');
  actions=title('원산지별 수입액','2025년')+flows().map(([id,n])=>item(id,region(id),usd(n),'partner',id,id===partner)).join('')+
   links(['index.html#'+ore+'/2025/'+idx,'원료 생산 거점과 교역']);
  source=code('kcs/'+h+'-2025.xml')+code(partner+' → KR · '+value.toLocaleString('ko-KR')+' USD')+fmtLink(kcs,'관세청 원자료')+'<p>WhatsMadeOf의 소재 무역 원장에서 2025년 연간 한국 수입을 표시합니다. 월별 양극재 수출과 기간이 다릅니다.</p>';
 }

  if(z<4)source+=code(ledger.snapshot)+fmtLink(doc,'원장 및 산식');
  showPanel({names,labels,tag,info,status,stamp,actions,source});
}
function select(type,v){
 const s={...state};
 if(type==='city'){s.city=v;s.z=2;if(!companies(v).includes(s.stock))s.stock=companies(v)[0]}
 if(type==='switch'){s.city=v;s.z=3}
 if(type==='stock'){s.stock=v;s.z=3}
 update(s);
}
return {dates,sites,companies,decode,renderArt,mapView,coords,populatePins,panel,select,processSteps,ores};
})();
