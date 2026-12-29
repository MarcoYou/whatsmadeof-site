// Hyundai Ioniq 5, 2027 model year, long range all wheel drive.
// Which parts stand as an entry and which are bundled follows the rule in
// product-entry.md. The drawing is ioniq5-geometry.mjs.
import {ioniq5} from './ioniq5-geometry.mjs'
import {printVehicle} from './vehicle-print.mjs'
const spec='https://www.hyundai.com/contents/repn-car/catalog/spec/ioniq5-27my-spec.pdf',
 guide='https://hyundai.com/content/dam/hyundai/au/en/documents/IONIQ_5_Emergency_Response_Guide_2021.pdf.pdf',
 sheet='https://dmassets.hyundai.com/is/content/hyundaiautoever/IONIQ+5+IPZpdf',
 platform='https://www.hyundaimotorgroup.com/en/story/CONT0000000000089071',
 launch='https://www.hyundai.com/au/en/news/electrified/hyundai-motor-group-to-lead-charge-into-electric-era-with-dedicated-ev-platform-e-gmp.html',
 cells='https://www.hyundai.com/kr/ko/service-membership/ev/ev-battery-cell-information.html',
 iccu='https://static.nhtsa.gov/odi/rcl/2024/RCRIT-24V868-2367.pdf',
 power='https://www.hyundaimotorgroup.com/ko/story/CONT0000000000088798',
 web='https://www.hyundai.com/kr/ko/e/vehicles/the-new-ioniq5/intro',
 munro='https://www.marklines.com/en/report/Munro014_202309'
const refs=[['현대자동차 · 2027 아이오닉 5 제원',spec],['현대자동차 · 전기차 배터리 정보',cells],['현대자동차 · 2027 아이오닉 5 소개',web],
 ['현대자동차 · 아이오닉 5 비상 대응 안내서 (2021)',guide],['현대자동차 · 아이오닉 5 구조 안내표 (2021)',sheet],
 ['현대자동차그룹 · E-GMP 기술 소개',platform],['현대자동차그룹 · E-GMP에 담긴 기술 (2020)',power],['현대자동차 · E-GMP 공개 (2020)',launch],
 ['NHTSA · ICCU 정비 안내 (2024)',iccu],['마크라인즈 · 먼로의 아이오닉 5 분해 보고서 요약 (2023)',munro]]
const maker=(kind,role,note,url=guide)=>({id:'005380',kind,role,note,url})
const dart=(id,role,note,no)=>({id,kind:'공시 제품군',role,note,url:'https://dart.fss.or.kr/dsaf001/main.do?rcpNo='+no})
const make=(id,role,note,url)=>({id,kind:'제조 예시',role,note,url})
const bosch=(role,note,path)=>make('co-50af7346e4',role,note,'https://www.bosch-mobility.com/en/solutions/'+path)
const tyre=(id,no)=>dart(id,'차량용 타이어','도로와 맞닿아 구동력과 제동력을 전달합니다.',no)
// [name, description, shared part, materials, related drawings, companies]
const nodes={
 root:['현대 아이오닉 5','800V급 배터리로 달리는 전기차입니다. 바닥의 파우치 배터리, 앞뒤 구동 장치, 차체 골조를 역할별로 나눴습니다.',null,[],[],
  [maker('공식 확인','완성차 제조','2027년형 롱레인지 사륜구동입니다.',spec)]],
 L0:['고전압 배터리','전기를 저장하고 충전하는 부분입니다. 앞뒤 바퀴 사이의 바닥을 모두 차지합니다.'],
 'L0-0':['배터리 모듈','납작한 파우치 셀 12개를 묶은 모듈 32개. 모두 이으면 697V, 84.0kWh','battery-module',
  [['nickel','현대자동차가 공개한 셀의 주요 원료 NCM'],['cobalt','현대자동차가 공개한 셀의 주요 원료 NCM'],['manganese','현대자동차가 공개한 셀의 주요 원료 NCM']],['battery-ncm-pouch'],
  [maker('구조 자료','배터리 사양','파우치형 셀이고 주요 원료는 니켈, 코발트, 망간(NCM)입니다.',cells)]],
 'L0-1':['배터리 팩 케이스와 냉각판','모듈을 받치고 덮는 상자. 바닥의 판 속으로 냉각수가 흘러 셀의 열을 옮김','ev-pack-case',['aluminum','steel'],['automotive-pack']],
 'L0-2':['고전압 접촉기','배터리와 차의 고전압 회로를 잇고 끊는 스위치. 팩의 뒤쪽 끝에 놓음','battery-contactor',['copper'],[],
  [make('co-cca7450812','고전압 배터리 접촉기','전기차의 배터리 회로를 연결하고 끊는 접촉기 제품입니다.','https://www.te.com/en/products/relays-and-contactors/contactors.html')]],
 'L0-3':['통합 충전 제어 장치 (ICCU)','완속 충전의 교류를 직류로 바꾸고 12V 전기를 만듦. 배터리의 전기를 밖으로 꺼내 쓰는 V2L도 맡음','vehicle-power-conversion',['aluminum','silicon'],[],
  [maker('정비 자료','ICCU','뒷좌석 아래에 있고 냉각수로 식힙니다.',iccu),bosch('차량 탑재형 충전·변환 장치','차 안에서 배터리를 충전하고 저전압 계통에 전력을 제공합니다.','power-electronics/charger-converter/')]],
 L1:['구동 장치','배터리의 전기로 앞뒤 바퀴를 돌립니다. 뒤가 주로 밀고 앞은 힘이 더 필요할 때 거듭니다.'],
 'L1-0':['후륜 모터와 감속기','뒷바퀴를 돌리는 영구자석 모터와 감속기. 네모난 구리선을 촘촘히 감고 기름을 뿌려 식힘','ev-rear-drive-unit',
  [['copper','현대자동차그룹이 밝힌 각진 구리선(헤어핀) 권선'],'magnet-material','steel','aluminum'],['automotive-motor'],
  [maker('구조 자료','후륜 구동 장치','400V 충전기에 꽂으면 이 모터와 인버터가 전압을 800V로 올립니다.',platform),
   bosch('구동 모터·고정자·회전자','모터와 그 안에서 자기장을 만드는 고정자, 회전자입니다.','electric-motors/electric-motors-and-active-parts/')]],
 'L1-1':['후륜 인버터','배터리의 직류를 모터에 쓰는 교류로 바꿈. 주로 미는 뒤 모터라 전기 손실이 적은 탄화규소(SiC) 반도체를 씀','inverter',[['silicon-carbide','현대자동차가 밝힌 인버터 전력 반도체 소재']],[],
  [maker('구조 자료','탄화규소 인버터','탄화규소 전력 반도체로 효율을 2~3% 높였다고 밝힙니다.',launch),bosch('전기차 구동 인버터','배터리의 직류를 모터가 필요로 하는 교류로 바꿉니다.','power-electronics/inverter-generation-4/')]],
 'L1-2':['전륜 구동 장치','앞바퀴를 돌리는 모터, 감속기, 인버터. 힘이 덜 필요하면 앞바퀴와 연결을 끊어 전기를 아낌. 2020년 플랫폼 공개 때 인버터에 값이 낮은 실리콘 반도체를 쓴다고 밝힘','front-drive-unit',[['silicon','현대자동차그룹이 2020년에 밝힌 앞 모터용 전력 반도체 소재'],'copper','magnet-material'],['automotive-motor'],
  [maker('구조 자료','전륜 구동 장치','사륜구동에만 들어가며, 앞바퀴와 모터 사이를 잇고 끊는 장치가 있습니다.',launch),maker('구조 자료','실리콘 파워 모듈','뒤에는 탄화규소, 앞에는 실리콘을 써서 가격과 효율을 함께 맞췄다고 밝힙니다.',power)]],
 L2:['주행과 제동','바퀴를 잡고 돌리고 세우는 부분입니다.'],
 'L2-0':['현가장치','바퀴를 차체에 잇고 노면의 충격을 줄임. 앞은 기둥 하나, 뒤는 링크 다섯 개로 잡는 구조','ev-suspension',['steel','aluminum'],[],
  [make('co-91d9f9fcfa','서브프레임과 링크','강재와 알루미늄 서브프레임, 현가 링크 제품군입니다.','https://www.magna.com/products/body-chassis/chassis-systems'),
   make('007340','서스펜션 방진 부품','현가장치에서 차체로 전해지는 진동을 줄이는 부품을 만듭니다.','https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260312001285')]],
 'L2-1':['조향 기어','운전대의 회전을 좌우 움직임으로 바꿔 앞바퀴의 방향을 조절','steering-gear',['steel','aluminum'],[],
  [bosch('전동식 조향 기어','전기 모터의 힘으로 조향할 때 필요한 힘을 줄입니다.','steering-systems/electric-power-steering-with-belt-drive-servo-unit/')]],
 'L2-2':['브레이크','집게가 디스크를 양쪽에서 눌러 바퀴를 세움. 평소에는 모터가 발전기로 돌며 먼저 속도를 줄임','car-brake',['cast-iron','aluminum']],
 'L2-3':['휠과 타이어','길에 닿는 고무와 이를 잡는 휠. 그림은 선택 사양인 20인치, 너비 255mm','wheel-and-tire',['rubber','aluminum'],[],[tyre('002350','20260318001435'),tyre('073240','20260317000836'),tyre('161390','20260318000959')]],
 'L2-4':['구동축','모터의 회전을 바퀴로 넘기는 축. 뒤는 바퀴 베어링과 한 몸으로 만들어 이음매를 줄임','ev-drive-axle',['steel'],[],
  [maker('구조 자료','일체형 구동축 (IDA)','구동축과 바퀴 베어링을 하나로 합친 구조를 처음 양산했다고 밝힙니다.',platform)]],
 L3:['열관리','배터리와 구동 장치, 실내의 열을 모으고 옮기고 버리는 부분입니다.'],
 'L3-0':['라디에이터와 팬','냉각수의 열을 앞에서 들어오는 바람에 버림','ev-radiator',['aluminum'],[],[bosch('라디에이터 팬 모터','냉각수의 열을 밖으로 내보내도록 팬을 돌립니다.','electric-motors/ec-motors-for-electric-cooling-fans/')]],
 'L3-1':['냉매 압축기','냉매를 눌러 온도와 압력을 높이는 전동 펌프. 냉방과 난방의 출발점','refrigerant-compressor',['aluminum'],[],[dart('018880','차량용 에어컨 압축기','차량 공조 회로에서 냉매를 압축하는 부품입니다.','20260318000645')]],
 'L3-2':['냉매와 냉각수 분배부','냉매와 냉각수를 필요한 곳으로 보내는 밸브, 열교환기, 펌프와 배관','refrigerant-manifold',['aluminum','rubber']],
 L4:['차체 골조','탑승 공간과 배터리를 지키는 뼈대입니다.'],
 'L4-0':['하부 골조','배터리 위의 바닥과 앞뒤 뼈대. 앞쪽 뼈대가 먼저 찌그러져 충격을 흡수함','ev-underbody',[['steel','현대자동차그룹이 밝힌 바닥 가로대의 초고장력강판']],[],
  [maker('구조 자료','차체 하부','바닥 가로대에 초고장력강판을 씁니다.',platform),dart('015750','플로어·범퍼 레일','바닥 패널과 범퍼 안쪽에서 차체를 보강하는 구조 부품입니다.','20260319000729')]],
 'L4-1':['측면과 지붕 골조','문 둘레의 기둥과 지붕 뼈대. 옆 충돌과 전복에서 탑승 공간을 지킴','ev-upper-body',[['steel','비상 대응 안내서가 표시한 초고장력강 부위']],[],
  [maker('구조 자료','기둥과 지붕 뼈대','앞기둥, 가운데 기둥, 문턱에 초고장력강을 씁니다.',guide),dart('021820','차체 골격 부품','기둥 등 차체 옆면을 지지하는 구조 부품입니다.','20250922000199')]],
 L5:['전장','전기를 받고 나르고, 주행과 화면을 제어하는 부분입니다.'],
 'L5-0':['고전압 배선','배터리와 모터, 충전구, 압축기를 잇는 굵은 전선. 위험을 알리도록 주황색을 씀','ev-hv-harness',['copper'],[],
  [maker('구조 자료','고전압 배선','고전압 전선은 규격에 따라 주황색입니다.',guide),make('co-3aed8f6bd2','차량용 고전압 배선','구동 배터리와 전동 부품 사이에 큰 전력을 전달합니다.','https://www.leoni.com/markets-solutions/wiring-systems/products-solutions/high-voltage-wiring-systems')]],
 'L5-1':['차량 컴퓨터와 제어기','화면, 운전 보조, 등과 문을 맡는 컴퓨터와 제어 상자','vehicle-computer',['silicon','copper'],[],[dart('012860','차체 전자제어장치','차체의 여러 전기 장치를 제어하는 부품군입니다.','20260318000473')]],
 'L5-2':['카메라와 레이더','차 둘레를 보고 앞차와의 거리를 재는 감지 장치','vehicle-camera',['silicon','glass'],[],
  [bosch('차량용 다목적 카메라','차선과 장애물을 알아보는 카메라입니다.','camera/multi-purpose-camera/'),{id:'011070',kind:'설계 예시',role:'자율주행용 카메라 모듈',note:'자율주행용 히팅 카메라 모듈을 개발했습니다.',url:'https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260312001270'}]],
 'L5-3':['12V 배터리','등과 문, 컴퓨터를 깨우는 작은 배터리. 앞쪽 모터룸의 왼쪽에 있음','vehicle-lv-battery',['lead'],[],[maker('구조 자료','12V 보조 배터리','앞쪽 모터룸의 왼쪽에 있습니다.',guide)]],
 'L5-4':['충전구','급속과 완속 충전기를 꽂는 자리. 350kW 급속 충전기로 10%에서 80%까지 18분','charge-port',['copper'],[],[maker('구조 자료','충전 성능','400V와 800V 급속 충전기를 모두 씁니다.',web)]],
 L6:['실내','사람이 앉고 조작하는 자리입니다.'],
 'L6-0':['좌석','앞좌석 둘과, 나눠 접는 뒷좌석','front-seat',['steel','seat-foam'],[],[bosch('시트 조절용 구동 장치','좌석의 위치를 전동으로 조절하는 부품입니다.','actuators/seat-drive/')]],
 'L6-1':['운전석 화면','12.3인치 계기판과 12.3인치 중앙 화면(LCD)을 유리 한 장으로 덮음','center-display',['glass'],[]],
 'L6-2':['운전대','방향을 정하고 에어백을 품은 핸들. 변속 레버가 조향 기둥에 붙어 있음','steering-wheel',['aluminum'],[],[make('co-d4907fd1c1','자동차 스티어링 휠','차량용 조향 핸들 제품군입니다.','https://www.autoliv.com/safety-solutions/steering-wheels')]],
 'L6-3':['실내 공조 장치','실내로 보낼 공기를 데우고 식힘. 실내 바깥의 앞쪽 공간에 놓아 앞좌석 발밑을 넓힘','cabin-hvac',['aluminum','polypropylene'],[],
  [dart('018880','차량용 공조장치','공기를 식히거나 데워 실내 온도를 조절합니다.','20260318000645'),bosch('차량용 공조 송풍 모터','실내로 공기를 보내는 팬을 돌립니다.','electric-motors/global-blower-motor-gbm/')]],
 L7:['외판과 그 밖','겉을 덮는 판과 유리, 조명입니다.'],
 'L7-0':['외판','문, 보닛과 펜더, 테일게이트, 앞뒤 범퍼. 보닛 한 장이 앞쪽 전체를 덮음','ev-outer-panels',['steel','aluminum','polypropylene'],[],[dart('008350','자동차 범퍼','차량 앞뒤의 외장 부품입니다.','20260323001569')]],
 'L7-1':['차량 유리','앞유리와 옆 유리, 뒤 유리. 지붕 유리는 선택 사양','car-glass',['glass']],
 'L7-2':['조명','네모난 점을 이어 붙인 전조등과 후미등','car-lamp',['polypropylene'],[],[dart('005850','자동차 램프','전조등 등 차량 등화기기 제품군입니다.','20260318000781')]],
 'L7-3':['그 밖의 부품','대시보드, 중앙 수납함, 짐칸 바닥, 앞 트렁크','ioniq5-other',['polypropylene']]
}
// Entries that touch each other: a press on one of them first goes to the lump.
const clusters={
 'L1~1':{name:'후륜 구동 장치',spec:'뒷바퀴를 돌리는 모터와 감속기, 그 위에 붙어 전기를 바꾸는 인버터입니다. 부품을 누르면 하나씩 봅니다.',items:['L1-0','L1-1']},
 'L7~1':{name:'차체 외장',spec:'겉에서 보이는 외판과 유리, 조명입니다. 부품을 누르면 하나씩 봅니다.',items:['L7-0','L7-1','L7-2']}
}
export default {
 id:'hyundai-ioniq5',slug:'automotive-hyundai-ioniq5',category:'automotive',group:'전기차',title:'현대 아이오닉 5',model:'2027년형 롱레인지 사륜구동 (AWD)',brand:'현대자동차',sector:'자동차 · 전장',
 refs,nodes,clusters,geometry:()=>{const rows=ioniq5();return {rows,art:printVehicle(rows,{sequence:['L2','L0','L1','L3','L4','L5','L6','L7'],turns:{'L5-4':135,'L6-1':135,'L6-2':135}})}},
 keywords:'현대차 아이오닉5 IONIQ 5 NE EV Hyundai E-GMP 800V 전기차',
 facts:[['bolt','배터리 전압',697,'V','롱레인지 모델의 정격 전압입니다.'],['layers','배터리 용량',84,'kWh','롱레인지 모델 기준입니다.']],
 examples:['현대자동차의 2027년형 제원 도면에서 겉모습을, 현대자동차그룹이 공개한 하부 사진과 비상 대응 안내서에서 배터리와 구동 장치, 골조의 자리를 재어 그린 구조도입니다.',
  '모듈 32개와 셀 384개는 같은 용량과 전압의 배터리를 쓰는 아이오닉 5 N의 안내서에 적힌 수이고, 하부 사진의 배열과 일치합니다. 하부 사진은 플랫폼 전시물이라 판매차와 세부가 다를 수 있습니다. 구동 장치 속의 높이와 배관, 제어기의 자리는 설명용입니다.']
}
