// 산업안전 CBT 웹앱 빌드: 원본 HTML(문제 포함) → 공개용 셸 + 암호화된 문제 데이터
// 사용: CBT_PW=비밀번호 node build-cbt.mjs <원본.html> <출력폴더> [기존 data.enc(솔트 재사용)]
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm';
const { webcrypto: crypto } = await import('node:crypto');
const [src, out, prevEnc] = process.argv.slice(2);
const pw = process.env.CBT_PW; if(!pw) throw new Error('CBT_PW 필요');
const s = fs.readFileSync(src, 'utf8');
const scriptStart = s.lastIndexOf('<script>') + 8, scriptEnd = s.lastIndexOf('</script>');
let js = s.slice(scriptStart, scriptEnd);
const cut = (startTok, endTok) => { const a = js.indexOf(startTok); const b = js.indexOf(endTok, a) + endTok.length; if(a<0||b<endTok.length) throw new Error('못 찾음 '+startTok); return [a,b]; };
const [qa,qb] = cut('const Q = [', '\n];'); const qSrc = js.slice(qa,qb);
const [pa,pb] = cut('const P_RAW = {', '\n]};'); const pSrc = js.slice(pa,pb);
const [fa,fb] = cut('const FIG = ', '};'); const fSrc = js.slice(fa,fb);
const ctx = {}; vm.runInNewContext(qSrc.replace('const Q','globalThis.Q') + '\n' + pSrc.replace('const P_RAW','globalThis.P_RAW') + '\n' + fSrc.replace('const FIG','globalThis.FIG'), ctx);
const version = new Date().toLocaleDateString('ko-KR',{timeZone:'Asia/Seoul',month:'long',day:'numeric'}) + ' ' + new Date().toLocaleTimeString('ko-KR',{timeZone:'Asia/Seoul',hour:'2-digit',minute:'2-digit'});
const data = { version, Q: ctx.Q, P_RAW: ctx.P_RAW, FIG: ctx.FIG };
js = js.slice(0,qa) + 'const Q = window.__DATA.Q;' + js.slice(qb, pa) + 'const P_RAW = window.__DATA.P_RAW;' + js.slice(pb, fa) + 'const FIG = window.__DATA.FIG || {};' + js.slice(fb);
js = js.replaceAll('이 기기 브라우저에만 저장돼요', '이 휴대폰에만 저장돼요');
// 암호화 (PBKDF2-SHA256 → AES-GCM-256)
const b64 = u8 => Buffer.from(u8).toString('base64');
let salt = crypto.getRandomValues(new Uint8Array(16));
if(prevEnc && fs.existsSync(prevEnc)) salt = new Uint8Array(Buffer.from(JSON.parse(fs.readFileSync(prevEnc,'utf8')).salt,'base64'));
const ITER = 250000;
const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
const key = await crypto.subtle.deriveKey({name:'PBKDF2', salt, iterations:ITER, hash:'SHA-256'}, base, {name:'AES-GCM', length:256}, false, ['encrypt']);
const iv = crypto.getRandomValues(new Uint8Array(12));
const ct = new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM', iv}, key, new TextEncoder().encode(JSON.stringify(data))));
fs.mkdirSync(out, {recursive:true});
fs.writeFileSync(path.join(out,'data.enc'), JSON.stringify({v:1, iter:ITER, salt:b64(salt), iv:b64(iv), ct:b64(ct)}));
fs.writeFileSync(path.join(out,'app.js'), js);
// 셸 HTML: 원본의 <title>~</style> 와 본문 마크업 재사용
const headEnd = s.indexOf('</style>') + 8;
const headPart = s.slice(0, headEnd).replace('<meta name="claude:viewport-fit-sides" content="cover">','');
const body = s.slice(headEnd, s.lastIndexOf('<script>')).replace('<p class="sub">2027년 개편 출제기준','<p class="sub"><span id="ver"></span>2027년 개편 출제기준');
const shell = fs.readFileSync(new URL('./shell.html', import.meta.url), 'utf8')
  .replace('%%HEAD%%', headPart).replace('%%BODY%%', body).replaceAll('%%BUILD%%', Date.now().toString(36));
fs.writeFileSync(path.join(out,'index.html'), shell);
fs.writeFileSync(path.join(out,'sw.js'), fs.readFileSync(new URL('./sw.js', import.meta.url),'utf8').replaceAll('%%BUILD%%', Date.now().toString(36)));
console.log('built', version, 'Q', data.Q.length, 'rounds', Object.keys(data.P_RAW).length, 'enc bytes', fs.statSync(path.join(out,'data.enc')).size);
