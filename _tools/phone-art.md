# 스마트폰 모델별 도면

`electronics-phone`의 `model` 값이 정비 자료, 도면, 사양과 제조사 선택을 연결한다. 예를 들어 `explore.html#sage/electronics-phone/L1-2?model=iphone-16-pro`는 아이폰 16 Pro의 L자형 배터리를 연다. 모델을 지정하지 않으면 이 탭에서 마지막으로 선택한 모델을 사용한다. 선택 이력이 없으면 등록 순서상 첫 기종인 갤럭시 S25로 시작한다.

## 배치 기준

후면 기준으로 카메라가 왼쪽 위, USB-C가 아래다. x는 오른쪽, y는 아래쪽, z는 디스플레이에서 후면으로 증가한다. 본체 폭·높이·두께는 공식 사양을 사용한다. 내부 부품의 윤곽과 중심 위치는 수리 도면과 사진을 본체 크기에 맞춰 추정했다. 분해 시 가려진 부분을 드러내기 위해 부품 사이 거리를 넓혔다. 코일의 감은 수, 나사 규격, 세부 배선은 단순화했다. 국가별 안테나, SIM 트레이 차이는 모두 재현하지 않았다. 실측이나 수리 지시용으로 사용할 수 없다.

| 모델 ID | 본체 mm | 도면에서 확인할 특징 | 정비 자료 |
| --- | --- | --- | --- |
| `iphone-16` | 71.6 × 147.6 × 7.8 | 세로 듀얼 카메라, 직사각형 셀, 오른쪽 세로형 탭틱 엔진 | [Apple 120648](https://support.apple.com/en-gb/120648) |
| `iphone-16-plus` | 77.8 × 160.9 × 7.8 | 긴 직사각형 셀, 카메라와 상단 차폐판 사이의 간격, 하단 스피커 폭 | [Apple 120665](https://support.apple.com/en-us/120665) |
| `iphone-16-pro` | 71.5 × 149.6 × 8.25 | 트리플 카메라, 라이다, 금속 L자형 셀, 짧은 기판과 가로형 탭틱 엔진 | [Apple 120805](https://support.apple.com/ko-kr/120805) |
| `galaxy-s25` | 70.5 × 146.9 × 7.2 | 일렬 카메라 세 개, 배터리 위 검은 케이블 두 개, 오른쪽 하단 충전 기판 | [삼성 SM-S931B](https://www.samsung.com/uk/support/model/SM-S931BZKDEUB/) |
| `galaxy-s25-plus` | 75.8 × 158.4 × 7.3 | 더 긴 배터리와 리본 케이블, 오른쪽 안테나 배선과 넓은 하단 기판 | [삼성 SM-S936B](https://www.samsung.com/uk/support/model/SM-S936BZKDEUB/) |
| `galaxy-s25-ultra` | 77.6 × 162.8 × 8.2 | 가로로 긴 5배 망원부와 별도 3배 카메라, 오른쪽 S펜 수납부, 왼쪽 충전 기판 | [삼성 SM-S938B](https://www.samsung.com/uk/support/model/SM-S938BZKDEUB/) |
| `iphone-duo` | 164.6 × 117.8 × 5.2 | 왼쪽 L자형 셀과 로직보드, 오른쪽 계단형 대형 셀과 하단 USB-C | [Apple 127676](https://support.apple.com/en-gb/127676) |
| `galaxy-z-flip8` | 75.4 × 166.9 × 6.1 | 가로 힌지, 위쪽 커버 화면과 카메라, 아래쪽 큰 배터리 | [삼성 SM-F776B](https://www.samsung.com/uk/support/model/SM-F776BZKGEUB/) |
| `galaxy-z-fold8` | 161.4 × 123.9 × 4.5 | 왼쪽 세로형 듀얼 카메라와 충전 기판, 오른쪽 외부 화면과 보조 기판 | [삼성 SM-F971B](https://www.samsung.com/uk/support/model/SM-F971BLVBEUB/) |

삼성 S25 3종은 각 기종의 Repair Guide 2.0 45~47쪽 분해도·부품표, 86쪽 코일과 95쪽 기판 사진을 우선했다. 제조사 도면에 보이지 않는 부분은 다음 자료로 대조했다. 원본 사진이나 영상을 사이트에 포함하지 않는다.

- [iFixit 아이폰 16·Plus](https://www.ifixit.com/News/100352/we-hot-wired-the-iphone-16)의 두 모델 병렬 스캔과 회전 영상, [16 Pro](https://www.ifixit.com/News/100693/more-modular-than-ever-before-iphone-16-pro-and-pro-max-teardown)의 Lumafield CT 영상에서 배터리 형태, 탭틱 엔진 방향과 맥세이프 자석의 위치를 확인했다. 16 Pro Max의 검은 배터리와 16 Pro의 금속 배터리를 구분했다.
- [VRM24 S25](https://vrm24.com/instructions/how-to-disassemble-samsung-galaxy-s25-sm-s931) 4·9단계와 [S25 Ultra](https://vrm24.com/instructions/how-to-disassemble-samsung-galaxy-s25-ultra-sm-s938) 5·10단계 사진으로 코일 아래의 배선과 망원부 방향을 확인했다.
- 유튜브 직접 재생이 차단되어 SamMobile에 공개된 [PBKreviews의 S25+ 분해 장면](https://www.sammobile.com/news/galaxy-s25-teardown-video-shows-easier-repair/)과 [JerryRigEverything의 울트라 카메라 링 분리 장면](https://www.sammobile.com/news/galaxy-s25-ultra-camera-rings-fake-teardown-video/)으로 케이블 경로와 렌즈 바깥쪽 링을 확인했다.

## 폴더블 세 기종

`foldables.js`에서 모델별 치수와 셀 윤곽, 케이블, 충전 단자, 힌지, 외부 화면, 카메라 위치를 정의한다. 바깥쪽에서 펼쳐 본 좌표를 사용한다. 외관과 반분해는 펼친 상태로 시작하며 외부 커버 화면은 꺼진 상태다. 기존 탐색과 즐겨찾기 경로를 유지하기 위해 프레임과 힌지는 `L0-1`로, 후면과 바깥 화면은 `L0-0`으로, 두 셀은 `L1-2`로 함께 선택한다.

- [아이폰 듀오 국내 사양](https://www.apple.com/kr/iphone-duo/specs/)과 [Apple 내부 사진](https://support.apple.com/en-gb/127676), [iFixit 분해](https://www.ifixit.com/News/119895/iphone-duo-teardown)를 대조했다. 후면 유리와 커버 화면을 분리한 서로 다른 사진을 세로 힌지를 기준으로 맞췄다. 후면과 힌지는 스타 화이트로 표현했다.
- [갤럭시 Z 플립8 국내 사양](https://www.samsung.com/sec/smartphones/galaxy-z-flip8/specs/)과 SM-F776X 수리 가이드 1.0의 46·91·98·113·185·202쪽을 참고했다. 위쪽 카메라 두 개의 크기, 상단 보드와 배터리, 아래쪽 단자와 리본을 대조했다. 선택한 색은 핑크다.
- [갤럭시 Z 폴드8 국내 사양](https://www.samsung.com/sec/smartphones/galaxy-z-fold8/specs/)과 SM-F971X 수리 가이드 1.1의 104·121·129·137·145쪽에서 앞뒤 카메라, 배터리 옆 기판과 무선충전 코일 둘레의 케이블 위치를 확인했다. 일반형의 라벤더를 선택했다. 표면 색은 제품 사진과 대조한 근사값이다.

### 접기와 펼치기

- 고정 상태에서 듀오와 폴드는 좌우, 플립은 위아래로 본체를 끈다. 대각선으로도 끌 수 있다. 반대로 끌면 다시 열린다. 중간에서 손을 떼면 각도가 유지되고 양 끝 9도 이내에서는 끝점에 맞춘다. 원래 크기와 방향으로 초기화하면 완전히 펼친다.
- 도면에 키보드 포커스를 두고 기본 배율에서 왼쪽, 오른쪽 키로 접거나 편다. 플립에서는 위, 아래 키를 쓴다. 한 번에 15도씩 바뀌고 0 또는 Home으로 초기화한다. 두 손가락은 확대·축소에 사용한다. 회전에서는 접힌 모양을 유지하고 카메라만 돌린다. 분해도와 단일 부품에서는 접기가 꺼진다.
- `hinge.js`는 안쪽 화면을 기준으로 듀오·폴드의 너비, 플립의 높이를 반으로 나눈다. 양쪽 메시가 부품 ID를 유지한 채 접힘각의 절반씩 반대로 회전한다. 외부 힌지 덮개는 두 프레임 사이를 호로 잇는다. 0도는 완전히 펼친 상태, 180도는 닫힌 상태다. 0.48mm의 화면 사이 간격은 겹침을 피하기 위한 도면 값이다. 실제 다축 힌지의 궤적과 디스플레이의 굽힘 반경은 단순화했다.
- 로컬 서버에서 `node _tools/check_hinges.cjs http://127.0.0.1:4458/`를 실행하면 Chromium에서 터치 및 마우스 조작으로 기종별 중간 각도, 닫기, 펼치기, 분해, 회전과 초기화를 확인한다. WebGL이 필요하다.

## 모델 추가 및 검증

1. `evidence/phones.json`에 고정 ID, 사양 출처와 별도의 `layout` 수리 자료를 등록한다. `family_model.layout_url`은 이 정비 자료의 주소다. 같은 기종의 출처만 정보 카드에 노출한다.
2. `assets/sage/desk/phone-geometry.js`의 `layouts` 또는 `foldables.js`의 `foldables`에 치수와 주요 위치를 mm로 입력한다. 고정 SVG와 회전용 메시가 같은 좌표와 분해 변위를 사용한다. 반분해는 완조립 위치에 후면 덮개 불투명도 0.5를 적용한다. 프레임의 가까운 쪽 모서리를 내부 모듈보다 나중에 그려 옆면을 가린다.
3. `L0-0` 후면 커버와 코일, `L0-1` 프레임, `L1-0` 메인보드, `L1-1` 카메라, `L1-2` 배터리, `L1-3` 충전부, `L2-0` OLED, `L2-1` 유리의 기존 탐색 키를 유지한다. 여러 위치에서 그린 한 부품은 동일 키로 선택된다. 하위 부품 및 관련 기업 데이터는 제품군 단위이므로 모델별 공급 관계는 별도 근거가 있어야 한다.
4. `_tools/check_phones.mjs`의 치수·카메라 수와 `_tools/check_poc.mjs`의 모델 수를 갱신한 뒤 저장소 루트에서 아래 명령으로 생성하고 검증한다. 미리보기에는 Playwright와 Chromium이 필요하다.

```sh
node _tools/evidence/build.mjs
node _tools/phone-thumbs.mjs
node _tools/check_phones.mjs
node _tools/phone-thumbs.mjs --check
python3 _tools/check_pages.py .
```

로컬 HTTP 서버에서 [목록 전환 검사](product-entry.md)를 실행한다. 기종 전환, 제조사로 복귀, 부품 URL 새로고침, 회전 도중 제품 교체, 재잠금 후 외관 복원을 대조한다.
