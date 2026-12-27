import {starlink} from './starlink-geometry.mjs'
// Stable node IDs are part of public links and saved favorites. Never derive them from sort order.
const refs=[
 ['SpaceX · Starlink Mission, January 2020','https://www.spacex.com/media/starlink_media_kit_jan2020.pdf'],
 ['SpaceX · Starlink Mission, March 2020 (보관본)','https://spacex.com.pl/files/2020-03/starlink-6-press-kit.pdf'],
 ['SpaceX · Starlink Mission, May 2019 (보관본)','https://spacex.com.pl/files/2019-05/starlink-1-press-kit.pdf']
]
const owner='co-07db55ed85'
const evidence=(role,note,i=0)=>({id:owner,kind:'공식 확인',role,note,url:refs[i][1]})
const title='스타링크 통신 위성'
export default {
 id:'starlink',slug:'space-starlink',category:'space',sector:'우주',group:'위성 시스템',title,
 model:'초기형 · 2020년 기준',brand:'SpaceX',geometry:starlink,refs,
 keywords:'스타링크 Starlink SpaceX 스페이스엑스 저궤도 통신 위성',
 scene:{id:'starlink',icon:'orbit',area:[52,54,17,23]},
 facts:[
  ['layers','궤도 고도',550,'km','초기형 위성의 지상 기준 운용 고도입니다.'],
  ['flow','배열 안테나',4,'개','위상 배열 안테나는 본체를 돌리지 않고 전파의 방향을 바꿉니다.']
 ],
 examples:['공개된 초기형 위성의 구조를 설명하는 도면입니다. 내부 배치와 일반 소재는 추정이며 납품 관계를 뜻하지 않습니다.'],
 // [title, function, industry part, materials, related drawings, evidence]
 nodes:{
  root:[title,'지상 단말과 전파를 주고받는 저궤도 통신 위성입니다. 한쪽에 펼친 태양전지판으로 전력을 얻습니다. 내부 부품 배치는 이해를 돕기 위해 단순화했습니다.',null,[],[],[evidence('위성 설계·제작','스페이스X가 개발한 초기형 저궤도 통신 위성입니다.')]],
  L0:['위성 본체','납작한 본체에 안테나와 장치를 고정하고 발사 중 진동을 견딥니다.'],
  'L0-0':['구조 패널','발사 때 장치의 하중을 지지하고 각 모듈을 한 평면에 고정합니다.','satellite-panel',['aluminum-alloy'],[],[evidence('평판형 설계','스페이스X가 공개한 평판형 본체입니다. 내부 보강재 배치는 설명용입니다.',1)]],
  'L0-1':['측면 프레임','얇은 패널 가장자리를 보강하고 케이블과 연결부를 보호합니다.','satellite-rail',['aluminum-alloy']],
  'L0-2':['방열판','전자 장치가 낸 열을 넓게 퍼뜨려 우주로 방출합니다.','satellite-radiator',['aluminum']],
  L1:['전원과 자세 제어','배터리와 탑재 컴퓨터가 전력을 관리하고 안테나가 지구를 향하도록 자세를 조절합니다.'],
  'L1-0':['충전식 배터리','지구의 그림자에 들어가 발전이 멈추면 저장한 전력을 공급합니다.','satellite-battery',['copper']],
  'L1-1':['탑재 컴퓨터','센서 값을 읽고 위성의 자세와 전력 사용을 조절합니다.','onboard-computer',['silicon','copper']],
  'L1-2':['반작용 휠','내부 회전체의 속도를 바꿔 위성의 방향을 조절합니다.','reaction-wheel',['copper'],['space-wheel']],
  'L1-3':['별 추적기','별의 위치를 기준으로 위성이 어느 방향을 향하는지 계산합니다.','star-tracker',['glass'],[],[evidence('별 추적기','위성의 방향을 파악하는 별 추적기 사용을 공개했습니다.',2)]],
  L2:['전기 추진 장치','추진제를 이온화하고 전기장으로 가속해 궤도를 조정합니다.'],
  'L2-0':['크립톤 저장 탱크','초기형에 쓰이는 추진제인 크립톤을 압축해 보관합니다. 탱크 모양과 개수는 설명용입니다.','krypton-reservoir',['krypton']],
  'L2-1':['추진제 공급 밸브','탱크에서 추력기로 흐르는 기체의 양을 조절합니다.','propellant-valve',['metal']],
  'L2-2':['이온 추력기','크립톤 이온을 빠르게 내보내 위성의 고도를 조절합니다.','satellite-ion-thruster',['krypton','copper'],[],[evidence('전기 추진','초기형에 쓰인 크립톤 이온 추진 방식입니다.',2)]],
  L3:['통신 장치','지상의 여러 단말과 지상국 사이에서 데이터를 중계합니다.'],
  'L3-0':['무선 신호 처리부','안테나로 들어온 신호를 처리하고 송신 신호를 만듭니다.','satellite-rf',['silicon','copper']],
  'L3-1':['위상 배열 안테나 4개','안테나 소자마다 전파를 내보내는 시점을 조절해 통신 방향을 바꿉니다.','phased-array',['copper'],[],[evidence('위상 배열 안테나','2020년 3월 발사 자료에 위성 한 대당 4개로 기재돼 있습니다.',1)]],
  'L3-2':['접시 안테나 2개','오목한 반사판이 전파를 한곳으로 모아 먼 거리의 신호를 받습니다.','parabolic-antenna',['metal'],[],[evidence('접시 안테나','2020년 3월 자료에 위성 한 대당 2개로 기재돼 있습니다.',1)]],
  'L3-3':['신호 케이블','신호 처리부와 안테나를 연결합니다. 실제 배선 경로는 공개되지 않았습니다.','satellite-harness',['copper']],
  L4:['태양전지판','발사 때 접어 둔 한쪽 날개를 펼쳐 위성의 전력을 생산합니다.'],
  'L4-0':['전개 힌지','태양전지판을 본체에 연결하고 접힌 날개가 펼쳐지게 합니다.','deployment-hinge',['metal'],['space-wing']],
  'L4-1':['태양전지판 프레임','얇은 태양전지 모듈을 받쳐 펼친 형태를 유지합니다.','solar-wing',['metal'],['space-wing'],[evidence('단일 태양전지판','한쪽으로 펼쳐지는 단일 태양전지판 구성입니다. 프레임 치수는 도식화했습니다.',2)]],
  'L4-2':['태양전지 셀','빛을 전기로 바꿉니다. 여러 셀에서 나온 전력이 배터리와 통신 장치에 공급됩니다.','orbital-solar-cell',['metal'],['space-wing']]
 }
}
