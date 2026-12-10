#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Fleetbook 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
SERIF = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjo.ttf"]
MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (243, 241, 234)
CARD = (252, 251, 246)
INK = (22, 24, 27)
DEEP = (31, 58, 95)
DEEP2 = (60, 90, 128)
MUT = (71, 77, 85)
FAINT = (88, 96, 105)
RULE = (205, 208, 210)
SIGNAL = (155, 53, 32)
SIGNAL_SOFT = (246, 226, 219)

NAME = "Fleetbook"
SUB = "공무용 차량 운행일지 점검"
HEAD_1 = "차 한 대,"
HEAD_2 = "한 달의 운행"
CHIPS = [("12", "표본 운행"), ("8", "판정 신호"), ("23", "대장 항목"), ("0", "전송")]


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size):
    return _font(SANS, size)


def serif(size):
    return _font(SERIF, size)


def mono(size):
    return _font(MONO, size)


SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Fleetbook">\n'
    '<rect width="64" height="64" rx="13" fill="#1f3a5f"/>\n'
    '<path d="M12 40h40" stroke="#e0e6ee" stroke-width="2.4" stroke-linecap="round"/>\n'
    '<path d="M16 40l3-9c.6-1.8 1.6-2.6 3.4-2.6h19.2c1.8 0 2.8.8 3.4 2.6l3 9" fill="none" stroke="#e0e6ee" stroke-width="2.8" stroke-linejoin="round"/>\n'
    '<path d="M22 29h20" stroke="#e0e6ee" stroke-width="2.2" stroke-linecap="round"/>\n'
    '<circle cx="22" cy="44" r="4" fill="none" stroke="#e0e6ee" stroke-width="2.6"/>\n'
    '<circle cx="42" cy="44" r="4" fill="none" stroke="#e0e6ee" stroke-width="2.6"/>\n'
    '<rect x="41" y="14" width="12" height="12" rx="2" fill="#9b3520"/>\n'
    '</svg>\n'
)


def car_icon(size: int, path: pathlib.Path) -> None:
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([0, 0, size - 1, size - 1], radius=max(2, size // 5), fill=DEEP + (255,))
    w = max(1, size // 22)
    # 차체
    d.line([(size * 0.16, size * 0.63), (size * 0.24, size * 0.47)], fill=(224, 230, 238, 255), width=w + 1)
    d.line([(size * 0.24, size * 0.47), (size * 0.74, size * 0.47)], fill=(224, 230, 238, 255), width=w + 1)
    d.line([(size * 0.74, size * 0.47), (size * 0.84, size * 0.63)], fill=(224, 230, 238, 255), width=w + 1)
    d.line([(size * 0.16, size * 0.63), (size * 0.84, size * 0.63)], fill=(224, 230, 238, 255), width=w)
    d.line([(size * 0.30, size * 0.53), (size * 0.68, size * 0.53)], fill=(224, 230, 238, 255), width=max(1, w - 1))
    for cx in (0.32, 0.68):
        d.ellipse([size * (cx - 0.075), size * 0.60, size * (cx + 0.075), size * 0.75], outline=(224, 230, 238, 255), width=w)
    d.rounded_rectangle([size * 0.60, size * 0.18, size * 0.82, size * 0.34], radius=max(1, size // 40), fill=SIGNAL + (255,))
    img.save(path)


def main() -> int:
    ASSETS.mkdir(parents=True, exist_ok=True)
    (ASSETS / "favicon.svg").write_text(SVG, encoding="utf-8")

    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for y in range(0, H, 5):
        d.line([(0, y), (W, y)], fill=(237, 235, 228))
    d.ellipse([-260, -260, 520, 300], fill=(233, 233, 227))
    d.ellipse([840, -180, 1480, 320], fill=(246, 231, 224))

    d.rounded_rectangle([72, 62, 130, 120], radius=13, fill=DEEP)
    d.text((81, 77), "FB", font=sans(23), fill=(224, 230, 238))
    d.text((148, 66), NAME, font=serif(38), fill=DEEP)
    d.text((148, 112), SUB, font=sans(19), fill=FAINT)
    d.text((W - 76, 74), "one month of runs", font=mono(17), fill=FAINT, anchor="ra")

    d.text((74, 178), HEAD_1, font=serif(70), fill=INK)
    d.text((74, 266), HEAD_2, font=serif(84), fill=DEEP)

    body = "계기판 거리 · 운행시간 · 유류 · 용무 · 월 마감 · 정비까지 여덟 신호"
    d.text((78, 398), body, font=sans(21), fill=DEEP2)

    d.rounded_rectangle([74, 440, W - 74, 548], radius=14, fill=CARD, outline=RULE, width=1)
    x = 100
    for num, label in CHIPS:
        d.text((x, 456), num, font=serif(38), fill=DEEP)
        d.text((x, 506), label, font=sans(17), fill=FAINT)
        x += 205

    d.rounded_rectangle([W - 330, 452, W - 100, 536], radius=12, fill=SIGNAL_SOFT, outline=(216, 176, 164), width=1)
    d.text((W - 300, 462), "표본 71.5 · C", font=sans(24), fill=SIGNAL)
    d.text((W - 300, 500), "지적 17건 · 전송 0", font=sans(18), fill=MUT)

    d.text((76, 578), "changgi.github.io/fleetbook", font=mono(17), fill=FAINT)
    d.text((W - 76, 578), "MIT · KO/EN · 0 bytes sent", font=mono(17), fill=FAINT, anchor="ra")

    img.save(ROOT / "og.png", optimize=True)

    car_icon(512, ASSETS / "icon-512.png")
    car_icon(192, ASSETS / "icon-192.png")
    car_icon(180, ASSETS / "apple-touch-icon.png")
    car_icon(32, ASSETS / "favicon-32.png")
    print("wrote og.png, favicon.svg, icons")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
