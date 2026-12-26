# TREXT — 공식 웹사이트

대학 캡스톤 광고를 위한 Blender 3D 아웃소싱 제작과 LLM을 활용한 웹·앱 구현을 소개하는 TREXT의 공식 사이트.
GitHub Pages로 정적 배포합니다. 빌드 단계 없음 — 파일을 그대로 올리면 됩니다.

## 구조

```
index.html          페이지 전체 (한국어, 단일 페이지)
404.html            없는 주소 안내
assets/site.css     디자인 시스템 · 단색 매트 + 리퀴드 글래스 · 라이트/다크 · 반응형
assets/site.js      테마·리빌·패럴랙스·틸트·세그먼트 필터·iOS 시트·문의 폼
assets/fonts/       Pretendard 서브셋(woff, 400/600/700)
assets/work-*.jpg   작업 스틸 (대학 캡스톤 광고 3D 옥외광고 · AURA 3D 제품 광고)
assets/work-money-check*.png  구독 누수 계산기 화면
assets/og.jpg       공유 미리보기 이미지 1200×630
```

## 원칙

- 외부 라이브러리·추적 스크립트·쿠키 없음. 폰트는 자체 서브셋만 사용.
- 라이트/다크는 `prefers-color-scheme`를 따르고, 상단 캡슐 안 버튼으로 수동 전환할 수 있습니다.
- 상단 내비게이션은 플로팅 투명 유리 캡슐 하나(`소개 · 작업 · 방식 · 문의하기`).
- `prefers-reduced-motion`에서 모든 모션을 끄고, 키보드 탐색을 지원합니다.
- 공개한 작업 이미지는 실제 제작물에서 문구만 블러 처리한 스틸이며, 고객사가 비공개를 요청한 작업은 이름을 밝히지 않습니다.
- 문의 폼은 서버 없이 동작합니다. 입력값을 정리해 메일 앱(`mailto:trext.official@gmail.com`)으로 넘기거나 클립보드로 복사합니다. 이메일 주소 1클릭 복사와 LinkedIn(개인·회사 페이지) 링크를 함께 둡니다.

## 로컬 확인

```sh
python3 -m http.server 8000
# http://localhost:8000
```

## 배포

`main` 브랜치 루트가 그대로 배포됩니다 (Settings → Pages → Deploy from a branch: main / root).
