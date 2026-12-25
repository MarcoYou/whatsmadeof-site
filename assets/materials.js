'use strict';
// Facilities illustrate the manufacturing stage. Trade rows never carry a firm ID.
const evidence = {
  "eco": "https://www.ecopro.co.kr/_files/brochure_pdf/20230403/9c425abd069a42e3334ab1557d1d0ecf.pdf#page=24",
  "landf": "https://www.landf.co.kr/eng/file/2021_%EC%97%98%EC%95%A4%EC%97%90%ED%94%84_%EC%A7%80%EC%86%8D%EA%B0%80%EB%8A%A5%EA%B2%BD%EC%98%81%EB%B3%B4%EA%B3%A0%EC%84%9C_%EA%B5%AD%EB%AC%B8.pdf#page=5",
  "asahi": "https://www.asahi-kasei.com/news/2015-2021/2021/e210315",
  "basf": "https://battery-materials.basf.com/global/en/news/2025/2025-09-02_BASF-Battery-Materials-renews-long-term-cathode-active-materials-supply-agreement-for-Schwarzheide",
  "posco": "https://www.poscofuturem.com/en/introduce/directions.do",
  "sk": "https://www.skinnovation.com/ir/earning/148?fileType=callFile#page=20",
  "poland": "https://skbmp.com/",
  "enchem": "https://www.enchem.net/eng/main.php",
  "syrah": "https://www.syrahresources.com.au/investors/investor-overview",
  "lithium": "https://newsroom.posco.com/en/posco-holdings-leads-the-charge-in-rechargeable-battery-material-sovereignty-with-the-comprehensive-completion-of-the-korean-lithium-hydroxide-plant/",
  "chile": "https://www.albemarle.com/cl/en/what-we-offer/reliable-supply/la-negra",
  "argentina": "https://newsroom.posco.com/en/posco-goes-global-argentina-white-oil-found-in-salt-flats-4000-meters-above-sea-level-powering-the-future/",
  "vale": "https://vale.com/documents/d/guest/ptvi-briefing-book-eng-ver#page=2",
  "terra": "https://www.terrafame.com/media/mediamateriaali/raportointi/kestavan-kehityksen-katsaukset/eng/terrafame_sustainability_report_2024.pdf#page=12",
  "glencore": "https://www.glencore.com/what-we-do/metals-and-minerals/cobalt",
  "south": "https://www.south32.net/docs/default-source/general-library/gistm-tailings-disclosures/hmm/mamatwan/mamatwan-tsf-information.pdf?sfvrsn=e8f1c797_1#page=1",
  "lotte": "https://product.lottechem.com/ko/tech/guide/123/view.do",
  "old": "https://www.law.go.kr/LSW/flDownload.do?flSeq=151692523#page=3",
  "precursor": "https://newsroom.posco.com/en/posco-future-m-holds-a-completion-ceremony-for-the-gwangyang-precursor-plant/"
};
const materialCodes = {
 '2841909020':'NCM 양극재', '2841909030':'NCA 양극재', '2841909040':'NCMA 양극재',
 '3801101000':'이차전지용 인조흑연', '380110':'인조흑연 · 전 용도',
 '3921191010':'이차전지용 PE 분리막', '3921192010':'이차전지용 PP 분리막',
 '3824999053':'이차전지용 전해액', '3824999052':'이차전지용 전해액 첨가제',
 '2836910000':'탄산리튬', '283691':'탄산리튬',
 '2825202000':'수산화리튬', '282520':'산화리튬·수산화리튬',
 '2833240000':'황산니켈', '283324':'황산니켈', '750110':'니켈 매트',
 '260400':'니켈광·정광', '750120':'산화니켈 소결물 등 제련 중간재',
 '2833292010':'이차전지용 황산코발트', '282200':'코발트 산화물·수산화물 등',
 '260500':'코발트광·정광', '810520':'코발트 매트·제련 중간재·괴·분말',
 '2833293010':'이차전지용 황산망간', '260200':'망간광·정광',
 '2504101000':'천연 인상흑연', '250410':'천연흑연 · 분말·플레이크',
 '390120':'폴리에틸렌 · 비중 0.94 이상', '390210':'폴리프로필렌'
};
const terrafame=['Terrafame','핀란드 소트카모',evidence.terra,28.3,63.98,'니켈·코발트 황산염 생산','FI'];
const balama=['Syrah Resources','모잠비크 발라마',evidence.syrah,38.57,-13.35,'천연흑연 채굴·선광','MZ'];
const sejong=['포스코퓨처엠','한국 세종',evidence.posco,127.29,36.61,'천연흑연 음극재 생산','KR'];
const vidalia=['Syrah Technologies','미국 비달리아',evidence.syrah,-91.43,31.57,'천연흑연 음극활물질 생산 시설','US'];
const materials = {
 cathode:{
  title:'양극재', step:'coat', inputs:['lithium','nickel','cobalt','manganese'],
  codes:['2841909020','2841909030','2841909040'],
  note:'NCM은 니켈·코발트·망간으로 전구체를 만든 뒤 리튬 원료와 함께 구워 만듭니다. NCA와 NCMA는 조성이 다릅니다. LFP는 이 통계에서 제외됩니다.',
  sites:[
   ['포스코퓨처엠','한국 광양',evidence.posco,127.7,34.94,'양극재 생산','KR','GY/003670'],
   ['포스코퓨처엠','한국 포항',evidence.posco,129.36,36.04,'양극재 생산','KR','PH/003670'],
   ['에코프로비엠','한국 포항',evidence.eco,129.4,36.08,'양극재 생산 · 에코프로이노베이션의 수산화리튬 사용','KR','PH/247540'],
   ['엘앤에프','한국 대구 구지',evidence.landf,128.41,35.65,'양극활물질 생산','KR','DG/066970'],
   ['BASF','독일 슈바르츠하이데',evidence.basf,13.86,51.48,'양극활물질 생산','DE'],
   ['포스코퓨처엠','한국 광양 전구체 공장',evidence.precursor,127.7,34.94,'니켈·코발트 등으로 양극재 전구체 제조','KR'],
   ['에코프로비엠','한국 청주 오창','https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20261116001828',127.49,36.64,'양극재 생산 · 오창캠퍼스','KR','CJ/247540']
  ]
 },
 anode:{
  title:'음극재', step:'coat', inputs:['graphite'], codes:['3801101000','380110'],
  note:'천연흑연은 정제·구형화하고, 인조흑연은 코크스 등을 고온에서 흑연화합니다. 아래 한국 통계는 이차전지용 인조흑연만, 해외 HS 380110은 모든 용도의 인조흑연을 포착합니다. 천연흑연은 흑연 탭에서 봅니다.',
  sites:[['포스코퓨처엠','한국 포항',evidence.posco,129.36,36.04,'인조흑연 음극재 생산','KR'],sejong,vidalia]
 },
 separator:{
  title:'분리막', step:'stack', inputs:['resin'], codes:['3921191010','3921192010'],
  note:'폴리에틸렌(PE)이나 폴리프로필렌(PP)으로 미세한 구멍이 있는 막을 만듭니다. 이온이 통과하는 동안 두 전극이 직접 닿지 않게 합니다.',
  sites:[
   ['SK아이이테크놀로지','한국 증평',evidence.sk,127.58,36.78,'리튬이온전지 분리막 생산','KR'],
   ['SK아이이테크놀로지','중국 창저우',evidence.sk,119.97,31.81,'리튬이온전지 분리막 생산','CN'],
   ['아사히카세이','일본 휴가',evidence.asahi,131.62,32.42,'리튬이온전지 분리막 생산','JP'],
   ['SK Battery Materials Poland','폴란드 동브로바구르니차',evidence.poland,19.24,50.32,'리튬이온전지 분리막 생산','PL']
  ]
 },
 electrolyte:{
  title:'전해액', step:'seal', inputs:['lithium'], codes:['3824999053','3824999052'],
  note:'리튬염을 유기 용매에 녹이고 첨가제를 섞습니다. 리튬 탭은 염 제조 이전 단계입니다. 전해액과 첨가제의 신고액은 따로 표시합니다.',
  sites:[['한국 제천',128.2,37.13,'KR'],['폴란드 브로츠와프',17.04,51.11,'PL'],['헝가리 코마롬',18.12,47.74,'HU']].map(([town,x,y,iso])=>['엔켐',town,evidence.enchem,x,y,'전해액 생산 거점',iso])
 },
 lithium:{
  title:'리튬',step:'coat',codes:['2836910000','2825202000','283691','282520'],
  note:'염호의 염수나 광석에서 리튬을 추출해 탄산리튬·수산화리튬 등으로 가공합니다. 배터리 외 용도도 포함하며 중량은 화합물 기준입니다.',
  sites:[
   ['Albemarle','칠레 라네그라',evidence.chile,-70.31,-23.76,'탄산리튬 생산','CL'],
   ['포스코아르헨티나','아르헨티나 옴브레무에르토',evidence.argentina,-67.05,-25.4,'염수에서 인산리튬 생산','AR'],
   ['포스코아르헨티나','아르헨티나 귀메스',evidence.argentina,-65.05,-24.67,'수산화리튬 전환','AR'],
   ['에코프로이노베이션','한국 포항',evidence.eco,129.4,36.08,'포항 캠퍼스 양극재 공장에 수산화리튬 공급','KR'],
   ['포스코필바라리튬솔루션','한국 광양',evidence.lithium,127.64,34.93,'광석 기반 수산화리튬 생산','KR']
  ]
 },
 nickel:{
  title:'니켈',step:'coat',codes:['260400','750110','750120','2833240000','283324'],
  note:'니켈광을 제련·정제해 전구체용 황산니켈을 얻는 경로가 있습니다. 매트 등 중간재는 다른 공정을 거칠 수 있고 스테인리스용도 포함합니다.',
  sites:[['PT Vale Indonesia','인도네시아 소로와코',evidence.vale,121.36,-2.53,'니켈광 채굴·니켈 매트 제련','ID'],terrafame]
 },
 cobalt:{
  title:'코발트',step:'coat',codes:['810520','260500','282200','2833292010'],
  note:'구리·니켈 채굴 과정에서 나온 코발트를 정제해 전구체용 황산코발트를 만듭니다. 중간재와 황산염의 중량은 금속 함량으로 환산하지 않았습니다.',
  sites:[['Glencore · KCC','콩고민주공화국 루알라바',evidence.glencore,25.47,-10.72,'구리·코발트 채굴 및 수산화코발트 생산','CD'],['Glencore · Mutanda','콩고민주공화국 무탄다',evidence.glencore,25.8,-10.78,'구리·코발트 채굴 및 수산화코발트 생산','CD'],terrafame]
 },
 manganese:{
  title:'망간',step:'coat',codes:['260200','2833293010'],
  note:'망간광을 정제해 NCM 전구체에 쓰이는 황산망간을 만듭니다. 광석에는 철강용 등 다른 수요도 포함됩니다.',
  sites:[['South32 · Hotazel','남아공 마마툰',evidence.south,22.98,-27.38,'망간광 채굴','ZA']]
 },
 graphite:{
  title:'흑연',step:'coat',codes:['2504101000','250410'],
  note:'천연흑연을 선광하고 음극재에 맞게 입자를 가공합니다. 천연흑연 통계에는 내화재 등 다른 용도가 포함됩니다. 인조흑연은 음극재 탭에서 봅니다.',
  sites:[balama,sejong,vidalia]
 },
 resin:{
  title:'PE·PP 수지',step:'stack',codes:['390120','390210'],
  note:'분리막용 필름을 만들 때 쓰는 수지의 예입니다. 포장재 등 다른 용도까지 포함해 이 금액으로 분리막 생산량을 추산할 수 없습니다.',
  sites:[['롯데케미칼','한국 서산 대산',evidence.lotte,126.36,37,'고밀도 폴리에틸렌 생산 · 분리막 납품 여부 미확인','KR']]
 }
};
const components=Object.keys(materials).filter(id=>materials[id].inputs);
const actualCode=(code,year)=>code==='3824999053'&&year===0?'3824999051':code;
for(const m of Object.values(materials)){
 m.links=[['공정도','battery-process#'+m.step],['셀 공장','explore#scene/cells/'+m.step],['셀 구조도','battery-ncm-pouch']];
 m.rows=tradeSnapshot.rows.filter(([code])=>m.codes.includes(code)).map(([code,start,end,a,b,c,d])=>({
  code,start,end,kind:start==='KR'?'kr':end==='KR'?'importKR':'un',values:[a,c],kg:[b,d]
 })).sort((a,b)=>b.values[1]-a.values[1]||b.values[0]-a.values[0]);
}

function chainNavigation(){
 const bar=$('chain');
 const enabled=key==='battery'||isMaterial();
 bar.hidden=!enabled;
 document.body.classList.toggle('battery',enabled);
 document.body.classList.toggle('material',isMaterial());
 if(!enabled)return;
 const path=k=>'<a href="#'+k+'/'+atlas.years[year]+'/0" '+
  (key===k?'aria-current="step"':materials[k]?.inputs?.includes(key)||materials[key]?.inputs?.includes(k)?'class="related"':'')+'>'+
  (k==='battery'?'셀·팩':materials[k].title)+'</a>';
 bar.innerHTML='<div>'+path('battery')+'<i>←</i>'+components.map(path).join('')+'</div>'+
  '<div><i>←</i>'+Object.keys(materials).filter(k=>!components.includes(k)).map(path).join('')+'</div>';
}
function siteTrade(iso){
 resetFilters();
 filters.country=iso;
 const selected=subset().sort((a,b)=>b.values[year]-a.values[year])[0];
 if(selected)chooseRoute(product().rows.indexOf(selected),true);
}
const filters={code:'',country:''};
function subset(){
 return product().rows.filter(r=>r.values[year]!=null&&(!filters.code||filters.code===r.code)&&
  (!filters.country||[r.start,r.end].includes(filters.country)));
}
function resetFilters(){filters.code='';filters.country=''}
function materialList(){
 const p=product(),r=row(),list=subset().sort((a,b)=>b.values[year]-a.values[year]);
 const codes=p.codes.filter(code=>p.rows.some(v=>v.code===code&&v.values[year]!=null));
 $('codePick').innerHTML='<option value="">전체 품목</option>'+codes.map(c=>'<option value="'+c+'">'+materialCodes[c]+' · '+actualCode(c,year)+'</option>').join('');
 $('codePick').value=filters.code;
 const partners=[...new Set(p.rows.filter(v=>v.values[year]!=null&&(!filters.code||filters.code===v.code)).flatMap(v=>[v.start,v.end]))];
 $('partner').innerHTML='<option value="">전체 국가</option>'+partners.sort((a,b)=>nameOf(a).localeCompare(nameOf(b),'ko')).map(c=>'<option value="'+c+'">'+nameOf(c)+'</option>').join('');
 $('partner').value=filters.country;
 $('csv').onclick=()=>downloadRows(list);
 $('table').textContent=p.title+' 교역 · '+list.length+'건';
 $('list').innerHTML=list.map(v=>'<button data-route="'+p.rows.indexOf(v)+'" aria-pressed="'+(v===r)+'"><span><i></i>'+routeName(v)+'</span><b>'+money(v,year)+'</b><small>'+materialCodes[v.code]+' · '+actualCode(v.code,year)+'</small></button>').join('');
}
function materialDetails(){
 const p=product(),r=row(),code=actualCode(r.code,year),changed=r.code==='3824999053';
 const kg=r.kg[year],usd=r.values[year];
 $('category').textContent=atlas.years[year]+'년 · '+(r.kind==='importKR'?'한국 수입 · CIF':labels[r.kind]);
 $('code').textContent=(code.length===10?'HSK ':'HS ')+code;
 $('item').textContent=p.title+'　/　'+materialCodes[r.code];
 const weight=kg?kg.toLocaleString('ko-KR',{maximumFractionDigits:3})+' kg':'중량 미표시';
 const unit=kg?(usd/kg).toLocaleString('ko-KR',{maximumSignificantDigits:4})+' 달러/kg':'';
 $('weight').textContent=usd==null?'':weight+(unit?'　·　'+unit:'');
 $('delta').textContent=changed?'전해액 코드 변경 · 2024년 9051 → 2025년 9053, 증감률 제외':
  usd==null?'해당 연도에 확인된 양수 신고액이 없습니다.':year&&r.values[0]!=null?
  '전년 대비 '+(usd>r.values[0]?'+':'')+((usd/r.values[0]-1)*100).toLocaleString('ko-KR',{maximumFractionDigits:1})+'%　·　2024년 '+money(r,0):
  year?'전년도 비교값 없음':'2024년 연간 신고액';
 $('desc').textContent=p.note;
 const connected=p.inputs||components.filter(k=>materials[k].inputs.includes(key));
 $('connection').innerHTML='<b>'+(p.inputs?'주요 원료':'사용 소재')+'</b>'+connected.map(k=>'<a href="#'+k+'/'+atlas.years[year]+'/0">'+materials[k].title+' ↗</a>').join('');
 $('legend').innerHTML='<span><i></i>'+p.title+' · '+(usd==null?'자료 없음':'교역 경로')+'</span>';
 $('method').textContent=(r.kind==='un'?
 'UN Comtrade의 HS 2022 원분류 수입 신고 중 수입국이 직접 보고한 CIF 금액을 사용합니다. 중국·일본·미국·폴란드·독일의 지정 원산지만 조회했습니다. 추정 순중량은 제외했습니다.':
 '한국 관세청에서 상대국별 월 신고 행을 연간 합산했습니다. 수출은 FOB, 수입은 CIF입니다. 6자리는 하위 HSK를 합산했습니다. 중량은 월별 kg 반올림으로 연간 총계와 다를 수 있습니다.')+
 ' 양수 신고액이 있는 경로를 수록하며 빈칸은 0으로 보지 않습니다. 단가는 신고액을 중량으로 나눈 값입니다. 지도에는 같은 코드의 대표 경로를 최대 5개 표시합니다.';
 $('extraSources').innerHTML=link('https://www.data.go.kr/data/15049722/fileData.do','관세청 품목표')+link(evidence.old,'전해액 코드 대조표')+link('https://developers.google.com/public-data/docs/canonical/countries_csv','국가 좌표');
 materialList();
}
function visibleFlows(){
 const current=row();
 if(current.values[year]==null)return [];
 const others=subset().filter(r=>r.code===current.code&&r!==current).sort((a,b)=>b.values[year]-a.values[year]);
 return [current,...others.slice(0,4)];
}
function filterChanged(e){
 if(e.target.id==='codePick'){filters.code=e.target.value;filters.country=''}
 else filters.country=e.target.value;
 const best=subset().sort((a,b)=>b.values[year]-a.values[year])[0];
 if(best)chooseRoute(product().rows.indexOf(best),true);
 if(innerWidth<=840)window.scrollTo(0,0);
}

function downloadRows(list){
 const header=['연도','분류','코드','품목','출발','도착','출발 ISO','도착 ISO','신고국','금액 기준','달러','중량 kg','달러/kg','출처'];
 const lines=list.map(r=>{
  const usd=r.values[year],kg=r.kg[year];
  return [atlas.years[year],r.code.length===10?'HSK':'HS',actualCode(r.code,year),materialCodes[r.code],
   nameOf(r.start),nameOf(r.end),r.start,r.end,r.kind==='un'?r.end:'KR',r.kind==='kr'?'FOB':'CIF',
   usd,kg,kg?usd/kg:null,r.kind==='un'?'UN Comtrade':'관세청'];
 });
 const csv=[header,...lines].map(line=>line.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n');
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}));
 a.download=key+'-'+atlas.years[year]+'.csv';
 a.click();
 setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
