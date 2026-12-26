# WhatsMadeOf

제품을 층과 부품, 소재로 나눠 보여 주는 구조도 사이트입니다.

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

콘텐츠는 원본에서 고쳐 내보냅니다. HTML이 최상위에 모여 있고
`.nojekyll`이 들어 있는 공개용 내보내기 폴더를 준비합니다.
저장소 루트에서 Python 3.9 이상으로 다음 명령을 실행합니다.

```sh
python3 _tools/organize.py ../flat-export ../organized
jekyll build --safe --source ../organized --destination ../preview
diff -qr -x .nojekyll -x .git -x README.md ../flat-export ../preview
```

도구는 새 폴더에만 씁니다. 차이가 없는지 확인한 뒤 `organized/`의 내용을
저장소에 반영합니다. 새 공통 화면이나 이전 주소는 도구의 `ROOT` 또는
`REDIRECTS`에 추가합니다. 일반 제품 파일은 첫 번째 하이픈 앞의 업종명으로
분류하고 `fuel-cell`은 한 업종으로 묶습니다.
