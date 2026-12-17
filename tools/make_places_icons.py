#!/usr/bin/env python3
"""센니&쿵야 위시맵 앱 아이콘 — 파스텔 스티커 핀.

손그림 느낌: 연핑크·크림 배경 + #3D2C29 2px(비율) 테두리 + 하드 그림자.
출력: places/icons/icon-512.png, icon-192.png, apple-touch-icon.png, icon-maskable-512.png
"""
from PIL import Image, ImageDraw
import os

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, "places", "icons")
SS = 4  # supersample

CREAM = (255, 246, 248)
PINK = (249, 184, 200)
PINK_D = (255, 163, 199)
COCOA = (61, 44, 41)
LEMON = (255, 227, 138)
SKY = (169, 217, 242)
WHITE = (255, 253, 249)


def draw_icon(size):
    S = size * SS
    img = Image.new("RGB", (S, S), CREAM)
    d = ImageDraw.Draw(img)

    # 배경 도트
    step = S // 11
    r = max(2, int(S * 0.005))
    for y in range(step // 2, S, step):
        for x in range(step // 2, S, step):
            d.ellipse([x - r, y - r, x + r, y + r], fill=(255, 224, 234))

    b = max(2, int(S * 0.019))  # 테두리 두께 (512 기준 ~10px)

    cx = S // 2
    cy = int(S * 0.42)
    rad = int(S * 0.245)
    apex = int(S * 0.865)

    # 그림자 (핀 전체를 조금 아래·오른쪽으로)
    sh = int(S * 0.014)
    d.ellipse([cx - rad + sh, cy - rad + sh, cx + rad + sh, cy + rad + sh], fill=(214, 176, 190))
    d.polygon([(cx - int(S * 0.105) + sh, cy + rad // 2 + sh),
               (cx + int(S * 0.105) + sh, cy + rad // 2 + sh),
               (cx + sh, apex + sh)], fill=(214, 176, 190))

    # 꼬리 (코코아 테두리 → 핑크)
    d.polygon([(cx - int(S * 0.118), cy + rad // 2), (cx + int(S * 0.118), cy + rad // 2), (cx, apex)], fill=COCOA)
    d.polygon([(cx - int(S * 0.082), cy + rad // 2 + b), (cx + int(S * 0.082), cy + rad // 2 + b),
               (cx, apex - b * 2)], fill=PINK_D)

    # 몸통 원
    d.ellipse([cx - rad, cy - rad, cx + rad, cy + rad], fill=COCOA)
    inr = rad - b
    d.ellipse([cx - inr, cy - inr, cx + inr, cy + inr], fill=PINK_D)

    # 하트 (흰색)
    hx, hy = cx, cy - int(S * 0.012)
    hr = int(S * 0.055)
    d.ellipse([hx - hr * 2, hy - hr, hx, hy + hr], fill=WHITE)
    d.ellipse([hx, hy - hr, hx + hr * 2, hy + hr], fill=WHITE)
    d.polygon([(hx - hr * 2 + int(S * 0.004), hy + int(S * 0.004)),
               (hx + hr * 2 - int(S * 0.004), hy + int(S * 0.004)),
               (hx, hy + int(S * 0.115))], fill=WHITE)

    # 왼쪽 위 반짝이 (레몬), 오른쪽 아래 작은 스카이 점
    sx, sy = int(S * 0.185), int(S * 0.185)
    sr = int(S * 0.045)
    d.polygon([(sx, sy - sr), (sx + sr * 0.42, sy - sr * 0.42), (sx + sr, sy),
               (sx + sr * 0.42, sy + sr * 0.42), (sx, sy + sr),
               (sx - sr * 0.42, sy + sr * 0.42), (sx - sr, sy),
               (sx - sr * 0.42, sy - sr * 0.42)], fill=COCOA)
    d.polygon([(sx, sy - sr + b), (sx + sr * 0.42 - b * 0.5, sy - sr * 0.42 + b * 0.4),
               (sx + sr - b, sy), (sx + sr * 0.42 - b * 0.5, sy + sr * 0.42 - b * 0.4),
               (sx, sy + sr - b), (sx - sr * 0.42 + b * 0.5, sy + sr * 0.42 - b * 0.4),
               (sx - sr + b, sy), (sx - sr * 0.42 + b * 0.5, sy - sr * 0.42 + b * 0.4)], fill=LEMON)

    dx, dy = int(S * 0.815), int(S * 0.80)
    dr = int(S * 0.030)
    d.ellipse([dx - dr, dy - dr, dx + dr, dy + dr], fill=COCOA)
    d.ellipse([dx - dr + b, dy - dr + b, dx + dr - b, dy + dr - b], fill=SKY)

    return img.resize((size, size), Image.LANCZOS)


def maskable(size, pad=0.12):
    canvas = Image.new("RGB", (size, size), CREAM)
    inner = int(round(size * (1 - pad * 2)))
    art = draw_icon(inner)
    off = (size - inner) // 2
    canvas.paste(art, (off, off))
    return canvas


os.makedirs(OUT, exist_ok=True)
draw_icon(512).save(os.path.join(OUT, "icon-512.png"), optimize=True)
draw_icon(192).save(os.path.join(OUT, "icon-192.png"), optimize=True)
draw_icon(180).save(os.path.join(OUT, "apple-touch-icon.png"), optimize=True)
maskable(512).save(os.path.join(OUT, "icon-maskable-512.png"), optimize=True)
print("wrote", OUT)
