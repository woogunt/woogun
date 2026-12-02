# 월급 쪼개기 — 앱 원본

이 브랜치(`app-source`)는 앱의 **원본 파일**과 **빌드 스크립트**를 보관해요.
실제로 사람들이 여는 사이트는 `gh-pages` 브랜치에 있어요 (https://woogunt.github.io/woogun/).

| 파일 | 하는 일 |
|---|---|
| `salary-split.html` | 앱 전체(HTML·CSS·JS 한 파일). 수정은 여기서 해요 |
| `build_site.py` | 원본으로 PWA 사이트(index.html, sw.js, manifest)를 만들어요 |
| `make_icon.py` | 홈 화면 아이콘(5만원 모양)을 만들어요 |

## 수정하고 배포하는 순서

```bash
# 1) salary-split.html 수정
# 2) 사이트 빌드
python3 build_site.py salary-split.html /tmp/salary-site
python3 make_icon.py /tmp/salary-site
# 3) gh-pages 에 index.html, sw.js 복사 → 커밋 → push
# 4) 이 브랜치에도 수정한 salary-split.html 커밋 → push
```

## 앱 안 '업데이트 요청' 채팅

- 앱의 💬 버튼으로 보낸 요청은 데이터 저장소(`salary-data`)에 제목이 `[요청] …` 인 이슈로 저장돼요.
- 반영하면 그 이슈에 한국어로 짧게 답장(댓글)을 달고 이슈를 닫아요. 앱 채팅에 답장과 "반영 완료 ✓"가 떠요.
- 제목이 `[요청]`이 아닌 이슈는 결제 알림이에요. 건드리지 마세요 (앱이 가져가서 닫아요).

## 지켜야 할 것

- 모든 화면 글은 한국어, 쉬운 말로.
- 처음 화면이 그려질 때 실행되는 코드는 `var`/`function` 선언을 써요 (`const`/`let`은 TDZ 오류가 날 수 있어요).
- 고친 뒤 iPhone 크기(Playwright `devices['iPhone 14']`)로 열어서 오류가 없는지 꼭 확인해요.
- 토큰·비밀번호를 파일이나 커밋에 넣지 않아요.
