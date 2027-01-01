import {profiles} from './item-evidence.js?v=lng34'
// A drawing may illustrate a product family. Its example choices are local
// to this node, never a bill of materials for another drawing linked to it.
const samsung='005930', hynix='000660', micron='co-89642e90ff'
const nvidia='co-05f5439f98', spacex='co-07db55ed85', tesla='co-1156dec907'
const kioxia='co-0a90571788', solidigm='co-3a4cf6eb2c', intel='co-eecddd10d7'

// Approved M.2 comparison set. Keep the example capacity with the model,
// including when the illustration is based on a different disk.
const nvme=[
 ['990',samsung,'990 PRO','990 PRO',2],
 ['p41',hynix,'P41','Platinum P41',1],
 ['t500',micron,'T500','Crucial T500',2],
 ['expro',kioxia,'EXCERIA PRO','EXCERIA PRO',2],
 ['p44',solidigm,'P44 Pro','P44 Pro',1],
 ['670',intel,'670p','670p',1],
 ['980',samsung,'980 PRO','980 PRO',1],
 ['p31',hynix,'P31','Gold P31',2],
 ['p3',micron,'P3 Plus','Crucial P3 Plus',1],
 ['exg2',kioxia,'EXCERIA G2','EXCERIA G2',1],
 ['p41plus',solidigm,'P41 Plus','P41 Plus',2],
 ['evo',samsung,'990 EVO','990 EVO',1]
].map(([id,firm,short,name,tb])=>({id,firm,short,name,spec:tb+' TB · M.2 2280 (22 × 80 mm)',basis:'example'}))

// Curated from each WMChain page's model, references and component notes.
// Leave firm empty when only a design or configuration is documented.
// Do not infer a manufacturer from the vehicle brand or a material supplier.
function model(firm,short,spec,name=short,basis='example'){
 return {id:short.toLowerCase().replace(/\s+/g,'-'),short,name,firm,spec,basis}
}
// ChargerLAB, DGX Spark P4242 (4 TB), cited on the individual nodes.
// https://www.chargerlab.com/teardown-of-nvidia-dgx-spark-4tb/
const dgxPart=(firm,code,spec)=>model(firm,code,spec+' · 분해 시료',code,'teardown')
const b200Stack=model(hynix,'HBM3E 8단','스택당 24 GB · B200 분해 시료','HBM3E 8단','teardown')
// The two 1 TB packages on the 2 TB board in the drawing's KitGuru review.
const nand990=model(samsung,'K9DVGY8JRD-DCK0','1 TB · 176단 TLC · 990 PRO 분해 시료','K9DVGY8JRD-DCK0','teardown')
const examples={
 'semiconductor-nvme-ssd':nvme,
 'ai-dgx-spark':[model(nvidia,'DGX Spark','통합 메모리 128 GB · SSD 4 TB','DGX 스파크 파운더스 에디션')],
 'ai-dgx-spark/L5-6':[dgxPart(samsung,'PM9E1','4 TB · M.2 2242 (22 × 42 mm)')],
 'ai-dgx-spark/L5':[model(nvidia,'GB10','CPU와 GPU 통합 · 메모리 128 GB','GB10 Grace Blackwell','official')],
 'ai-dgx-spark/L5-4':[dgxPart(hynix,'H58G78CK8BX185','LPDDR5X · 16 GB × 8개 · 315볼')],
 'ai-dgx-spark/L4-7':[model(nvidia,'ConnectX-7','DGX 스파크 네트워크 인터페이스','ConnectX-7','official')],
 'ai-dgx-spark/L6-7':[dgxPart('co-e6bb47b90e','NS8CC50','12 V · 0.5 A')],
 'automotive-tesla-model-y':[model(tesla,'모델 Y','2025년 부분변경 · 상하이 생산','모델 Y 프리미엄 롱레인지 사륜구동')],
 'automotive-tesla-model-y/L0':[model('','모델 Y용','원통형 셀 4,416개 · 모듈 4개','모델 Y 롱레인지용 배터리 팩')],
 'automotive-hyundai-ioniq5':[model('005380','아이오닉 5','2027년형 · 롱레인지 사륜구동','아이오닉 5 롱레인지 AWD')],
 'lng-samsung-174k':[{...model('010140','LEKHRAIB','174,000㎥ · 2026년 11월 인도','삼성중공업 LEKHRAIB'),vessel:true}],
 'space-starship':[model(spacex,'스타십 V3','부스터 23호 · 우주선 43호')],
 'space-starship/L0-3':[
  model(spacex,'랩터 3 해면용','지름 1.3 m · 높이 2.9 m'),
  model(spacex,'랩터 3 진공용','우주선용 대형 노즐')
 ],
 'space-starlink':[model(spacex,'스타링크','2020년 기준 · 저궤도 통신 위성','스타링크 초기형')],
 'semiconductor-hbm':[
  b200Stack,
  model(micron,'HBM3E 8H','8단 · 24 GB · 비교용 사양')
 ],
 'semiconductor-hbm4':[
  model(hynix,'HBM4 12단','36 GB · 2,048비트'),
  model(samsung,'HBM4','4 nm 베이스 다이 · 비교용 사양')
 ],
 'semiconductor-cowos':[model(nvidia,'B200','Blackwell · CoWoS-L 패키지')],
 'semiconductor-cowos/L4-0':[b200Stack],
 'semiconductor-cowos/L4-3':[b200Stack],
 'semiconductor-hbm/L4':[b200Stack],
 'semiconductor-hbm4/L4':[model(hynix,'HBM4 12단','36 GB · 다이당 3 GB'),model(samsung,'HBM4','D램 적층 예시')],
 'semiconductor-ddr5-rdimm':[model(hynix,'DDR5-6400','64 GB · 288핀','DDR5-6400 RDIMM')],
 'semiconductor-socamm':[model(hynix,'SOCAMM2','192 GB · 694핀')],
 'semiconductor-npu-card':[model('co-88aae153dd','RNGD','180 W · PCIe · HBM3 2개')],
 'semiconductor-nvme-ssd/L2-0':[nand990],
 'semiconductor-nvme-ssd/L2-1':[nand990],
 'semiconductor-nvme-ssd/L3-0':[model(samsung,'LPDDR4-4266','2 GB · 990 PRO 분해 시료','LPDDR4-4266','teardown')],
 'semiconductor-nvme-ssd/L3-1':[model(samsung,'Pascal','8 nm · PCIe 4.0 · 990 PRO 분해 시료','Pascal','teardown')],
 'ai-rack':[model(nvidia,'GB200 NVL72','수랭식 · GPU 72개')],
 'ai-superchip':[model(nvidia,'GB200','Grace CPU와 Blackwell GPU 통합','GB200 Grace Blackwell')],
 'ai-switch-asic/L1':[model('co-6081f87907','Tomahawk 5','이더넷 스위치 칩')],
 'ai-switch-asic/L1-0':[model('co-6081f87907','Tomahawk 5','이더넷 스위치 로직 다이')],
 'ai-bbu/L4-0':[model('006400','21700','BBU용 원통형 셀 · 지름 21 mm × 높이 70 mm')],
 'battery-lfp-pouch':[model('373220','JF2','LFP 파우치 셀')],
 'ai-enterprise-ssd':[model(samsung,'BM1743','122.88 TB · U.2')],
 'ai-fiber':[model('co-ce5484cdf5','MT Ribbon','광섬유 864심','MT Ribbon SJNA')],
 'ai-substrate':[model('','B200용','7-2-7 적층 구조','B200용 FC-BGA 기판')],
 'ai-bonder':[model('042700','GRIFFIN','HBM 열압착 본더','TC BONDER 4.5 GRIFFIN')],
 'ai-chiller':[model('066570','GCDF050MH2N','냉동 능력 520 RT')],
 'ai-cdu':[model('066570','LDU060','냉각 용량 600 kW')],
 'ai-switchgear':[model('010120','S38 ANSI','38 kV · 메탈클래드 배전반')],
 'ai-busway':[model('co-9f52aa976d','Ex-way','알루미늄 · 2,000 A','Ex-way (UL)')],
 'ai-ccl':[
  model('co-4ec8d1b6e7','R-5795(U)','두께 0.130 mm','메그트론 8 R-5795(U)'),
  model('co-4f3fc1390e','DS-7409DQN2','AI 가속기용 동박적층판'),
  model('co-4f3fc1390e','DS-7409DJN2','동박 박리 강도 비교용 사양'),
  model('co-2aa3e8fdd7','EM-892K','저손실 동박적층판')
 ],
 'ai-mlcc':[model('009150','CL05X476MS6N9W','47 µF · 2.5 V · 1005 규격')],
 'ai-silicon-capacitor':[model('009150','SCBCAP514L95AGNNNT','512 nF · 1.26 × 1.03 mm')],
 'power-gas-engine':[model('329180','20H35GV','V형 20기통 · 9.3 MW','힘센 20H35GV')],
 'power-gis':[model('267260','145 SP-3','145 kV · 가스절연개폐장치')],
 'power-gas-turbine':[model('co-a1885a614c','M501JAC','60 Hz · 단독 출력 453 MW급')],
 'power-genset-engine':[model('co-4645224745','3516C','V형 16기통 · 78 L','Cat 3516C')],
 'ai-genset':[model('co-4645224745','3516C','60 Hz · 1,650~2,500 kW','Cat 3516C')],
 'power-steam-turbine':[model('co-d2f4ffba7f','D-11','60 Hz · 180 MW급'),model('co-489bd14e4e','STF600','복합발전용 증기터빈')],
 'electrolyzer-pem':[model('co-a87d146e17','Elyzer P-300','고분자전해질 수전해')],
 'electrolyzer-alkaline':[model('co-a96c8b5e73','scalum','20 MW · 알칼라인 수전해')],
 'electrolyzer-aem':[model('co-3a19991fb9','EL 4.1','음이온교환막 수전해')],
 'fuel-cell-pem':[model('co-d851607621','미라이 2세대','고분자전해질 연료전지 · 330셀','미라이 2세대 연료전지 스택')],
 'fuel-cell-phosphoric-acid':[model('co-fa8186d397','PureCell M400','440 kW · 인산형 연료전지')],
 'marine-prop/L1-0':[model('co-01e0d90456','T200용','시계 방향과 반시계 방향','T200용 프로펠러')],
 'agro-combine/L0-0':[model('co-b8d781e835','EasyCut 3','수확용 왕복 절단날')],
 'agro-pivot/L0-0':[model('co-e3c1211e54','PneuTrac Aqua','피벗 관개 장치용 타이어')],
 'agro-pivot/L1-0':[model('co-4f26e6f831','PolySpan','센터 피벗용 급수관')],
 'renewable-solar/L1-0':[model('co-e848710688','RESERV','M10R 단결정 실리콘 셀')],
 'renewable-turbine':[model('co-30639fdfab','V162','정격 출력 6.2 MW','엔벤투스 V162-6.2 MW')]
}

// These are example part numbers explicitly named in the *same* node's
// manufacturing evidence. No propagation to a parent, sibling or linked page.
const partCodes=new Map([
 ['TDA22590 전력단','TDA22590'],
 ['RG5R364 레지스터 클록 드라이버','RG5R364'],['TS5111 온도 센서','TS5111'],
 ['SPD5118 메모리 정보 허브','SPD5118'],['TPS53679 전원 제어기','TPS53679'],
 ['DWB-3812LS1 벽 부싱','DWB-3812LS1'],['TLC5958 LED 구동 IC','TLC5958'],
 ['TX7332 초음파 송신 빔포머','TX7332'],['UCC27511 게이트 드라이버','UCC27511'],
 ['T500 수중 추진기','T500'],['elcoCell 고체산화물 셀','elcoCell'],
 ['scalum 알칼리 수전해 셀','scalum']
])

// A root can mention its tooling, installers and subcomponents. A role
// describing the entire drawing is required to list a maker at this level.
const rootRoles=new Set([
 '송전용 전력변압기','컨테이너선 건조','전동차','철도 차량','테스트 소켓','노광 시스템','서버 보드',
 '해저케이블','TFT-LCD 패널','LCD 패널','LNG 운반선 건조','LNG선 건조','선박 하역암',
 '스토리지 서버','QD-OLED 패널','냉각탑','태양광 모듈','인쇄회로기판','고다층 기판','회로용 동박',
 '콤바인','정밀 파종기','광모듈','케이블 어셈블리','스위치 칩','트랙터','수문·권양 설비',
 '네트워크 시스템','동력 대차','유체 연결','랙 PDU','모듈과 선반','랙 전원','GPU 서버',
 '마이크로 LED 디스플레이','클린룸 설비','충방전 장비','발전기 세트','절연 필름','서버 전원',
 '선박용 추진 엔진','선박용 주기관','관개 시스템','직접 수랭','수력발전용 강관','수중 추진기',
 '수력 발전기','네트워크 가속','스마트폰','카메라 모듈','웨이퍼','실리콘 포토닉스','항만 크레인',
 '열전달 소재','구동 시스템','펌프','원자층 증착 장비','증착 장비','다이싱 장비','웨이퍼 용기',
 '프로브 카드','위성 광학 탑재체','위성 자세 제어','우주용 태양전지판','UPS','MRI 장비','절체 장치',
 '낸드 플래시','전극 공정 장비','배터리 팩','충전기','인덕터','소형 배전변압기','변전소용 전력변압기',
 '지구 관측 위성','전광판 모듈','자동 이송','철도 추진 시스템','초음파 진단기','초음파 탐촉자','팬',
 '칩렛 CPU','CT 장비','태양광 인버터','탠덤 OLED 패널','전력단','셀 조립 설비','열교환기',
 '지상 설치형 배전변압기','전자재료','집전 장치','표면실장 장비','수차','건식 식각 장비','식각 장비',
 'OLED 패널','무인운반차','자동화 운반 장비','컨테이너 제조','해수식 기화기','해저 중계기',
 '해저 광케이블 시스템','수중 로봇','화학기계적 연마 장비','연마 설비','감광재'
])
const componentRoles=new Set([
 'BBU용 원통형 셀','FC-BGA 기판','OLED 패널','고다층 기판','광원','구동 시스템','구동부',
 '네트워크 가속','단열 패널','동박','동박적층판','랙 전원','리타이머','명령 중계 칩','모듈 기판',
 '배터리 팩','상부 원자로 모듈','서버 보드','서버 전원','센서','셀 조립 설비','소켓',
 '수전해','수중 추진기','스위치 칩','연료전지','열교환기','열전달 소재','우주용 태양전지판','웨이퍼 용기',
 '위성 광학 탑재체','위성 자세 제어','유리 직물','인덕터','저팽창 코어','전극 공정 장비','전력단',
 '전압 조정기와 SPD 허브','전자재료','직접 수랭','집전 장치','차단기','충방전 장비','카메라 모듈',
 '커넥터','컨테이너 제조','케이블 어셈블리','팬','펌프','회로용 동박'
])
const disclosedParts=new Set([
 'D램','LED 칩','LED 패키지','OLED 패널','SSD용 PCB','TFT-LCD 패널','고대역폭 메모리',
 '낸드 플래시','로드 보드용 PCB','메모리 모듈용 PCB','메모리 패키지 기판','미니 LED',
 '반도체 패키지 기판','발전기용 디젤 엔진','배관 조절 밸브','배관 차단 밸브','산업용 인쇄회로기판',
 '선박 엔진용 실린더 커버','선박 엔진용 연결봉·크로스헤드','선박 엔진용 피스톤 로드','소형 리튬이온전지',
 '연성 인쇄회로기판','유량 조절 밸브','인양 와이어로프','자동차 램프','자동차 범퍼','적층 세라믹 커패시터',
 '차량용 공조장치','차량용 에어컨 압축기','차량용 타이어','차체 골격 부품','차체 전자제어장치',
 '카메라 모듈','통신기기용 기판','프로브 카드용 PCB','플로어·범퍼 레일'
])
// A cell's active material can itself be an item, but a supplier of
// raw copper is neither the maker of the foil nor of the complete cell.
const materialItems=new Map([
 ['PET 포장 필름',/외층 PET/],['나일론 필름',/외층 나일론/],
 ['전지 파우치용 알루미늄박',/^알루미늄 박$/],['흑연 음극재',/흑연 코팅/],
 ['이차전지용 동박',/구리 집전체/],['리튬이온전지용 분리막',/^PE 기재$/],
 ['이차전지용 알루미늄박',/알루미늄 집전체/],['이차전지용 양극박',/알루미늄 집전체/],
 ['NCM 양극재',/NCM 코팅/],['솔더볼',/솔더볼/],['기판용 솔더 레지스트',/솔더 레지스트/],
 ['고속 회로용 전해 동박',/구리박|동박/],['회로용 전해동박',/동박/],
 ['ABF 층간 절연 필름',/ABF 빌드업층|절연 필름/],['빌드업용 절연 필름',/ABF 빌드업층|절연 필름/],
 ['Celmet 니켈 폼',/니켈 폼/],['Gorilla Glass 보호유리',/커버 유리/],
 ['TFT용 디스플레이 기판유리',/^유리 기판$/],['웨이퍼 다이싱 테이프',/다이싱 테이프/]
])
const indirectRoles=new Set([
 'MB31 각형 LFP 셀','시트 조절용 구동 장치','서스펜션 방진 부품','차량용 공조 송풍 모터',
 '라디에이터 팬 모터','배터리 셀 감시·균형 제어 IC','웨이퍼 검사','다이싱 장비','슬롯 다이식 코팅 장치',
 '전극 시트 공급 트레이','차량용 연료전지 스택','우주왕복선용 알칼리 연료전지'
])
function makerEdge({kind,role},root,name){
 if(kind==='제조 예시')return !/공정|기술|패키징/.test(role) && !indirectRoles.has(role)
 if(kind==='소재 예시')return Boolean(materialItems.get(role)?.test(name))
 if(kind==='도감 예시')return (root?rootRoles:componentRoles).has(role)
 if(kind==='공시 제품군')return (root?rootRoles:disclosedParts).has(role) || (role==='리튬이온전지 분리막'&&name==='PE 기재')
 if(kind==='분해 확인')return role!=='S-SWIFT 패키징'
 if(kind==='공식 확인')return !/파운드리|평판형 설계/.test(role)
 return false
}

// The search index also includes comparison models whose manufacturers
// aren't listed as suppliers of the drawing (e.g. Solidigm for M.2).
export function modelIndex(products){
 const allowed=path=>Object.hasOwn(products,path.split('/')[0])
 const index=new Map(Object.entries(examples).filter(([path])=>allowed(path)))
 for(const [slug,[,,rows]] of Object.entries(products)){
  for(const [key,,,edges] of rows){
   const path=key==='root'?slug:slug+'/'+key
   if(index.has(path))continue
   for(const [firm,kind,role] of edges){
    if(kind!=='제조 예시'||!partCodes.has(role))continue
    if(!index.has(path))index.set(path,[])
    index.get(path).push({firm,short:partCodes.get(role),name:partCodes.get(role)})
   }
  }
 }
 for(const [address,{items}] of Object.entries(profiles)){
  if(!allowed(address))continue
  const models=items.filter(m=>m.id)
  if(models.length)index.set(address.replace(/\/root$/,''),models)
 }
 return index
}

// Every phone shares one list of example companies per part. This only says which
// example a line of phones shows first. It does not say who supplies the phone.
const firstExample=[{path:'electronics-phone/L2-0',phones:/^galaxy-/,firm:'co-dd210c5581'}]
export const leadingFirm=(path,variant)=>firstExample.find(e=>e.path===path&&e.phones.test(variant||''))?.firm||''

export function itemCatalog({slug,key='root',page,companyName=id=>id,variant}){
 const node=page?.nodes?.[key]
 if(!node || !Array.isArray(node.edges))return {models:[],makers:[]}
 const root=key==='root', path=root?slug:slug+'/'+key
 // Prefer an identified part on this exact drawing. Do not copy a parent
 // maker to a child, or attach suppliers to a service part number.
 const supplement=profiles[slug+'/'+key]?.items
 if(supplement?.length){
  const models=supplement.filter(m=>m.id).map(m=>({...m}))
  return {models,makers:[...new Set(supplement.map(m=>m.firm).filter(Boolean))]}
 }
 const edges=node.edges.filter(e=>e.id && companyName(e.id) && makerEdge(e,root,node.name))
 const models=Object.hasOwn(examples,path)?examples[path].map(m=>({...m})):[]
 if(!models.length){
  for(const {id,kind,role} of edges){
   if(kind!=='제조 예시'||!partCodes.has(role))continue
   const code=partCodes.get(role)
   const m=model(id,code,role.slice(code.length).trim())
   if(!models.some(other=>other.id===m.id))models.push(m)
  }
 }
 const ids=models.length?models.map(m=>m.firm):edges.map(e=>e.id)
 const lead=leadingFirm(path,variant)
 return {models,makers:[...new Set([ids.includes(lead)?lead:'',...ids].filter(Boolean))]}
}
