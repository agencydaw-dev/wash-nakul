#!/usr/bin/env python3
"""Generate every app icon / splash asset for «وش ناكل».

Brand: ضوء yellow #FCC901 -> amber #FFB400 diagonal gradient, ضوء-black «؟» (U+061F).
Re-run any time:  python3 scripts/make-icons.py
Needs Pillow (>= 10). Uses SF Arabic Rounded (ships with macOS); falls back to a
mirrored Latin "?" from a bold font when no Arabic font is found.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets"
RED = (0xFC, 0xC9, 0x01)  # gradient start (ضوء yellow)
ORANGE = (0xFF, 0xB4, 0x00)  # gradient end (amber)
WHITE = (255, 255, 255)
INK = (0x12, 0x12, 0x12)
SS = 4  # supersampling factor for shape edges

ARABIC_FONTS = [
    "/System/Library/Fonts/SFArabicRounded.ttf",
    "/System/Library/Fonts/SFArabic.ttf",
    "/System/Library/Fonts/GeezaPro.ttc",
]
LATIN_FONTS = [
    "/System/Library/Fonts/SFNSRounded.ttf",
    "/System/Library/Fonts/Supplemental/Arial Rounded Bold.ttf",
    "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
]


def load_font(path, size):
    f = ImageFont.truetype(path, size)
    try:
        f.set_variation_by_name("Heavy")
    except Exception:
        try:
            f.set_variation_by_name("Bold")
        except Exception:
            pass
    return f


def glyph_mask(height):
    """Return an L-mode mask of «؟» cropped tight, scaled to `height` px tall."""
    big = 1200
    for path in ARABIC_FONTS:
        if not Path(path).exists():
            continue
        try:
            f = load_font(path, big)
            m = f.getmask("؟")
            if m.getbbox():
                img = Image.new("L", (big * 2, big * 2), 0)
                ImageDraw.Draw(img).text((big // 2, big // 4), "؟", font=f, fill=255)
                return _fit(img, height)
        except Exception:
            continue
    for path in LATIN_FONTS:  # fallback: mirrored "?"
        if Path(path).exists():
            f = load_font(path, big)
            img = Image.new("L", (big * 2, big * 2), 0)
            ImageDraw.Draw(img).text((big // 2, big // 4), "?", font=f, fill=255)
            return _fit(ImageOps.mirror(img), height)
    raise SystemExit("No usable font found")


def _fit(img, height):
    img = img.crop(img.getbbox())
    w = round(img.width * height / img.height)
    return img.resize((w, height), Image.LANCZOS)


def diag_gradient(size):
    w, h = size
    out = Image.new("RGB", size)
    px = out.load()
    for y in range(h):
        for x in range(w):
            t = (x + y) / (w + h - 2)
            px[x, y] = tuple(round(a + (b - a) * t) for a, b in zip(RED, ORANGE))
    return out


def fast_gradient(size):
    # Build at small size then upscale (smooth anyway); exact diagonal blend.
    small = diag_gradient((256, 256))
    return small.resize(size, Image.BICUBIC)


def paste_glyph(canvas, glyph_h, center=None, shadow=True, color=INK):
    """Paste the «؟» (optically centred) onto RGBA/RGB canvas."""
    W, H = canvas.size
    m = glyph_mask(glyph_h)
    cx, cy = center or (W // 2, H // 2)
    x = cx - m.width // 2
    y = cy - m.height // 2
    if shadow:
        sh = Image.new("L", canvas.size, 0)
        sh.paste(m, (x, y + max(2, glyph_h // 60)))
        sh = sh.filter(ImageFilter.GaussianBlur(max(1, glyph_h // 40)))
        sh = sh.point(lambda v: v * 0.22)
        canvas.paste(Image.new(canvas.mode, canvas.size, (150, 100, 0) + ((255,) if canvas.mode == "RGBA" else ())), (0, 0), sh)
    white = Image.new(canvas.mode, m.size, color + ((255,) if canvas.mode == "RGBA" else ()))
    canvas.paste(white, (x, y), m)
    return canvas


def rounded_mark(size, inset=0, radius_ratio=0.2237, glyph_ratio=0.56):
    """Transparent PNG: gradient rounded square (squircle-ish) with «؟»."""
    S = size * SS
    box = S - 2 * inset * SS
    mask = Image.new("L", (S, S), 0)
    ImageDraw.Draw(mask).rounded_rectangle(
        (inset * SS, inset * SS, inset * SS + box - 1, inset * SS + box - 1),
        radius=round(box * radius_ratio), fill=255)
    mask = mask.resize((size, size), Image.LANCZOS)
    out = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    grad = fast_gradient((size, size)).convert("RGBA")
    out.paste(grad, (0, 0), mask)
    inner = size - 2 * inset
    paste_glyph(out, round(inner * glyph_ratio))
    # keep glyph shadow inside the square
    a = out.getchannel("A")
    out.putalpha(Image.composite(a, Image.new("L", a.size, 0), mask))
    return out


def main():
    ASSETS.mkdir(exist_ok=True)

    # iOS app icon: full-bleed, no alpha (iOS applies its own mask)
    icon = fast_gradient((1024, 1024))
    paste_glyph(icon, 600)
    icon.convert("RGB").save(ASSETS / "icon.png", optimize=True)

    # Splash: transparent rounded-square mark
    rounded_mark(512).save(ASSETS / "splash-icon.png", optimize=True)

    # Android adaptive icon (432 = 108dp @4x). Safe zone = central 66dp of 108dp.
    bg = fast_gradient((432, 432))
    bg.save(ASSETS / "android-icon-background.png", optimize=True)

    fg = Image.new("RGBA", (432, 432), (0, 0, 0, 0))
    paste_glyph(fg, round(432 * 0.40))  # ~173px tall, well inside the 285px safe zone
    fg.save(ASSETS / "android-icon-foreground.png", optimize=True)

    mono = Image.new("RGBA", (432, 432), (0, 0, 0, 0))
    paste_glyph(mono, round(432 * 0.40), shadow=False, color=WHITE)
    mono.save(ASSETS / "android-icon-monochrome.png", optimize=True)

    # Favicon
    rounded_mark(192).resize((48, 48), Image.LANCZOS).save(ASSETS / "favicon.png", optimize=True)

    for p in sorted(ASSETS.glob("*.png")):
        im = Image.open(p)
        print(f"{p.name:32s} {im.size} {im.mode}")


if __name__ == "__main__":
    main()
