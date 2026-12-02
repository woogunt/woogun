"""앱 아이콘: 5만원권 색감(노랑·주황)의 지폐 느낌 아이콘. 실제 지폐 도안(인물 등)은 쓰지 않음."""
from PIL import Image, ImageDraw, ImageFont
import sys
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/user/salary-site'
S = 1024
B = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
INK = (110, 62, 14)

def note(c=1.0):
    img = Image.new('RGB', (S, S)); d = ImageDraw.Draw(img)
    for y in range(S):
        t = y / S
        d.line([(0, y), (S, y)], fill=(int(247 - 21 * t), int(208 - 48 * t), int(110 - 52 * t)))
    m = int(S * (0.07 + (1 - c) * 0.12))
    d.rounded_rectangle([m, m, S - m, S - m], radius=int(S * 0.06), outline=(176, 112, 34), width=max(6, int(14 * c)))
    i = 28 * c
    d.rounded_rectangle([m + i, m + i, S - m - i, S - m - i], radius=int(S * 0.045), outline=(196, 136, 52), width=max(3, int(5 * c)))
    d.text((m + 58 * c, m + 44 * c), '50000', font=ImageFont.truetype(B, int(150 * c)), fill=INK)
    cx, cy, R = S * 0.5, S * 0.585, S * 0.25 * c
    d.ellipse([cx - R, cy - R, cx + R, cy + R], fill=(250, 222, 140), outline=(176, 112, 34), width=max(5, int(10 * c)))
    d.ellipse([cx - R + 18 * c, cy - R + 18 * c, cx + R - 18 * c, cy + R - 18 * c], outline=(214, 160, 70), width=max(2, int(4 * c)))
    d.text((cx, cy + 6 * c), '₩', font=ImageFont.truetype(B, int(300 * c)), fill=INK, anchor='mm')
    return img

base, mask = note(1.0), note(0.8)
base.resize((180, 180), Image.LANCZOS).save(f'{OUT}/apple-touch-icon.png')
base.resize((192, 192), Image.LANCZOS).save(f'{OUT}/icon-192.png')
base.resize((512, 512), Image.LANCZOS).save(f'{OUT}/icon-512.png')
mask.resize((512, 512), Image.LANCZOS).save(f'{OUT}/icon-maskable-512.png')
pass  # 미리보기 저장 생략
print('icons ok')
