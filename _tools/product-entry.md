# 제품 등록과 첫 화면

제품을 새로 연 방문과 이전 화면으로 돌아온 방문을 구분한다. 제품별로 첫 화면을 다르게 지정한 항목은 없다.

| 사용자가 한 일 | 기대 동작 |
| --- | --- |
| 제품명, 검색 결과, 전경, 제품 주소로 진입 | 전체 외관과 **고정**이 첫 프레임에 보인다. 오른쪽에 첫 가지를 펼쳐 두되 부품을 선택하지 않는다. 왼쪽 제품 정보와 공급망은 제품 전체 기준이다. |
| 홈과 제품 탐색에서 미리보기 확인 | 최근 본 제품과 최근 주목받는 제품에 대표 역할이 완제품인 도면만 표시한다. 카드에 음각 없이 같은 완조립 외관이 보인다. 주가와 연결된 부품은 종목을 펼쳐 확인한다. 9개와 4개 보기에서 카드 버튼에 각각 네모 9개와 4개가 보인다. |
| 제조 공정 열기 | 각 단계의 완조립 제품으로 전체 순서도를 표시한다. 레이어 버튼을 숨긴다. |
| 전체 보기에서 다음 또는 이전 선택 | 각각 첫 번째 또는 마지막 계통이 열린다. |
| 반분해 또는 분해한 뒤 도면, 계층, 연관 품목에서 부품 선택 | 선택한 부품을 확대한다. 주소와 계층 선택, 부품 정보, 기업 및 소재의 대상이 같다. 전체 보기로 돌아오면 직전 레이어 상태가 유지된다. |
| 부품 주소 직접 열기 | 지정한 부품만 선택한다. 이전 제품에서 켜 놓은 회전이 넘어오지 않는다. |
| 스타링크에서 회전 선택 | 선택 자체로 도면 크기나 위치가 변하지 않는다. 첫 드래그 또는 방향 선택 시 입체 모델을 그린다. 고정은 현재 각도를 유지한다. |
| 다른 제품을 열고 뒤로 또는 앞으로 이동 | 해당 방문의 레이어 상태, 회전 모드와 각도, 선택 계층을 복원한다. 같은 제품으로 연결되는 그림, 행, 카드에서도 출발한 링크로 초점이 돌아온다. |
| 새로고침 또는 제품 목록에서 다시 선택 | 전체 제품은 고정과 외관으로 다시 시작한다. 예전 브라우저의 회전 저장값은 무시한다. |

## 상태와 범위

- `assets/sage/desk/view-defaults.js`가 초기값을 결정한다. `overrides`는 비어 있다. 예외를 확정할 때만 여기에 제품 키로 등록하고 초기 상태 회귀 검사를 함께 갱신한다.
- `app.js`는 방문별 상태를 메모리에 보존한다. `mount.js`의 `current`가 `root`이면 부품 선택이 없는 상태다. 부모 항목을 펼친 것과 선택한 것을 구분한다.
- 첫 진입 검사 대상 167건 중 166개 도면은 모두 세 단계를 지원한다. `lng-invar`와 `lng-sus304l`은 판과 받침을 분리한다. `battery-process`는 순서도다.
- `layer-control.js`의 버튼은 현재 상태를 검정(외관), 왼쪽 절반 검정(반분해), 흰색(분해)으로 표시한다. 클릭, 터치, Enter와 Space로 이 순서를 반복한다. 각 전환 뒤 같은 버튼에 초점을 유지하고 접근성 이름에 현재 상태와 다음 동작을 함께 넣는다.
- 전용 외관이 있으면 `exterior`에서 시작해 `partial` 또는 기존 절개도, 전체 분해도 순서로 표시한다. 일반 제품은 조립 좌표와 분해 좌표 사이의 중간 위치에서 레이어를 멈춘다. 이 위치는 동작 줄이기를 켜도 동일하다. 외장 패널은 원래 부품 키를 사용하며 화면에서 가려진 부품도 계층에서 직접 열 수 있다.
- 테슬라 두 차종의 외관과 실내 절개, 스타십 단독 외관과 단 비교도, DGX 스파크의 외함과 절개도를 대조한다. 회전 상태에서 버튼을 눌러도 각도가 유지되고, 부품에서 전체 보기로 돌아오면 직전 상태를 복원해야 한다.

## 도면 분류와 정보 카드

- [도면의 역할과 연결](hierarchy/README.md)을 등록하고 분류·위치·선택 후 복귀를 함께 검사한다.
- 4개 수치가 있던 요약 카드는 모든 도면과 공정에서 제거한다. 원본 수치 자료는 보존한다. 데스크톱에서는 이름 아래부터 하단까지 정보 카드가 이어진다. 태블릿과 휴대폰은 도면 아래에 정보가 바로 이어진다.
- 전체 도면에서 대표 유형을 제목에 쓰고 추가 역할은 산업 분야에 함께 쓴다. 선택 시 그 위치의 설명·소재·관련 기업을 표시한다. 별도 도면의 기업이나 숫자는 가져오지 않는다.
- 소재가 24개 초과 도면 또는 50곳 초과 위치에서 표시되면 분야를 먼저 고른다. 한 도면에 여러 위치가 있으면 도면을 펼쳐 고른다.

## 공통 보기 전환

테마, 고정·회전, 공급망 지도·카드·표, 홈 양쪽의 표·그리드는 [segments.js](../assets/sage/desk/segments.js)의 `segment`로 만든다. 각 화면은 선택한 값과 그 값에 맞는 내용만 관리한다.

```js
import {segment, selectSegment} from './segments.js?v=seg1'

const picker = segment({
  className: 'supply-views', name: 'supplyView', label: '공급망 보기 방식',
  selected: 'cards', iconOnly: true,
  options: [
    {value: 'map', label: '지도', icon: 'globe'},
    {value: 'cards', label: '카드', icon: 'grid'},
    {value: 'table', label: '표', icon: 'table'}
  ]
})
header.insertAdjacentHTML('beforeend', picker)
const track = header.querySelector('.supply-views')
track.onchange = event => showView(event.target.value)
// 뒤로 가기나 앞으로 가기로 이전 방문을 복원할 때
selectSegment(track, restoredView)
```

- 표시 이름과 아이콘은 코드에 정의한 값만 넣는다. 각 라디오 그룹에는 고유한 `name`을 지정한다. 글자가 없는 버튼은 `iconOnly: true`로 만들고 접근 가능한 이름을 유지한다.
- 선택 중인 버튼을 다시 눌러 동작을 바꾸는 경우에만 `repeat: true`를 쓴다. 홈에서 그리드 버튼을 한 번 더 누르면 4개와 9개가 바뀐다. 클릭 처리는 해당 화면이 맡고 `selectSegment`가 버튼의 선택 상태와 표시 위치를 맞춘다.
- 전환 중에는 토글과 그 상위 요소를 유지한다. 새로 그릴 영역은 토글과 분리한다. 공급망 복귀 시 선택된 라디오와 키보드 초점을 맞춘다.
- 슬라이드 시간과 곡선은 Sage `soft-sage.css`의 `.kit-seg::before`가 사용하는 `--settle`, `--spring`으로 관리한다. 별도 타이머를 추가하지 않는다. 첫 회전의 그래픽 초기화처럼 화면 갱신을 막을 수 있는 작업만 `segmentSettled(track)`을 기다린다. 동작 줄이기 설정 시 즉시 진행한다.
- `node _tools/check_home_switch.cjs http://127.0.0.1:4179/whatsmadeof-site/`로 다섯 토글의 실제 전환, 터치 영역, 키보드 복귀, 동작 줄이기를 확인한다.

## 홈과 선박 외관

- 홈은 대표 역할이 `finished`인 도면만 표시한다. 추가 역할은 제품 탐색에서 찾는다. 4개·9개·표의 집계, 페이지 수와 정렬은 완제품을 거른 뒤 계산한다. 새 종가가 들어온 뒤에도 적용한다.
- `lng-carrier`, `lng-membrane`, `port-ship`은 선박 전체에서 한 구획으로 들어가는 구조다. 완조립은 배 외관, 반분해는 화물창 단면, 분해는 화물창 구성 도면이다. 선박의 갑판이나 선교를 눌러도 임의의 내부 부품을 지정하지 않고 단면부터 연다. 외관은 선종을 구분하는 일반 예시다. 특정 선박의 상세 설계나 실제 탱크 개수에 대한 근거로 쓰지 않는다.
- 기본 도면 생성 후 `node _tools/vessel-exterior.mjs`로 같은 선체 기하에서 고정 외관과 회전용 표면을 생성한다. `node _tools/assembled-thumbs.mjs lng-carrier lng-membrane port-ship`로 홈과 탐색 카드를 갱신한다. 세 도면 모두 전체 선박과 화물창 전환, 탭과 계층 선택, 각도 변경과 복귀를 확인한다.

## 스타링크의 근거

초기형 위성의 교육용 구조도다. 5개 계통과 17개 세부 항목은 화면에서 탐색할 수 있도록 정한 분류다. 공급사 전체 명세와 실제 배선·부품 치수를 공개한 제조 도면으로 해석하면 안 된다. 확인 가능한 제품·기술의 주체는 SpaceX다. 특정 부품의 외부 납품사는 확인된 경우에만 연결한다. 경로 예시는 실제 출하지나 운송 경로를 증명하지 않는다.

- [SpaceX 2020년 1월 자료](https://www.spacex.com/media/starlink_media_kit_jan2020.pdf)에서 초기 운용 궤도 550km와 추진 방식을 확인했다.
- [SpaceX 2020년 3월 자료 보관본](https://spacex.com.pl/files/2020-03/starlink-6-press-kit.pdf)에서 평판형 본체와 위상 배열 안테나 4개, 접시 안테나 2개를 확인했다.
- [SpaceX 2019년 5월 자료 보관본](https://spacex.com.pl/files/2019-05/starlink-1-press-kit.pdf)은 초기 설계의 단일 태양전지판, 별 추적기와 크립톤 추진 방식에 참고했다. 최신 세대의 사양으로 일반화하지 않는다.

## 생성 및 검증

`starlink.mjs`는 제품과 부품의 안정적인 ID, 검색어, 계층, 소재, 기업 근거, 전경 영역의 원본이다. `starlink-geometry.mjs`에서 동일한 물체로 고정 그림과 회전 형상을 생성한다. 전경 영역은 원본 이미지 대비 중심 x, 중심 y, 폭, 높이의 백분율이다. 전경을 교체하면 클릭 범위를 다시 검사한다.

같은 방식으로 추가하는 제품은 `native-products.mjs`에 등록한다. 기존 산업 분야 및 전경 지점에 연결하며 새 전경의 좌표나 신규 기업은 해당 원본에도 먼저 등록한다. 사용자가 저장한 주소와 즐겨찾기가 유지되도록 이미 공개한 부품 ID는 정렬 순서가 바뀌어도 보존한다.

저장소 루트에서 Node.js, Playwright와 Chromium을 사용한다. `BASE`는 GitHub Pages와 동일하게 각 제품의 고유 주소를 제공하는 로컬 서버의 기본 주소다.

```sh
node _tools/build-product.mjs starlink
node _tools/build-product.mjs starlink --check
python3 _tools/check_pages.py .
BASE=http://127.0.0.1:4179/whatsmadeof-site/
node _tools/check_defaults.cjs "$BASE" chromium mouse
node _tools/check_layers.cjs "$BASE" chromium mouse all
node _tools/check_layers.cjs "$BASE" chromium touch catalog
node _tools/check_starlink.cjs "$BASE"
node _tools/check_scenes.cjs "$BASE" chromium
```

생성 결과는 고유 주소 페이지, 탐색 목록, 산업 데이터, 공급망 색인과 제품별 근거, 고정 도면, 회전용 입체 형상, 조립 미리보기 8종이다. `--check-data`는 브라우저 없이 데이터와 두 도면의 원본 일치 여부를 검사한다. `--check`는 같은 Chromium 환경의 미리보기 파일까지 비교한다.
