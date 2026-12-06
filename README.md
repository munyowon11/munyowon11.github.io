# TREXT — 공식 웹사이트

3D 옥외광고(FOOH) · 숏폼·릴스 · 웹/앱·AI 자동화를 소개하는 1인 제작 스튜디오 TREXT의 공식 사이트.
GitHub Pages로 정적 배포합니다. 빌드 단계 없음 — 파일을 그대로 올리면 됩니다.

## 구조

```
index.html          페이지 전체 (한국어, 단일 페이지)
404.html            없는 주소 안내
assets/site.css     디자인 시스템 · 라이트/다크 토큰 · 반응형
assets/site.js      리빌·카운트업·패럴랙스·틸트·세그먼트·iOS 시트·견적 폼
assets/fonts/       Pretendard 서브셋(woff, 400/600/700)
assets/*.jpg        작업 썸네일 (톡쏘는피클 EP17·EP18·EP19, 무료배달 3D)
assets/og.png       공유 미리보기 이미지 1200×630
```

## 원칙

- 외부 라이브러리·추적 스크립트·쿠키 없음. 폰트는 자체 서브셋만 사용.
- 라이트/다크는 `prefers-color-scheme`를 따르고, 상단 버튼으로 수동 전환할 수 있습니다.
- `prefers-reduced-motion`에서 모든 모션을 끕니다.
- 사이트에 적힌 수치·링크는 실제 작업 기준이며, 고객사 비공개 작업은 이름을 밝히지 않습니다.
- 견적 폼은 서버 없이 동작합니다. 입력값을 정리해 메일 앱(`mailto:`)으로 넘기거나 클립보드로 복사합니다.

## 로컬 확인

```sh
python3 -m http.server 8000
# http://localhost:8000
```

## 배포

`main` 브랜치 루트가 그대로 배포됩니다 (Settings → Pages → Deploy from a branch: main / root).
