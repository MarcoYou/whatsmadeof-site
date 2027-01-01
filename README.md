# WhatsMadeOf

제품을 층과 부품, 소재로 나눠 보여 주는 구조도 사이트입니다.

운영 화면을 수정할 때는 이 저장소의 최신 `main`에서 시작합니다.
[Sage 부품 탐색과 배포](#sage-부품-탐색과-배포)에서 화면 경로를,
[부품 도면 다시 만들기](#부품-도면-다시-만들기)에서 도면 생성 기준을 확인합니다.
별도 원본 저장소의 `site/`에는 이전 탐색 시안도 들어 있습니다.

[마우스·터치 조작 검수 기록](_tools/interaction-review.md)에 화면별 재현 순서와 자동 검사 명령을 정리했습니다.

## 폴더와 공개 주소

| 경로 | 용도 |
| --- | --- |
| `index.html`, `explore.html`, `globe.html`, `compare.html` | 첫 화면, 탐색, 지구본, 비교 |
| `chip.html`, `memory-process.html`, `404.html` | 구조도 뷰어, 메모리 공정, 오류 안내 |
| `products/<업종>/` | 업종별 제품과 공정 페이지 |
| `redirects/` | 이전 주소로 들어온 방문자를 연결하는 페이지 |
| `assets/` | 스크립트, 스타일, 그림과 데이터 |
| `vendor/` | three.js(MIT) 등 외부 라이브러리 |
| `_tools/` | 다음 내보내기용 정리 도구. 빌드 결과에서 제외 |

GitHub Pages에서 브랜치 루트를 Jekyll로 빌드합니다. 예를 들어
`products/ai/ai-gpu.html`은 머리말의 `permalink`에 따라 기존 주소인
`ai-gpu.html`로 나옵니다. 링크와 이미지 경로도 이 주소를 기준으로 합니다.
`.nojekyll`을 추가하면 이 변환이 꺼집니다.

로컬에서는 저장소 루트에서 `jekyll serve --safe`로 확인합니다.
정적 서버를 쓸 때는 `jekyll build --safe`로 만든 `_site/`를 엽니다.

## 다음 내보내기

먼저 최신 공개본을 별도 작업 폴더에 복사합니다. 아래 절차에서 만든 `organized/`와 비교한 뒤
의도한 변경만 작업 폴더에 병합합니다. `organized/`로 공개본 전체를 교체하면
내보내기에 없는 제품과 Sage 화면이 사라질 수 있습니다.

콘텐츠는 원본에서 고쳐 내보냅니다. HTML이 최상위에 모여 있고
`.nojekyll`이 들어 있는 공개용 내보내기 폴더를 준비합니다.
저장소 루트에서 Python 3.9 이상으로 다음 명령을 실행합니다.

```sh
python3 _tools/organize.py ../flat-export ../organized
jekyll build --safe --source ../organized --destination ../preview
diff -qr -x .nojekyll -x .git -x README.md ../flat-export ../preview
```

이 비교는 정리 전후의 내보내기 결과만 확인합니다. 병합 후 시작 화면, 기존 제품과
리디렉션, `assets/sage/`의 `desk/`, `models/`, `supply/`, 산업 연결, 전경과 시세 자료가
유지되는지 확인합니다. `.nojekyll`은 병합에서 제외합니다.
새 공통 화면이나 이전 주소는 도구의 `ROOT` 또는
`REDIRECTS`에 추가합니다. 일반 제품 파일은 첫 번째 하이픈 앞의 업종명으로
분류하고 `fuel-cell`은 한 업종으로 묶습니다.

## Sage 부품 탐색과 배포

운영 주소는 [WhatsMadeOf](https://marcoyou.github.io/whatsmadeof-site/)다. 공개 저장소의 main 브랜치 루트를 GitHub Pages가 빌드한다. 원본 자료와 검사 로그는 올리지 않는다.

- 시작 화면은 `explore.html#sage/starship`이다. 제품 탐색은 `explore.html#sage/starship/catalog`에서 연다.
- POC에서는 전기차, 스타십, DGX 스파크, 맥 스튜디오, LNG 운반선, 스마트폰 여섯 제품군을 먼저 보여 준다. 오른쪽 위에서 리스트와 카드를 전환한다. 그림이나 이름은 상세로 바로 연결하고 아래의 선택기에서는 모델 또는 유형을 고른다.
- 상단 뒤로가기와 브라우저 뒤로가기는 한 단계씩 이동한다. 상세에서 제품 탐색 메뉴를 누르면 마지막 목록의 검색어, 필터, 보기 방식, 스크롤과 선택 위치로 돌아간다. 제품 탐색에서 들어온 이력이 없으면 새 목록을 연다.
- [POC 범위와 모델 등록](_tools/product-entry.md)에서 대표 도면과 하위 도면을 확인한다. 168개 원본을 보존하고 일반 탐색은 38개 도면으로 제한한다. 대상 외 도면 주소는 제품 탐색으로 연결한다.
- DGX 스파크에서 `explore.html#sage/ai-dgx-spark/L5-4`를 열고 **LPDDR5X 내부 보기**를 누르면 SOCAMM2의 적층 예시가 열린다. 오른쪽 경로의 **LPDDR5X 메모리**를 누르면 처음 선택한 부품으로 돌아온다. 예시의 칩 수와 공급사는 예시 제품에만 해당한다. RDIMM, CoWoS, SSD의 메모리에도 내부 도면을 연결했다. 연결과 역할은 [분류 및 위계 데이터](_tools/hierarchy/README.md)에서 관리하고 `node _tools/check_structures.mjs .`로 확인한다.
- 제품 탐색의 **품목 유형**에서 대표 역할과 추가 역할을 모두 찾을 수 있다. 오른쪽 계층의 레이어 표시가 있는 부품에서 상세 구조와 비교 예시를 연다. 구성 부품 위의 한 줄 경로에서 제품명은 전체 도면, 부품명은 해당 위치로 연결된다. **…**에서 이전 단계와 다른 참조 위치를 선택한다. 출처가 여러 개인 도면을 바로 열면 **참조 도면**에서 출처를 고른다. 같은 부품군과 같은 소재 분류는 별도 목록으로 조회한다.
- 화면 폭이 979px 이하이면 아래로 스크롤할 때 하단 메뉴가 아래 중앙으로 모여 긴 유리 막대로 접힌다. SVG 배경 필터를 지원하는 브라우저에서는 막대 아래가 살짝 굴절된다. 그 외에는 반투명 표시와 지원되는 흐림 효과를 사용한다. 위로 스크롤하거나 막대를 탭하면 다시 열린다. 키보드로는 막대에 초점을 두고 `Enter` 또는 `Space`를 누른다. 동작 줄이기 설정에서는 애니메이션을 생략한다.
- 전기차는 모델 이름 옆의 화살표로 바꾼다. 모델 Y와 아이오닉 5 모두 고정된 반분해 상태로 시작한다. 각 제품의 즐겨찾기와 방문 기록은 서로 독립적이다. 왼쪽 제조사 버튼으로 완성차 업체를 바꿀 수 있다. 전체 제품은 기본 메뉴의 제품 탐색에서 연다.
- 기아와 KG모빌리티는 [공통 전기차 구동 플랫폼](explore.html#sage/automotive-platform?maker=000270)을 사용한다. 회사 이름 아래 **공통 도면 · 조립 근거**에서 해당 업체의 공시를 확인한다. 특정 업체나 차종의 전용 설계도, 개별 공급 계약을 의미하지 않는다. 업체를 바꿔도 같은 도면의 즐겨찾기는 공유된다.
- [아이오닉 5](explore.html#sage/automotive-hyundai-ioniq5)는 2027년형 롱레인지 사륜구동 구조도다. 모든 조각을 밀리미터로 적은 `_tools/ioniq5-geometry.mjs`에서 입체 모형과 인쇄 도면을 함께 만든다. 설명과 출처는 `_tools/ioniq5.mjs`에 있다. `node _tools/build-product.mjs hyundai-ioniq5`로 다시 만들고, 좌표의 근거와 어림한 곳은 [자동차 도면 관리](_tools/vehicle-art.md)에 적는다.
- 모델 S는 생산이 끝나 탐색에서 뺐다. 원본 도면과 자료는 보관하며, 저장해 둔 모델 S 주소는 부품 번호가 같은 모델 Y로 이어진다.
- 보관한 모델 S를 다시 만들 때는 `node _tools/build-solids.mjs automotive-tesla-model-s` 실행 후 Playwright와 Chromium이 설치된 환경에서 `node _tools/project-sedan.mjs`를 실행한다. 이 과정은 두 차량의 선택 메뉴 미리보기도 갱신한다.
- [지구 궤도](explore.html#sage/starship/scenes/orbit) 전경에서 스타링크 위성 그림이나 목록을 누르면 [스타링크 통신 위성](explore.html#sage/space-starlink)이 열린다. **분해 보기**로 5개 계통을 분리한다. [위상 배열 안테나](explore.html#sage/space-starlink/L3-1)처럼 세부 부품 17개에 각각 고유 주소가 있다.
- 새로 연 제품은 **고정 · 반분해** 상태로 전체 제품 정보를 표시한다. 부품을 직접 지정한 주소는 해당 부품을 연다. 뒤로·앞으로 이동하면 그 방문에서 보고 있던 상태를 복원한다. 공정은 순서도 전체를 연다.
- 제품 167종의 우상단 레이어 아이콘은 현재 상태를 표시한다. 누를 때마다 **외관(검정) → 반분해(왼쪽 절반 검정) → 분해(흰색) → 외관** 순으로 바뀐다. 마우스를 올리거나 화면 읽기 도구로 확인하면 현재 상태와 다음 동작이 함께 안내된다. 반분해는 완조립 위치에서 외장만 50% 투명하게 표시한다. 스타십은 이 상태에서 우주선과 부스터를 나란히 보여 준다. [등록 방법과 인수 조건](_tools/product-entry.md)을 함께 확인한다.
- 제품은 **고정** 상태로 열린다. 우상단의 자물쇠를 누르면 도면을 그대로 둔 채 버튼 왼쪽에 방향 선택이 나타난다. 도면을 끌거나 방향키를 누르거나 **앞**, **뒤**, **왼쪽**, **오른쪽**, **위**, **아래**를 고르면 입체 모델이 열린다. 직접 회전하면 **자유**로 표시된다. 다시 잠그거나 **기본**을 선택하면 현재 부품과 조립 단계, 확대 비율을 유지하며 원본 도면으로 돌아간다. 다시 잠그면 방향 선택도 사라진다. 제조 공정 순서도에는 회전 기능이 없다.
- 고정 상태에서 위아래로 쓸면 페이지를 스크롤한다. 회전 중에는 그림 바깥을 쓴다. 두 손가락이나 키보드의 `+`, `-`로 확대·축소하고 회전 모드에서 방향키로 15도씩 돌린다. 초기화 버튼 또는 `Home`, `0`으로 처음 크기와 각도를 복원한다.
- 모바일과 데스크톱에서 방향 선택, 회전, 레이어 버튼은 상단 한 줄에 놓인다. 도면 영역은 회전 중에도 같은 크기를 유지한다. 로컬 서버에서 Playwright로 `node _tools/check_orbit_layout.cjs http://127.0.0.1:8000/ webkit`을 실행해 버튼 간격과 캔버스 위치, DGX 스파크를 다시 잠근 뒤 원본 도면과 배율이 복원되는지 확인한다. 마지막 인수로 `chromium`도 지원한다.
- `node _tools/build-solids.mjs`로 신뢰할 수 있는 원본 제품 도면에서 부품별 입체 형상을 생성한다. 특정 제품만 생성할 때는 제품 슬러그를 인수로 준다. `node _tools/check_solids.mjs`로 전 제품의 부품 키와 입체 형상을 확인한다. Node.js 24에서 검증했다. 입체 화면은 분해 위치와 형상의 일부를 보완한 설명용 모델이다. 실측 CAD나 실제 제조사 핀 배열을 나타내지 않는다. WebGL을 쓸 수 없는 환경에서는 원래 도면을 이용할 수 있다.
- [산업 전경](explore.html#sage/starship/scenes/orbit/starship)은 지금 제공하는 제품이 있는 분야만 보여 준다. [배터리 공장](explore.html#sage/starship/scenes/cells/coat) 등에서 설비를 선택하면 위치가 표시된다. 그림을 누른 뒤 **확대**를 선택하면 그 위치 주변을 자세히 볼 수 있다. 이전 주소 `#scene`은 같은 분야와 위치의 전경으로 연결한다.
- 스타십과 스타링크에서 **회전**을 선택해도 보기 배율과 도면 구도를 유지한다. 처음 드래그하거나 특정 방향을 선택하면 실제 회전이 시작된다. **기본**에서 원본 구도로 돌아간다. [전경과 스타십 도면 생성·검사](_tools/scene-review.md)에 재생성 순서와 한계를 기록했다.
- 기존 제품 주소는 `assets/sage/desk/entry.js`로 연결한다. `ai-gpu.html#L0-0`은 `explore.html#sage/ai-gpu/L0-0`에서 열린다. 제품별 기존 도구가 필요한 경우에만 원래 주소에 `?original=1`을 붙인다.
- 공급망은 `#sage/automotive-tesla-model-y/supply/root/cards`에서 확인한다. `root` 대신 부품 키를 지정할 수 있다. 보기는 `map`, `cards`, `table` 중 하나를 쓰고 `?firm=기업ID`로 범위를 좁힌다. 지구본의 선은 예시다. 기업과 부품의 관계는 개별 근거 유형과 원문을 확인한다.
- 제품의 원본 투영과 레이어는 `assets/sage/desk/drawing.js`가 렌더링한다. 이 폴더의 스타일과 서체는 Sage, Geist, IBM Plex Sans KR, 아이콘은 Phosphor를 사용한다. 사용권은 상위 폴더와 `type/`에 있다.
- 글자, 단추, 여백의 크기는 `assets/sage/desk/sizes.css` 한 파일에서 자리별로 정한다. 스타일 중 맨 뒤에 읽으며 색, 그림자, 도면은 다루지 않는다. 마우스 화면은 본문 14px, 이름과 단추 13px, 주석 12px이고 휴대폰은 본문 15px, 이름과 단추 14px, 주석 12px이다. 한 줄에 놓인 단추와 입력 칸은 보이는 높이가 같다(마우스 32px, 터치 36px). 터치 화면에서는 보이는 크기와 별개로 누르는 영역을 44px로 유지하고, 구성 부품 목록의 한 줄만 40px로 둔다. 크기를 바꾸면 `check_filter_insets.cjs`와 `check_home_switch.cjs`로 누르는 영역을 확인한다.
- 2026-12-27에 대조한 `assets/sage/desk/soft-sage.css`와 `icons-sage.css`는 Marco 디자인 키트 1.1.0의 파일과 일치한다. 두 파일의 SHA-256 앞 16자리를 키트의 `kit/releases.json`과 비교해 버전을 확인한다. 새 모션 예제를 적용하기 전에 프로젝트에 필요한 스타일과 동작이 있는지 확인한다.
- `assets/sage/desk/brands/index.json`은 기업 ID를 로컬 PNG 파일에 연결한다. 식별용 로고의 권리는 각 권리자에게 있으며 출처는 `credits.json`에 기록한다. 확인하지 못한 로고에는 회사명 첫 글자를 표시한다.
- `brands/kinds.json`은 파일별 여백과 크기 설정이다. 색면은 `full`, 가로형은 `word`, 가장자리에 닿는 심벌은 `edge`, 자체 여백이 있는 심벌은 배경에 따라 `white` 또는 `mark`, 작은 원본은 `low`로 분류한다. 테마별 음각은 로고 위에 겹치는 CSS로 처리한다.
- 병합한 폴더가 `../merged`라면 `python3 _tools/sage.py ../merged`를 실행한다. 이 명령은 기존 공급망 자료와 `assets/sage/desk/entry.js`를 사용한다. 같은 폴더에 다시 실행해도 삽입을 중복하지 않는다. `python3 _tools/check_pages.py ../merged`로 공개 파일과 링크를 확인한 뒤 배포할 변경을 검토한다.

## 부품 도면 다시 만들기

도면은 구조와 재료를 설명하는 개념도다. 체결부, 배선과 표면 무늬는 형태를 알아보기 위한 예시다. 실제 치수나 개별 제조사의 조립 사양은 각 제품의 출처를 확인한다.

Node.js, Playwright와 Chromium이 있는 저장소 루트에서 다음 순서로 실행한다. 전체 빌드는 파우치 셀 2종과 기본 도면 125종, 기존 정밀 도면 10종을 다시 그린다. 기본 도면 중 장비 4종에는 공정별 형상을 적용한다. 반도체 관련 12종은 기본 도면 2종과 정밀 도면 10종에 해당한다. 배터리 공정은 다섯 단계를 한 장의 미리보기로 만든다. 대형 변압기는 조립 상태의 외곽만 다시 계산한다.

```sh
node _tools/cell-models.mjs
node _tools/build-native.mjs
node _tools/separate-sheets.mjs
node _tools/tesla-exterior.mjs
node _tools/dgx-exterior.mjs
node _tools/bonder-exterior.mjs
node _tools/enclosures.mjs
node _tools/closed-solids.mjs
node _tools/illustrations/build.mjs
node _tools/illustrations/details.mjs
node _tools/assembled-thumbs.mjs
python3 _tools/check_pages.py
```

**교체한 도면은 마지막에 다시 생성한다.** 기존 빌드가 끝나면 `_tools/illustrations/build.mjs`로 94개 도면의 고정 화면과 회전 형상을 함께 출력한다. `_tools/illustrations/details.mjs`는 기존 정밀 도면의 확대도와 누락된 조각을 복원한다. 두 명령에 `--list`를 붙이면 대상 목록을, `--check`를 붙이면 현재 결과와의 일치 여부를 확인할 수 있다. 스타링크 단독 제품을 바꿨을 때는 `node _tools/build-product.mjs starlink`도 실행한다.

교체한 94개 원본 HTML에는 제목, 설명, 단면과 부품 순서를 유지하고 이전 입체 형상은 저장하지 않는다. `?original=1`로 열어도 같은 Sage 그림을 읽는다. HTTP 서버에서 확인하며 파일을 직접 열거나 도면을 받지 못했을 때는 현재 조립 썸네일을 표시한다. 흩어져 있는 소형 부품을 따로 선택하면 개수를 유지한 채 모아 보여 주며, 장착 위치는 전체 도면에서 확인한다.

홈, 제품 탐색, 종목 상세의 제품 그림은 고정 상태의 완조립 외관을 사용한다. 외관 작업을 마친 뒤 `node _tools/assembled-thumbs.mjs`로 WebP를 만들고 같은 Chromium에서 `--check`로 비교한다. 제품 키를 뒤에 붙이면 선택한 제품만 갱신한다. 제조 공정에 사용한 제품을 갱신하면 공정 그림도 함께 갱신한다. 그림을 교체할 때는 `drawing.js`의 `productPreview`와 상위 모듈의 캐시 버전을 갱신한다.

기본 도면을 다시 만들면 해당 제품의 외관도 다시 생성한다. `project-sedan.mjs`는 두 차종의 외관 생성을 포함한다. 부분 빌드의 경우에도 `ai-dgx-spark`는 `dgx-exterior.mjs`, `ai-bonder`는 `bonder-exterior.mjs`, 나머지 장비의 외장 패널은 `enclosures.mjs`로 갱신한다. `separate-sheets.mjs`는 인바와 스테인리스 멤브레인의 받침판 간격을 고정 도면과 입체 모형에 함께 반영한다. [상태와 검수 절차](_tools/product-entry.md)를 참고한다.

`build-native.mjs`는 기존 세부 묘사를 중복하지 않도록 기준 커밋 `07415f8b658ce5c904441aaa0c6eb9ea7eddd72d`의 원본을 읽는다. 해당 커밋이 없는 얕은 복제본에서는 그 버전의 `assets/sage/models` 폴더를 첫 인자로 넘긴다. 일부 품목은 그 뒤에 이름을 나열해서 다시 만들 수 있다. 새 형상이나 계층을 추가할 때는 기준 모델과 제품 목록을 함께 검토한다. 기준 모델에 해당하는 125종의 원본 팔레트 수가 달라지면 전체 생성을 중단한다.

`native-surfaces.mjs`는 기존 도형의 꼭짓점을 기준으로 면을 투영한다. `native-equipment.mjs`는 배터리 공정의 코터, 적층기, 활성화 장비와 팩 도면을 그린다. 각 부품은 조립도, 분해도와 단독 확대에서 같은 식별자를 사용한다.

`native-memory.mjs`와 `native-socamm.mjs`는 반도체 제품의 패키지, 다이, 기판과 접합부를 그린다. DGX 스파크의 LPDDR5X 8개와 SOCAMM2의 적층 예시는 각각 원본의 배치를 따른다. 각인은 부품을 식별하기 위한 설명용 표기다. HBM3E와 HBM4의 봉지재는 조립할 때 최상단 다이 위로 드러나는 안쪽 벽만 그린다.

DGX와 SOCAMM2만 다시 만들려면 기준 커밋이 있는 저장소에서 `node _tools/build-native.mjs '' ai-dgx-spark semiconductor-socamm`, `node _tools/dgx-exterior.mjs`, `node _tools/assembled-thumbs.mjs ai-dgx-spark semiconductor-socamm` 순서로 실행한다. 생성한 JSON과 WebP를 함께 반영하고 `assets/sage/catalogue.js`의 도면 캐시 버전을 함께 관리한다. `node _tools/check_memory_art.mjs .`는 두 프레임의 도형 참조, 썸네일, 칩 수와 가림 처리를 검사한다. 같은 검사가 `check_pages.py`에도 포함된다.

## 산업 연결 지도 원본

전체 자료를 보관하기 위한 기능이다. POC에서 예전 `#industry` 주소는 제품 탐색으로 연결한다.

기존 산업 연결 지도에서 소재, 부품, 구조도, 설비, 풍경, 분야, 기업을 양방향으로 탐색한다. 예를 들어 `#industry/material/copper`는 구리, `#industry/part/tsv`는 관통 전극, `#industry/place/grid`는 변전소를 연다. 연결 수는 중복을 뺀 이웃 수다. 한 구조도에 여러 부품이나 근거가 있어 세부 항목의 합계와 다를 수 있다.

- 구조도에 명시한 소재, 공통 대표 단면, 대안 소재, 운전 중 사용하는 물질은 구분해서 표시한다. 기업의 역할은 연결된 제품과 부품에만 적용한다. 산업 예시만으로 납품 여부를 판단할 수 없다.
- `assets/sage/industry-data.js`는 공개 구조도와 기업별 근거 화면에서 대조한 읽기 전용 데이터다. 도면이나 근거가 바뀌면 내보내기 결과를 다시 대조한다. 풍경과 제품 목록은 기존 탐색 화면에서 읽고 `industry-index.js`에서 양방향으로 연결한다. 지도 화면과 데이터는 지도를 열 때 불러온다.
- Node.js 24에서 `node _tools/check_industry.mjs`로 지도만 검사할 수 있다. `python3 _tools/check_pages.py`에도 같은 검사가 들어 있다. 새로 내보낸 폴더를 검사할 때는 명령 뒤에 그 폴더 경로를 붙인다.

## 부품별 공급망

[공급망 지도](https://marcoyou.github.io/whatsmadeof-site/supply.html)에서 제품이나 기업으로 시작한다. 개별 도면에서 `?chain=root`는 전체 구조, `?chain=L5`는 조립 단위, `?chain=L5-4`는 세부 부품을 연다. 예를 들어 [DGX 스파크의 LPDDR5X](https://marcoyou.github.io/whatsmadeof-site/ai-dgx-spark.html?chain=L5-4&maker=000660)는 분해한 기기의 근거와 기업 공시를 구분해 보여 준다. 배터리 제조 공정은 단계별로 연다. 기존 정밀 도면의 `?supply=` 주소도 유지한다.

도감에 나온 기업, 일반적인 소재 생산자와 공시 제품군은 해당 모델에 대한 납품을 뜻하지 않는다. 상위 제품의 기업 정보는 제조사가 확인되지 않은 하위 부품에 상속하지 않는다. 제품마다 `assets/sage/supply/pages/`의 공개 도면 데이터와 `thumbs/`의 미리보기가 있어야 한다. 공급망과 산업 지도는 같은 `supply/index.js` 목록을 공유한다. 내보내기 후 `python3 _tools/check_pages.py`가 제품·항목·기업·역방향 링크를 함께 검사한다.

## 기업명과 상장시장

[기업 탐색](https://marcoyou.github.io/whatsmadeof-site/explore.html#sage/automotive-tesla-model-y/firms/co-d4907fd1c1)에서 한국어 표기, 원명, 별칭, 티커, 종목코드로 검색한다. 기업 소재 국가와 상장시장을 따로 선택할 수 있다. 상세에서 국가나 종목을 누르면 출처가 열린다.

- `assets/sage/desk/company-names.ko.json`은 공급망 원본 ID를 기준으로 한국어 표시명과 검색용 독음, 별칭을 연결한다. `kind`는 기존 도감(catalogue), 공식 자료(official), 기존 용어집(glossary), 편집용 독음(reading)을 구분한다. 독음은 공식 법인명으로 쓰지 않는다.
- `assets/sage/desk/company-markets.json`은 기준일 기준 공개 자료를 정리한 파일이다. 기업 국가는 본사(hq), 등록지(registered), 사업장(address), 출원지(filing) 중 확인한 위치다. 법인 국적과 다를 수 있으며 인수 전 기업은 당시 기준이다. 종목별로 거래소 식별 코드(MIC), 시장 국가, 발행사, 종목 유형과 출처를 기록한다. 모회사의 티커를 자회사에 물려주지 않는다. 빈 목록은 직접 상장 미확인이다.
- [SQLite 파일](assets/sage/desk/companies.sqlite)은 같은 자료의 배포본이다. `companies`와 `aliases`, `listings`를 `company_id`로 연결한다. 종목 키는 `mic`와 `symbol` 조합이고 앞자리 0을 보존한다. `directory`는 미확인 기업도 포함하는 조회용 뷰다.
- 두 JSON을 수정한 후 `python3 _tools/company_db.py`로 다시 만들고 `python3 _tools/check_pages.py`로 원본·검색·DB 일치를 검사한다.

```sql
SELECT name_ko, country_code, country_basis, symbol, mic, market_country
FROM directory WHERE name_ko = '오토리브';
```

## 보기 전환

[공통 토글 사용법](_tools/product-entry.md#공통-보기-전환)과 [구현 코드](assets/sage/desk/segments.js)를 참고하세요. 테마, 홈의 두 보기 전환, 공급망의 지도·카드·표, 제품의 고정·회전은 같은 Sage 슬라이드 효과를 사용합니다. 기기에서 동작 줄이기를 선택하면 바로 전환됩니다.

## 홈과 즐겨찾기

- [홈](https://marcoyou.github.io/whatsmadeof-site/explore.html#sage/starship/home)에서 최근 본 제품과 주목받는 제품의 보기 방식을 각각 선택한다. 처음에는 왼쪽에 9개 카드, 오른쪽에 표가 나온다. 두 패널에서 카드 보기는 9개로 시작하고 카드 버튼을 다시 누르면 4개와 9개를 번갈아 표시한다. 버튼의 네모 배열은 현재 카드 수에 따라 2×2 또는 3×3으로 바뀐다. 표는 9행씩 표시한다. 정렬을 바꾸면 최근순 또는 상승률순으로 돌아가는 버튼이 나타난다.
- 홈 양쪽 모두 대표 역할이 완제품인 도면만 표시한다. 다른 유형과 추가 역할은 제품 탐색에서 조회한다. 이 브라우저에 최근 방문한 품목 18개와 최근 본 완제품 18개를 중복 없이 저장하고, 두 패널의 보기 방식을 따로 저장한다. 별표를 누르면 제품과 부품을 각각 [즐겨찾기](https://marcoyou.github.io/whatsmadeof-site/explore.html#sage/starship/catalog/saved)에 저장한다. 부품 키는 제품별로 관리한다.
- 주목받는 제품은 연결된 보통주가 5거래일간 주가 기준으로 10% 이상 오른 완제품이다. 등락률은 종목에 속한다. 제품마다 가장 많이 오른 종목을 먼저 표시한다. 행의 화살표나 카드의 종목을 누르면 연결한 부품과 근거 유형이 나온다. 그 관계만으로 실제 공급 여부나 주가 상승 원인을 알 수 없다.
- [Market closes](https://github.com/MarcoYou/whatsmadeof-site/actions/workflows/market-close.yml)가 평일에 거래소별 달력과 조기 종료, 서머타임을 확인한다. 장 마감 20분 이후 첫 예약 실행부터 Yahoo Finance의 일봉을 검증한다. 예약 실행이나 시세 제공이 늦어질 수 있다. 일부 종목이 빠지면 다음 실행에서 다시 확인한다. 달력이 만료되거나 시장별 유효 비율이 90% 미만이면 해당 시장의 마지막 검증일을 유지한다.
- 홈은 저장된 시세로 시작하고 화면이 열려 있을 때 5분마다 main의 최신 검증 자료를 확인해 관련 제품을 다시 정렬한다. GitHub Pages 재빌드가 늦거나 시세 조회가 실패해도 마지막 기준일을 표시한다. 거래소 휴장 공지에 따라 `_tools/market_sessions.py`의 한시적 달력 보정을 갱신한다.
- 마지막 종가와 5거래일 전 종가로 계산한 상승률에 반올림 전 기준을 적용한다. 선은 같은 6개 종가를 첫날 대비 등락률로 표시한다. 전일 대비는 마지막 두 종가를 비교한다. 거래량이 없거나 가격이 누락된 종목, 주식 분할이 있었거나 거래일이 시장과 다른 종목을 제외한다. 검사 가능한 보통주가 대상의 90% 미만이면 기존 파일을 유지한다.

## 기종별 스마트폰 공급망

[아이폰 듀오 배터리](https://marcoyou.github.io/whatsmadeof-site/explore.html#sage/electronics-phone/supply/L1-2/cards?model=iphone-duo)처럼 주소의 `model`로 기종을 구분한다. 듀오와 갤럭시 Z 플립8·폴드8에서는 해당 기종의 근거만 표시한다. 확인되지 않은 부품에 스마트폰 공통 기업을 채우지 않는다. 분해 표본, 판매 지역, 본체 제조 표시, 인증 등록, 원재료 발표는 근거마다 적용 범위가 다르다.

- 원본은 [기종별 근거](_tools/evidence/phone-supply.json)다. 공개 기업 DB와 조사 DB에서 `phone_supply`로 기종·구조 위치·기업·대표 출처를 조회한다. 보조 출처는 `phone_citation`과 `phone_source`에 보존한다.
- 근거를 변경하면 `python3 _tools/evidence/phone-supply.py`와 `python3 _tools/company_db.py`로 화면 데이터와 공개 DB를 생성한다. 조사 DB는 `python3 _tools/evidence/database.py /tmp/wmo-evidence`로 생성한다.
- `python3 _tools/check_pages.py`로 공개 파일을 검사한다. 로컬 서버를 실행한 후 `node _tools/check_phone_supply.cjs http://127.0.0.1:8317/`로 기종별 근거와 배터리 화면의 기업 이동·복귀를 확인한다.
