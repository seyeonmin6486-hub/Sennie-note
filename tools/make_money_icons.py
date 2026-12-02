#!/usr/bin/env python3
"""센니 머니 앱 아이콘 생성 — 돈(금화)을 안고 있는 픽셀 꼬미.

원본: tools/money-kkomi-pixel.png (싸이월드 감성 픽셀아트, 크림 배경)
출력: money/icons/icon-512.png, icon-192.png, apple-touch-icon.png, icon-maskable-512.png
"""
from PIL import Image
import os

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SRC = os.path.join(HERE, "money-kkomi-pixel.png")
OUT = os.path.join(ROOT, "money", "icons")
BG = (251, 240, 223)  # 원본 크림 배경색 (#FBF0DF)


def scaled(size, box=None):
    im = Image.open(SRC).convert("RGB")
    if box:
        im = im.crop(box)
    return im.resize((size, size), Image.LANCZOS)


def make(size, path):
    scaled(size).save(path, optimize=True)
    print("wrote", path, size)


def make_maskable(size, path, pad_ratio=0.10):
    canvas = Image.new("RGB", (size, size), BG)
    inner = int(round(size * (1 - pad_ratio * 2)))
    icon = scaled(inner)
    off = (size - inner) // 2
    canvas.paste(icon, (off, off))
    canvas.save(path, optimize=True)
    print("wrote", path, size)


os.makedirs(OUT, exist_ok=True)
make(512, os.path.join(OUT, "icon-512.png"))
make(192, os.path.join(OUT, "icon-192.png"))
make(180, os.path.join(OUT, "apple-touch-icon.png"))
make_maskable(512, os.path.join(OUT, "icon-maskable-512.png"))
