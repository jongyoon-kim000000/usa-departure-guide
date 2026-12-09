# 약 · 입국심사 안내 백업 (2026-12-09)

사용자 요청: 출발 전용이던 약·입국심사 안내를 메인에서 빼고, 아버님이 보고 싶으면 다시 찾게 한다.

## 무엇을 뺐나
- 홈 메뉴 타일 2개: `입국심사 준비`(#entry), `의약품 준비`(#medicine) → `removed-home-snippets.html`
- notices.json 공지 2개 + 팁 6개(약·입국 질문이 주제인 것) → `removed-notices.json` (8개)

## 무엇은 그대로 두었나
- 세 화면(#entry, #medicine, #airport-meds)의 내용과 기능은 그대로. 홈 맨 아래 `📦 지난 안내 보관함`(#archive)에서 연다.
- 아버님 폰에 저장된 복용약 기록(`usa-departure-guide.v1`의 medicines)은 건드리지 않았다.
- 준비물 목록의 '의약품' 칸, 홈 노란 상자·#reminder의 '복용약' 문구, 수하물·세관 화면.

## 되돌리는 법
1. `removed-notices.json`의 항목을 notices.json 배열에 다시 합친다(앱·푸시는 날짜 있는 공지만 새 알림으로 본다. 날짜 공지 2개를 되돌리면 푸시가 나갈 수 있으니 date를 지우거나 until을 지난 날짜로 바꿔 넣는다).
2. `removed-home-snippets.html`의 타일을 index.html 홈 menu-grid에 다시 넣고, assets/app.js 하단 메뉴 강조 맵의 entry/medicine/airport-meds를 'baggage'로 되돌린다.
3. sw.js VERSION·CACHE, update.html을 함께 올린다.
- 수정 전 전체 상태는 git 태그 `backup-meds-entry-20261209`(커밋 79fc87d)에 있다.
