#!/usr/bin/env python3
"""센니 머니 앱 아이콘 생성 — 꼬미(센니 케어 아이콘)에 초록 ₩ 배지를 얹는다."""
from PIL import Image, ImageDraw, ImageFont
import os

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SRC = os.path.join(ROOT, "fit", "icons", "icon-512.png")
OUT = os.path.join(ROOT, "money", "icons")
FONT = "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"

def badge_layer(size=512):
    layer = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    s = size / 512.0
    cx, cy, r = 392 * s, 392 * s, 112 * s
    d.ellipse([cx - r - 10 * s, cy - r - 10 * s, cx + r + 10 * s, cy + r + 10 * s], fill=(255, 255, 255, 255))
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(16, 185, 129, 255))
    font = ImageFont.truetype(FONT, int(146 * s))
    bbox = d.textbbox((0, 0), "₩", font=font)
    w, h = bbox[2] - bbox[0], bbox[3] - bbox[1]
    d.text((cx - w / 2 - bbox[0], cy - h / 2 - bbox[1]), "₩", font=font, fill=(255, 255, 255, 255))
    return layer

def make(size, path, pad_ratio=0.0):
    base = Image.open(SRC).convert("RGB").resize((size, size), Image.LANCZOS)
    if pad_ratio:
        # maskable: 여백을 두고 초록 배경 위에 얹기
        bg = Image.new("RGB", (size, size), (16, 185, 129))
        inner = int(size * (1 - pad_ratio * 2))
        icon = Image.open(SRC).convert("RGB").resize((inner, inner), Image.LANCZOS)
        off = (size - inner) // 2
        bg.paste(icon, (off, off))
        base = bg
    out = Image.alpha_composite(base.convert("RGBA"), badge_layer(size)).convert("RGB")
    out.save(path, optimize=True)
    print("wrote", path, out.size)

os.makedirs(OUT, exist_ok=True)
make(512, os.path.join(OUT, "icon-512.png"))
make(192, os.path.join(OUT, "icon-192.png"))
make(180, os.path.join(OUT, "apple-touch-icon.png"))
make(512, os.path.join(OUT, "icon-maskable-512.png"), pad_ratio=0.09)
