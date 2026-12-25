'use strict';
// Keep the selected process in every view's URL. Existing #hbm-3 links stay valid.
const views={
 structure:['디램은 어떤 부품으로 구성될까?','구조도를 열어 층을 분해하거나 연결된 공정과 공급망을 살펴보세요.'],
 process:['디램은 어떻게 메모리 모듈과 HBM이 될까?','길 위의 공정을 누르면 그 단계까지의 경로와 투입 재료, 결과물을 볼 수 있습니다.'],
 supply:['누가 어떤 공정을 맡을까?','제품별 공정과 생산 거점을 연결했습니다. 표시된 기업은 공급망의 사례입니다.'],
 trade:['국경을 넘을 때 어떤 품목으로 잡힐까?','신고 국가와 가공 단계에 따라 세번·가격 기준·수량 단위가 달라집니다.']
};

const number=(v,n=2)=>Number.isFinite(v)?v.toLocaleString('ko-KR',{minimumFractionDigits:n,maximumFractionDigits:n}):'—';
const title={structure:'구조도',process:'공정도',supply:'공급망',trade:'무역 흐름'};
const route=(v,id)=>'#'+(v==='process'?'':v+'/')+id;
const stage=id=>steps[id.split('-')[0]][Number(id.split('-')[1])-1];
const a=(url,label)=>`<a href="${url}">${label}</a>`;

function select(id){
 history.replaceState(null,'',route('process',id));
 render();
}
function render(){
 const [raw,step]=location.hash.slice(1).split('/');
 const view=Object.hasOwn(views,raw)?raw:'process';
 const id=[step,raw].find(k=>ids.includes(k))||'fab-1';

 const isHbm=id.startsWith('hbm');
 el('globeLink').href='index.html#'+(isHbm?'memory':'dram');
 document.querySelector('h1').textContent=views[view][0];
 document.querySelector('.intro p').textContent=views[view][1];
 for(const tab of document.querySelectorAll('[data-view]')){
   const v=tab.dataset.view;
   tab.href=route(v,id);
   if(v===view)tab.setAttribute('aria-current','page');else tab.removeAttribute('aria-current');
   el(v).hidden=v!==view;
 }
 el('crumb').textContent=stages[id.split('-')[0]]+' · '+stage(id)[1];
 el('pathlinks').innerHTML=Object.keys(views).filter(v=>v!==view).map(v=>a(route(v,id),title[v]+' →')).join('');
 if(isHbm)el('pathlinks').innerHTML+=a('chip.html','HBM3E 줌 탐색 →');
 if(view==='process'){displayStage(id);drawRoad(id)}
 else if(view==='structure')structure(id);
 else if(view==='supply')supply(id,isHbm);
 else trade(id,isHbm);
}
function switches(v,id){
 const choices=[['ddr',id.startsWith('ddr')?id:'ddr-4','DDR5 · 모듈'],['hbm',id.startsWith('hbm')?id:'hbm-3','HBM · 적층']];
 if(v==='supply')choices.unshift(['fab',id.startsWith('fab')?id:'fab-1','공통 · 웨이퍼']);
 return '<div class="switches">'+choices.map(([k,s,label])=>{
  const active=id.startsWith(k)||(v==='trade'&&k==='ddr'&&id.startsWith('fab'));
  return `<a href="${route(v,s)}" ${active?'aria-current="true"':''}>${label}</a>`;
 }).join('')+'<small>공개 자료 기준 '+memoryData.asOf+'</small></div>';
}
function structure(id){
 const [,label,headline]=stage(id);
 const links=stage(id).slice(7);
 const selected=links.filter(k=>!k.includes('.html')).map(k=>a(k+'.html',(names[k]||label)+' ↗')).join('　');
 const cards=[
 ['rdimm','서버용 DDR5 모듈','기판 위에 메모리 패키지와 제어 부품을 나란히 실장합니다.','semiconductor-ddr5-rdimm','ddr-4'],
 ['stack','HBM3E','베이스 다이 위에 여러 장의 디램 다이를 쌓아 수직으로 연결합니다.','semiconductor-hbm','hbm-3'],
 ['hbm4','HBM4','베이스 다이와 디램 층 사이의 연결 구조를 확대해 보세요.','semiconductor-hbm4','hbm-3']
 ];
 el('structure').innerHTML=`<div class="shelf"><div class="marker">선택한 공정 · ${headline}</div><h2 style="margin:6px 0">${selected}</h2>
 <p>${stage(id)[3]}</p></div><div class="parts">${cards.map(([art,name,note,url,s])=>`<article class="product">
 <a href="${url}.html"><img src="${art==='hbm4'?'assets/compare/semiconductor-hbm4.svg':image(art)}" alt="${name} 분해도"></a>
 <h2>${name}</h2><p>${note}</p><div>${a(url+'.html','분해하기 ↗')}${a(route('process',s),'공정도')}${a(route('supply',s),'공급망')}${a(route('trade',s),'무역 흐름')}</div></article>`).join('')}</div>
 <div class="shelf between"><h3>패키지 안에서 HBM과 GPU를 연결하는 방법</h3>${a('semiconductor-cowos.html','CoWoS 구조도 ↗')}${a('compare.html#hbm','HBM 세대 비교 ↗')}</div>`;
}
const chains={
 fab:[
 ['fab-1','소재 · 실리콘','웨이퍼 공급사','단결정으로 만든 원판을 연마해 반도체 공장에 공급합니다.'],
 ['fab-2','전공정 · 디램 제조사','삼성전자·SK하이닉스·마이크론','노광과 식각, 증착 등의 공정을 반복해 웨이퍼 위에 회로를 만듭니다.'],
 ['fab-4','선별 · 웨이퍼 검사','칩별로 동작 확인','전기적 특성을 검사한 뒤 제품 설계에 따라 개별 패키지나 적층 공정으로 이어집니다.']
 ],
 ddr:[
 ['ddr-2','한국 · 천안','SFA반도체','천안에는 반도체 패키징과 범핑 사업장이 있습니다. 수출 통계만으로는 의뢰 업체를 구분할 수 없습니다.'],
 ['ddr-3','필리핀(후공정·클락)','SFA Semicon Philippines','메모리 부품과 디램 모듈을 조립하고 검사합니다. 한국 본사와의 삼성 제품 거래 약정이 공시됐습니다.'],
 ['ddr-4','완제품 · 서버 메모리','모듈과 서버 조립','패키지와 제어 부품을 기판에 실장한 뒤 검사한 모듈을 서버에 장착합니다. 클락의 개별 고객사별 출하량은 공개 통계에서 분리되지 않습니다.']
 ],
 hbm:[
 ['hbm-1','웨이퍼 · TSV','디램 제조사','디램 다이를 수직으로 연결하기 위해 실리콘 관통 전극을 형성하고 웨이퍼를 얇게 가공합니다.'],
 ['hbm-3','후공정 · 적층과 검사','HBM 제조사','선별한 다이를 베이스 다이 위에 쌓고 전기적 연결을 검사합니다. 삼성전자·SK하이닉스·마이크론이 HBM을 공급합니다.'],
 ['hbm-4','첨단 패키징 · 가속기','TSMC CoWoS 사례','인터포저로 GPU와 HBM을 연결합니다. 이 공정은 메모리 스택 자체를 만드는 단계와 구분됩니다.']
 ]
};
function supply(id,isHbm){
 const kind=id.split('-')[0];
 const notes={
  fab:'세 기업의 공통적인 제조 단계를 보여 줍니다. 설계와 공급사는 제품별로 다릅니다.',
  ddr:'SK하이닉스와 SFA반도체의 공급계약은 확인됩니다. 특정 물량이 천안에서 클락을 거쳐 어느 고객에게 갔는지는 확인되지 않습니다.',
  hbm:'구레 세관의 미실장 메모리와 한국의 복합구조칩은 HBM 외 품목도 포함합니다. 국가별 수치를 기업별 점유율로 환산하지 않습니다.'
 };
 el('supply').innerHTML=switches('supply',id)+`<div class="shelf"><h2>${kind==='ddr'?memoryData.label+'과 천안':kind==='fab'?'실리콘 원판에서 검사한 웨이퍼까지':'디램 다이에서 GPU 패키지까지'}</h2><p class="sub">화살표는 작업 순서를 나타냅니다. 기업 사이의 개별 운송 내역은 확인되지 않았습니다.</p></div>
 <div class="flow">${chains[kind].map(([s,role,name,copy])=>`<article class="product"><small>${role}</small><img src="${image(stage(s)[0])}" alt=""><h3>${name}</h3><p>${copy}</p><div>${a(route('structure',s),'구조도')+a(route('process',s),'공정도')+a(route('trade',s),'무역 흐름')}</div></article>`).join('')}</div>
 <section class="shelf"><h3>확인 범위</h3><p>${notes[kind]}</p><div class="pathlinks">${kind==='fab'?a('#supply/ddr-4','DDR5 후공정 →')+a('#supply/hbm-3','HBM 후공정 →'):a(route('trade',id),isHbm?'대만·싱가포르행 수출 보기 →':'한국·필리핀 수출입 대조 →')}</div></section>`;
}
const markets={
 ph:{heading:'한국 디램 수출과 필리핀(후공정) 수입',unit:'억 달러',scale:1e8,
   fields:[['kr_dram_fob','한국 디램 수출'],['ph_inputs_cif','한국산 위탁재 수입'],['ph_ic_fob','가공 후 IC 수출']],
   note:'한국은 필리핀행 디램(HSK 8542321010), 필리핀은 한국산 위탁가공용 반도체 기타 재료(PSCC 98022900009)를 신고합니다. 가공 후 집적회로(IC, PSCC 98032020000) 수출에는 다른 나라에서 들여온 재료도 포함됩니다. 세 통계의 범위가 다르며, DDR5 물량만 구분할 수 없습니다.'},
 phWeight:{heading:'한국·필리핀 신고 중량',unit:'톤',scale:1000,
   fields:[['kr_net_kg','한국 디램 순중량'],['ph_inputs_gross_kg','한국산 위탁재 총중량'],['ph_ic_gross_kg','가공 후 IC 총중량']],
   note:'필리핀은 포장 등을 포함한 총중량을, 한국은 순중량을 신고합니다. 제품 범위도 달라 중량 차이로 수율이나 출하 개수를 계산할 수 없습니다.'},
 kr:{heading:'한국 복합구조칩 수출액',unit:'억 달러',scale:1e8,fields:[['TW_mcp_usd','대만행'],['SG_mcp_usd','싱가포르행']]},
 kg:{heading:'한국 복합구조칩 순중량',unit:'톤',scale:1000,fields:[['TW_mcp_kg','대만행'],['SG_mcp_kg','싱가포르행']]},
 jp:{heading:'일본 구레 세관 미실장 메모리',unit:'만 개',scale:1e4,fields:[['TW_kure_no','대만행'],['SG_kure_no','싱가포르행']]}
};
const colors=['#0885e1','#db7928','#269c80'];
function chart(rows,market){
 const x=i=>102+i*548/(rows.length-1);
 const top=Math.max(1,...rows.flatMap(r=>market.fields.map(([k])=>r[k]||0)))*1.1;
 const y=v=>228-204*v/top;
 let svg='<svg viewBox="0 0 690 270" role="img" aria-label="'+market.heading+' 월별 추이">';
 for(let j=0;j<=4;j++){
   const v=top*j/4;
   svg+=`<path d="M102 ${y(v)}H650" stroke="var(--bd)"/><text x="93" y="${y(v)+4}" text-anchor="end">${number(v/market.scale,1)}</text>`;
 }
 rows.forEach(({month},i)=>{
  if((i%Math.ceil(rows.length/6)===0&&i<rows.length-2)||i===rows.length-1)svg+=`<text x="${x(i)}" y="258" text-anchor="middle">${month.slice(2,4)}.${month.slice(4)}</text>`;
 });
 market.fields.forEach(([k,label],j)=>{
   let d='',points='',line=false;
   rows.forEach((r,i)=>{
     if(r[k]==null){line=false;return}
     d+=(line?'L':'M')+x(i)+' '+y(r[k]);line=true;
     points+=`<circle cx="${x(i)}" cy="${y(r[k])}" r="3.6" fill="${colors[j]}"><title>${r.month} · ${label} · ${number(r[k]/market.scale)}${market.unit}</title></circle>`;
   });
   if(d)svg+=`<path d="${d}" fill="none" stroke="${colors[j]}" stroke-width="2.4"/>${points}`;
 });
 return svg+'</svg>';
}
function detailsForMarket(isHbm,end,label){
 if(isHbm)return '<h3>메모리와 HBM의 범위</h3><p>한국 · 8542323000<br>복합구조칩 집적회로</p><p>일본 구레 · 854232100<br>미실장 메모리</p><p class="sub">통계에 다른 메모리도 포함됩니다. 일본의 신고 개수와 한국의 중량은 더할 수 없습니다. 제품이나 업체의 점유율을 나타내지 않습니다.</p>';
 const values=memoryData.destinations[end.at(-1).month];
 const total=end.reduce((s,r)=>s+r.ph_ic_fob,0);
 return '<h3>위탁가공 후 IC 수출처</h3><small>'+label+' 수출액 · 모든 원산지</small>'+values.map(([name,v])=>
  `<div class="bar">${name}<span style="width:${v/values[0][1]*100}%"></span><strong>${number(100*v/total,1)}%</strong></div>`
 ).join('')+'<p class="sub">같은 기간 전체 수출액 중 상위 여섯 곳의 비중입니다. 한국산 디램의 최종 목적지별 비중은 확인할 수 없습니다.</p>';
}
function updateMarket(isHbm){
 const key=el('series').value;
 const market=markets[key];
 const series=memoryData.rows.filter(r=>el('period').value==='all'||r.month.startsWith(el('period').value));
 const end=series.filter(r=>market.fields.every(([k])=>r[k]!=null)).slice(-3);
 const label=end[0].month.slice(0,4)+'년 '+Number(end[0].month.slice(-2))+'~'+Number(end.at(-1).month.slice(-2))+'월';
 const total=k=>end.every(r=>r[k]!=null)?number(end.reduce((s,r)=>s+r[k],0)/market.scale)+market.unit:'일부 미수록';
 const cards=market.fields.map(([k,name])=>`<div><small>${name}</small><b>${total(k)}</b></div>`).join('');
 const legend=market.fields.map(([,name],j)=>`<span><i style="background:${colors[j]}"></i>${name}</span>`).join('');
 el('display').innerHTML=`<h3>${label} 합계</h3><div class="facts">${cards}</div>
 <div class="stats"><div><h3>월별 추이 · ${market.unit}</h3><div class="legend">${legend}</div>
 <div class="chart scroll">${chart(series,market)}</div></div><div>${detailsForMarket(isHbm,end,label)}</div></div>
 <p class="note">${market.note||'대만과 싱가포르로 보낸 물량입니다. 도착 후의 공정과 최종 소비국은 구분되지 않습니다.'}</p>
 <p class="sub">— 는 미수록입니다. 한국은 2026년 11월, 일본과 필리핀은 10월까지 수록했습니다. 필리핀 10월은 잠정치입니다. 수출은 본선인도가격, 필리핀 수입은 운임·보험료 포함 가격입니다.</p>
 <details><summary>월별 수치 · ${market.unit}</summary><div class="scroll"><table><thead><tr><th>월</th>${market.fields.map(([,k])=>'<th>'+k+'</th>').join('')}</tr></thead>
 <tbody>${series.slice().reverse().map(r=>'<tr><th>'+r.month+'</th>'+market.fields.map(([k])=>'<td>'+(r[k]==null?'—':number(r[k]/market.scale))+'</td>').join('')+'</tr>').join('')}</tbody></table></div></details>`;
 el('csv').onclick=()=>{
  const csv=[['month',...market.fields.map(([k])=>k)],...series.map(r=>[r.month,...market.fields.map(([k])=>r[k])])].map(row=>row.join(',')).join('\r\n');
  const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));
  link.download='memory-'+key+'-'+el('period').value+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
 };
}
function trade(id,isHbm){
 const keys=isHbm?['kr','kg','jp']:['ph','phWeight'];
 const menus=keys.map(k=>`<option value="${k}">${markets[k].heading}</option>`).join('');
 el('trade').innerHTML=switches('trade',id)+`<section class="market"><div class="tools">
 <label>통계　<select id="series">${menus}</select></label><label>추이　<select id="period"><option>2026</option><option>2025</option><option>2024</option><option value="all">전체</option></select></label>
 <button id="csv">원단위 CSV ↓</button></div><div id="display"></div></section>`;
 el('series').onchange=el('period').onchange=()=>updateMarket(isHbm);
 updateMarket(isHbm);
}
window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0)});
render();
