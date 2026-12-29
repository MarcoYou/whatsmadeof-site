// Which parts stand as an entry and which are bundled follows the rule in
// product-entry.md: a part stands for its share of the cost or performance,
// for a change of supplier between generations, or as a bottleneck.
import {readFileSync} from 'node:fs'
import {studio} from './studio-geometry.mjs'
const source=JSON.parse(readFileSync(new URL('evidence/mac-studio.json',import.meta.url)))
const {title,model,manufacturer:brand,companyID:id,sources,parts,groups}=source
const refs=[['Apple · Mac Studio (2026) 제품 사양',sources.applekr],['Apple · M5 Pro와 M5 Max 발표',sources.m5max],
 ['Counterpoint · M5 Pro 칩 분해 분석',sources.n3p],['Apple · Mac Studio 모델 식별',sources.apman],
 ['Apple · Mac Studio (2026) 분해도 및 주문 가능 부품',sources.macparts],['Apple · Mac Studio (2026) 수리 설명서',sources.repair],
 ['ChargerLAB · Mac Studio (M5 Max) 분해',sources.teardown]]
const maker=(kind,role,note,url=sources.applekr)=>({id,kind,role,note,url})
const service=(...numbers)=>maker('정비 자료','Apple 서비스 부품',numbers.map(no=>'분해도 '+no+'번 · 주문번호 '+parts[no-1].number).join(', ')+'. Apple의 부품표에는 만든 회사가 적혀 있지 않습니다.',sources.macparts)
const dram=(id,url)=>({id,kind:'공시 제품군',role:'D램',note:'공시한 제품군입니다. Apple은 이 컴퓨터의 메모리 공급사를 공개하지 않습니다.',url})
// One job, one entry: every port and antenna carries data in and out.
const connection=[14,15,18,19,24,8,9,37]
// [name, description, shared part, materials, related drawings, companies]
const nodes={
 root:[title,'M5 Max의 CPU와 GPU가 36GB 통합 메모리를 공유하는 데스크톱 컴퓨터입니다. 아래쪽에서 공기를 빨아들여 뒷면으로 내보냅니다.',null,[],[],
  [maker('공식 확인','맥 스튜디오','2026년 M5 Max 기본 구성입니다. 개별 부품의 생산 업체는 별도 확인이 필요합니다.')]],
 L6:['연산과 저장','계산하고 기억하는 부분입니다. 컴퓨터의 성능을 정하는 부품이 여기에 모여 있습니다.'],
 'L6-3':['M5 Max 칩','18코어 CPU, 32코어 GPU와 16코어 신경망 처리 장치를 갖춘 프로세서. 따로 만든 실리콘 두 조각을 한 패키지로 잇고, 금속 방열 덮개로 덮음','studio-m5-max',['silicon'],['electronics-processor'],
  [maker('공식 확인','M5 Max 설계','Apple은 3세대 3나노 공정으로 만든 두 조각을 하나로 이었다고 밝힙니다.',sources.m5max),
   {id:'co-2055fdad42',kind:'제조 예시',role:'3세대 3나노(N3P) 파운드리',note:'Counterpoint가 같은 CPU 조각을 쓰는 M5 Pro에서 N3P 공정을 확인했습니다. M5 Max의 GPU 조각을 분석한 자료는 확인하지 못했습니다.',url:sources.n3p}]],
 'L6-4':['통합 메모리','CPU와 GPU가 함께 쓰는 36GB 저전력 D램. 프로세서와 한 패키지에 놓여 초당 460GB를 주고받음','dram-package',['silicon'],['semiconductor-socamm'],
  [dram('000660','https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260317000635'),dram('005930','https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260310002820')]],
 'L6-1':['SSD 모듈','512GB 플래시 저장 장치 한 장. 용량이 큰 구성은 로직 보드의 두 번째 자리까지 채움','studio-'+parts[31].number,['silicon','copper'],['ai-nand'],[service(32)]],
 'L6-2':['로직 보드','칩과 저장 장치, 단자를 잇는 다층 기판. 전압을 낮추는 전원 회로가 칩을 둘러쌈','studio-'+parts[35].number,['copper','silicon'],['ai-pcb'],[service(36)]],
 L1:['전원과 냉각','교류 전기를 바꿔 넣고, 칩에서 나온 열을 밖으로 빼는 부분입니다.'],
 'L1-0':['전원 공급 장치','100~240V 교류를 직류 12V로 바꿔 최대 480W를 계속 공급. 둥근 기판 한 장에 부품을 모아 바닥에 깔았음','studio-'+parts[3].number,['copper','silicon'],[],[service(4)]],
 'L1-6':['방열 모듈','칩과 맞닿는 구리 받침이 열을 받아 뒤쪽의 얇은 핀으로 넓게 퍼뜨림. 팬이 그 사이로 바람을 보냄','heatsink',[['aluminum','애플 사양서에 적힌 방열 모듈의 시트와 섀시 소재'],['copper','애플 사양서에 적힌 방열 모듈의 받침 소재']],[],
  [maker('공식 확인','방열 모듈 소재','사양서에 따르면 방열 모듈의 시트와 섀시는 재생 알루미늄, 받침은 재생 구리입니다. 만든 회사는 나오지 않습니다.',sources.specs)]],
 'L1-7':['팬','임펠러(날개바퀴) 두 개를 한 몸체에 넣은 부품. 바닥에서 빨아들인 공기를 방열 핀 사이로 보내 뒷면으로 내보냄','blower-fan',['copper'],[],[service(38)]],
 L7:['연결과 외장','밖과 이어지는 단자와 안테나, 내부를 감싸는 몸체입니다. 조립하고 보호하는 부품은 한 항목으로 묶었습니다.'],
 'L7-2':['단자와 안테나','화면, 저장 장치, 네트워크를 잇는 부분. 뒷면의 Thunderbolt 5 4개와 10Gb 이더넷, HDMI, USB-A, 앞면의 USB-C 2개와 SDXC 슬롯, Wi-Fi 7 안테나 3개','studio-connection',['metal','copper'],[],[service(...connection)]],
 'L7-1':['알루미늄 하우징','재생 알루미늄 한 덩어리를 깎아 만든 몸체. 뒷면의 구멍으로 더운 공기를 내보냄','metal-housing',[['aluminum','애플 사양서에 적힌 외장 소재']],[],[service(39)]],
 'L7-3':['그 밖의 부품','하단 덮개와 나사 패드, 내부 프레임, 칩 고정판, SSD 필름 덮개, 커넥터 덮개 8개, 연결 케이블 5개, 버스 막대와 절연 덮개, 스피커, 전원 버튼과 전원 코드 포트, 동전형 전지','studio-other',['aluminum','copper','resin'],[],
  [maker('정비 자료','Apple 서비스 부품','공식 분해도에서 따로 주문할 수 있는 조립용 부품을 모았습니다. 부품표에는 만든 회사가 적혀 있지 않습니다.',sources.macparts)]]
}
// Entries that touch each other: a press on one of them first goes to the lump.
const clusters={
 'L6~1':{name:'M5 Max와 메모리',spec:'한 패키지에 든 M5 Max 칩과 36GB 통합 메모리, 그 위의 금속 방열 덮개입니다. 부품을 누르면 하나씩 봅니다.',items:['L6-3','L6-4']},
 'L1~1':{name:'냉각 장치',spec:'칩의 열을 퍼뜨리는 방열 모듈과, 그 사이로 바람을 보내는 팬입니다. 부품을 누르면 하나씩 봅니다.',items:['L1-6','L1-7']}
}
// The number of a part in Apple's exploded view, and the entry that holds it.
export const keys={4:'L1-0',32:'L6-1',36:'L6-2',38:'L1-7',39:'L7-1',...Object.fromEntries(connection.map(no=>[no,'L7-2']))}
for(const {no} of parts)keys[no]??='L7-3'
keys[40]='L7-3' // the coin cell has no number of its own in the view
Object.assign(keys,{chip:'L6-3',spreader:'L6-3',memory:'L6-4',thermal:'L1-6',clamp:'L7-3'})
export default {
 id:'mac-studio',slug:'ai-mac-studio',category:'ai',group:'개인용 AI 컴퓨터',title,model,brand,sector:'AI 공급망',
 refs,nodes,clusters,geometry:()=>studio(keys),keywords:'애플 맥스튜디오 Mac Studio Apple M5 Max Mac17,14 MHL64',
 facts:[['chip','통합 메모리',36,'GB','M5 Max 기본 구성입니다.'],['layers','SSD',512,'GB','M5 Max 기본 저장 용량입니다.']],
 examples:['Apple의 2026년 수리 설명서 사진과 분해도, ChargerLAB의 M5 Max 분해 사진에서 배치와 비율을 재어 그린 구조도입니다. 두 사진이 다르면 분해한 실물을 따랐습니다. 높이는 설명용이고 바닥과 뒷면의 통풍 구멍은 줄 수를 절반으로 줄여 그렸습니다. 주문번호는 제조사를 뜻하지 않습니다.',
  '방열 덮개 아래를 찍은 공개 사진은 찾지 못했습니다. 실리콘 두 조각과 메모리의 자리는 설명용이고, 메모리 3개는 대역폭 초당 460GB가 최대 구성 614GB의 4분의 3이라는 데서 계산한 수입니다.']
}
