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
