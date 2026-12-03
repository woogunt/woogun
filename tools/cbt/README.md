# 산업안전 필기 CBT 웹앱 빌드 도구

배포 위치: `gh-pages` 브랜치의 `cbt/` 폴더 (GitHub Pages)

- 문제 데이터는 이 저장소에 평문으로 두지 않아요. 원본 HTML(문제 포함)은 claude.ai 아티팩트에 있어요.
- 빌드하면 문제는 비밀번호로 암호화된 `data.enc`가 되고, 앱 코드(`app.js`)에는 문제가 들어가지 않아요.

## 업데이트 방법

```bash
# 1) 원본 HTML을 아티팩트에서 받아 둔다 (safety-cbt.html)
# 2) 기존 data.enc의 솔트를 재사용해야 휴대폰에 저장된 비밀번호 키가 계속 맞아요
git show origin/gh-pages:cbt/data.enc > /tmp/prev.enc
CBT_PW='<비밀번호>' node tools/cbt/build-cbt.mjs safety-cbt.html out/cbt /tmp/prev.enc
cp tools/cbt/manifest.webmanifest tools/cbt/*.png out/cbt/
# 3) out/cbt/ 내용을 gh-pages 브랜치의 cbt/ 에 덮어쓰고 커밋·푸시
```

## ⚠ 절대 규칙: 오답 기록은 어떤 업데이트에서도 지우지 않는다

- 저장 키 `safety-cbt-v1`, `safety-cbt-wrong-mirror`, IndexedDB `safety-cbt/kv/wrong` 이름을 바꾸지 않는다.
- 문제 id(`s1-01`, `p2025-1-037` 형식)를 바꾸거나 재사용하지 않는다. 문제를 고칠 때도 id는 그대로 둔다.
- 저장 구조를 바꿔야 하면 기존 데이터를 읽어 옮기는 코드만 추가하고, 지우는 코드는 넣지 않는다.
- 앱 시작 시 미러(localStorage 미러, IndexedDB)와 합치기만 하고(최댓값 병합), 덮어쓰거나 줄이지 않는다.
- 배포 전에 오답 기록이 있는 상태에서 새 버전을 열어 기록이 그대로인지 확인한다.
