'use strict';
// Component identity survives changes of representation, even for two silicon dies.
const catalog={
 hbm:{label:'HBM3E',name:'HBM3E 8단',domain:hbm,parts:[
  {id:'die',name:'DRAM 다이',material:'실리콘',ore:'Si',op:0,note:'데이터를 저장하는 메모리 칩입니다. 이 구조에서는 DRAM 다이 여덟 장을 위로 쌓습니다.'},
  {id:'tsv',name:'TSV',material:'구리',ore:'Cu',op:1,note:hbm.parts.Cu[2]},
  {id:'bump',name:'마이크로범프',material:'주석계 솔더',ore:'Sn',op:4,note:hbm.parts.Sn[2]},
  {id:'base',name:'베이스 다이',material:'실리콘',ore:'Si',op:4,note:'맨 아래에서 DRAM 다이와 외부 회로 사이의 신호를 전달합니다.'}
 ]},
 cell:{label:'NCM 셀',name:'NCM 배터리 셀',domain:cell,parts:[
  {id:'cathode',name:'양극',material:'NCM 양극재',op:1,note:'알루미늄박 위에 양극재를 코팅합니다. 양극재 결정 안에서 리튬 이온이 드나들며 전하를 저장하고 내보냅니다.'},
  {id:'separator',name:'분리막',material:'다공성 필름',op:5,note:'양극과 음극의 접촉을 막고 미세한 구멍을 통해 이온을 통과시킵니다.'},
  {id:'anode',name:'음극',material:'흑연',op:4,note:'구리박 위에 흑연 등의 음극재를 코팅합니다. 충전할 때 리튬 이온이 흑연 층 사이로 들어갑니다.'},
  {id:'electrolyte',name:'전해액',material:'리튬염과 용매',op:6,note:'전극과 분리막의 빈틈을 채워 리튬 이온이 두 전극 사이를 오갈 수 있게 합니다.'}
 ]}
};
const viewNames={structure:'구조도',process:'공정도',supply:'공급망'};
const products=new Map();
const productOf=s=>catalog[s.product];
const partOf=s=>productOf(s).parts.find(p=>p.id===s.object);
const otherCell=s=>s.product==='cell'&&s.object!=='all'&&s.object!=='cathode';
const defaultSupply=s=>s.product==='hbm'&&partOf(s)?8:0;
const operations={
 hbm:hbm.steps.map(([name,id,note],i)=>({
  name:i===1?'식각·TSV 형성':name,id,note,group:i<3?'웨이퍼 제조':'적층·패키징',
  image:'assets/ai/'+['euv','etch','probe','dicing','bonder','socket'][i]+'.svg',
  input:['감광액을 바른 웨이퍼','패턴을 전사한 웨이퍼','회로를 형성한 웨이퍼','검사를 마친 웨이퍼','베이스 다이와 DRAM 다이','접합한 HBM 스택'][i],
  output:['회로 패턴','메모리 회로와 구리 관통 전극','다이별 검사 결과','얇게 절단한 다이','전극이 연결된 스택','검사를 통과한 HBM'][i]
 })),
 cell:cell.processSteps.map(([name,input,output,note],i)=>({name,input,output,note,id:'powder-'+i,group:'양극재 제조'}))
};
operations.cell.push({"id": "coat", "name": "전극 코팅", "image": "assets/ai/coater.svg", "caption": "금속박에 전극 재료 입히기", "note": "양극과 음극의 재료를 각각 금속박에 바릅니다. 건조 후 눌러 두께를 맞추고 필요한 크기로 자릅니다.", "input": "전극 재료와 금속박", "output": "절단한 양극과 음극"});
operations.cell.push({"id": "stack", "name": "전극 적층", "image": "assets/ai/stacker.svg", "caption": "분리막을 사이에 두고 적층", "note": "양극과 음극 사이에 분리막을 넣어 직접 닿지 않게 합니다. 전극의 가장자리가 어긋나지 않게 정렬합니다.", "input": "양극·음극·분리막", "output": "전극 조립체"});
operations.cell.push({"id": "seal", "name": "주액·밀봉", "image": "assets/compare/battery-ncm-pouch.webp", "caption": "전해액을 넣고 밀봉", "note": "전극 조립체의 탭을 연결하고 파우치에 넣습니다. 전해액이 내부에 스며들도록 한 뒤 입구를 밀봉합니다.", "input": "전극 조립체·파우치·전해액", "output": "활성화 전 파우치 셀"});
operations.cell.push({"id": "formation", "name": "활성화", "image": "assets/ai/formation.svg", "caption": "첫 충방전과 검사", "note": "처음으로 충전하고 방전하면서 전극 표면에 보호막을 형성합니다. 용량과 전압을 검사해 셀을 선별합니다.", "input": "밀봉한 셀", "output": "검사를 통과한 셀"});

const isSite=z=>z>=1&&z<=5;
function decode(fragment=location.hash){
 const [path,query]=fragment.slice(1).split('?');
 const fields=path.split('/');
 const product=Object.hasOwn(catalog,fields[0])?fields.shift():'hbm';
 const {domain,parts}=catalog[product];
 const s={product,...domain.decode(fields.join('/'))};
 const q=new URLSearchParams(query);
 const fallback=s.z>=7?parts.find(p=>!p.ore||p.ore===s.ore):null;
 const part=parts.find(p=>p.id===q.get('part'))||(q.get('part')==='all'?null:fallback);
 s.object=part?.id||'all';
 if(part?.ore)s.ore=part.ore;
 s.view=q.get('view')==='process'?'process':([6,7].includes(s.z)?'structure':'supply');
 s.op=/^[0-7]$/.test(q.get('op'))&&operations[product][+q.get('op')]?+q.get('op'):part?.op??s.step;
 if(!part&&!q.has('op')&&s.z===6)s.op=0;
 s.detail=s.z===7||q.get('detail')==='1';
 s.siteZ=isSite(s.z)?s.z:isSite(+q.get('site'))?+q.get('site'):1;
 s.supplyZ=s.view==='supply'?s.z:['0','1','2','3','4','5','8'].includes(q.get('map'))?+q.get('map'):defaultSupply(s);
 s.plant=Number(q.get('plant'))||0;
 if(otherCell(s)){
  s.detail=false;
  if(!materials[s.object].sites[s.plant])s.plant=0;
  if(isSite(s.supplyZ))s.supplyZ=1;
  s.siteZ=1;
 }
 if(product==='hbm'&&['JP','KR'].includes(q.get('reporter')))s.reporter=q.get('reporter');
 return position(s);
}
function position(s){
 s.z=s.view==='supply'?s.supplyZ:s.view==='structure'&&s.detail?7:6;
 return s;
}
function hash(s=state){
 const path=[s.product,stages[s.z],s.city,s.stock,s.step,s.ore,s.date,s.partner].filter(v=>v!=='');
 const q=new URLSearchParams({view:s.view,part:s.object,op:s.op,map:s.supplyZ,site:s.siteZ});
 if(s.reporter)q.set('reporter',s.reporter);
 if(s.detail)q.set('detail','1');
 if(s.plant)q.set('plant',s.plant);
 return '#'+path.join('/')+'?'+q;
}
function choosePart(s,part){
 s.object=part?.id||'all';
 s.detail=false;s.partner='';s.plant=0;
 s.op=part?.id==='cathode'&&s.siteZ===5?s.step:part?.op??0;
 if(part?.ore)s.ore=part.ore;
 if(s.product==='hbm'||s.op<4)s.step=s.op;
 s.supplyZ=defaultSupply(s);
}
function select(type,v){
 const s={...state};
 const part=partOf(s);
 if(type==='product'){
  if(v===s.product)return;
  const next=products.get(v)||{product:v,...catalog[v].domain.decode('product'),object:'all',op:0,siteZ:1,supplyZ:0,detail:false,plant:0};
  update(position({...next,view:s.view,date:catalog[v].domain.dates.includes(s.date)?s.date:next.date}));
  return;
 }
 if(type==='view'){
  if(v===s.view)return;
  s.view=v;
 }else if(type==='object'||type==='part'){
  const selected=productOf(s).parts.find(p=>type==='object'?p.id===v:p.ore===v);
  if(selected===part&&type==='object')return;
  choosePart(s,selected);
  if(type==='part')s.detail=true;
 }else if(type==='operation'||type==='step'){
  s.op=+v;
  if(s.product==='hbm'||s.op<4)s.step=s.op;
  if(type==='step'){s.siteZ=s.supplyZ=5}
 }else if(type==='ore'){
  s.ore=v;s.partner='';s.view='supply';s.supplyZ=8;
 }else if(type==='plant'){
  s.plant=+v;
 }else if(type==='level'){
  let z=+v;
  if(z===6||z===7){
   if(z===7&&!part)choosePart(s,productOf(s).parts[0]);
   s.view='structure';s.detail=z===7&&!otherCell(s);
  }else{
   if(s.supplyZ!==z)s.partner='';
   s.view='supply';s.supplyZ=z;
   if(isSite(z))s.siteZ=z;
  }
 }else if(type==='partner'||type==='date'||type==='reporter'){
  s[type]=v;
  if(type==='reporter')s.partner='';
 }else{
  domain.select(type,v);return;
 }
 update(position(s));
}
function componentPins(transform,add){
 const chip=state.product==='hbm';
 productOf(state).parts.forEach((p,i)=>{
  add(transform(solids.product.pins[i]),p.name+(p.id==='tsv'?' · 구리':p.id==='cathode'?' · NCM':''),
   'object',p.id,p.id===state.object,chip?[-80,90,-95,80][i]:i%2?-49:49,
   chip?[-32,-25,38,55][i]:i===3?58:-16);
 });
}
const ordinal=i=>String(i+1).padStart(2,'0');
function structurePanel(){
 const {label,name,parts}=productOf(state),part=partOf(state),chip=state.product==='hbm';
 const overview=chip?'베이스 다이 위에 DRAM 다이 여덟 장을 쌓습니다. 구리 관통 전극과 마이크로범프가 각 층을 연결합니다.':
 '양극과 음극 사이에 분리막을 넣고 전해액을 채웁니다. 양극의 활물질은 니켈·코발트·망간을 포함한 NCM입니다.';
 const source=chip?'<code>semiconductor-hbm / HBM3E / 8H</code>'+fmtLink(hbm.productSource,'HBM3E 구조')+fmtLink(hbm.processSource,'관통 전극과 접합'):'<code>battery-ncm-pouch / NCM</code>'+fmtLink('battery-ncm-pouch.html','파우치 셀 구성');
 const info='<p>'+(part?.note||overview)+'</p>';
 let actions=title(chip?'부품과 소재':'셀의 구성',parts.length+'개')+
  parts.map((p,i)=>item(ordinal(i),p.name,p.material,'object',p.id,p===part)).join('');
 if(part)actions+=title('선택한 부품 따라가기')+item('→',operations[state.product][state.op].name,'공정도','view','process')+
   item('→',part.material,'공급망','view','supply');
 showPanel({heading:part?.name||name,tag:name+' · 분해도',info,status:'제품 구조',stamp:part?.material||(chip?'고대역폭 메모리':'파우치형'),actions,source});
}
function machineImage(op,i){
 if(op.image)return `<img src="${op.image}" alt="" draggable="false">`;
 const [x,y]=hall.pins[i],size=[298,400,276,250][i];
 return `<svg viewBox="${x-size/2} ${y+[58,36,68,52][i]-size/2} ${size} ${size}" aria-hidden="true">${hall.equipment[i].art}</svg>`;
}
function processPanel(){
 const list=operations[state.product],n=list.length/2,op=list[state.op],chip=state.product==='hbm';
 const group=op.group||'전극 제조·셀 조립';
 const road='M 0 32 H 94 Q 99 32 99 40 V 74 Q 99 82 94 82 H 0';
 $('road').style.setProperty('--columns',n);
 $('road').innerHTML=`<svg class="route" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
  <path d="${road}"/><path d="${road}" class="stripe"/></svg>`+
  list.map((o,i)=>`<button class="station" ${action('operation',i)} aria-pressed="${i===state.op}"
   style="grid-area:${i<n?1:2}/${i<n?i+1:2*n-i}"><span>${machineImage(o,i)}</span><i>${ordinal(i)}</i><b>${o.name}</b></button>`).join('');
 const info='<p>'+op.note+'</p>'+block('투입 · '+op.input,'결과 · '+op.output);
 const actions=title('공정 순서',ordinal(state.op)+' / '+list.length)+list.map((o,i)=>item(ordinal(i),o.name,o.group||'셀 제조','operation',i,i===state.op)).join('');
 const source='<code>'+state.product+' / '+op.id+'</code>'+(chip?fmtLink(hbm.processSource,'SK하이닉스 · 반도체 공정'):
  state.op<4?fmtLink('https://kocw-n.xcache.kinxcdn.com/data/document/2024/chungbuk/yunjaejung0205/6.pdf#page=7','양극재 제조 공정'):
  fmtLink('battery-process.html#'+op.id,'셀 공정 자료'))+'<p>공정 순서를 단순화한 예시입니다. 개별 공장의 실제 설비 배치와 다를 수 있습니다.</p>';
 showPanel({heading:op.name,tag:productOf(state).label+' · 제조 순서',info,status:group,stamp:ordinal(state.op)+' / '+list.length,actions,source});
}

// Other cell components have annual Korean trade rows and site evidence only.
function componentSupply(){
 const m=materials[state.object],sites=m.sites;
 const [owner,town,url,x,y,task]=sites[state.plant];
 const inbound=state.z===8,origin=inbound?'start':'end';
 const rows=m.rows.filter(r=>r[inbound?'end':'start']==='KR'&&r.values[1]>0&&r.code.length===10&&r.code!=='3824999052');
 const totals=new Map();
 for(const row of rows)totals.set(row[origin],(totals.get(row[origin])||0)+row.values[1]);
 const ranked=[...totals].sort((a,b)=>b[1]-a[1]).slice(0,6);
 const [k,amount]=ranked.find(([id])=>id===state.partner)||ranked[0];
 const center=cell.coords('KR'),plant=state.z===1;
 const name=partOf(state).name;
 return {
  mapView(){
   const arcs=plant?[]:ranked.slice().reverse().map(([id])=>inbound?[cell.coords(id),center,id===k]:[center,cell.coords(id),id===k]);
   return {center:[x,y],origin:Geo.geoInterpolate(center,cell.coords(k))(.5),target:[x,y],extent:[.44,.44],highlight:'KOR',arcs};
  },
  pins(add){
   if(plant){
    sites.forEach(([,city,,a,b],i)=>{
     if(Geo.geoDistance([camera.lon,camera.lat],[a,b])<Math.PI/2)add(projection([a,b]),city,'plant',i,i===state.plant);
    });
   }else{
    if(camera.visible('KR'))add(projection(center),'한국','level',1,true);
    for(const [id] of ranked)if(camera.visible(id))add(projection(cell.coords(id)),region(id),'partner',id,id===k);
   }
  },
  panel(){
   if(plant){
    showPanel({heading:owner,tag:name+' · 생산 거점',status:'기업 공개 자료',stamp:town,
     info:block(task,'표시는 도시 기준입니다. 무역 원장으로 개별 공장의 납품처를 확인할 수 없습니다.'),
     actions:title('생산 거점')+sites.map(([co,city,,,,,iso],i)=>item(iso,co,city,'plant',i,i===state.plant)).join(''),
     source:'<code>'+state.object+' / '+town+'</code>'+fmtLink(url,'생산 거점 근거')});
   }else{
    const route=inbound?region(k)+' → 한국':'한국 → '+region(k);
    const selected=rows.filter(r=>r[origin]===k);
    showPanel({heading:name+' 소재 '+(inbound?'수입':'수출'),tag:route,status:'관세청 신고',stamp:'2025년 연간',
     info:metric(usd(amount),inbound?'CIF':'FOB')+'<p>'+route+'</p>'+selected.map(r=>block(materialCodes[r.code],usd(r.values[1]))).join('')+'<p>한국의 품목별 통계입니다. 셀 종류와 납품 기업은 구분할 수 없습니다.</p>',
     actions:title(inbound?'원산지':'수출 목적지','상위 '+ranked.length+'곳')+ranked.map(([id,v])=>item(id,region(id),usd(v),'partner',id,id===k)).join(''),
     source:selected.map(r=>'<code>2025 / '+r.code+' / '+r.start+' → '+r.end+' / '+r.values[1]+' USD</code>').join('')+fmtLink('https://www.data.go.kr/data/15100475/openapi.do','관세청 API')});
   }
  }
 };
}
function renderWorkspace(){
 const {view,product,date,object,z}=state;
 const current=productOf(state),extra=otherCell(state);
 document.title=current.label+' · '+viewNames[view]+' · WhatsMadeOf';
 document.body.dataset.view=view;
 stage.setAttribute('aria-label',current.label+' '+viewNames[view]);
 for(const btn of document.querySelectorAll('header button')){
  btn.setAttribute('aria-pressed',String(btn.dataset.value===state[btn.dataset.action]));
 }
 $('period').innerHTML=dates.slice().reverse().map(t=>`<option value="${t}">${dateText(t)}</option>`).join('');
 $('period').value=date;
 $('period').hidden=view==='supply'&&(z===8||extra);
 $('object').innerHTML='<option value="all">'+current.label+' 전체</option>'+current.parts.map(p=>`<option value="${p.id}">${p.name} · ${p.material}</option>`).join('');
 $('object').value=object;
 const context=$('siteContext');
 context.hidden=view==='supply'||state.siteZ<2||extra;
 if(!context.hidden){
  const site=domain.sites[state.city];
  const place=product==='hbm'?site.city:ledger.cities[state.city];
  const plant=product==='hbm'?site.name:site.plants[state.stock];
  context.textContent='선택한 거점　'+place+(state.siteZ>=3?' · '+plant:'')+'  ›';
  context.onclick=()=>select('level',state.siteZ);
 }
 $('layers').hidden=view!=='supply';
 if(view==='supply'){
  const site=extra?1:state.siteZ;
  const labels=[extra?'소재 수출':product==='hbm'?'메모리 수출':'양극재 수출','생산 거점',extra?'소재 수입':'원료 수입'];
  $('layers').innerHTML=[0,site,8].map((v,i)=>`<button ${action('level',v)} aria-pressed="${v===z}">${labels[i]}</button>`).join('')+
   (isSite(z)&&!extra?'<div class="places">'+['국가','도시','기업','공장','설비'].map((l,i)=>`<button ${action('level',i+1)} aria-pressed="${z===i+1}">${l}</button>`).join('')+'</div>':'');
 }
 $('road').hidden=view!=='process';
 if(view==='process')processPanel();
 else if(z===6)structurePanel();
 else if(extra)componentSupply().panel();
 else domain.panel();
}
