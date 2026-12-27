// Hash routing keeps existing industry and product URLs usable without a server.
const $ = id=>document.getElementById(id)
const map=$('map'), world=$('world'), pins=$('pins'), scenes=$('scenes'), inside=$('inside')
const catalogue=document.querySelector('.wrap')
const icons={
 works:'M2 21V9l6-4v6l6-4v5h7v9zM17 12V3h3v9M6 16h2m3 0h2m3 0h2',
 orbit:'M7 9l5-5 8 8-5 5zM6 12l-4 4 6 6 4-4m2-13 3-3 5 5-3 3M8 9l-3 3 7 7 3-3',
 ocean:'M2 9q2 3 5 0t5 0 5 0 5 0M2 14q2 3 5 0t5 0 5 0 5 0M2 19q2 3 5 0t5 0 5 0 5 0',
 farm:'M12 21v-7Q3 15 3 6q9 0 9 8 0-11 10-11-1 11-10 11M5 21h14',
 dam:'M2 20h20M5 16l4-13h6l4 13M3 12h3m12 0h3M11 17l1-10 1 10',
 clinic:'M3 3h18v18H3zM12 7v10M7 12h10',
 all:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 fab:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
 cells:'M8 5V2h8v3M6 5h12v17H6zM13 9l-3 5h4l-3 4',
 lng:'M4 16V9a8 6 0 0 1 16 0v7M4 9h16M12 3V1M2 18h20M2 21q3 2 5 0t5 0 5 0 5 0',
 port:'M3 12l9-3 9 3-3 7M6 19l-3-7m9-3v8M6 11V6h12v5m-8-5V3h4v3M2 20q3 2 5 0t5 0 5 0 5 0',
 rail:'M5 16V5q0-3 7-3t7 3v11q0 2-2 2H7q-2 0-2-2ZM5 6h14M5 12h14M12 6v6M8 15h1m6 0h1M8 18l-3 4m11-4 3 4',
 phone:'M6 4q0-2 2-2h8q2 0 2 2v16q0 2-2 2H8q-2 0-2-2ZM10 5h4m-3 14h2',
 campus:'M3 21V6l9-4v19M12 8h9v13H2M6 8h2m-2 4h2m-2 4h2m8-5h2m-2 4h2',
 lab:'M3 4h13v10H3zM7 18h5M9.5 14v4M18 14h4v5h-4zM18 16.5h4',
 city:'M4 10l2-5h12l2 5M3 10h18v8H3zM6 14h2m8 0h2M5 18v2m14-2v2',
 renewable:'M12 21v-9m-1-4L5 5l-3 1 8 5m4-2 4-7-4 2-2 4m2 3 8 4-3-4-5-2M7 21h10',
 turbine:'M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M12 9.5V3q5 1 4 6m-1.5 3H21q-1 5-6 4m-3-1.5V21q-5-1-4-6m1.5-3H3q1-5 6-4',
 flame:'M12 2q6 5 6 12a6 6 0 0 1-12 0q0-3 2-5 1 3 3 3 1-5 1-10ZM12 21a3 3 0 0 1-2-5l2-2 2 2a3 3 0 0 1-2 5',
 hydrogen:'M12 2C9 7 4.5 10 4.5 14a7.5 7.5 0 0 0 15 0C19.5 10 15 7 12 2ZM9 14q0 3 3 3',
 hall:'M3 3h18v7H3zM3 14h18v7H3zM7 6.5h1M7 17.5h1',
 grid:'M14 2L4 14h7l-1 8 10-12h-7Z',
 solar:'M5 5h14l3 12H2ZM9 5 8 17m7-12 1 12M4 11h16m-8 6v4m-5 0h10',
 cooling:'M12 2v20M3.4 7l17.2 10M3.4 17 20.6 7M9 4l3 3 3-3M9 20l3-3 3 3M4 11l4-1-1-4M4 13l4 1-1 4m13-7-4-1 1-4m3 7-4 1 1 4',
 storage:'M2 6h18v12H2zM23 10v4M6 10v4m4-4v4m4-4v4',
 backup:'M3 9h16v11H3zM7 9V4h4m-4 9v3m4-3v3m4-3v3m4-3h3v5h-3',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',target:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6M9 9h6v6H9z',
 pause:'M8 5v14m8-14v14',play:'M6 4v16l13-8Z',next:'M9 5l7 7-7 7',sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0Z',
 moon:'M20.5 14A9 9 0 0 1 10 3.4 9 9 0 1 0 20.5 14Z'
}
const icon=name=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[name]+'"/></svg>'

// The references are catalogue URLs, including individual variants of older cards.
const objects=new Map()
for(const sector of SECTORS)for(const card of sector.items){
 const variants=card.vars||[{url:card.url}]
 for(const v of variants){
   if(v.soon||!v.url)continue
   const title=v.n?card.t.split(' (')[0]+' · '+v.n:card.t
   objects.set(v.url.slice(0,-5),{...card,url:v.url,t:title})
 }
}
const places={
 booster:['슈퍼 헤비 부스터','orbit','스타십을 밀어 올리는 1단 로켓입니다. 분리된 부스터는 엔진 쪽을 아래로 향하고 그리드 핀으로 자세를 조절해 지구로 돌아옵니다.','space-starship'],
 air:['클린룸','cooling','천장 필터에서 내려온 공기가 웨이퍼 주변의 먼지를 바닥 아래로 밀어냅니다.','semiconductor-cleanroom'],
 etch:['식각·증착','fab','증착으로 얇은 막을 쌓고 식각으로 필요한 부분만 남깁니다. 여러 차례 반복해 회로를 만듭니다.','ai-etch ai-ald ai-cmp'],
 probe:['웨이퍼 검사','fab','웨이퍼를 자르기 전에 작은 탐침을 회로에 대고 전기 신호를 보냅니다.','ai-probe ai-wafer'],
 euv:['노광기','fab','대형 노광기에서 주석 플라즈마의 극자외선이 반사형 마스크와 투영 거울을 거쳐 웨이퍼에 닿습니다.','ai-euv ai-resist ai-wafer'],
 pods:['웨이퍼 보관함','storage','보관함 안의 홈이 웨이퍼를 한 장씩 띄워 지지합니다. 덮개를 닫아 이동 중 먼지가 들어오는 것을 줄입니다.','semiconductor-foup ai-wafer'],
 transport:['천장 이송차','rail','천장 레일을 따라 달리다가 장비 앞에 멈춰 웨이퍼 보관함을 내려놓습니다.','semiconductor-oht semiconductor-foup'],
 test:['패키징·검사','fab','웨이퍼를 칩 단위로 자르고 기판 위에 붙입니다. 조립한 칩은 소켓에 꽂아 작동을 확인합니다.','ai-dicing ai-bonder ai-substrate ai-silicon-capacitor ai-socket semiconductor-cowos semiconductor-hbm'],
 coat:['전극 코팅','cells','금속박 위에 전극 재료를 얇게 펴 바릅니다. 건조한 전극은 눌러 두께를 맞추고 크기에 맞게 자릅니다.','battery-coater battery-ncm-pouch'],
 stack:['전극 적층','cells','양극과 음극이 닿지 않게 분리막을 사이에 두고 여러 겹 쌓습니다.','battery-stacker battery-ncm-pouch battery-lfp-pouch'],
 seal:['파우치 셀','cells','쌓은 전극을 파우치에 넣고 전해액을 주입한 뒤 밀봉합니다. 양극 재료에 따라 셀의 특성이 달라집니다.','battery-ncm-pouch battery-lfp-pouch'],
 formation:['활성화 설비','grid','셀을 처음 충전하고 방전해 전극 표면에 보호막이 형성되도록 합니다. 용량과 불량 여부도 확인합니다.','battery-formation battery-ncm-pouch'],
 pack:['팩 조립','storage','검사한 셀을 묶고 온도와 전압을 관리하는 회로를 연결합니다. 전기차와 전력 저장소에서 쓰는 구성을 비교해 보세요.','automotive-pack battery-lfp-ess'],
 carrier:['LNG 운반선','port','천연가스를 약 −162 °C까지 냉각해 액체로 운반합니다. 둥근 덮개 아래에 구형 독립 탱크를 둔 모스형 LNG선입니다.','lng-carrier lng-membrane lng-unloader port-propulsion'],
 unloader:['LNG 하역암','lng','부두와 배를 잇는 관절식 배관입니다. 선박 펌프가 보낸 LNG가 이 관을 지나 육상 저장탱크로 들어갑니다.','lng-unloader lng-carrier lng-terminaltank'],
 terminaltank:['육상 저장탱크','lng','단열된 대형 탱크에 액체 상태로 저장합니다. 탱크 안에서 일부가 기체로 바뀌면 증발가스를 회수합니다.','lng-terminaltank lng-regas'],
 regas:['해수식 기화기','cooling','해수의 열로 LNG를 다시 기체로 바꿉니다. 천연가스는 배관망을 따라 발전소와 도시로 공급됩니다.','lng-regas lng-terminaltank'],
 propulsion:['선박용 엔진','backup','선미의 상부 구조물 아래에 기관실이 있습니다. 일부 LNG선은 탱크에서 생기는 증발가스를 처리해 추진 연료로도 씁니다.','port-propulsion lng-carrier port-ship'],
 ship:['컨테이너선','port','컨테이너를 선창과 갑판에 층층이 싣습니다. 항해 중에 움직이지 않도록 모서리를 고정합니다.','port-ship port-container port-propulsion'],
 crane:['안벽 크레인','port','스프레더가 컨테이너의 네 모서리를 잡아 선박에서 부두로 옮깁니다.','port-crane port-container'],
 box:['컨테이너 야드','storage','내린 화물은 다음 운송편을 기다립니다. 모서리와 치수가 표준화돼 같은 상자를 배와 트럭, 화차에 옮겨 실을 수 있습니다.','port-container port-ship'],
 agv:['무인운반차','city','크레인 아래에서 받은 컨테이너를 야드로 옮깁니다. 전동식 운반차는 배터리와 구동 모터를 씁니다.','port-agv automotive-motor automotive-pack'],
 train:['전동차','rail','전차선에서 공급받은 전기를 모터의 회전으로 바꿔 달립니다. 차체 아래 대차가 무게를 받칩니다.','rail-train rail-pantograph rail-converter rail-bogie'],
 bogie:['대차·차륜','rail','대차가 차체와 바퀴를 잇습니다. 모터가 차축을 돌리고 스프링과 댐퍼가 진동을 줄입니다.','rail-bogie rail-train'],
 wire:['집전장치','grid','지붕 위 팬터그래프가 전차선에 닿아 열차가 달리는 동안에도 전류를 받습니다.','rail-pantograph rail-train'],
 traction:['견인 전력','grid','선로 옆 급전 설비가 전차선에 전기를 보냅니다. 차량 안의 전력 변환기가 모터의 회전 속도와 힘을 조절합니다.','rail-converter rail-bogie'],
 smt:['기판 조립','fab','마운터가 작은 전자부품을 집어 회로 기판 위에 올립니다. 이후 열을 가해 납땜합니다.','electronics-mounter ai-pcb ai-ccl ai-mlcc'],
 phone:['스마트폰','phone','화면과 카메라, 배터리와 회로 기판을 조립한 뒤 화면 표시와 터치, 촬영 기능 등을 검사합니다.','electronics-phone display-oled electronics-camera electronics-processor'],
 mobilechip:['모바일 칩','fab','앱 실행과 그래픽 연산, 카메라 영상 처리를 담당하는 회로가 칩 한 개에 들어갑니다.','electronics-processor ai-wafer ai-substrate'],
 camera:['카메라','phone','렌즈가 빛을 모으면 이미지 센서가 전기 신호로 바꿉니다. 프로세서가 이 신호로 사진을 만듭니다.','electronics-camera electronics-processor'],
 cell:['배터리 셀','cells','납작한 파우치 셀이 화면과 기판에 전기를 공급합니다. 셀의 내부 구조를 대표적인 파우치형 전지로 살펴보세요.','battery-ncm-pouch battery-stacker'],
 oled:['OLED 화면','phone','이 스마트폰에는 OLED를 씁니다. 다른 스마트폰과 TV, 전광판은 어디에서 빛을 만들고 어떻게 색을 낼까요?','display-oled electronics-phone display-oled-tandem display-lcd display-mini-led display-qd-oled display-led display-micro-led'],
 spark:['DGX 스파크','lab','큰 AI 모델을 데이터센터가 아닌 책상 위에서 돌리는 컴퓨터입니다. CPU와 GPU가 메모리 128GB를 함께 써서, 모델이 배운 숫자(가중치)가 2,000억 개인 것까지 올립니다. 상자를 열면 팬과 방열 핀, 칩과 메모리까지 따라갈 수 있어요.',
  'ai-dgx-spark semiconductor-nvme-ssd ai-substrate ai-pcb ai-drmos ai-inductor ai-mlcc ai-tim'],
 link:['연결 케이블','lab','한 대에 들어가지 않는 모델은 두 대로 나눠 담습니다. 뒤쪽의 빠른 네트워크 단자(QSFP)끼리 짧은 구리 케이블로 잇습니다. 엔비디아가 승인한 선은 40~50cm입니다. 같은 단자에 광모듈을 꽂을 수도 있습니다.','ai-dac ai-optics ai-nic'],
 mac:['맥 스튜디오','lab','애플의 데스크톱 컴퓨터입니다. CPU와 GPU가 메모리를 함께 쓰는 점은 DGX 스파크와 같아요. 두 컴퓨터는 서로 다른 칩과 운영 체제를 사용합니다.',''],
 screen:['모니터','lab','화면이 빛을 만드는 방식은 여러 가지입니다. 뒤에서 비추는 LCD와 스스로 빛나는 OLED를 나란히 살펴보세요.','display-lcd display-mini-led display-oled-tandem display-qd-oled'],
 handset:['스마트폰','phone','책상 위의 또 다른 컴퓨터입니다. 칩 하나가 앱과 그래픽, 카메라 영상을 모두 맡고, 메모리를 함께 쓰는 점은 스파크와 같습니다.','electronics-phone electronics-processor display-oled electronics-camera'],
 hall:['AI 서버실','hall','서버 랙 안에서 GPU가 연산하고, 스위치가 랙 사이로 데이터를 나릅니다. 건물 사이는 광케이블로 잇습니다. 랙을 열면 트레이와 칩까지 따라갈 수 있어요.',
  'ai-rack ai-tray ai-server ai-switch ai-storage semiconductor-cowos semiconductor-hbm semiconductor-hbm4 semiconductor-socamm semiconductor-npu-card ai-enterprise-ssd ai-bbu ai-fiber'],
 cooling:['냉각 설비','cooling','서버에서 나온 열은 냉각수를 따라 이동합니다. 냉각판에서 시작해 건물 밖으로 열을 내보내는 설비까지 살펴보세요.',
  'ai-cold-plate ai-cdu ai-chiller ai-tower ai-fan'],
 grid:['변전소','grid','변압기는 전력을 보내고 쓰는 곳에 맞게 전압을 바꿉니다. 가스절연개폐장치가 사고 난 회로를 끊고, 배전반이 전기를 여러 경로로 나눠 보냅니다.',
  'power-transformer-large power-transformer-medium power-transformer-pad power-gis ai-switchgear ai-busway'],
 storage:['배터리 ESS','storage','배터리에 전기를 저장해 두었다가 필요한 시간에 꺼내 씁니다. 컨테이너 안의 랙과 배터리 셀을 살펴보세요.',
  'battery-lfp-ess battery-lfp-pouch'],
 backup:['비상 발전기','backup','외부 전원이 끊기면 배터리가 먼저 전기를 공급합니다. 발전기가 준비되면 절체기가 전원 경로를 바꿉니다.',
  'ai-genset power-genset-engine ai-transfer ai-ups'],
 solar:['태양광 패널','solar','실리콘과 페로브스카이트는 빛을 흡수해 전기를 만듭니다. 두 소재를 위아래로 쌓아 서로 다른 파장의 빛을 활용하는 방식이 탠덤입니다.',
  'renewable-solar renewable-perovskite renewable-tandem renewable-inverter'],
 wind:['풍력단지','renewable','바람이 블레이드를 돌리고 발전기가 회전을 전기로 바꿉니다. 이 전기를 전력망에 공급하거나 수전해에 쓸 수 있어요.',
  'renewable-turbine power-transformer-medium'],
 inverter:['인버터','grid','태양광 모듈의 직류를 전력망에 맞는 교류로 바꿉니다. 수전해 스택에 전력을 보낼 때는 별도의 직류 전원 장치가 필요합니다.',
  'renewable-inverter renewable-solar renewable-perovskite renewable-tandem'],
 water:['수전해 설비','hydrogen','전기로 물을 분해해 수소와 산소를 얻습니다. 풍력과 태양광 등 재생전력으로 물을 분해해 만든 수소를 그린수소라고 부릅니다.',
  'electrolyzer-pem electrolyzer-alkaline electrolyzer-aem electrolyzer-solid-oxide'],
 tank:['수소 저장 탱크','hydrogen','전기를 바로 쓰지 않을 때는 수전해로 만든 수소를 저장할 수 있어요. 보관한 수소는 나중에 연료전지에 공급하거나 산업 원료로 사용합니다.','renewable-hydrogen-storage electrolyzer-pem fuel-cell-pem'],
 fuel:['연료전지','grid','저장한 수소와 공기 중 산소가 반응해 전기와 물, 열을 만듭니다. 수전해와 에너지가 이동하는 방향이 반대예요.',
  'fuel-cell-pem fuel-cell-solid-oxide fuel-cell-phosphoric-acid fuel-cell-alkaline'],
 gas:['가스발전','flame','천연가스를 태워 부지 안에서 전기를 만듭니다. 흡기 필터를 지난 공기에 연료를 섞어 태우고, 뜨거운 가스가 터빈과 발전기를 돌립니다. 전력망 연결이 늦거나 부족한 데이터센터에서 씁니다. 같은 자리에 가스엔진이나 연료전지를 놓기도 합니다. 가스터빈 구조도는 발전소용 대형 모델입니다.','power-gas-turbine power-gas-engine fuel-cell-phosphoric-acid ai-switchgear'],
 trunk:['송전망','grid','발전소에서 만든 전기를 높은 전압으로 멀리 보냅니다. 같은 전력이면 전압이 높을수록 전류가 줄어 전선에서 새는 열도 줄어듭니다. 바다를 건너거나 아주 멀리 보낼 때는 직류 케이블을 씁니다.','power-transformer-large power-gis power-hvdc-cable power-smr'],
 gasline:['가스 공급관','flame','배관망으로 들어온 천연가스의 압력을 맞춰 가스터빈에 보냅니다. LNG 터미널에서 기체로 되돌린 가스도 이 길을 지납니다.','lng-regas lng-terminaltank'],
 gt:['가스터빈','turbine','공기를 압축해 연료와 함께 태우고, 뜨거운 가스로 날개를 돌립니다. 같은 축에 이어진 발전기에서 전기가 나옵니다.','power-gas-turbine'],
 hrsg:['배열회수보일러','flame','가스터빈에서 나온 뜨거운 배기가스로 물을 끓여 증기를 만듭니다. 연료를 더 태우지 않고 남은 열을 한 번 더 씁니다.','power-hrsg'],
 st:['증기터빈','turbine','보일러에서 온 증기가 고압, 중압, 저압 차실을 차례로 지나며 날개를 돌립니다. 가스터빈과 증기터빈을 함께 쓰는 방식이 복합화력입니다.','power-steam-turbine'],
 ctower:['냉각탑','cooling','증기를 다시 물로 식히면서 데워진 냉각수를 공기로 식힙니다. 데이터센터의 냉각탑과 원리가 같습니다.','ai-tower'],
 step:['승압 변압기','grid','발전기에서 나온 전기의 전압을 높여 송전선에 싣습니다. 변전소의 변압기는 반대로 전압을 낮춥니다.','power-transformer-large ai-switchgear'],
 ev:['전기차','city','충전한 전기를 배터리에 저장해 모터를 움직입니다. 차 한 대를 통째로 열어 본 다음, 배터리와 모터의 속으로 들어가 보세요.',
  'automotive-tesla-model-y automotive-tesla-model-s automotive-platform automotive-pack automotive-motor battery-ncm-pouch battery-lfp-pouch'],
 charge:['충전소 전력 공급','grid','전력망에서 받은 전압을 낮추고 충전기로 전기를 분배합니다. 저장 장치를 함께 두면 충전이 몰리는 시간대의 전력 수요에 대응할 수 있어요.',
  'automotive-charger power-transformer-pad power-transformer-small ai-switchgear battery-lfp-ess']
}
// The first location is the focal point. All positions are in scenery.js coordinates.
const lines={wafers:'fab',electrodes:'cells',assembly:'phone'}
const themes={
 campus:['데이터센터',[['hall',65,12,87],['cooling',72,-328,50],['grid',-487,-15,62],['storage',469,-35,48],['backup',-138,347,56],['solar',-181,-42,131],['gas',94,280,92]]],
 lab:['AI 연구실',[['spark',322,10,32],['link',274,-164,14],['mac',101,-13,59],['screen',-86,-150,122],['handset',-328,88,7]]],
 renewable:['전력',[['wind',-145,46,163],['solar',-47,357,32],['inverter',231,355,54],['grid',-277,139,38],['storage',436,258,51],['water',280,-44,47],['tank',585,-36,73],['fuel',346,101,34]]],
 works:['첨단 제조',[['wafers',-297,-190,80],['electrodes',229,-185,68],['assembly',110,267,65]]],
 port:['항만',[['ship',20,265,134],['crane',65,-1,230],['box',115,-266,70],['agv',313,-12,53]]],
 rail:['철도역',[['train',-117,56,95],['bogie',222,106,21],['wire',63,62,147],['traction',-128,440,78],['grid',236,456,69]]],
 orbit:['지구 궤도',[['starship',345,255],['booster',114,474],['starlink',468,102],['sat',795,312],['wing',1234,269],['wheel',927,441],['scope',595,506]]],
 ocean:['해저 통신망',[['rov',695,343],['prop',968,403],['subsea',449,636],['amp',1034,706]]],
 farm:['곡물 농장',[['tractor',-29,-97,138],['planter',-249,-98,71],['pivot',184,-258,127],['combine',-103,221,125]]],
 clinic:['영상의학센터',[['ct',-211,-171,121],['mri',231,-120,175],['scan',209,306,191],['probehead',-32,367,100]]]
}
const floors={
 fab:['반도체 공장',[['euv',-125,52,145],['air',155,-282,180],['etch',-70,-179,115],['probe',269,-120,90],['pods',200,150,92],['transport',-310,11,172],['test',0,400,90]]],
 cells:['배터리 공장',[['coat',-210,60,93],['stack',44,34,130],['seal',274,48,110],['formation',60,-220,150],['pack',10,391,79]]],
 phone:['스마트폰 공장',[['phone',60,397,54],['smt',10,-170,100],['mobilechip',36,78,82],['camera',-139,129,92],['cell',-21,178,77],['oled',290,143,91]]]
}
const views={...themes,...floors,
 thermal:['화력',[['gt',-240,-105,76],['gasline',-238,-300,34],['hrsg',44,-105,176],['st',-20,122,72],['ctower',318,60,82],['step',-262,96,72],['trunk',-470,-200,165]]],
 dam:['수력',[['gate',614,277],['pipe',1010,402],['runner',1040,628],['dynamo',1220,510]]],
 network:['전력망',[['trunk',-340,-120,165],['grid',-93,-40,64],['storage',235,-20,46],['charge',170,293,75],['ev',320,378,37]]],
 lng:['LNG 터미널',[['carrier',46,289,97],['unloader',20,77,154],['terminaltank',-75,-280,111],['regas',270,-278,77],['propulsion',-346,276,93]]],
}
for(const [id,key] of Object.entries(lines)){
 const [name,points]=floors[key]
 const products=new Set(points.flatMap(([p])=>places[p][3].split(' ')))
 places[id]=[name,key,{fab:'웨이퍼를 옮기는 천장 레일부터 노광과 검사 설비까지 살펴봅니다.',cells:'전극에 재료를 바르고 셀을 쌓아 전기차 팩을 완성합니다.',phone:'칩과 카메라를 실장하고 화면을 연결해 스마트폰을 조립합니다.'}[key],[...products].join(' ')]
}
// Product order follows the points in each scene. The first item is the illustrated subject.
const neighbors={
 starship:'sat wing wheel scope',sat:'wing wheel scope',wing:'sat',scope:'sat wheel',wheel:'sat',
 rov:'prop subsea',prop:'rov',subsea:'amp rov',amp:'subsea',
 tractor:'planter',planter:'tractor',pivot:'planter',combine:'tractor',
 gate:'pipe',pipe:'runner',runner:'dynamo pipe',dynamo:'runner',
 scan:'probehead',probehead:'scan',ct:'mri',mri:'ct'
}
const subjects={
 orbit:['space','스타십','슈퍼 헤비 부스터','스타링크 통신 위성','지구 관측 위성','태양전지판','반작용 휠','관측 카메라'],
 ocean:['marine','수중 로봇','추진기','해저 케이블','광중계기'],
 farm:['agro','트랙터','파종기','관개 장치','콤바인'],
 dam:['hydro','방류 수문','수압관','수차','발전기'],
 clinic:['medical','CT','MRI','초음파 장비','탐촉자']
}
// A native product can own one illustrated target. Reuse it for the two scene views.
for(const [slug,item] of objects){
 if(item.scene){
  const {id,icon,area}=item.scene
  places[id]=[item.t,icon,item.s,slug,area]
 }
}
for(const [key,[sector,...names]] of Object.entries(subjects)){
 views[key][1].forEach(([id],i)=>{
   if(places[id])return
   const slug=sector+'-'+id
   const item=objects.get(slug)
   const productIds=[slug,...neighbors[id].split(' ').map(part=>sector+'-'+part)]
   places[id]=[names[i],key,item.s,productIds.join(' ')]
 })
}
const route=(theme,id)=>'#scene/'+theme+(id?'/'+id:'')
if (window.useSage) {
 // Only the scene catalogue above is shared. The old view keeps its own event loop.
 import('./sage/desk/app.js?v=layers3').then(m=>m.start({views,places,sceneAtlas})).catch(error=>{
   console.error(error)
   document.documentElement.classList.remove('sage-start')
   document.body.textContent='제품 화면을 불러올 수 없습니다. '
   const retry=document.createElement('button')
   retry.textContent='다시 시도'
   retry.onclick=()=>location.reload()
   document.body.append(retry)
 })
} else {
const link=(name,href)=>'<a class="flow-link" href="'+href+'">'+name+icon('next')+'</a>'
function productCard(item,id){
 const part=id==='booster'?'/L0':''
 return '<a class="object-link" href="'+sageURL(item.url,part)+'"><span class="miniature">'+item.svg+
  '</span><span><small>'+item.group+'</small>'+item.t+'</span>'+icon('next')+'</a>'
}
const storeView=(key,value)=>{try{sessionStorage.setItem('wmo-'+key,value)}catch{}}
const recall=key=>{try{return sessionStorage.getItem('wmo-'+key)}catch{return null}}
function rememberList(entering=false){
 const switchingHarbor=location.hash!==lastList&&harborViews.has(lastList.slice(1).split('/')[0])
 lastList=location.hash
 $('listLink').hash=location.hash
 const sector=location.hash.slice(1).split('/')[0]
 // Returning to the last list from a different landscape must preserve its selected pin.
 if(!entering||!active||harborViews.has(active)||(switchingHarbor&&harborViews.has(sector))){
   $('scenesLink').hash=harborViews.has(sector)&&sector!==active?route(sector):recall('scene')||route('campus')
 }
 storeView('list',location.hash)
}
function updateTheme(dark){
 document.documentElement.dataset.theme=dark?'dark':'light'
 $('themeSwitch').innerHTML=icon(dark?'sun':'moon')
 $('themeSwitch').setAttribute('aria-label',dark?'라이트 모드':'다크 모드')
 if(globe.src)tellGlobe({theme:dark?'dark':'light'})
}
// 지구본은 globe.html 을 아래 칸에 띄운다. 위쪽 메뉴와 주소는 이 화면이 맡는다
const globe=$('globe')
let globeAt=''
const tellGlobe=message=>globe.contentWindow?.postMessage(message,'*')
function showGlobe(at){
 if(!globe.src)globe.src='globe.html#'+(at||recall('globe')||'return')
 else if(at&&at!==globeAt){globeAt=at;tellGlobe({open:at})}
 else if(globeAt)history.replaceState(null,'','#globe/'+globeAt)
}
addEventListener('message',({source,data})=>{
 if(source!==globe.contentWindow||!data?.globe)return
 const {at,go}=data.globe
 if(go){location.hash=go;return}
 // 이쪽에서 연 자리의 답이면 주소는 이미 맞다. 늦게 온 답이 뒤로 간 주소를 덮지 않게 한다
 const asked=at===globeAt
 globeAt=at
 storeView('globe',at)
 $('globeLink').hash='#globe/'+at
 if(!globe.hidden&&!asked)history.replaceState(null,'','#globe/'+at)
})
const chosen=document.documentElement.dataset.theme
updateTheme(chosen?chosen==='dark':matchMedia('(prefers-color-scheme:dark)').matches)
$('themeSwitch').onclick=()=>{
 updateTheme(document.documentElement.dataset.theme!=='dark')
 try{localStorage.setItem('pxTheme',document.documentElement.dataset.theme)}catch{}
}

const filterAll=()=>{
 const norm=s=>s.toLowerCase().replaceAll('텐덤','탠덤').replace(/[\s·-]/g,'')
 const q=norm($('findPart').value)
 const items=[...objects.values()].filter(it=>norm([it.t,it.product,it.group,it.suppliers,it.keywords,it.s].join(' ')).includes(q))
 const process={svg:'<img src="assets/sage/supply/thumbs/battery-process.webp?v=native1" alt="">',t:'배터리 제조 공정',group:'2차전지',url:'#sage/battery-process'}
 if(norm('배터리 제조 공정 배터리 공정 2차전지 공정 전극 코팅 전극 적층 주액 밀봉 활성화 팩 조립').includes(q))items.push(process)
 if(q&&norm('스타십 스타쉽 Starship V3 스페이스X SpaceX 랩터 세이지 Sage').includes(q)){
   items.unshift({svg:'<img src="assets/sage/orbit.jpg" alt="">',group:'부품 탐색',t:'스페이스X 스타십 V3',url:'#sage/starship'})
 }
 if(q&&norm('HBM3E 8단 고대역폭 메모리 세이지 Sage').includes(q)){
   items.unshift({...objects.get('semiconductor-hbm'),group:'3D 부품 탐색',t:'HBM3E 8단',url:'#sage'})
 }
 $('matches').innerHTML=items.length?items.map(productCard).join(''):'<p>검색 결과가 없어요. 다른 이름으로 찾아보세요.</p>'
 $('matches').scrollTop=0
}
$('openSearch').onclick=()=>{
 if(!$('sageBoard').hidden)return sageBoardView.search()
 $('findPart').value=''
 filterAll()
 $('lookup').showModal()
 $('findPart').focus()
}
$('findPart').oninput=filterAll
$('findPart').onkeydown=e=>{
 if(e.key==='Escape'&&!e.isComposing){e.preventDefault();e.stopPropagation();$('lookup').close();return}
 if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$('matches').querySelector('a')?.click()}
}
$('lookup').onclick=e=>{if(e.target===$('lookup')||e.target.closest('a[href^="#sage"]'))$('lookup').close()}

let active='',selected='',panX=0,panY=0,zoom=1,scale=1,drag=null,listScroll=0,lastList=''
let learnScroll=0
const compact=()=>innerWidth<=660
const clamp=(v,min,max)=>Math.min(Math.max(v,min),max)
const leaders=document.createElementNS(world.namespaceURI,'svg')
leaders.setAttribute('aria-hidden','true')
leaders.id='leaders'
map.insertBefore(leaders,pins)
const themeBar=scenes.querySelector('.places')
themeBar.innerHTML=Object.entries(themes).map(([key,[title]])=>'<a href="'+route(key)+'">'+icon(key==='renewable'?'grid':key)+title+'</a>').join('')
const allThemes=$('themesDialog')
$('themeGrid').innerHTML=themeBar.innerHTML
$('showThemes').innerHTML=icon('all')+'전체'
$('showThemes').onclick=()=>{
 if(!$('themeGrid').querySelector('img')){
   for(const a of $('themeGrid').children){
     const image=document.createElement('img')
     image.alt=''
     image.src='assets/scenes/'+a.hash.split('/')[1]+'.webp?v=atlas1'
     a.replaceChild(image,a.querySelector('svg'))
   }
 }
 allThemes.showModal()
}
allThemes.onclick=e=>{if(e.target===allThemes||e.target.closest('a'))allThemes.close()}
const flow=document.createElement('div')
flow.className='energy-path'
scenes.appendChild(flow)
const energy=[['재생전력','renewable','wind'],['수전해','renewable','water'],['수소 저장','renewable','tank'],['연료전지','renewable','fuel']]
let membraneShip=false,schematic=false
const paths={
 renewable:energy,
 thermal:[['연료','thermal','gasline'],['가스터빈','thermal','gt'],['남은 열 회수','thermal','hrsg'],['증기터빈','thermal','st'],['승압','thermal','step']],
 network:[['송전','network','trunk'],['변전','network','grid'],['저장','network','storage'],['충전','network','charge']],
 lab:[['개인용','lab','spark'],['기기 간 연결','lab','link'],['데이터센터','campus','hall']],
 works:[['반도체','fab'],['배터리','cells'],['스마트폰','phone']],
 farm:[['파종','farm','planter'],['관개','farm','pivot'],['수확','farm','combine']],
 dam:[['수압관','dam','pipe'],['수차','dam','runner'],['발전기','dam','dynamo']],
 orbit:[['우주선','orbit','starship'],['1단 귀환','orbit','booster'],['통신','orbit','starlink'],['지구 관측','orbit','sat']],
 ocean:[['광케이블','ocean','subsea'],['광중계기','ocean','amp'],['로봇 점검','ocean','rov']],
 clinic:[['X선','clinic','ct'],['자기공명','clinic','mri'],['초음파','clinic','scan']],
 fab:[['노광','fab','euv'],['식각','fab','etch'],['검사','fab','probe'],['패키징','fab','test']],
 cells:[['코팅','cells','coat'],['적층','cells','stack'],['셀','cells','seal'],['활성화','cells','formation'],['팩','cells','pack']],
 lng:[['LNG선','lng','carrier'],['하역암','lng','unloader'],['저장','lng','terminaltank'],['기화','lng','regas']],
 port:[['선박','port','ship'],['크레인','port','crane'],['운반차','port','agv'],['야드','port','box']],
 rail:[['변전소','rail','grid'],['집전','rail','wire'],['전력 변환','rail','traction'],['대차','rail','bogie']],
 phone:[['칩 제조','fab','euv'],['기판 조립','phone','smt'],['스마트폰','phone','phone']],

}
function showPath(){
 const path=[...(paths[active]||[])]
 if(floors[active])path.unshift(['↖ 단지','works'])
 flow.hidden=!path.length
 const steps=path.map(([label,key,id])=>{
   const on=key===active&&id===selected
   return '<a href="'+(places[id]?.[4]?sageURL(places[id][3]+'.html'):route(key,id))+'" '+(on?'aria-current="step"':'')+'>'+label+'</a>'
 }).join(['works','clinic','orbit','ocean'].includes(active)?'<span>·</span>':'<span>→</span>')
 const group=groupOf(active)
 flow.classList.toggle('scene-path',!!group)
 flow.innerHTML=group?viewSwitch(active,true)+'<div class="scene-steps">'+steps+'</div>':steps
 if(active==='fab')flow.insertAdjacentHTML('beforeend','<span>·</span><a href="memory-process.html#fab-1">공정도</a>')
}
function showDetail(id){
 inside.hidden=!id
 if(!id){inside.replaceChildren();return}
 const [name,,description,items]=places[id]
 const ship=id==='carrier'
 const desc=ship&&membraneShip?'선체 안쪽에 단열 패널과 얇은 금속막을 설치합니다. GTT의 Mark III와 NO96이 대표적인 화물창 기술입니다.':description
 let next=lines[id]?link(name+' 생산라인 확대',route(lines[id])):''
 if(id==='booster')next=link('부스터 엔진부 열기','#sage/starship/L0')
 if(id==='ship')next=link('LNG 운반선과 비교하기',route('lng','carrier'))
 if(ship)next=link('모스형 · 멤브레인형 비교','compare.html#lng')+link('Mark III · NO96 주름과 열수축','compare.html#membrane')
 if(id==='amp')next=link('점검 로봇은 어떻게 움직일까?',route('ocean','rov'))
 if(id==='scope')next=link('스마트폰 카메라와 비교하기',route('phone','camera'))
 if(id==='starship')next=link('궤도에 오른 위성은 무엇으로 움직일까?',route('orbit','sat'))
 if(id==='wing')next=link('지상 태양광 패널 살펴보기',route('renewable','solar'))
 if(id==='dynamo')next=link('바람으로 발전기 돌리기',route('renewable','wind'))
 if(['wind','solar','inverter'].includes(id))next=link('재생전력으로 수소 만들기',route('renewable','water'))
 if(id==='water')next=link('전기를 만드는 풍력단지',route('renewable','wind'))+link('수소는 어디에 저장할까?',route('renewable','tank'))
 if(id==='tank')next=link('저장한 수소로 전기 만들기',route('renewable','fuel'))
 if(id==='fuel')next=link('수소가 만들어지는 곳',route('renewable','water'))
 if(id==='gas')next=link('더 큰 발전소는 남은 열도 씁니다 · 복합화력',route('thermal','gt'))
 if(id==='gt')next=link('남은 열은 어디로 갈까?',route('thermal','hrsg'))+link('데이터센터 안의 가스발전',route('campus','gas'))
 if(id==='hrsg')next=link('증기로 한 번 더 발전하기',route('thermal','st'))
 if(id==='gasline')next=link('LNG를 기체로 되돌리는 터미널',route('lng','regas'))
 if(id==='step')next=link('전기가 지나가는 전력망',route('network','trunk'))
 if(id==='trunk')next=link('전압을 낮추는 변전소',route('network','grid'))
 if(id==='grid'&&active!=='network')next=link('전력망에서 하는 일 보기',route('network','grid'))
 if(id==='spark')next=link('데이터센터에서는 무엇이 다를까?',route('campus','hall'))
 if(id==='mac')next=link('같은 방식의 DGX 스파크 열어 보기','ai-dgx-spark.html')
 if(id==='link')next=link('서버실의 랙 사이 연결',route('campus','hall'))
 if(id==='screen')next=link('디스플레이 7종 비교','compare.html#display')
 if(id==='handset')next=link('스마트폰 생산라인',route('phone','phone'))
 if(id==='euv')next=link('EUV 빛의 경로 따라가기','ai-euv.html#light')
 if(id==='oled')next=link('디스플레이 7종 비교','compare.html#display')
 if(id==='solar')next=link('태양전지 세 가지 비교','compare.html#solar')+next
 if(id==='solar'&&active!=='renewable')next+=link('태양광 발전소로 이동',route('renewable','solar'))
 if(id==='storage'&&active!=='network')next=link('전력망에서 하는 일 보기',route('network','storage'))
 if(['ev','agv','cell','storage'].includes(id))next+=link('배터리 공장에서 셀 만들기',route('cells','coat'))
 if(id==='pack')next=link('완성한 팩을 전기차에 장착하기',route('network','ev'))
 if(id==='hall'||id==='mobilechip')next=link('반도체 공장에서 칩 만들기',route('fab','euv'))
 if(id==='test')next=link('서버실의 AI 칩',route('campus','hall'))+link('스마트폰의 모바일 칩',route('phone','mobilechip'))
 const processStep={wafers:'fab-1',euv:'fab-2',etch:'fab-3',probe:'fab-4',test:'hbm-3'}[id]
 const globeKey=active==='cells'||['electrodes','cell','storage'].includes(id)?'battery/2025/0':active==='phone'?'phone':active==='fab'?'memory':id==='ev'?'tire':id==='solar'?'silicon':''
 if(active==='works'||active==='cells')next+=link('NCM 배터리 셀 탐색','zoom.html')
 if(active==='works'||active==='fab')next+=link('HBM3E 구조와 생산 거점','chip.html')
 if(active==='cells'){
  const material=id==='stack'?'separator':id==='seal'?'electrolyte':'cathode'
  next=link('2차전지 공정도','#sage/battery-process/L'+Math.max(0,['coat','stack','seal','formation','pack'].indexOf(id)))+link('소재·원료','#globe/'+material+'/2025/0')+next
 }
 if(id==='ev')next+=link('2차전지 공급망','#globe/battery/2025/0')
 if(globeKey)next+=link('관련 무역 흐름 · 지구본','#globe/'+globeKey)
 if(processStep)next=link('디램 공정 따라가기 · DDR5와 HBM','memory-process.html#'+processStep)+next
 const products=items.split(' ').filter(Boolean).map(k=>objects.get(k))
 const missing={trunk:'송전 철탑',mac:'맥 스튜디오'}[id]
 // 같은 쓰임의 두 컴퓨터를 숫자로 견준다. 근거는 data/pages/spark/refs.json (사양은 엔비디아와 애플, 가격은 보도)
 const versus=['spark','mac'].includes(id)?'<h3>개인용 AI 컴퓨터 비교</h3><table class="versus"><tr><th></th><th>DGX 스파크</th><th>맥 스튜디오<br>M5 Ultra</th></tr>'+[['통합 메모리','128GB','96~512GB'],['메모리 속도 (1초)','273GB','1,200GB'],['기기 간 연결 (1초)','25GB','10GB'],['미국 판매가','6,950달러<br>(SSD 4TB)','5,499달러부터<br>(96GB, SSD 1TB)']].map(r=>'<tr><th>'+r[0]+'</th><td>'+r[1]+'</td><td>'+r[2]+'</td></tr>').join('')+'</table><small>통합 메모리는 CPU와 GPU가 함께 쓰는 메모리입니다. 메모리가 크면 더 큰 모델을 올리고, 빠르면 답이 빨리 나옵니다. 기기 간 연결은 선 하나, 한 방향 기준이며, 스파크는 단자 둘을 합쳐도 25GB입니다. 사양은 엔비디아와 애플의 자료(최대), 가격은 2026년 8월과 10월 보도 기준입니다.</small>':''
 if(ship&&membraneShip)[products[0],products[1]]=[products[1],products[0]]
 const types=ship?`<div class="ship-style" role="group" aria-label="풍경 속 LNG선 형식"><button data-tank="moss" aria-pressed="${!membraneShip}">모스형</button><button data-tank="membrane" aria-pressed="${membraneShip}">멤브레인형</button></div>`:''
 // 맨 위 제품의 회사만 확인한 것이고 나머지는 부품군의 예시임을 앞에서 밝힌다
 const own={spark:'맨 위 항목(엔비디아부터 델타까지)은 회사 자료와 분해 사진으로 확인한 회사입니다.',ev:'맨 위 항목(테슬라부터 한국타이어까지)은 정부 자료, 회사의 발표와 발언, 보도에 나온 모델 Y의 회사입니다.',starship:'맨 위 항목(스페이스X와 스피어)은 두 회사의 공시로 확인한 회사입니다. 그 아래는 풍경에 함께 그린 지구 관측 위성의 회사입니다.'}[id]
 const suppliers=[...new Set(products.map(p=>p.suppliers).filter(Boolean))]
 inside.innerHTML='<div class="drawer-top">'+(groupOf(active)?viewGroups[groupOf(active)][0]+' · '+viewGroups[groupOf(active)][1][active]:views[active][0])+'<button aria-label="상세 닫기">×</button></div>'+
  '<h2>'+name+'</h2>'+types+'<p>'+desc+'</p>'+next+versus+'<h3>제품과 부품 구조도</h3>'+(missing?'<small class="missing">'+missing+' 구조도는 아직 없습니다.</small>':'')+
  products.map((item,i)=>(id==='oled'&&i===2?'<h3>다른 화면 방식 살펴보기</h3>':'')+productCard(item,id)).join('')+
  (suppliers.length?'<h3>공급망 관련 기업 예시</h3>'+(own?'<small>'+own+' 나머지 항목은 부품군의 예시이며, 이 제품에 납품한다는 뜻이 아닙니다.</small>':'')+'<ul>'+suppliers.map(v=>'<li>'+v+'</li>').join('')+'</ul>'+(own?'':'<small>제품군별 예시이며 개별 납품 관계는 확인이 필요합니다.</small>'):'')+
  (ship?link('컨테이너선과 비교하기',route('port','ship')):'')+
  (id==='ev'?link('배터리 셀 비교','compare.html#battery-cell'):'')
 if(ship)for(const button of inside.querySelectorAll('[data-tank]'))button.onclick=()=>{
   const membrane=button.dataset.tank==='membrane'
   if(membrane===membraneShip)return
   membraneShip=membrane
   paintLandscape(active)
   position()
   showDetail(id)
   inside.querySelector('[aria-pressed=true]').focus({preventScroll:true})
 }
 inside.querySelector('button').onclick=closePlace
 inside.scrollTop=0
 inside.querySelector('button').focus({preventScroll:true})
}
function closePlace(){
 if(history.state?.fromMap) history.back()
 else location.hash=route(active)
}
function openPlace(id){
 if(places[id]?.[4]){location.hash=sageURL(places[id][3]+'.html');return}
 if(!views[active][1].some(a=>a[0]===id))return
 if(selected===id){closePlace();return}
 history.pushState({fromMap:true},'',route(active,id))
 display()
}
// The animated engineering diagrams have their own axes. On the rendered
// plate, derive both the labels and hit targets from the projection.
function paintLandscape(key){
 const plate=key==='lng'&&membraneShip?'membrane':key
 const locs=sceneAtlas[plate]
 scenes.classList.toggle('illustrated',!schematic)
 if(schematic){
  world.innerHTML=landscape.draw(key,membraneShip,true)
 }else{
  world.innerHTML=`<image href="assets/scenes/${plate}.webp?v=atlas1" x="80" y="-25" width="1440" height="950"/>`
 }
 $('play').hidden=schematic&&!world.querySelector('.spin,.drive,.water-stream,.mist')
 const mode=$('schematic')
 mode.textContent=schematic?'전경':'도해'
 mode.title=schematic?'입체 전경 보기':'설비 동작 도해 보기'
 mode.setAttribute('aria-label',mode.title)
 for(const [i,[id,x,y,z]] of views[key][1].entries()){
  const button=pins.children[i]
  if(schematic){
   button.pos=z===undefined?[x,y]:landscape.project(x,y,z)
   continue
  }
  const [u,v]=locs[id]
  button.pos=[80+14.4*u,-25+9.5*v]
  const area=places[id][4]
  const target=document.createElementNS(world.namespaceURI,area?'rect':'circle')
  const attrs=area?{x:80+14.4*(area[0]-area[2]/2),y:-25+9.5*(area[1]-area[3]/2),width:14.4*area[2],height:9.5*area[3]}:{cx:button.pos[0],cy:button.pos[1],r:60}
  for(const [k,v] of Object.entries(attrs))target.setAttribute(k,v)
  target.setAttribute('fill','transparent')
  target.dataset.open=id
  world.appendChild(target)
 }
}
$('schematic').onclick=()=>{
 schematic=!schematic
 paintLandscape(active)
 panX=panY=0;zoom=1
 position()
}
function makeScene(key){
 active=key
 const parent=groupOf(key)||(floors[key]?'works':key)
 scenes.querySelectorAll('.places a,#themeGrid a').forEach(a=>a.setAttribute('aria-current',String(a.hash===route(parent))))
 const current=themeBar.querySelector('[aria-current=true]')
 themeBar.scrollLeft=current.offsetLeft-(themeBar.clientWidth-current.offsetWidth)/2
 pins.replaceChildren()
 for(const [i,[id]] of views[key][1].entries()){
   const button=document.createElement('button')
   button.className='place'+(!i?' main-pin':'')
   button.dataset.id=id
   button.innerHTML=icon(places[id][1])+places[id][0]
   button.onclick=()=>openPlace(id)
   pins.appendChild(button)
 }
 // 폰에서는 책상의 가운데보다 스파크 쪽을, 위성보다 스타십 쪽을 먼저 보인다
 paintLandscape(key)
 panX=schematic&&compact()?{lab:-88,orbit:125}[key]||0:0;panY=0;zoom=1
}
function position(){
 if(scenes.hidden)return
 const w=map.clientWidth,h=map.clientHeight
 const framing=active==='renewable'?Math.min(w/1710,h/1020):Math.min(w/1510,h/792)
 // 주변을 덜어 낸 풍경은 설비 전체가 아래 메뉴 위에 들어오게 맞춘다
 const whole=!compact()&&{campus:[1610,880],renewable:[1610,1010],thermal:[1500,960],network:[1560,1060]}[active]
 const lift=!schematic?(compact()?30:20):whole?{campus:24,thermal:0,network:-10}[active]??58:0
 const base=whole?Math.max(w/2500,h/1700,Math.min(w/whole[0],(h-100)/whole[1])):Math.max(w/2500,h/1700,framing,Math.min((subjects[active]||active==='works'||active==='lab'||harborViews.has(active)) ? .49 : .61,h/1100))
 // 폰에서는 서버동과 충전소의 차 두 대가 잘리지 않는 크기로 시작한다
 scale=(compact()&&active==='campus'?Math.max(h/1700,w/850):base)*zoom
 if(!schematic)scale=Math.max(.14,Math.min((h-120)/950,(w-18)/1440))*zoom
 const chosen=[...pins.children].find(b=>b.dataset.id===selected)
 const sideLabel=chosen&&!schematic&&active==='orbit'&&compact()
 let x=w/2+panX,y=h/2+panY-lift
 if(chosen){
   scale*=!schematic&&compact()?2.1:1.25
   x=compact()?w/2:(w-inside.offsetWidth)/2
   y=h*(compact()?.27:.48)
   if(sideLabel){
    // The return stage and solar sail extend vertically above their markers.
    // Frame the selected body between the path and the bottom sheet.
    const start=flow.offsetTop+flow.offsetHeight+8,end=inside.offsetTop-8
    if(end>start){
     scale=Math.min(scale,(end-start)/490)
     y=(start+end)/2+(selected==='starlink'?24:0)
    }
    x=w*.66
   }
   x-=(chosen.pos[0]-800)*scale
   y-=(chosen.pos[1]-450)*scale
 }
 const cx=schematic?clamp(x,w-1250*scale,1250*scale):clamp(x,w*.12-440*scale,w*.88+440*scale)
 const cy=schematic?clamp(y,h-850*scale,850*scale):clamp(y,h*.12-300*scale,h*.88+300*scale)
 if(!chosen){panX=cx-w/2;panY=cy-h/2+lift}
 const width=2500*scale,height=1700*scale
 world.style.width=width+'px';world.style.height=height+'px'
 world.style.transform='translate('+(cx-width/2)+'px,'+(cy-height/2)+'px)'
 // Keep labels readable when the scene is panned, zoomed or cropped.
 const occupied=[]
 const reserve=el=>{
   if(!el.offsetWidth)return
   const b=el.getBoundingClientRect(),r=map.getBoundingClientRect()
   occupied.push([b.left-r.left,b.top-r.top,b.right-r.left,b.bottom-r.top])
 }
 reserve(flow)
 reserve(scenes.querySelector('.map-controls'))
 reserve(scenes.querySelector('.theme-dock'))
 const labels=[]
 for(const button of pins.children){
   button.hidden=!!chosen&&button!==chosen
   if(button.hidden)continue
   const left=cx+(button.pos[0]-800)*scale,top=cy+(button.pos[1]-450)*scale
   const direction=left<10?'left':left>w-10?'right':top<10?'up':top>h-10?'down':''
   button.classList.toggle('edge',!!direction)
   button.dataset.direction=direction
   button.classList.toggle('active',button===chosen)
   labels.push({button,left,top,edge:!!direction})
 }
 // Place visible targets first. Direction arrows can move along the edge.
 const surround=!schematic&&!chosen&&compact()&&zoom===1&&h>480&&Math.abs(panX)+Math.abs(panY)<2
 if(surround){
  // In portrait, use the empty space above and below the drawing for labels.
  labels.sort((a,b)=>a.top-b.top)
  labels.forEach((p,i)=>p.lower=i>=Math.ceil(labels.length/2))
  labels.sort((a,b)=>a.left-b.left)
 }else labels.sort((a,b)=>Number(a.edge)-Number(b.edge))
 leaders.replaceChildren()
 pins.classList.toggle('surround',surround)
 const boxes=labels.map(({button})=>[button.offsetWidth,button.offsetHeight])
 if(surround){
  for(const lower of [false,true]){
   const row=labels.filter(p=>p.lower===lower)
   const total=row.reduce((n,p)=>n+p.button.offsetWidth,0)
   if(total+5*(row.length+1)>w)continue
   const gap=(w-total)/(row.length+1)
   let edge=gap
   for(const p of row){
    p.slot=edge+p.button.offsetWidth/2
    edge+=p.button.offsetWidth+gap
   }
  }
 }
 labels.forEach(({button,left,top,edge,lower},i)=>{
   const [width,height]=boxes[i],half=width/2
   const level=surround?cy+(lower?1:-1)*(Math.min(426*scale,h*.17)+12):top-32
   const x0=sideLabel?Math.max(half+10,Math.min(w*.25,left-half-55)):labels[i].slot??clamp(left,half+8,w-half-8)
   const y0=clamp(sideLabel?top-height-12:level-(lower?0:height),9,h-height-9)
   const xs=[x0],ys=[y0]
   for(const [l,t,r,b] of occupied){
     xs.push(l-half-5,r+half+5)
     ys.push(t-height-6,b+6)
   }
   let x=x0,y=y0,best=Infinity
   for(const a of xs)for(const b of ys){
     if(a-half<6||a+half>w-6||b<6||b+height>h-6)continue
     const blocked=lower?b<Math.max(level,top+5):b+height>Math.min(surround?level:h,top-5)
     const cost=(a-x0)**2+(b-y0)**2+(!edge&&blocked?10000:0)
     if(cost>=best||occupied.some(([l,t,r,d])=>a+half>l-4&&a-half<r+4&&b+height>t-4&&b<d+4))continue
     x=a;y=b;best=cost
   }
   occupied.push([x-half,y,x+half,y+height])
   const dx=left-x,dy=top-y-height
   button.style.left=x+'px'
   button.style.top=y+height+32+'px'
   if(surround){
    const stem=document.createElementNS(world.namespaceURI,'path')
    const start=lower?y:y+height,elbow=start+(top-start)*.35
    stem.setAttribute('d',`M${x} ${start} V${elbow} L${left} ${top}`)
    leaders.appendChild(stem)
   }
   button.style.setProperty('--stem',Math.hypot(dx,dy)+'px')
   button.style.setProperty('--turn',-Math.atan2(dx,dy)+'rad')
   button.style.setProperty('--dx',dx+'px')
   button.style.setProperty('--dy',dy+'px')
   const detached=!sideLabel&&!surround&&(dy<4||Math.hypot(dx,dy)>110)
   button.classList.toggle('detached',detached)
   if(!edge&&!detached)occupied.push([left-6,top-6,left+6,top+6])
 })
 $('farther').disabled=zoom<=1
 $('closer').disabled=zoom>=2
}
if(!location.hash)history.replaceState(history.state,'','#sage/starship')
const exploreTitle=document.title
function display(event){
 if(!location.hash||/^#sage(?:[/?]|$)/.test(location.hash)){
   // Both the map hotspots and its product links navigate via the hash.
   // Keep the map entry behind the new Sage document across its reload.
   if(event?.oldURL&&event.newURL===location.href&&!history.state?.visit){
     const fromScene=new URL(event.oldURL).hash
     if(/^#scene(?:\/|$)/.test(fromScene))history.replaceState({...history.state,fromScene},'')
   }
   return location.reload()
 }
 if($('lookup').open)$('lookup').close()
 let [kind,key,id]=location.hash.slice(1).split('/')
 const scene=!kind||kind==='scene'
 const atGlobe=kind==='globe',atLearn=kind==='learn',atSage=kind==='sage',atIndustry=kind==='industry'
 const other=scene||atGlobe||atLearn||atSage||atIndustry
 const enteringSage=atSage&&$('sageBoard').hidden
 document.title=atSage?((key?.split('?')[0]==='starship'?'스타십 V3':key?.includes('-')&&!key.startsWith('die-')?'구조도':'HBM3E 8단')+' · WhatsMadeOf'):exploreTitle
 if(!atSage&&$('sgDialog')?.open)$('sgDialog').close()
 $('industryMap').hidden=!atIndustry
 $('sageBoard').hidden=!atSage
 document.body.classList.toggle('sage-open',atSage)
 if(!catalogue.hidden&&other)listScroll=scrollY
 if(!$('lessons').hidden&&!atLearn)learnScroll=scrollY
 $('lessons').hidden=!atLearn;catalogue.hidden=other;scenes.hidden=!scene;globe.hidden=!atGlobe
 $('globeLink').setAttribute('aria-current',atGlobe?'page':'false')
 $('scenesLink').setAttribute('aria-current',scene?'page':'false')
 $('listLink').setAttribute('aria-current',other?'false':'page')
 $('learnLink').setAttribute('aria-current',atLearn?'page':'false')
 $('industryLink').setAttribute('aria-current',atIndustry?'page':'false')
 if(atIndustry){
   const root=$('industryMap'), hash=location.hash
   document.title='산업 연결 지도 · WhatsMadeOf'
   scrollTo(0,0)
   if(!root.children.length)root.textContent='연결 지도를 불러오는 중…'
   import('./sage/industry.js?v=link1').then(({show})=>{
     if(location.hash===hash)show(root,{objects,views,places,viewGroups,lines,SECTORS},key,id)
   }).catch(error=>{
     console.error(error)
     if(location.hash!==hash)return
     root.innerHTML='<p>연결 지도를 불러오지 못했습니다.</p><button type="button">다시 불러오기</button> · <a href="#ai">제품 목록</a>'
     root.querySelector('button').onclick=()=>location.reload()
   })
   return
 }
 if(atSage){
   if(enteringSage)scrollTo(0,0)
   sageBoardView.show()
   return
 }
 if(atLearn){scrollTo(0,learnScroll);return}
 if(atGlobe){scrollTo(0,0);showGlobe(location.hash.slice('#globe/'.length));return}
 if(!scene){
   if(lastList!==location.hash){
     readList(location.hash);draw();listScroll=0
   }
   rememberList(true)
   scrollTo(0,listScroll)
   return
 }
 // 제품 페이지에서 돌아올 때는 마지막으로 보던 자리를 연다
 if(key==='return'){
   history.replaceState(null,'',recall('scene')||route('campus'))
   ;[,key,id]=location.hash.slice(1).split('/')
 }
 if(key==='city'||key==='hydrogen'){
   id=id||(key==='city'?'ev':'water')
   key=key==='city'?'network':'renewable'
   history.replaceState(null,'',route(key,id))
 }
 // 충전소와 전기차는 도시 장면에서 전력망으로 옮겼다
 if(key==='campus'&&(id==='ev'||id==='charge')){key='network';history.replaceState(null,'',route(key,id))}
 const theme=Object.hasOwn(views,key)?key:'campus'
 if(active!==theme)makeScene(theme)
 const previous=selected
 selected=views[theme][1].some(a=>a[0]===id)?id:''
 const hash=route(active,selected)
 $('scenesLink').hash=hash
 const list=lastList||recall('list')||'#ai'
 $('listLink').hash=harborViews.has(active)&&list.slice(1).split('/')[0]!==active?'#'+active:list
 storeView('scene',hash)
 scrollTo(0,0)
 showPath()
 showDetail(selected)
 position()
 if(!selected&&previous)pins.querySelector('[data-id="'+previous+'"]')?.focus({preventScroll:true})
}
$('scenesLink').hash=recall('scene')||route('campus')
$('listLink').hash=recall('list')||'#ai'
window.addEventListener('hashchange',display)
window.addEventListener('pageshow',e=>{if(e.persisted&&$('lookup').open)$('lookup').close()})
window.addEventListener('resize',position)
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!scenes.hidden&&selected&&!$('lookup').open&&!allThemes.open)closePlace()
})
for(const [id,shape] of [['closer','plus'],['farther','minus'],['resetMap','target']]){
 const b=$(id)
 b.innerHTML=icon(shape)
 b.setAttribute('aria-label',b.title)
}
function pause(isPaused){
 scenes.classList.toggle('still',isPaused)
 $('play').innerHTML=icon(isPaused?'play':'pause')
 $('play').title=isPaused?'움직임 재생':'움직임 일시 정지'
 $('play').setAttribute('aria-label',$('play').title)
}
pause(matchMedia('(prefers-reduced-motion:reduce)').matches)
$('play').onclick=()=>pause(!scenes.classList.contains('still'))
$('closer').onclick=()=>{zoom=Math.min(2,zoom+.25);position()}
$('farther').onclick=()=>{zoom=Math.max(1,zoom-.25);position()}
$('resetMap').onclick=()=>{panX=panY=0;zoom=1;if(selected)location.hash=route(active);else position()}
map.addEventListener('keydown',e=>{
 if(!e.key.startsWith('Arrow')||selected)return
 e.preventDefault()
 panX+=e.key==='ArrowRight'?-90:e.key==='ArrowLeft'?90:0
 panY+=e.key==='ArrowDown'?-90:e.key==='ArrowUp'?90:0
 position()
})
map.onpointerdown=e=>{
 if(e.target.closest('button')||e.button!==0||!e.isPrimary)return
 drag={pointer:e.pointerId,x:e.clientX,y:e.clientY,ox:panX,oy:panY,id:e.target.closest('[data-open]')?.dataset.open}
 map.setPointerCapture(e.pointerId)
}
map.onpointermove=e=>{
 if(drag?.pointer!==e.pointerId)return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(Math.abs(dx)+Math.abs(dy)<6&&!drag.moved)return
 drag.moved=true
 if(selected)return
 map.classList.add('dragging')
 panX=drag.ox+dx;panY=drag.oy+dy
 position()
}
map.onpointerup=e=>{
 if(drag?.pointer!==e.pointerId)return
 const {moved,id}=drag
 drag=null
 map.classList.remove('dragging')
 if(!moved){if(selected&&!places[id]?.[4])closePlace();else if(id)openPlace(id)}
}
map.onpointercancel=map.onlostpointercapture=e=>{
 if(drag?.pointer!==e.pointerId)return
 drag=null
 map.classList.remove('dragging')
}
display()

}
