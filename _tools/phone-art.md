# 스마트폰 모델별 도면

`electronics-phone`의 `model` 값이 정비 자료, 도면, 사양과 제조사 선택을 연결한다. 예를 들어 `explore.html#sage/electronics-phone/L1-2?model=iphone-16-pro`는 아이폰 16 Pro의 L자형 배터리를 연다. 모델을 지정하지 않으면 이 탭에서 마지막으로 선택한 모델을 사용한다. 선택 이력이 없으면 등록 순서상 첫 기종인 갤럭시 S26으로 시작한다.

## 배치 기준

후면 기준으로 카메라가 왼쪽 위, USB-C가 아래다. x는 오른쪽, y는 아래쪽, z는 디스플레이에서 후면으로 증가한다. 본체 폭·높이·두께는 공식 사양을 사용한다. 내부 부품의 윤곽과 중심 위치는 수리 도면과 사진을 본체 크기에 맞춰 추정했다. 분해 시 가려진 부분을 드러내기 위해 부품 사이 거리를 넓혔다. 코일의 감은 수, 나사 규격, 세부 배선은 단순화했다. 국가별 안테나, SIM 트레이 차이는 모두 재현하지 않았다. 실측이나 수리 지시용으로 사용할 수 없다.

| 모델 ID | 본체 mm | 도면에서 확인할 특징 | 정비 자료 |
| --- | --- | --- | --- |
| `iphone-16` | 71.6 × 147.6 × 7.8 | 세로 듀얼 카메라, 직사각형 셀, 오른쪽 세로형 탭틱 엔진 | [Apple 120648](https://support.apple.com/en-gb/120648) |
| `iphone-16-plus` | 77.8 × 160.9 × 7.8 | 긴 직사각형 셀, 카메라와 상단 차폐판 사이의 간격, 하단 스피커 폭 | [Apple 120665](https://support.apple.com/en-us/120665) |
| `iphone-16-pro` | 71.5 × 149.6 × 8.25 | 트리플 카메라, 라이다, 금속 L자형 셀, 짧은 기판과 가로형 탭틱 엔진 | [Apple 120805](https://support.apple.com/ko-kr/120805) |
| `iphone-18-pro` | 71.9 × 150.0 × 8.75 | 카메라 부분까지 한 덩어리인 알루미늄 본체, 뒷면 유리와 그 안의 창, 냉각판을 겸한 배터리 받침, 왼쪽으로 팔이 뻗은 두 겹 기판 | [Apple 127390](https://support.apple.com/en-us/127390) |
| `galaxy-s26` | 71.7 × 149.6 × 7.2 | 받침 위의 일렬 카메라 세 개, 화면으로 가는 검은 케이블과 두 갈래로 갈라지는 검은 케이블, 주황색 케이블, 왼쪽 하단 스피커 | [삼성 SM-S942B](https://www.samsung.com/uk/support/model/SM-S942BZKDEUB/) |
| `galaxy-s26-ultra` | 78.1 × 163.6 × 7.9 | 높은 받침 위의 카메라 세 개와 따로 놓인 3배 망원, 왼쪽의 주황색 케이블과 넓은 검은 케이블 두 개, 배터리 밑의 베이퍼 챔버, 오른쪽 S펜 수납부 | [삼성 SM-S948B](https://www.samsung.com/uk/support/model/SM-S948BZKDEUB/) |
| `galaxy-s25` | 70.5 × 146.9 × 7.2 | 일렬 카메라 세 개, 배터리 위 검은 케이블 두 개, 오른쪽 하단 충전 기판 | [삼성 SM-S931B](https://www.samsung.com/uk/support/model/SM-S931BZKDEUB/) |
| `galaxy-s25-plus` | 75.8 × 158.4 × 7.3 | 더 긴 배터리와 리본 케이블, 오른쪽 안테나 배선과 넓은 하단 기판 | [삼성 SM-S936B](https://www.samsung.com/uk/support/model/SM-S936BZKDEUB/) |
| `galaxy-s25-ultra` | 77.6 × 162.8 × 8.2 | 가로로 긴 5배 망원부와 별도 3배 카메라, 오른쪽 S펜 수납부, 왼쪽 충전 기판 | [삼성 SM-S938B](https://www.samsung.com/uk/support/model/SM-S938BZKDEUB/) |
| `iphone-duo` | 164.6 × 117.8 × 5.2 | 왼쪽 L자형 셀과 로직보드, 오른쪽 계단형 대형 셀과 하단 USB-C | [Apple 127676](https://support.apple.com/en-gb/127676) |
| `galaxy-z-flip8` | 75.4 × 166.9 × 6.1 | 가로 힌지, 위쪽 커버 화면과 카메라, 아래쪽 큰 배터리 | [삼성 SM-F776B](https://www.samsung.com/uk/support/model/SM-F776BZKGEUB/) |
| `galaxy-z-fold8` | 161.4 × 123.9 × 4.5 | 왼쪽 세로형 듀얼 카메라와 충전 기판, 오른쪽 외부 화면과 보조 기판 | [삼성 SM-F971B](https://www.samsung.com/uk/support/model/SM-F971BLVBEUB/) |

원본 사진이나 영상을 사이트에 포함하지 않는다.

## S25 세 기종과 아이폰 16 세 기종

`phones-earlier.js`에서 여섯 기종의 속을 그린다. 2026-12-29에 정비 사진에서 다시 쟀다. 그전에는 한 밑그림을 함께 써서 금색 바닥판, 검은 화면 뒷면, 옆면 구멍의 자리가 실물과 달랐다.

- **S25 3종**: 각 기종의 Repair Guide 2.0을 썼다. 분해도와 부품표(45~47쪽), 뒷면(75쪽), 기판(118, 121, 123쪽), 케이블이 꽂힌 상태(126, 129, 131쪽), 화면 뒷면(153, 159, 161쪽), 무선충전 시트(168, 174, 178쪽), 배터리를 들어낸 바닥(174~175, 181, 184~185쪽)이다. 판매 제품은 [VRM24의 S25](https://vrm24.com/instructions/how-to-disassemble-samsung-galaxy-s25-sm-s931)와 [S25 Ultra](https://vrm24.com/instructions/how-to-disassemble-samsung-galaxy-s25-ultra-sm-s938) 분해 사진으로 대조했다. 넓은 케이블 두 개 가운데 하나는 화면으로, 하나는 충전 기판으로 간다. 부품표에 「Screen to Main Board」로 나온다.
- **아이폰 16 3종**: 겉모습은 애플의 [치수 도면](https://developer.apple.com/accessories/dimensional-drawings/)을 따랐다. 카메라가 튀어나온 높이도 공식 수치다. 속은 애플의 부품별 정비 사진([16](https://support.apple.com/en-us/120648), [16 Plus](https://support.apple.com/en-us/120665), [16 Pro](https://support.apple.com/en-us/120805))을 본체 크기로 펴서 읽고, [iFixit 16·Plus](https://www.ifixit.com/News/100352/we-hot-wired-the-iphone-16)와 [16 Pro](https://www.ifixit.com/News/100693/more-modular-than-ever-before-iphone-16-pro-and-pro-max-teardown)의 CT 영상으로 코일과 자석을 확인했다.
- **추정한 곳**: 아이폰 16 Plus의 코일 폭과 기판 아래쪽 끝, S25 Ultra의 코일 안쪽 지름. 속의 높이 배분은 여섯 기종 모두 설명용이다.
- **그리지 않은 것**: 갤럭시 하단 스피커를 감싼 검은 틀, 미국 모델에만 있는 갤럭시의 주황색 안테나 배선, 본체 옆면의 배선과 스프링.

## 2026년 기종 세 개

`phones-2026.js`에서 갤럭시 S26의 화면 뒷면, 바닥, 기판과 케이블, 하단 충전부, 카메라, 무선충전 시트와 아이폰 18 Pro 전체를 그린다. S26의 유리, 옆면 틀, 배터리 몸체는 S25와 같은 코드를 쓰고 구멍과 절연선의 자리만 따로 준다. 오목한 윤곽과 뚫린 구멍은 같은 파일의 `plate`가 고정 그림과 회전 모형을 함께 만든다. 자리는 정비 사진 위에 본체 크기의 5mm 모눈을 얹어 읽었다. 화면 쪽에서 찍은 애플 사진은 좌우를 바꿔 읽었다.

- **갤럭시 S26**: SM-S942X 수리 가이드 1.0(2026-03-06)의 45, 46, 57, 74, 84, 92, 115, 127~129, 145, 158, 161, 162쪽을 썼다. 분해도와 부품표, 무선충전 시트, 케이블이 꽂힌 상태와 뺀 상태, 기판의 양면, 화면 뒷면, 배터리를 들어낸 바닥이 나온다. 카메라 받침과 플래시, 옆 버튼은 [삼성 뉴스룸](https://news.samsung.com/kr/%ec%82%bc%ec%84%b1%ec%a0%84%ec%9e%90-3%ec%84%b8%eb%8c%80-ai%ed%8f%b0-%ea%b0%a4%eb%9f%ad%ec%8b%9c-s26-%ec%8b%9c%eb%a6%ac%ec%a6%88-%ea%b3%b5%ea%b0%9c)의 공개 사진에서 쟀다. 왼쪽 검은 케이블(UB)은 화면으로, 두 갈래로 갈라지는 오른쪽 케이블(USB, SUB)과 주황색 케이블은 충전 기판으로 간다.
- **갤럭시 S26 울트라**: SM-S948X 수리 가이드 1.0(2026-03-06)의 45, 46, 60, 76, 86, 131, 133, 136, 140, 155, 171, 175쪽을 썼다. 분해도와 부품표, 뒷면, 무선충전 시트, 케이블을 꽂은 상태와 뺀 상태, 기판과 배터리, 배터리를 들어낸 바닥, 화면 뒷면과 틀의 화면 쪽이 나온다. 모두 정면 사진이라 테두리에 맞춰 편 뒤 1mm 모눈으로 읽었다. 오른쪽 검은 케이블(UB)은 화면으로, 두 갈래로 갈라지는 왼쪽 케이블(SUB, USB)과 주황색 케이블은 충전 기판으로 간다. 버튼, 로고, 렌즈의 자리와 색은 삼성 뉴스룸의 스카이 블루 사진에서, 카메라 받침과 렌즈가 튀어나온 높이는 [제품 페이지](https://www.samsung.com/sec/smartphones/galaxy-s26-ultra/)의 옆모습 사진에서 쟀다. 아래쪽 유심, 마이크, 스피커의 자리는 속 부품의 자리에 맞춘 추정이고, 무선충전 코일의 안쪽 지름은 사진에 보이지 않아 S25 울트라와 같게 두었다.
- **아이폰 18 Pro**: 애플의 [분해도와 내부 사진](https://support.apple.com/en-us/127390), [뒷면 유리](https://support.apple.com/en-us/127397), [배터리](https://support.apple.com/en-us/127398), [카메라](https://support.apple.com/en-us/127399), [상단 스피커](https://support.apple.com/en-us/127401), 하단 스피커와 탭틱 엔진, 로직 보드 정비 사진과 [iFixit의 분해와 CT 촬영](https://www.ifixit.com/News/119329/inside-the-tiny-unfixable-eye-iphone-18-pro-and-pro-max-teardown)을 대조했다. 조립 순서는 [본체 교체 지침](https://support.apple.com/en-us/127413)을 따랐다. 배터리와 기판은 iFixit이 분해한 미국 eSIM 모델(4,288 mAh)이 기준이다. 유심 칸이 있는 모델은 [4,056 mAh](https://www.macrumors.com/2026/09/10/iphone-18-pro-max-battery-capacities-ram/)로 배터리가 작다. 배터리 받침은 애플의 정비 부품 구성에 따라 배터리와 함께 고른다.
- 아이폰 18 Pro는 본체가 속을 가리므로 반분해에서 뒷면 유리와 본체를 함께 투명하게 한다. 이때 본체 안쪽의 검은 시트는 그리지 않는다. 배터리로 잘못 보이기 때문이다.
- **그리는 순서**: S26 울트라와 S25 울트라는 충전부로 가는 좁은 케이블이 5배 망원 카메라 위로 지난다. 고정 그림에서 배터리 단자와 이 케이블(`over`)은 카메라 다음에, S펜 수납부(`silo`)는 기판 다음에 그린다.
- **그리지 않은 것**: 갤럭시 S26과 S26 울트라의 하단 스피커를 감싸 충전 기판을 덮는 검은 틀, 본체를 조이는 나사, 유심 받침. 아이폰의 유심 칸, 본체 옆면의 배선과 스프링.
- 카메라가 튀어나온 높이는 세 기종 모두 공식 수치가 없다. 갤럭시 S26은 카메라까지 10.44mm라는 출시 전 [보도](https://www.gsmarena.com/samsung_reportedly_tweaked_the_galaxy_s26s_dimensions-news-70226.php), 아이폰 18 Pro는 출시 전 Pro Max 모형을 잰 [보도](https://www.macrumors.com/2026/04/23/iphone-18-pro-max-dummies-thicker-camera-plateau/)에 맞춘 추정이다. 속의 높이 배분도 설명용이다.
- `node _tools/phone-plan.mjs <모델> <결과.png> L0-0`은 뒷면에서 수직으로 내려다본 그림을 1mm당 14화소로 만든다. 같은 크기로 줄인 정비 사진 옆에 놓고 **부품마다** 대조한다. 가려진 부품은 덮는 부품의 키를 빼고 다시 만든다. `front`를 붙이면 화면 쪽에서 본다.

## 색

부품의 「제조사 예시」는 모든 기종이 한 목록을 함께 쓴다. 갤럭시의 OLED 패널만 삼성디스플레이를 먼저 보인다(`item-catalog.js`의 `firstExample`). 순서만 정한 것이고 납품 관계를 뜻하지 않는다.

기본 색은 제조사가 파는 색 가운데 밝은 색으로 한다(2026-12-29 사용자 결정). 갤럭시 S26과 S26 울트라는 스카이 블루, 아이폰 18 Pro는 실버, 갤럭시 S25+는 실버 쉐도우다. 색값은 제품 사진에 맞춘 근사치다.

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
2. `assets/sage/desk/phone-geometry.js`의 `layouts` 또는 `foldables.js`의 `foldables`에 밝은 기본 색과 치수와 주요 위치를 mm로 입력한다. 고정 SVG와 회전용 메시가 같은 좌표와 분해 변위를 사용한다. 반분해는 완조립 위치에 후면 덮개 불투명도 0.5를 적용한다. 프레임의 가까운 쪽 모서리를 내부 모듈보다 나중에 그려 옆면을 가린다.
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
