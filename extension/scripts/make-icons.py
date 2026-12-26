"""Draws the lens icons (same look as the site's favicon: italic M on the site's dark red). Run: python3 extension/scripts/make-icons.py"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).resolve().parent.parent / "icons"
BG, FG = (107, 47, 42), (245, 241, 232)
FONTS = ["/System/Library/Fonts/Supplemental/Georgia Italic.ttf", "/System/Library/Fonts/Supplemental/Times New Roman Italic.ttf"]

def font(size):
    for f in FONTS:
        if Path(f).exists():
            return ImageFont.truetype(f, size)
    return ImageFont.load_default()

for px in (16, 48, 128):
    big = px * 4
    im = Image.new("RGBA", (big, big), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, big - 1, big - 1], radius=big // 5, fill=BG)
    f = font(int(big * 0.7))
    box = d.textbbox((0, 0), "M", font=f)
    d.text(((big - (box[2] - box[0])) / 2 - box[0], (big - (box[3] - box[1])) / 2 - box[1]), "M", font=f, fill=FG)
    im.resize((px, px), Image.LANCZOS).save(OUT / f"{px}.png")
print("icons written")
