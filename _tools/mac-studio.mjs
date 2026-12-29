// Which parts stand as an entry and which are bundled follows the rule in
// product-entry.md: a part stands for its share of the cost or performance,
// for a change of supplier between generations, or as a bottleneck.
import {readFileSync} from 'node:fs'
import {studio} from './studio-geometry.mjs'
const source=JSON.parse(readFileSync(new URL('evidence/mac-studio.json',import.meta.url)))
const {title,model,manufacturer:brand,companyID:id,sources,parts,groups}=source
const refs=[['Apple · Mac Studio (2025) 제품 사양',sources.applekr],['Apple · M4 Pro와 M4 Max 발표',sources.m4max],
 ['ITmedia · M4 시리즈의 메모리 구성',sources.memory],['TechInsights · M4의 TSMC N3E 공정',sources.n3e],['Apple · Mac Studio 모델 식별',sources.apman6],
 ['Apple · Mac Studio (2025) 분해도 및 주문 가능 부품',sources.macparts],['Apple · Mac Studio (2025) 수리 설명서',sources.repmackr]]
const maker=(kind,role,note,url=sources.applekr)=>({id,kind,role,note,url})
const service=(...numbers)=>maker('정비 자료','Apple 서비스 부품',numbers.map(no=>'분해도 '+no+'번 · 주문번호 '+parts[no-1].number).join(', ')+' · 생산 업체 미확인',sources.macparts)
const dram=(id,url)=>({id,kind:'공시 제품군',role:'D램',note:'공시한 제품군입니다. Apple은 이 컴퓨터의 메모리 공급사를 공개하지 않습니다.',url})
// One job, one entry: every port and antenna carries data in and out.
const connection=[14,15,18,19,24,8,9,37]
// [name, description, shared part, materials, related drawings, companies]
const nodes={
 root:[title,'M4 Max의 CPU와 GPU가 36GB 통합 메모리를 공유하는 데스크톱 컴퓨터입니다. 아래쪽에서 공기를 빨아들여 뒷면으로 내보냅니다.',null,[],[],
  [maker('공식 확인','맥 스튜디오','2025년 M4 Max 기본 구성입니다. 개별 부품의 생산 업체는 별도 확인이 필요합니다.')]],
 L6:['연산과 저장','계산하고 기억하는 부분입니다. 성능과 원가의 대부분이 여기에 몰립니다.'],
 'L6-3':['M4 Max 칩','14코어 CPU, 32코어 GPU와 16코어 신경망 처리 장치를 한 조각에 담은 프로세서','studio-m4-max',['silicon'],['electronics-processor'],
  [maker('공식 확인','M4 Max 설계','Apple은 2세대 3나노 공정으로 만든다고 밝힙니다.',sources.m4max),
   {id:'co-2055fdad42',kind:'제조 예시',role:'2세대 3나노(N3E) 파운드리',note:'TechInsights가 같은 세대의 M4에서 N3E 공정을 확인했습니다. M4 Max를 분해한 자료는 확인하지 못했습니다.',url:sources.n3e}]],
 'L6-4':['통합 메모리 3개','CPU와 GPU가 함께 쓰는 36GB LPDDR5X. 프로세서와 한 패키지에 놓여 초당 410GB를 주고받음','dram-package',['silicon'],['semiconductor-socamm'],
  [dram('000660','https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260317000635'),dram('005930','https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260310002820')]],
 'L6-1':['SSD 모듈',parts[31].spec,'studio-'+parts[31].number,['silicon','copper'],['ai-nand'],[service(32)]],
 'L6-2':['로직 보드','프로세서와 저장 장치, 단자를 잇는 다층 기판','studio-'+parts[35].number,['copper','silicon'],['ai-pcb'],[service(36)]],
 L1:['전원과 냉각','교류 전기를 바꿔 넣고, 칩에서 나온 열을 밖으로 빼는 부분입니다.'],
 'L1-0':['전원 공급 장치','100~240V 교류를 직류로 바꿔 최대 480W를 계속 공급','studio-'+parts[3].number,['copper','silicon'],[],[service(4)]],
 'L1-6':['방열 모듈','칩의 열을 받아 얇은 핀으로 넓게 퍼뜨림. 팬이 그 사이로 바람을 보냄','heatsink',[['aluminum','애플 사양서에 적힌 방열 모듈의 몸체 소재']],[],
  [maker('공식 확인','방열 모듈 소재','사양서는 방열 모듈의 몸체를 재생 알루미늄으로 만든다고 적습니다. 핀과 받침의 소재, 생산 업체는 공개하지 않습니다.',sources.specs)]],
 'L1-7':['팬','바닥에서 빨아들인 공기를 방열 핀 사이로 보내 뒷면으로 내보냄','blower-fan',['copper'],[],[service(38)]],
 L7:['연결과 외장','밖과 이어지는 단자와 안테나, 내부를 감싸는 몸체입니다. 조립하고 보호하는 부품은 한 항목으로 묶었습니다.'],
 'L7-2':['단자와 안테나','화면, 저장 장치, 네트워크를 잇는 부분. 뒷면의 Thunderbolt 5 4개와 10Gb 이더넷, HDMI, USB-A, 앞면의 USB-C 2개와 SDXC 슬롯, 무선 안테나 3개','studio-connection',['metal','copper'],[],[service(...connection)]],
 'L7-1':['알루미늄 하우징','재생 알루미늄으로 만든 몸체. 뒷면의 구멍으로 더운 공기를 내보냄','metal-housing',[['aluminum','애플 사양서에 적힌 외장 소재']],[],[service(39)]],
 'L7-3':['그 밖의 부품','하단 덮개와 나사 패드, 내부 프레임, 커넥터 덮개 8개, 연결 케이블 5개, 버스 막대, 스피커, 전원 버튼과 전원 코드 포트, 동전형 전지','studio-other',['aluminum','copper','resin'],[],
  [maker('정비 자료','Apple 서비스 부품','공식 분해도에서 따로 주문할 수 있는 조립용 부품을 모았습니다. 생산 업체 미확인',sources.macparts)]]
}
// The number of a part in Apple's exploded view, and the entry that holds it.
export const keys={4:'L1-0',32:'L6-1',36:'L6-2',38:'L1-7',39:'L7-1',...Object.fromEntries(connection.map(no=>[no,'L7-2']))}
for(const {no} of parts)keys[no]??='L7-3'
keys[40]='L7-3' // the coin cell has no number of its own in the view
Object.assign(keys,{chip:'L6-3',memory:'L6-4',thermal:'L1-6'})
export default {
 id:'mac-studio',slug:'ai-mac-studio',category:'ai',group:'개인용 AI 컴퓨터',title,model,brand,sector:'AI 공급망',
 refs,nodes,geometry:()=>studio(keys),keywords:'애플 맥스튜디오 Mac Studio Apple M4 Max Mac16,9 MU963',
 facts:[['chip','통합 메모리',36,'GB','M4 Max 기본 구성입니다.'],['layers','SSD',512,'GB','M4 Max 기본 저장 용량입니다.']],
 examples:['Apple 2025년 수리 설명서의 분해도와 M4 Max 기본 구성에 따른 구조도입니다. 위치와 크기는 설명용이며 주문번호는 제조사를 뜻하지 않습니다.',
  '메모리 3개는 14코어 CPU 구성에 대한 보도를 따랐습니다. 패키지 안에서 놓인 자리는 공개되지 않아 설명용으로 그렸습니다.']
}
