'use strict';
const hbm=(()=>{
// Stock + city is the site key. City and customs observations retain their own geographies.
const dates=Object.keys(chipLedger.months).sort();
const certificate='https://download.semiconductor.samsung.com/resources/others/Certificate_of_Registration_ISO22301_DS_2025.pdf#page=2';
const evidence={
 MU:['마이크론','https://www.meti.go.jp/policy/mono_info_service/joho/laws/semiconductor/semiconductor_plan/nintei_tokuteihandoutai_keikaku04.pdf'],
 '005930':['삼성전자',certificate],
 '000660':['SK하이닉스','https://news.skhynix.com/en/semiconductor-101-sk-hynix-on-where-chips-are-made-and-used/']
};
const sites={
 HI:{point:[132.74,34.43],city:'히가시히로시마',stock:'MU',name:'히로시마 팹',role:'DRAM 웨이퍼 제조',logo:'MICRON'},
 PT:{point:[127.07,37.02],city:'평택',stock:'005930',name:'평택캠퍼스',role:'반도체 웨이퍼 제조',logo:'SAMSUNG'},
 HS:{point:[127.07,37.20],city:'화성',stock:'005930',name:'화성캠퍼스',role:'반도체 웨이퍼 제조',logo:'SAMSUNG'},
 CA:{point:[127.15,36.82],city:'천안',stock:'005930',name:'천안사업장',role:'패키징·검사',back:true,logo:'SAMSUNG'},
 AS:{point:[127.0,36.78],city:'아산',stock:'005930',name:'온양사업장',role:'패키징·검사',back:true,logo:'SAMSUNG'},
 IC:{point:[127.48,37.28],city:'이천',stock:'000660',name:'이천 M16',role:'DRAM 웨이퍼 제조',logo:'SK hynix'},
 CJ:{point:[127.43,36.65],city:'청주',stock:'000660',name:'청주 M15X',role:'AI 메모리 생산 거점',logo:'SK hynix',link:'https://news.skhynix.com/en/hbm-to-essd/'}
};
const companies=c=>[sites[c].stock];
const country=c=>c==='HI'?'JP':'KR';
const factoryLink=c=>sites[c].link||evidence[sites[c].stock][1];
const taichung='https://tw.micron.com/about/blog/company/events/taiwan-new-facility-supports-hbm3e-ramp-dram-tech-deployment';
const processSource='https://news.skhynix.com/en/semiconductor-back-end-process-episode-8-the-process-stages-of-wafer-level-packages/';
const productSource='https://semiconductor.samsung.com/news-events/tech-blog/leading-memory-innovation-with-hbm3e/';
const steps=[
 ['노광','fab-2','웨이퍼에 바른 감광액에 회로 패턴을 전사합니다.'],
 ['식각·증착','fab-3','막을 쌓고 필요한 부분을 깎아 메모리 셀과 배선을 만듭니다. TSV를 만들 때 실리콘을 뚫고 절연막과 구리를 채웁니다.'],
 ['웨이퍼 검사','fab-4','웨이퍼 위에서 각 다이의 동작을 검사합니다. 검사 결과는 적층에 사용할 다이를 고르는 데 쓰입니다.'],
 ['박막화·절단','hbm-1','웨이퍼를 얇게 갈아 관통 전극을 드러내고 범프를 형성합니다. 절단한 다이 중 검사에 통과한 것을 고릅니다.'],
 ['적층·접합','hbm-3','얇은 DRAM 다이를 베이스 다이 위에 정렬하고 접합합니다. 이 모형은 마이크로범프로 층을 잇는 방식입니다.'],
 ['스택 검사','hbm-3','적층한 메모리의 전기 연결과 동작을 검사합니다. GPU와 함께 인터포저 위에 올리는 작업은 이후 단계입니다.']
];
const parts={
 Si:['실리콘 웨이퍼','고순도 실리콘','실리콘 웨이퍼 위에 회로를 만들고 잘라 한 장의 다이를 얻습니다.','실리콘 함량 99.99% 이상입니다. 반도체 등급과 HBM용 물량만 구분할 수 없습니다.'],
 Cu:['구리 관통 전극','정제동 음극·음극 형재','실리콘을 관통하는 구리 전극(TSV)이 층 사이에서 신호와 전력을 전달합니다.','정제동은 구리 공급망의 상류 품목입니다. 도금용 소재로 가공되기 전 단계입니다.'],
 Sn:['주석계 접합재','비합금 주석','다이 사이의 마이크로범프에 주석계 솔더를 사용하는 접합 방식의 예입니다.','비합금 주석은 솔더 합금의 원료입니다. 다른 산업에도 쓰입니다.']
};
const points={JP:[137.3,36.3],KR:[127.63,36.94],KURE:[132.56,34.24],SG:[103.82,1.35],TW:[120.97,23.7],
 DK:[9.5,56.2],CN:[104,35],US:[-99,39],DE:[10,51],CD:[23,-3],ID:[114,-3],AT:[14.5,47.5],VN:[106,16],PE:[-75,-10],MY:[102,4],TH:[101,15],BE:[4.4,50.8],CZ:[15.5,49.8],CL:[-71,-30],AU:[134,-25],ZM:[28,-14],IN:[78,21]};
const coords=k=>points[k];
const month=()=>chipLedger.months[state.date];
const importCountry=()=>((state.z>=7&&state.reporter)||country(state.city));
const imports=()=>chipLedger.materials[importCountry()][state.ore];
const selectedFlow=()=>imports().flows.find(([k])=>k===state.partner)||imports().flows[0];
const count=n=>n==null?'미수록':n.toLocaleString('ko-KR')+'개';
const siteStep=c=>sites[c].back?4:1;
function decode(path){
 const [level,c,,j,ore,t,route]=path.split('/');
 const [k,reporter]=(route||'').split('-');
 const city=Object.hasOwn(sites,c)?c:'HI';
 const latest=dates.filter(d=>chipLedger.months[d].routes.TW.no!=null).at(-1);
 return {z:stages.includes(level)?stages.indexOf(level):6,city,stock:sites[city].stock,
  step:/^[0-5]$/.test(j)?Number(j):siteStep(city),ore:Object.hasOwn(parts,ore)?ore:'Si',
  date:dates.includes(t)?t:latest,reporter:level==='raw'&&['KR','JP'].includes(reporter)?reporter:'',partner:/^[A-Z]{2}$/.test(k)?k:''};
}
let lastPart;
function renderArt(){
 if(!hall){
  lastPart=null;
  hall=landscape.memoryHall();
  $('floor').innerHTML='<svg xmlns="http://www.w3.org/2000/svg">'+hall.art+'</svg>';
  solids.product=landscape.dies();
 }
 if(sceneCity!==state.city){
  sceneCity=state.city;
  cityScene=landscape.powderCampus([sites[sceneCity].logo]);
  $('city').innerHTML='<svg xmlns="http://www.w3.org/2000/svg">'+cityScene.art+'</svg>';
 }
 if(lastPart!==state.ore){
  lastPart=state.ore;
  solids.crystal=landscape.detail(lastPart);
 }
}
function mapView(raw){
 const reporter=raw?importCountry():country(state.city),jp=reporter==='JP',center=jp?[134.5,35.1]:points.KR;
 const target=sites[state.city].point;
 const arcs=[];
 if(raw){
  const focus=selectedFlow()[0];
  for(const [k] of imports().flows.slice().reverse()){
   if(k!=='XW')arcs.push([points[k],points[reporter],k===focus]);
  }
  return {center,origin:focus==='XW'?points[reporter]:Geo.geoInterpolate(points[reporter],points[focus])(.5),target,extent:[.2,.18],highlight:jp?'JPN':'KOR',arcs};
 }
 for(const [k,v] of Object.entries(month().routes)){
  if(v.no!=null)arcs.push([points.KURE,points[k],jp]);
  if(v.usd)arcs.push([points.KR,points[k],!jp]);
 }
 return {center,origin:[126,28],target,extent:jp?[.226,.19]:[.085,.077],highlight:jp?'JPN':'KOR',arcs};
}
function populatePins([a,b,d,product],add,narrow){
 const {z,city:c,step,ore}=state,site=sites[c],jp=c==='HI',r=importCountry();
 const geoPin=(k,...args)=>{if(camera.visible(k))add(projection(points[k]),...args)};
 if(z===0){
  geoPin('KR','한국','country','KR',!jp,-67,-15);
  geoPin('KURE','일본 · 구레','country','JP',jp,70,-40);
  geoPin('TW','대만','destination','TW',state.partner==='TW',58,32);
  geoPin('SG','싱가포르','destination','SG',state.partner==='SG',-15,32);
 }else if(z===1){
  if(jp){
   add(projection(site.point),'히가시히로시마','city','HI',true,70,-40);
   geoPin('KURE','구레 세관','customs','KURE',false,-60,60);
  }else{
   const shifts={HS:[-1,-43],PT:[-1,10],CA:[1,25],AS:[-1,70],IC:[1,-35],CJ:[1,91]};
   for(const [id,[x,y]] of Object.entries(shifts))add(projection(sites[id].point),sites[id].city,'city',id,c===id,x*(narrow?73:130),y,narrow?'':evidence[sites[id].stock][0]);
  }
 }else if(z===2||z===3){
  add(a(cityScene.pins[0]),z===2?evidence[site.stock][0]:site.name,'level',z+1,true,0,-26);
 }else if(z===4){
  hall.pins.forEach((pt,i)=>add(b(pt),steps[i][0],'step',i,i===step,0,i>=3?53:-24));
 }else if(z===5){
  add(b(hall.pins[step]),'HBM3E 구조','level',6,true,0,-24);
 }else if(z===7){
  add(d(solids.crystal.pins[0]),parts[ore][0],'level',8,true,0,-32);
 }else{
  geoPin(r,region(r),'level',7,true,0,-31);
  for(const [id] of imports().flows)if(id!=='XW')geoPin(id,region(id),'partner',id,false,0,-16,'',id===selectedFlow()[0]?'#91ffe9':'#fac674');
 }
}
function panel(){
 const {city:c,z,step,ore,date,stock}=state;
 const site=sites[c],name=evidence[stock][0],r=importCountry(),jp=r==='JP',m=month();
 const countryName=region(r),part=parts[ore],phase=step<3?'전공정':'후공정',proc=steps[step];
 const names=['세계',region(country(c)),site.city,name,site.name,proc[0],'HBM3E',part[0],part[1]];
 const labels=['HBM 생산 거점',countryName+' · 메모리 수출',site.city,name,site.name,proc[0],'HBM3E 8단',part[0],part[1]];
 let info='',actions='',source='',status='통관 관측',stamp=dateText(date),tag='';
 const code=x=>'<code>'+x+'</code>';
 const github='https://github.com/MarcoYou/world-export/blob/'+chipLedger.revision+'/hbm/';
 const sourceSite=code(stock+' / '+c+' · '+site.name)+fmtLink(factoryLink(c),'사업장 근거')+
  (jp?fmtLink(taichung,'타이중 후공정 근거'):'');
 const index=dates.indexOf(date);
 const graph=(key,format=usd)=>chart(dates.slice(Math.max(0,index-11),index+1).map(t=>key(chipLedger.months[t])),index,format);
 const geoSource=code('public_destinations / '+date)+fmtLink(github+'public_destinations.csv','월별 목적지 원장')+
  fmtLink(chipLedger.japan[date.slice(0,4)],'일본 재무성 e-Stat')+fmtLink('https://www.data.go.kr/data/15100475/openapi.do','한국 관세청')+
  '<p>일본은 구레 세관 344에서 신고한 854232100의 개수입니다. 한국은 전국 HSK 8542323000의 수출액과 순중량입니다. 코드 범위와 단위가 달라 합산하거나 점유율로 환산하지 않습니다.</p>';
 const jpKey=code('JP / 344 / 854232100 / TW / '+date);
 const detail=Object.entries(m.routes).map(([id,v])=>block(region(id)+'행　'+(jp?count(v.no):usd(v.usd)),jp?
  (v.jpy?v.jpy.toLocaleString()+'엔 · 개당 '+(v.jpy/v.no).toFixed(1)+'엔':v.no==null?'해당 월 신고 행 미수록':'구레 세관 신고 수량'):
  '한국 전국 · 순중량 '+v.kg.toLocaleString()+' kg')).join('');
 const chooseCountry=()=>['JP','KR'].map(id=>item(id,region(id),id==='JP'?'마이크론':'삼성전자 · SK하이닉스','country',id,r===id)).join('');
 const cities=Object.keys(sites).filter(k=>country(k)===r);
 const cityItems=list=>list.map(id=>item(id,sites[id].city,sites[id].name,'city',id,id===c)).join('');
 const companyItems=()=>['MU','005930','000660'].map(k=>{
  const key=k===stock?c:Object.keys(sites).find(id=>sites[id].stock===k);
  return item(country(key),evidence[k][0],sites[key].name,'company',key,k===stock);
 }).join('');
 const stepItems=()=>steps.map(([label],i)=>(i%3===0?title(i?'후공정':'전공정',i?'적층·패키징':'웨이퍼 제조'):'')+item('0'+(i+1),label,i===step?'선택':'','step',i,i===step)).join('');
 if(z===0){
  const dest=state.partner==='SG'?'SG':'TW';
  if(state.partner)labels[0]=region(dest)+'행 메모리';
  tag='일본 · 한국 → 대만 · 싱가포르';
  info='<p>생산 국가를 선택해 공장으로 들어가세요. 지도에 표시한 선은 두 목적지로 향하는 메모리 통관 기록입니다.</p>'+
   block('구레 → '+region(dest)+'　'+count(m.routes[dest].no),'일본 · 미실장 메모리')+
   block('한국 → '+region(dest)+'　'+usd(m.routes[dest].usd),'한국 · 복합구조칩');
  actions=title('생산 국가')+chooseCountry()+title('기업으로 이동')+companyItems();
  source=geoSource;
 }else if(z===1||z===2){
  tag=z===1?(jp?'일본 · 히로시마현':'한국 · 수도권과 충청권'):site.city+' · 거점 개념도';
  if(jp){
   info=metric(count(m.routes.TW.no),'구레 → 대만')+'<p>마이크론 팹은 히가시히로시마에 있습니다. 구레는 통관지입니다. 미실장 메모리에는 일반 DRAM 등도 포함됩니다.</p>'+
     (m.routes.TW.no==null?block('일본 자료 미수록','0개로 처리하지 않습니다.'):graph(v=>v.routes.TW.no,count))+detail;
   source=jpKey+geoSource+sourceSite;
  }else{
   const value=z===1?m.total:m.area[c];
   info=metric(usd(value),z===1?'전국 메모리 수출':'시군구 수출')+
    '<p>HS 854232 전체 메모리입니다. 지역 수출액에는 다른 기업과 품목도 포함됩니다.</p>'+
    graph(v=>z===1?v.total:v.area[c])+(z===1?block('복합구조칩　'+usd(m.mcp),'전국 HSK 8542323000 · 위 수출액의 일부'):'');
   source=code('KITA / 854232 / '+date+' / '+(z===1?'KR':c)+' / '+value.toLocaleString()+' USD')+
    code('조회월 '+m.query+' · 원문 SHA-256 '+m.digest)+fmtLink('https://stat.kita.net/stat/kts/prod/ProdWholeList.screen','K-stat 지자체')+
    fmtLink(github+'public_cities.csv','시군구 원장')+'<p>평택·화성은 같은 조회 원문에서 추가로 추출했습니다. 전국 총계를 관세청과 대조했습니다.</p>'+sourceSite;
  }
  actions=z===1?title('생산 거점')+cityItems(cities)+title('국가 전환')+chooseCountry():
   item(r,name,site.name,'level',3,true)+title('다른 지역')+cityItems(cities.filter(id=>c!==id))+chooseCountry();
  if(!jp&&z===1)actions+=title('전국 복합구조칩')+detail;
  if(jp&&z===2)actions=actions.replace(title('다른 지역'),'');
  if(!jp)source+=geoSource;
 }else if(z===3){
  tag=site.city+' · '+site.role;status='기업 공개 자료';stamp=countryName;
  info=block(site.name,site.role)+(jp?block('대만 타이중 4공장','마이크론이 HBM3E 지원을 밝힌 첨단 패키징·테스트 거점입니다. 두 공장 사이의 물량은 확인되지 않습니다.'):
   block(site.city+' 메모리 수출　'+usd(m.area[c]),dateText(date)+' · 지역 전체입니다. '+name+'의 HBM 매출이나 출하량으로 볼 수 없습니다.'));
  const others=cities.filter(k=>k!==c&&sites[k].stock===stock);
  actions=item('↘',site.name,'공정 보기','level',4,true)+(others.length?title('같은 기업의 거점')+cityItems(others):'')+
   title('기업 전환')+companyItems()+(jp?links(['index.html#memory/2025/0/site/1','타이중 위치']):'');
  source=sourceSite+(jp?geoSource:code('KITA / 854232 / '+c+' / '+date)+fmtLink('https://stat.kita.net/stat/kts/prod/ProdWholeList.screen','K-stat 지역 수출'));
 }else if(z===4||z===5){
  tag='DRAM → HBM · 대표 공정도';status=z===4?'공장 모형':phase;stamp=site.city+' · '+name;
  info=(z===4?block('선택 거점 · '+site.role,'설비를 누르면 해당 단계로 확대합니다.'):'<p>'+proc[2]+'</p>')+
   '<p class="muted">전공정과 후공정을 한 그림에 묶었습니다. '+site.name+'의 실제 배치나 전체 공정 수행 여부를 뜻하지 않습니다.</p>'+
   (jp&&step>=3?block('후공정 사례 · 대만 타이중','마이크론의 첨단 패키징·검사 거점입니다.'):'');
  actions=(z===5?item('↘','HBM3E','제품 구조','level',6,true):'')+stepItems();
  source=sourceSite+code('memory-process / '+proc[1])+fmtLink(processSource,'TSV 및 접합 공정');
 }else if(z===7){
  tag=ore==='Si'?'웨이퍼 · 단일 다이':'다이 사이 연결부 · 단면';
  status='소재와 용도';stamp='HBM3E';
  info='<p>'+part[2]+'</p>'+block('상류 품목 · '+part[1],part[3]);
  actions=item(ore,countryName+' 수입 지도',imports().hs,'level',8,true)+title('다른 소재')+
    Object.keys(parts).filter(k=>k!==ore).map(k=>item(k,parts[k][0],'','part',k)).join('')+
    links([[ 'ai-wafer.html','ai-bump.html','ai-bonder.html'][Object.keys(parts).indexOf(ore)],'설비·부품 구조도']);
  if(ore==='Si'){
   const wafer=chipLedger.materials[r].wafer;
   info+=block(countryName+'의 전자용 도프 처리 품목 수입','2025년 · '+wafer.hs+' · '+usd(wafer.total)+' · '+(jp?'화학원소와 화합물 포함':'화학원소만 집계')+' · 웨이퍼 외 용도 포함');
   source+=code(r+' / M / '+wafer.hs+' / 2025 · '+wafer.total.toLocaleString()+' USD')+code('SHA-256 '+wafer.sha)+fmtLink(jp?wafer.url:'https://www.data.go.kr/data/15100475/openapi.do',jp?'UN Comtrade':'관세청 API');
  }
  source+=code('HBM3E / '+ore+' / '+imports().hs)+fmtLink(processSource,'웨이퍼와 접합 공정');
 }else{
  const rec=imports(),[id,value]=selectedFlow();
  const itemName=part[1];
  labels[8]=itemName;tag=itemName+' → '+countryName;stamp='2025년 연간';status='국가 수입';
  info=metric(usd(value),region(id)+' → '+countryName)+block('전체 수입　'+usd(rec.total),part[3]+' 국가 통계에서 특정 공장의 구매액은 분리할 수 없습니다.')+
   (ore==='Si'?'<p class="muted">일본 HS 280461은 태양전지용도 포함합니다. 한국 HSK 2804619000은 태양전지 제조용을 제외합니다.</p>':'');
  actions=title('원산지별 수입액','상위 6곳')+rec.flows.map(([k,v])=>item(k,region(k),usd(v),'partner',k,id===k)).join('')+
    (rec.flows.some(([k])=>k==='XW')?'<p class="muted">기타 아시아는 통계상 묶음이므로 지도에서 생략합니다.</p>':'')+
    title('수입국 전환')+['JP','KR'].map(k=>item(k,region(k),chipLedger.materials[k][ore].hs,'reporter',k,k===r)).join('');
  source=code(r+' / M / '+rec.hs+' / '+id+' / 2025 · '+value.toLocaleString()+' USD')+code('SHA-256 '+rec.sha)+
   fmtLink(jp?rec.url:'https://www.data.go.kr/data/15100475/openapi.do',jp?'UN Comtrade · 일본 신고':'관세청 API')+
   '<p>'+(jp?'국가별 연간 수입액을 달러로 반올림했습니다.':'월별 수입 신고액을 원산지별로 합산했습니다.')+'</p>';
 }
 showPanel({names,labels,tag,info,status,stamp,actions,source});
}
function select(type,v){
 const s={...state};
 if(type==='destination')s.partner=v;
 if(['country','city','company'].includes(type)){
  const c=type==='country'?(v===country(s.city)?s.city:v==='JP'?'HI':'IC'):v;
  if(c!==s.city){s.city=c;s.stock=sites[c].stock;if(s.object==='all')s.step=siteStep(c);s.partner=''}
  s.z={country:1,city:2,company:3}[type];
 }
 if(type==='customs'){$('proof').click();return}
 if(s.city!==state.city)s.reporter='';
 update(s);
}
return {dates,sites,companies,decode,renderArt,mapView,coords,populatePins,panel,select,steps,parts,productSource,processSource};
})();
