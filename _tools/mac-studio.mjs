import {readFileSync} from 'node:fs'
import {studio} from './studio-geometry.mjs'
const source=JSON.parse(readFileSync(new URL('evidence/mac-studio.json',import.meta.url)))
const {title,model,manufacturer:brand,companyID:id,sources,parts,groups}=source
const refs=[['Apple · Mac Studio (2025) 제품 사양',sources.applekr],['Apple · Mac Studio 모델 식별',sources.apman6],
 ['Apple · Mac Studio (2025) 분해도 및 주문 가능 부품',sources.macparts],
 ['Apple · Mac Studio (2025) 수리 설명서',sources.repmackr],['Apple · 전지',sources.macbattery],['Apple · 고정 나사',sources.macscrews]]
const nodes={root:[title,'M4 Max의 CPU와 GPU가 36GB 통합 메모리를 공유하는 데스크톱 컴퓨터입니다. 아래쪽에서 공기를 빨아들여 뒷면으로 내보냅니다.',null,[],[],
 [{id,kind:'공식 확인',role:'맥 스튜디오',note:'2025년 M4 Max 기본 구성입니다. 개별 부품의 생산 업체는 별도 확인이 필요합니다.',url:sources.applekr}]]}
const groupSpecs=[
 '바닥의 흡기구와 고정 나사를 보호합니다.','교류 전원을 변환하고 주요 부품을 지지합니다.',
 '무선 신호를 주고받고 소리를 내며 전원을 끈 동안 시계를 유지합니다.',
 'USB-C 단자 두 개와 UHS-II SDXC 카드 슬롯을 전면에 연결합니다.',
 'Thunderbolt 5 단자 네 개와 10Gb 이더넷, 전원 연결부가 있습니다.',
 'HDMI와 USB-A 등 외부 연결 신호를 로직 보드로 전달합니다.',
 'M4 Max, 통합 메모리와 512GB 플래시 저장 장치가 데이터 처리와 저장을 맡습니다.',
 '팬이 방열판 사이로 공기를 보내고 알루미늄 하우징이 내부를 보호합니다.'
]
// Apple numbers identify orderable service parts, not the contract manufacturer.
const materials={
 1:['resin'],2:['resin'],3:['aluminum'],4:['copper','silicon'],7:['metal'],8:['copper'],9:['copper'],
 12:['polyimide','copper'],14:['copper'],15:['metal','copper'],18:['metal','copper'],19:['silicon','copper'],
 21:['polyimide','copper'],24:['copper','silicon'],27:['polyimide','copper'],28:['polyimide','copper'],
 30:['copper'],31:['polyester'],32:['silicon','copper'],33:['copper'],34:['copper'],36:['copper','silicon'],
 37:['copper'],38:['resin','copper'],39:['aluminum']
}
const related={32:['ai-nand'],36:['ai-pcb']}
const families={8:'antenna',9:'antenna',15:'usb-c-port',37:'antenna',38:'blower-fan'}
export const keys={}
for(const [i,g] of groups.entries()){
 nodes['L'+i]=[i===2?'안테나·스피커·전지':g.name,groupSpecs[i]]
 const nums=i===2?[...g.numbers,40]:g.numbers
 for(const [j,no] of nums.entries()){
  const key=keys[no]='L'+i+'-'+j
  if(no===40){nodes[key]=['동전형 전지','전원을 분리한 동안 내부 시계에 전력을 공급합니다.','studio-coin-cell'];continue}
  const {name,spec}=parts[no-1]
  const label=({18:'후면 Thunderbolt 포트',31:'SSD 모듈 필름 덮개',32:'SSD 모듈'})[no]||name
  nodes[key]=[label,spec,families[no]||'studio-'+String(parts[no-1].number).toLowerCase(),materials[no],related[no],[{id,kind:'정비 자료',role:'Apple 서비스 부품',note:'공식 분해도 '+no+'번 · 주문번호 '+parts[no-1].number+' · 생산 업체 미확인',url:sources.macparts}]]
 }
}
export default {
 id:'mac-studio',slug:'ai-mac-studio',category:'ai',group:'개인용 AI 컴퓨터',title,model,brand,sector:'AI 공급망',
 refs,nodes,geometry:()=>studio(keys),keywords:'애플 맥스튜디오 Mac Studio Apple M4 Max Mac16,9 MU963',
 facts:[['chip','통합 메모리',36,'GB','M4 Max 기본 구성입니다.'],['layers','SSD',512,'GB','M4 Max 기본 저장 용량입니다.']],
 examples:['Apple 2025년 수리 설명서의 분해도와 M4 Max 기본 구성에 따른 구조도입니다. 위치와 크기는 설명용이며 주문번호는 제조사를 뜻하지 않습니다.']
}
