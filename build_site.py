"""claude.ai 아티팩트 페이지(salary-split.html)를 독립 실행 PWA 폴더로 만든다."""
import json, os, hashlib
from PIL import Image, ImageDraw

import sys
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'salary-split.html')
OUT = sys.argv[2] if len(sys.argv) > 2 else '/home/user/salary-site'
os.makedirs(OUT, exist_ok=True)

src = open(SRC, encoding='utf-8').read()
i = src.index('<title>'); bs = src.index('<div class="wrap">')
page_head = src[i:bs].replace('<meta name="claude:viewport-fit-sides" content="cover">\n', '')
body = src[bs:]
VERSION = hashlib.sha1(src.encode()).hexdigest()[:10]

head = f'''<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="description" content="월급을 정해둔 비율대로 투자·저축·고정비·생활비 통장에 나눠 주는 앱">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="월급 쪼개기">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="application-name" content="월급 쪼개기">
<meta name="theme-color" content="#F1F4F1" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#101614" media="(prefers-color-scheme: dark)">
<meta name="format-detection" content="telephone=no">
<link rel="apple-touch-icon" sizes="180x180" href="apple-touch-icon.png">
<link rel="icon" type="image/png" sizes="192x192" href="icon-192.png">
<link rel="manifest" href="manifest.webmanifest">
<style>
:root {{ color-scheme: light; padding-top: env(safe-area-inset-top, 0px); padding-bottom: env(safe-area-inset-bottom, 0px); }}
body {{ margin: 0; font: 14px system-ui, sans-serif; min-height: 100vh; overscroll-behavior-y: none; }}
img {{ max-width: 100%; }}
[hidden] {{ display: none !important; }}
</style>
<script>
// 오프라인에서도 열리도록 서비스 워커 등록 (https 주소에서만 동작)
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {{
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {{}}));
}}
</script>
'''
open(f'{OUT}/index.html', 'w', encoding='utf-8').write(head + page_head + '</head>\n<body>\n' + body + '\n</body>\n</html>\n')

sw = f'''// 월급 쪼개기 서비스 워커 — 버전 {VERSION}
const CACHE = 'salary-split-{VERSION}';
const CORE = ['./', './index.html', './manifest.webmanifest', './apple-touch-icon.png', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => {{
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
}});
self.addEventListener('activate', e => {{
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
}});
self.addEventListener('fetch', e => {{
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // 산업안전 CBT(cbt/)는 자체 서비스 워커가 따로 관리해요
  if (url.pathname.includes('/cbt/')) return;
  // 페이지: 인터넷이 되면 최신본, 안 되면 저장본
  if (req.mode === 'navigate') {{
    e.respondWith(fetch(req).then(r => {{ const copy = r.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)); return r; }})
      .catch(() => caches.match('./index.html')));
    return;
  }}
  // 아이콘·글꼴 등: 저장본 먼저, 뒤에서 새로 받아 둠
  if (url.origin === location.origin || url.host.endsWith('fonts.googleapis.com') || url.host.endsWith('fonts.gstatic.com')) {{
    e.respondWith(caches.open(CACHE).then(c => c.match(req).then(hit => {{
      const net = fetch(req).then(r => {{ if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone()); return r; }}).catch(() => hit);
      return hit || net;
    }})));
  }}
}});
'''
open(f'{OUT}/sw.js', 'w', encoding='utf-8').write(sw)

manifest = {
  "id": "./", "name": "월급 쪼개기", "short_name": "월급 쪼개기",
  "description": "월급을 정해둔 비율대로 통장별로 나눠 주는 앱",
  "lang": "ko", "start_url": "./", "scope": "./", "display": "standalone",
  "background_color": "#F1F4F1", "theme_color": "#1E6B57", "categories": ["finance"],
  "icons": [
    {"src": "icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any"},
    {"src": "icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any"},
    {"src": "icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}
  ]
}
json.dump(manifest, open(f'{OUT}/manifest.webmanifest', 'w', encoding='utf-8'), ensure_ascii=False, indent=2)

# 아이콘: 녹색 바탕 + 비율대로 쪼갠 막대 (1024로 그린 뒤 줄임)
def draw(scale_content):
    S = 1024; img = Image.new('RGB', (S, S), '#1E6B57'); d = ImageDraw.Draw(img)
    c = scale_content; cx = S / 2
    w = S * 0.68 * c; x0 = cx - w / 2; y0 = S * 0.33 + (1 - c) * S * 0.17
    parts = [(0.30, '#FFFFFF'), (0.25, '#BFE3D6'), (0.25, '#F2C66B'), (0.20, '#9CC4F0')]
    h = S * 0.12 * c; x = x0; gap = S * 0.02 * c
    for f, col in parts:
        pw = w * f; d.rounded_rectangle([x, y0, x + pw - gap, y0 + h], radius=h * 0.25, fill=col); x += pw
    ly = y0 + h + S * 0.08 * c
    for k, (f, col) in enumerate(parts):
        top = ly + k * S * 0.075 * c
        d.rounded_rectangle([x0, top, x0 + w * f * 2.4, top + S * 0.04 * c], radius=S * 0.02 * c, fill=col)
    return img
pass
base, mask = draw(1.0), draw(0.78)
base.resize((180, 180), Image.LANCZOS).save(f'{OUT}/apple-touch-icon.png')
base.resize((192, 192), Image.LANCZOS).save(f'{OUT}/icon-192.png')
base.resize((512, 512), Image.LANCZOS).save(f'{OUT}/icon-512.png')
mask.resize((512, 512), Image.LANCZOS).save(f'{OUT}/icon-maskable-512.png')
print('built', VERSION)
