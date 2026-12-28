# Sage 도면 분류와 위계

도면의 **역할**과 **도면 안의 위치**를 구분한다. 예를 들어 전기차 구동 플랫폼은 자동차 분야의 시스템이고, 배터리 팩은 차체에 장착하는 모듈이자 관리 회로와 냉각판이 함께 작동하는 시스템이다. 둘 다 독립 도면을 열 수 있다. 배터리 제조 공정은 작업 순서를 표시한다.

## 데이터 관리

1. `assets/sage/supply/index.js`와 `supply/pages/<slug>.js`에서 실제 품목, 층과 세부 위치를 확인한다. 기존 도면 이름은 검색에 사용하고 도면 키와 위치 키를 함께 식별자로 사용한다. 같은 이름에 위치가 여럿이면 합치지 않는다.
2. `*-types.tsv`에 탭으로 구분하여 도면 ID, 대표 역할 한 개, 추가 역할(쉼표로 구분하거나 `-`), 근거 한 문장을 넣는다. `finished` 완제품, `system` 시스템, `module` 모듈, `component` 부품, `material` 소재, `equipment` 생산·검사 장비, `facility` 설비·인프라, `process` 공정 중 선택한다. 현장 설치, 독립 작동, 상위 조립 단위와 실제 용도를 확인한다. 시판된다는 이유만으로 완제품으로 분류하지 않는다.
3. `*-edges.tsv`에 출발 도면, 위치, 도착 도면, 위치, 관계, 20~70자 근거를 적는다. `memory.tsv`에 있던 기존 연결과 중복되지 않게 한다. `root`는 전체, `L숫자`는 층이나 단계, `L숫자-숫자`는 그 안에서 선택 가능한 세부 위치다.
4. 아래 검사를 진행한다. 사이트의 정적 자료와 SQLite를 항상 함께 생성한다. UI에서 **품목 유형** 필터, 도면 선택, 상세 이동, 새로고침, 탐색 경로에서 중간 위치 선택과 복귀를 확인한다.

|관계|의미|
|---|---|
|`child`|동일 도면의 실제 상하위 위치. 위치 키에서 생성한다.|
|`system`|전체에서 하위 시스템으로 연결한다.|
|`detail`|같은 종류를 더 세밀히 그린 일반 도면이다.|
|`example`|규격·형상·모델 등이 다른 비교 사례다. 필요한 층만 선택해 연결한다.|
|`stage`|공정 단계에서 해당 장비나 작업 결과 도면으로 이동한다.|

`reference`의 연결은 제조사의 실제 부품 명세나 공급 계약을 입증하지 않는다. 출발점의 기업, 수량, 소재와 사양을 유지한다. 예를 들어 모델 Y의 원통형 전지와 팩에서 비교하는 NCM·LFP 파우치 셀은 구분한다. 소재의 직접 표기와 자료 근거, 일반적인 예시는 `composition.basis`에 따로 보관한다. 사용 후보, 가공 장비, 상세도 안의 선택 불가능한 위치는 임의로 부품화하지 않는다.

## 부품명과 수량

수량의 기준은 도면과 위치 키의 조합이다. 같은 부품군에서도 위치와 도면에 따라 수량이 달라진다. 원본의 도면 표제 `node.label`은 공급망 자료 대조에 사용한다. 화면과 조회에는 `display_node.name`을 사용한다.

- `quantities.tsv`는 탭으로 구분한 일곱 열이다. 도면 ID, 위치 키, 원본 표제, 표시 이름, 수량 대상, 양의 정수, 단위 순으로 작성한다. 기존 표제가 바뀌면 빌드가 중단되므로 근거를 다시 대조한다.
- 항목 자체의 수량이면 대상에 `-`를 넣는다. 회전자 자극 수는 대상에 `자극`을 적는다. GPU 다이와 HBM3E처럼 한 위치에 대상이 둘이면 같은 표시 이름으로 대상별로 한 행씩 쓴다. 수량이 없으면 행을 만들지 않는다. 모델 번호, 순번, 용량과 전압은 수량으로 변환하지 않는다.
- `component_name`은 별도 표기가 있는 위치의 이름을 보관하고 `node_quantity`는 대상별 값과 단위를 저장한다. 웹용 `hierarchy-data.js`에는 위치별로 `name`과 `counts` 배열을 내보낸다. 모든 수량은 수치로 저장하며 천 단위 쉼표는 화면에서 붙인다.
- 공용 부품군 이름은 `assets/sage/industry-data.js`의 `parts`에 수량 없이 등록한다. 산업 지도는 지도에 연결된 ID만 표시한다. 공급망과 산업 지도 원본의 표제는 비교를 위해 유지한다.

```sql
SELECT d.name, q.subject, q.value, q.unit
FROM display_node d LEFT JOIN node_quantity q USING (slug, node_key)
WHERE d.slug = 'ai-dgx-spark' AND d.node_key = 'L5-4';
```

## 실행과 검증

저장소 루트에서 Python 3.9 이상과 Node.js를 사용한다. 첫 줄이 생성 명령이며 나머지는 검사다.

```sh
python3 _tools/hierarchy/build.py
python3 _tools/hierarchy/build.py --check
node _tools/check_structures.mjs .
python3 _tools/check_pages.py .
```

- `assets/sage/desk/hierarchy.sqlite`에 도면, 역할, 상하위 위치, 공통 부품군, 개별 소재 근거, 구조 참조가 들어 있다. `steps`는 도면 내부와 하위 구조를 따라가며 순환을 금지한다. 하위 구조에 계산용으로 예시를 넣지 않으려면 `relation='example'`을 제외한다.
- `shared_parts`는 동일 부품군의 서로 다른 도면상 위치다. 한 위치가 여러 부품군에 속할 수 있으므로 고유 위치 쌍을 세려면 중복을 제거한다. 같은 소재 분류를 사용하는 도면은 `composition.material_id`로 조회한다. 역방향, 공통 부품군, 공통 소재는 하위 경로로 집계하지 않는다.
- `hierarchy-data.js`는 브라우저용 조회 데이터다. 화면은 SQLite 전체를 내려받지 않는다. `structures.js`가 URL의 각 단계를 원본 조회 결과와 대조한다. `via` 경로에 텍스트나 다른 사이트의 URL을 저장하지 않는다.
- 예시 경로 `explore.html#sage/automotive-pack/L1-0?via=automotive-tesla-model-y/root~automotive-platform/L1-0`에서 셀 모듈과 두 비교 사례를 확인한다.
- 구조 검사는 모든 참조의 위치·역방향과 공유 부품군·소재·복귀를 확인한다. 첫 진입 화면은 [제품 등록 검사](../product-entry.md)를 따른다.

## SQLite 예시

```sql
-- 대표와 추가 역할을 구별해 확인
SELECT d.title, c.label, m.is_primary, d.rationale
FROM drawing d JOIN membership m USING(slug)
JOIN category c ON c.code = m.category
WHERE slug = 'automotive-pack' ORDER BY m.is_primary DESC;

-- 현재 도면에서 선택할 수 있는 부품과 구조 참조
SELECT s.relation, d.title, n.label, s.dst, s.dst_key
FROM steps s JOIN drawing d ON d.slug=s.dst
JOIN node n ON n.slug=s.dst AND n.node_key=s.dst_key
WHERE s.src='automotive-pack' AND s.src_key='L1-0';
```
