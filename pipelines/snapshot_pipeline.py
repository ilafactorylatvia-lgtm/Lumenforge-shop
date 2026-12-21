#!/usr/bin/env python3
"""Order preview snapshot for the LumenForge shop.

Composes ONE image recording how a customer's chosen design looked on
the shop's tag preview at purchase time: the generated artwork placed
on a metal tag blank, mirroring the client preview's own geometry
(client/src/App.tsx `tagView` + client/src/theme.css `.tag` rules):

  - the blank is the square tag box clipped to the tag's shape
    (.tag.round .metal { border-radius: 50% }, .tag.octagon .metal
    { clip-path: polygon(...) }, .tag.square .metal with a 1 mm corner
    radius at the ordered size), filled with the metal's
    CSS linear-gradient(135deg, ...) — the exact colour stops from
    theme.css for steel / brass / copper. The shape comes from the
    front generation's design id (lettering orders only — the design
    library is round-only) and applies to both discs, since the back
    is the same physical tag;
  - the artwork layer (.artwrap) sits inset 3.5% (93% of the disc),
    the image object-fit: contain inside it, scaled by the customer's
    design-scale percent around the centre (CSS transform: scale(),
    transform-origin: center);
  - the artwork is blended over the metal with mix-blend-mode:
    multiply at opacity .94, exactly like the preview;
  - the ring hole (.hole) is drawn on top: a dark radial-gradient
    circle, diameter 6.5% of the tag, centred at (50%, 7.75%).

Lettering artwork (front or back, either technique) is rendered with
--blend engraved instead, mirroring the lettering preview's engraving
rendering: the artwork is an engraving map (black = where the laser
digs), so the recessed areas are shaded with a dark warm tone over the
metal and a faint light rim sits under the cut, while the raised
(white) areas keep the bare polished metal. A relief design — a
mostly black field — therefore records as a dark engraved field with
bright raised letters, never as a pasted black disc.

When the order has a second design on the back, the back disc is
rendered the same way and placed beside the front, both labelled.
Under the discs a caption strip records the pet name, size, metal,
back option and order id.

Usage:
  snapshot_pipeline.py compose --front FRONT.png [--back BACK.png]
      --out OUT.png --pet-name NAME --size-mm 30 --metal steel
      --metal-name "Stainless steel" --back-text "Text & phone"
      --order-id ord-... [--scale 100] [--blend multiply|engraved]
      [--shape round|octagon|square]

Exit code 0 and a JSON line on stdout on success; non-zero with the
reason on stderr on failure. The server treats every failure as
non-fatal: the fulfilment emails go out without the snapshot.
"""

import argparse
import json
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

# Final disc diameter in the snapshot; discs are rendered at 2x and
# downscaled for smooth edges.
DISC = 880
SS = 2

# The .stage backdrop in theme.css is a dark gradient (#1d2129 →
# #171b21); a flat mid-tone of it keeps the snapshot neutral.
BACKGROUND = (27, 30, 36)
LABEL_COLOR = (168, 175, 186)
CAPTION_COLOR = (226, 229, 233)
CAPTION_DIM = (168, 175, 186)
DIVIDER_COLOR = (74, 84, 100)

# linear-gradient(135deg, ...) colour stops from theme.css, verbatim.
METAL_GRADIENTS = {
    "steel": [
        (0.00, (232, 234, 236)),
        (0.32, (185, 191, 198)),
        (0.55, (223, 226, 229)),
        (0.82, (152, 160, 168)),
        (1.00, (198, 204, 210)),
    ],
    "brass": [
        (0.00, (240, 216, 150)),
        (0.32, (200, 162, 78)),
        (0.55, (236, 210, 140)),
        (0.82, (163, 127, 51)),
        (1.00, (220, 189, 114)),
    ],
    "copper": [
        (0.00, (242, 195, 165)),
        (0.32, (196, 122, 85)),
        (0.55, (236, 178, 148)),
        (0.82, (156, 90, 60)),
        (1.00, (221, 156, 120)),
    ],
}

HOLE_INNER = (58, 63, 70)   # #3a3f46
HOLE_OUTER = (20, 23, 27)   # #14171b


def gradient_color(stops, t):
    """Interpolate the CSS gradient stops at position t in [0, 1]."""
    if t <= stops[0][0]:
        return stops[0][1]
    for (t0, c0), (t1, c1) in zip(stops, stops[1:]):
        if t <= t1:
            f = 0.0 if t1 == t0 else (t - t0) / (t1 - t0)
            return tuple(round(c0[i] + (c1[i] - c0[i]) * f) for i in range(3))
    return stops[-1][1]


def shape_mask(shape, size_mm, d):
    """The blank's silhouette at render size d (the tag box is d x d):
    a circle for round, the regular octagon of the preview's clip-path
    for octagon, and a square whose corner radius is exactly 1 mm at
    the ordered size for square (d pixels stand for size_mm mm)."""
    mask = Image.new("L", (d, d), 0)
    draw = ImageDraw.Draw(mask)
    if shape == "octagon":
        # The preview's clip-path cuts each corner at 29% — the regular
        # octagon inscribed in the box cuts at 1/(2+sqrt(2)) = 29.29%.
        import math

        a = d / (2 + math.sqrt(2))
        draw.polygon(
            [
                (a, 0),
                (d - a, 0),
                (d, a),
                (d, d - a),
                (d - a, d),
                (a, d),
                (0, d - a),
                (0, a),
            ],
            fill=255,
        )
    elif shape == "square":
        radius = max(1, round(d / size_mm))  # 1 mm at the ordered size
        draw.rounded_rectangle([0, 0, d - 1, d - 1], radius=radius, fill=255)
    else:
        draw.ellipse([0, 0, d - 1, d - 1], fill=255)
    return mask


def metal_disc(metal, shape="round", size_mm=30):
    """The bare tag blank: diagonal CSS gradient clipped to the shape."""
    d = DISC * SS
    stops = METAL_GRADIENTS.get(metal, METAL_GRADIENTS["steel"])
    img = Image.new("RGB", (d, d), stops[0][1])
    draw = ImageDraw.Draw(img)
    # linear-gradient(135deg) on a square runs corner to corner, so the
    # gradient position of a pixel is (x + y) / (2d) — one diagonal line
    # per constant position.
    for s in range(2 * d - 1):
        color = gradient_color(stops, s / (2 * d - 2))
        draw.line([(s, 0), (0, s)], fill=color)
    out = Image.new("RGBA", (d, d), (0, 0, 0, 0))
    out.paste(img, (0, 0), shape_mask(shape, size_mm, d))
    return out


def hole_tile():
    """The .hole element: radial-gradient(circle at 40% 35%, #3a3f46,
    #14171b 70%). Rendered at 4x its final size, then downscaled."""
    size = int(DISC * 0.065) * 4
    fx, fy = size * 0.40, size * 0.35
    # Farthest corner distance = the gradient's 100% radius.
    r_max = max(
        ((fx - x) ** 2 + (fy - y) ** 2) ** 0.5
        for x, y in [(0, 0), (size, 0), (0, size), (size, size)]
    )
    tile = Image.new("RGB", (size, size), HOLE_OUTER)
    draw = ImageDraw.Draw(tile)
    steps = 60
    for i in range(steps, 0, -1):
        t = i / steps  # 1 at the rim → 0 at the focal point
        pos = t  # fraction of r_max
        if pos >= 0.70:
            color = HOLE_OUTER
        else:
            f = pos / 0.70
            color = tuple(
                round(HOLE_INNER[c] + (HOLE_OUTER[c] - HOLE_INNER[c]) * f)
                for c in range(3)
            )
        r = r_max * t
        draw.ellipse([fx - r, fy - r, fx + r, fy + r], fill=color)
    tile = tile.resize((size // 4, size // 4), Image.LANCZOS)
    mask = Image.new("L", tile.size, 0)
    ImageDraw.Draw(mask).ellipse([0, 0, tile.size[0] - 1, tile.size[1] - 1], fill=255)
    out = Image.new("RGBA", tile.size, (0, 0, 0, 0))
    out.paste(tile, (0, 0), mask)
    return out


# The engraved rendering's recess tone: a dark warm near-black, laid
# over the metal at the strength below wherever the artwork map is
# black. The metal keeps a whisper of presence through it, so the
# recess reads as darkened metal, not as a flat black paste.
ENGRAVED_TONE = (24, 20, 16)
ENGRAVED_STRENGTH = 0.92
# The light rim under the cut: the recess mask shifted this many
# final-size pixels down, shown at this strength where the recess
# itself is not.
ENGRAVED_RIM_SHIFT = 2
ENGRAVED_RIM_STRENGTH = 0.30


def engraved_blend(base, layer):
    """The lettering preview's engraving rendering, in PIL.

    `layer` is the fitted artwork map on white (black = recessed).
    Recessed pixels are shaded toward ENGRAVED_TONE at
    ENGRAVED_STRENGTH; a faint light rim — the recess mask shifted
    down, minus the recess itself — lightens the metal just under
    each cut, the way light catches the lower edge of a real groove.
    Raised (white) pixels keep the bare metal untouched.
    """
    recess = ImageChops.invert(layer.convert("L"))
    tone = Image.new("RGB", base.size, ENGRAVED_TONE)
    strength = recess.point(lambda v: round(v * ENGRAVED_STRENGTH))
    shaded = Image.composite(tone, base, strength)
    rim = ImageChops.offset(recess, 0, ENGRAVED_RIM_SHIFT * SS)
    rim = ImageChops.subtract(rim, recess)
    rim = rim.point(lambda v: round(v * ENGRAVED_RIM_STRENGTH))
    lit = ImageChops.add(shaded, Image.merge("RGB", (rim, rim, rim)), 1, 0)
    return lit


def render_disc(art_path, metal, scale_pct, blend="multiply", shape="round", size_mm=30):
    """One tag side, exactly as the preview composes it."""
    d = DISC * SS
    disc = metal_disc(metal, shape, size_mm)
    base = disc.convert("RGB")  # the gradient, opaque inside the silhouette

    # .artwrap: inset 3.5% → a centred box of 93% of the disc. The
    # artwork is object-fit: contain inside it on white (white is what
    # multiply shows the bare metal through).
    box = int(d * 0.93)
    art = Image.open(art_path).convert("RGB")
    fit = min(box / art.width, box / art.height)
    fitted = art.resize(
        (max(1, round(art.width * fit)), max(1, round(art.height * fit))),
        Image.LANCZOS,
    )
    wrap = Image.new("RGB", (box, box), (255, 255, 255))
    wrap.paste(fitted, ((box - fitted.width) // 2, (box - fitted.height) // 2))

    # transform: scale(scale/100), origin at the wrap's centre — which
    # is the disc's centre, since the wrap box is centred.
    layer = Image.new("RGB", (d, d), (255, 255, 255))
    if scale_pct != 100:
        scaled = wrap.resize(
            (max(1, round(box * scale_pct / 100)), max(1, round(box * scale_pct / 100))),
            Image.LANCZOS,
        )
        tmp = Image.new("RGB", (d, d), (255, 255, 255))
        tmp.paste(scaled, ((d - scaled.width) // 2, (d - scaled.height) // 2))
        layer = tmp
    else:
        layer.paste(wrap, ((d - box) // 2, (d - box) // 2))

    if blend == "engraved":
        blended = engraved_blend(base, layer)
    else:
        # mix-blend-mode: multiply at opacity .94 over the metal.
        multiplied = ImageChops.multiply(base, layer)
        blended = Image.blend(multiplied, base, 0.06)
    out = Image.new("RGBA", (d, d), (0, 0, 0, 0))
    out.paste(blended, (0, 0), disc.split()[3])

    # .hole on top: diameter 6.5% of the tag, its top edge at 4.5% →
    # centre at (50%, 7.75%).
    hole = hole_tile()
    hx = int(d * 0.50 - hole.width / 2)
    hy = int(d * 0.0775 - hole.height / 2)
    out.alpha_composite(hole, (hx, hy))
    return out.resize((DISC, DISC), Image.LANCZOS)


def load_font(size, bold=False):
    names = (
        ["DejaVuSans-Bold.ttf"] if bold else ["DejaVuSans.ttf"]
    )
    for directory in (
        "/usr/share/fonts/truetype/dejavu",
        "/usr/share/fonts",
        "/usr/local/share/fonts",
    ):
        for name in names:
            candidate = Path(directory) / name
            if candidate.exists():
                return ImageFont.truetype(str(candidate), size)
    # Pillow's bundled scalable default — always available.
    return ImageFont.load_default(size=size)


def text_width(draw, text, font):
    return draw.textlength(text, font=font)


def compose(args):
    front = render_disc(
        args.front, args.metal, args.scale, args.blend, args.shape, args.size_mm
    )
    # The back is always a library design (or text / blank), so it
    # keeps the library's multiply rendering whatever the front uses —
    # but it is engraved on the same physical tag, so it takes the
    # front's blank shape.
    back = (
        render_disc(args.back, args.metal, args.scale, "multiply", args.shape, args.size_mm)
        if args.back
        else None
    )

    label_font = load_font(30, bold=True)
    caption_font = load_font(42, bold=True)
    detail_font = load_font(31)

    pad = 56
    gap = 64
    label_h = 52
    discs = [("FRONT", front)] + ([("BACK", back)] if back else [])
    width = pad * 2 + DISC * len(discs) + gap * (len(discs) - 1)
    caption_lines = [
        (f"{args.pet_name} · {args.size_mm} mm · {args.metal_name}", caption_font, CAPTION_COLOR),
        (f"Back: {args.back_text}", detail_font, CAPTION_DIM),
        (f"Order {args.order_id} — as previewed at purchase", detail_font, CAPTION_DIM),
    ]
    caption_h = 66 + 48 * len(caption_lines) + 18
    height = pad + label_h + DISC + caption_h + pad // 2

    canvas = Image.new("RGBA", (width, height), BACKGROUND + (255,))
    draw = ImageDraw.Draw(canvas)

    x = pad
    disc_y = pad + label_h
    for label, disc_img in discs:
        # Soft drop shadow under the blank, like .tag's drop-shadow:
        # the disc's own silhouette, so the shadow follows the shape.
        shadow = Image.new("RGBA", (DISC, DISC), (0, 0, 0, 0))
        shadow.paste((0, 0, 0, 140), (0, 0), disc_img.split()[3])
        shadow = shadow.filter(ImageFilter.GaussianBlur(18))
        canvas.alpha_composite(shadow, (x, disc_y + 16))
        canvas.alpha_composite(disc_img, (x, disc_y))
        tw = text_width(draw, label, label_font)
        draw.text((x + (DISC - tw) / 2, pad + 2), label, font=label_font, fill=LABEL_COLOR)
        x += DISC + gap

    cy = disc_y + DISC + 34
    draw.line([(pad, cy), (width - pad, cy)], fill=DIVIDER_COLOR, width=2)
    cy += 26
    for text, font, color in caption_lines:
        tw = text_width(draw, text, font)
        draw.text(((width - tw) / 2, cy), text, font=font, fill=color)
        cy += 48 if font is caption_font else 44

    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    canvas.convert("RGB").save(out_path, "PNG")
    return out_path


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("mode", choices=["compose"])
    parser.add_argument("--front", required=True, type=Path)
    parser.add_argument("--back", type=Path)
    parser.add_argument("--out", required=True, type=Path)
    parser.add_argument("--pet-name", required=True)
    parser.add_argument("--size-mm", required=True, type=int)
    parser.add_argument("--metal", required=True, choices=["steel", "brass", "copper"])
    parser.add_argument("--metal-name", required=True)
    parser.add_argument("--back-text", required=True)
    parser.add_argument("--order-id", required=True)
    parser.add_argument("--scale", type=int, default=100)
    parser.add_argument("--blend", choices=["multiply", "engraved"], default="multiply")
    parser.add_argument("--shape", choices=["round", "octagon", "square"], default="round")
    args = parser.parse_args()

    if not args.front.exists():
        print(f"front artwork not found: {args.front}", file=sys.stderr)
        return 1
    if args.back and not args.back.exists():
        print(f"back artwork not found: {args.back}", file=sys.stderr)
        return 1
    out = compose(args)
    print(json.dumps({"ok": True, "out": str(out)}))
    return 0


if __name__ == "__main__":
    sys.exit(main())
