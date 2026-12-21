#!/usr/bin/env python3
"""Gemini + local vtracer lettering pipeline for one name generation.

Modes:
  run  --job-dir D --name NAME --style STYLE_NAME --size {1K|2K|4K}
       [--shape {round|octagonal|hammer}] [--technique {line|relief}]
       Draws the customer's name whole in the chosen lettering style with
       the Gemini image API, cleans the artwork with OpenCV and traces it
       to a production SVG locally with vtracer. Progress and the final
       outcome are written to <job-dir>/status.json (kept small: state and
       error only); the finished files are <job-dir>/raw.png (the Gemini
       result), <job-dir>/clean.png (the cleaned artwork),
       <job-dir>/composite.png (a copy of clean.png — the preview the
       completion callback stores) and <job-dir>/production.svg.
       For the hammer shape the cleaned artwork is first fitted into the
       workshop's exact Mjölnir blank contour (design-assets/
       HAMMER-Contour.svg): scaled inside the contour's bounding box with
       a small margin, centred, and clipped so nothing sits outside the
       silhouette. The contour file's viewBox is already tight around the
       hammer, so the fitted image is rendered in the contour's own
       viewBox frame — the hammer fills the preview, at the same
       long-edge resolution as the cleaned artwork. (If a future contour
       export ever puts the silhouette on a mostly-empty page again, the
       frame falls back to the silhouette's bounding box plus a small
       margin.) That fitted image is saved as <job-dir>/fitted.png,
       becomes the composite preview, and is what gets traced — so the
       production SVG's coordinate frame is the contour's own frame,
       with the blank's proportions exact (uniform scale only, never
       stretched); scale it to the 25/30 mm blank width when engraving.

The pipeline body (STYLES, build_prompt, clean_artwork, generate_artwork)
is the workshop owner's own PATHFORM pipeline, unchanged in behaviour; only
the interactive prompts became CLI arguments, the API key comes from the
GEMINI_API_KEY environment variable, and the tracing runs locally
with vtracer instead of an external tracing service.
"""

from __future__ import annotations

import argparse
import json
import os
import sys
import time
from pathlib import Path

NOT_CONNECTED = (
    "Lettering generation is not connected yet — the Gemini API key has not "
    "been added by the workshop. It did not use one of your attempts."
)


def gemini_credential() -> str:
    # The standalone shop reads the key straight from the environment
    # (set it in the host's environment variables / .env file).
    key = os.getenv("GEMINI_API_KEY", "").strip()
    if not key:
        raise RuntimeError("GEMINI_API_KEY is not set")
    return key


def write_status(job_dir: Path, payload: dict) -> None:
    payload = {**payload, "updated_at": int(time.time() * 1000)}
    tmp = job_dir / "status.json.tmp"
    tmp.write_text(json.dumps(payload, ensure_ascii=False), encoding="utf-8")
    tmp.replace(job_dir / "status.json")


def fail(job_dir: Path, message: str) -> int:
    write_status(job_dir, {"status": "failed", "error": message})
    print(message, file=sys.stderr)
    return 1


STYLES = {
    "Graffiti": (
        "Create expressive hand-lettered street graffiti typography with bold "
        "flowing letterforms, controlled angular accents and an integrated "
        "swooping underline. Use a few purposeful graphic flourishes. Keep "
        "every letter distinct and readable."
        " Compose the whole design round and centred, shaped to fit inside a round tag, but draw no circle outline, ring border or circular contour line anywhere in the artwork: the outer edge of the design is formed by the letters and the motif elements themselves, never by a drawn circle."
    ),
    "Luxury Calligraphy": (
        "Create refined custom calligraphic lettering with graceful connected "
        "strokes, elegant swashes and balanced flourishes. Use sufficiently "
        "sturdy strokes and open counters for small-scale engraving."
        " Compose the whole design round and centred, shaped to fit inside a round tag, but draw no circle outline, ring border or circular contour line anywhere in the artwork: the outer edge of the design is formed by the letters and the motif elements themselves, never by a drawn circle."
    ),
    "Gothic Blackletter": (
        "Create bold Gothic blackletter typography with angular strokes, "
        "distinctive pointed terminals and restrained medieval ornament. "
        "Keep letter counters open and the name clearly readable."
        " Compose the whole design round and centred, shaped to fit inside a round tag, but draw no circle outline, ring border or circular contour line anywhere in the artwork: the outer edge of the design is formed by the letters and the motif elements themselves, never by a drawn circle."
    ),
    "Wild West Western": (
        "Create vintage Western saloon lettering with bold slab serifs, "
        "slightly arched typography and restrained engraved scrollwork. "
        "Use strong silhouettes and generous spacing."
        " Compose the whole design round and centred, shaped to fit inside a round tag, but draw no circle outline, ring border or circular contour line anywhere in the artwork: the outer edge of the design is formed by the letters and the motif elements themselves, never by a drawn circle."
    ),
    "Norse Viking": (
        "Create strong custom lettering with angular Norse-inspired forms "
        "and a few interwoven Nordic bands. Use clear over-under crossings "
        "and broad shapes. Do not add runes or extra inscriptions."
        " Compose the whole design round and centred, shaped to fit inside a round tag, but draw no circle outline, ring border or circular contour line anywhere in the artwork: the outer edge of the design is formed by the letters and the motif elements themselves, never by a drawn circle."
    ),
    "Vintage Cartoon": (
        "Create playful vintage cartoon lettering with rounded expressive "
        "forms, lively curves and a few comic-style accent shapes. "
        "Avoid faces, speech bubbles and additional text."
        " Compose the whole design round and centred, shaped to fit inside a round tag, but draw no circle outline, ring border or circular contour line anywhere in the artwork: the outer edge of the design is formed by the letters and the motif elements themselves, never by a drawn circle."
    ),
    "Japanese Ink": (
        "Create expressive brush-inspired Latin lettering with controlled "
        "tapered strokes, balanced negative space and a restrained Japanese "
        "wave motif. Avoid Japanese characters and tiny ink splatters."
        " Compose the whole design round and centred, shaped to fit inside a round tag, but draw no circle outline, ring border or circular contour line anywhere in the artwork: the outer edge of the design is formed by the letters and the motif elements themselves, never by a drawn circle."
    ),
    "Art Nouveau": (
        "Create elegant Art Nouveau lettering with flowing whiplash curves, "
        "stylized leaves and botanical tendrils integrated around the name. "
        "Keep the composition balanced and the strokes robust."
        " Compose the whole design round and centred, shaped to fit inside a round tag, but draw no circle outline, ring border or circular contour line anywhere in the artwork: the outer edge of the design is formed by the letters and the motif elements themselves, never by a drawn circle."
    ),
    "Cyberpunk Tech": (
        "Create futuristic geometric lettering with angular cuts, precise "
        "parallel accents and restrained technical linework. Avoid tiny "
        "circuit details and unreadable letter breaks."
        " Compose the whole design round and centred, shaped to fit inside a round tag, but draw no circle outline, ring border or circular contour line anywhere in the artwork: the outer edge of the design is formed by the letters and the motif elements themselves, never by a drawn circle."
    ),
    "Luxury Monogram": (
        "Create a sophisticated custom wordmark using refined interlocking "
        "letterforms and elegant ornamental flourishes. Preserve the full name "
        "in its original order, with every letter readable."
        " Compose the whole design round and centred, shaped to fit inside a round tag, but draw no circle outline, ring border or circular contour line anywhere in the artwork: the outer edge of the design is formed by the letters and the motif elements themselves, never by a drawn circle."
    ),
    "Celtic Nordic Ornamental": (
        "Create original readable lettering framed by elegant Celtic and "
        "Nordic knotwork, broad interwoven bands and balanced curves. "
        "Use deliberate crossings and generous open spaces."
        " Compose the whole design round and centred, shaped to fit inside a round tag, but draw no circle outline, ring border or circular contour line anywhere in the artwork: the outer edge of the design is formed by the letters and the motif elements themselves, never by a drawn circle."
    ),
    "Egyptian": (
        "Create bold ancient Egyptian-inspired lettering with strong "
        "carved-stone forms, subtle hieroglyph-inspired details and a "
        "restrained scarab or winged accent. Keep the letters "
        "monumental, symmetrical and clearly readable, with sturdy "
        "strokes for engraving. Avoid actual hieroglyph inscriptions "
        "and tiny details. IMPORTANT: draw no circle outline, ring, "
        "disc, sun disc or round hole element anywhere in the artwork "
        "— no circular frame or border around the composition and no "
        "round motif above, behind or around the name. The circular "
        "composition area stays invisible; only the lettering and the "
        "Egyptian accents are drawn."
        " Compose the whole design round and centred, shaped to fit inside a round tag, but draw no circle outline, ring border or circular contour line anywhere in the artwork: the outer edge of the design is formed by the letters and the motif elements themselves, never by a drawn circle."
    ),
    "Greek Mythology": (
        "Create classical Greek-inspired lettering with chiselled marble "
        "forms, elegant flared terminals and a restrained laurel branch or "
        "meander (Greek key) motif. Keep the lettering dignified, well "
        "spaced and clearly readable. Avoid extra inscriptions and "
        "fine cracks or texture."
        " Compose the whole design round and centred, shaped to fit inside a round tag, but draw no circle outline, ring border or circular contour line anywhere in the artwork: the outer edge of the design is formed by the letters and the motif elements themselves, never by a drawn circle."
    ),
    "Roman Legion": (
        "Create strong Roman imperial lettering with carved capital "
        "forms, sharp serifs and a restrained laurel branch or eagle-wing "
        "accent. Keep the composition disciplined and symmetrical, "
        "with bold strokes suited to engraving. Avoid extra Latin "
        "words and tiny details."
        " Compose the whole design round and centred, shaped to fit inside a round tag, but draw no circle outline, ring border or circular contour line anywhere in the artwork: the outer edge of the design is formed by the letters and the motif elements themselves, never by a drawn circle."
    ),
    "Medieval Knight": (
        "Create heraldic medieval lettering with strong upright forms, "
        "restrained shield or sword accents and simple banner curves. "
        "Keep every letter bold, upright and clearly readable, with "
        "generous counters for engraving. Avoid busy heraldic scenes "
        "and tiny ornament."
        " Compose the whole design round and centred, shaped to fit inside a round tag, but draw no circle outline, ring border or circular contour line anywhere in the artwork: the outer edge of the design is formed by the letters and the motif elements themselves, never by a drawn circle."
    ),
    "Pirate": (
        "Create adventurous pirate lettering with bold weathered "
        "forms, rope-like curves and a restrained anchor or cutlass "
        "accent. Keep the name large, legible and well balanced, with "
        "sturdy strokes. Avoid finely detailed skulls, extra words "
        "and tiny splinters."
        " Compose the whole design round and centred, shaped to fit inside a round tag, but draw no circle outline, ring border or circular contour line anywhere in the artwork: the outer edge of the design is formed by the letters and the motif elements themselves, never by a drawn circle."
    ),
    "Steampunk": (
        "Create Victorian steampunk lettering with bold mechanical "
        "forms, restrained gear and rivet accents integrated around "
        "the letters. Keep the letterforms strong and readable, with "
        "details large enough for engraving. Avoid tiny gears, thin "
        "spokes and clutter."
        " Compose the whole design round and centred, shaped to fit inside a round tag, but draw no circle outline, ring border or circular contour line anywhere in the artwork: the outer edge of the design is formed by the letters and the motif elements themselves, never by a drawn circle."
    ),
    "Space Sci-Fi": (
        "Create clean futuristic space lettering with smooth "
        "aerodynamic forms, a restrained orbit arc or star accent "
        "and generous spacing. Keep the letters bold, simple and "
        "clearly readable. Avoid tiny stars, thin hairline trails "
        "and busy cosmic detail."
        " Compose the whole design round and centred, shaped to fit inside a round tag, but draw no circle outline, ring border or circular contour line anywhere in the artwork: the outer edge of the design is formed by the letters and the motif elements themselves, never by a drawn circle."
    ),
    "Rock Metal": (
        "Create powerful heavy-metal lettering with sharp angular "
        "forms, bold spikes and strong symmetrical energy. Keep every "
        "letter distinct and readable, with thick strokes suited to "
        "engraving. Avoid illegible extreme distortion, dripping "
        "effects and tiny details."
        " Compose the whole design round and centred, shaped to fit inside a round tag, but draw no circle outline, ring border or circular contour line anywhere in the artwork: the outer edge of the design is formed by the letters and the motif elements themselves, never by a drawn circle."
    ),
    "Art Deco": (
        "Create elegant 1920s Art Deco lettering with bold geometric "
        "letterforms, tall symmetrical capitals, stepped architectural "
        "forms and restrained sunburst-ray or chevron accents. Keep "
        "the lettering crisp, glamorous and clearly readable, with "
        "sturdy strokes suited to engraving. Avoid thin hairlines, "
        "tiny details and extra words."
        " Compose the whole design round and centred, shaped to fit inside a round tag, but draw no circle outline, ring border or circular contour line anywhere in the artwork: the outer edge of the design is formed by the letters and the motif elements themselves, never by a drawn circle."
    ),
}


# One composition block per tag shape. The customer's chosen shape puts its
# block into the prompt's COMPOSITION section, so the artwork is drawn to
# fit the blank it will be engraved on.
SHAPES = {
    "round": (
        "Fit the whole composition inside a circle. The circle is only "
        "an invisible boundary — never draw its outline. Keep every element "
        "within a circular safe area, well inside the edge with a clear, "
        "even margin of white all around; nothing may cross or touch the "
        "circle's boundary. The name may curve gently along the bottom arc "
        "of the circle. Draw nothing outside the circle."
    ),
    "octagonal": (
        "Fit the whole composition inside a regular octagon — an "
        "eight-sided outline with cut corners. Keep every element inside "
        "an octagonal safe area with a clear margin from the edges, and "
        "leave all the corners empty. Nothing may cross or touch the "
        "octagon's outline. Draw nothing outside the octagon."
    ),
    "hammer": (
        "Fit the whole composition inside the silhouette of Thor's hammer "
        "(Mjölnir): a wide hammer head at the bottom ending in a downward "
        "point, a narrow handle rising from the head, a small "
        "diamond-shaped pommel on the handle, and a small round ring loop "
        "at the very top. Concentrate the name and the main motif in the "
        "wide head and the lower part of the silhouette, where there is "
        "room. The name must sit well inside the wide hammer head with a "
        "clear margin of empty space on both sides: make the name at most "
        "about 80% as wide as the hammer head and centred in the head, so "
        "no letter touches or is clipped by the silhouette edge and the "
        "outer letters are never squeezed against the sides. If the name "
        "would be too wide, make the letters narrower rather than letting "
        "them reach the edges. The narrow handle may carry knotwork "
        "bands or pattern — that is welcome, it does not have to stay "
        "plain. Draw nothing inside the top ring loop — it stays empty. "
        "Nothing may fall outside the hammer silhouette."
    ),
}


# The two engraving techniques. The artwork is an engraving MAP in both:
# black always marks where the laser digs (the recessed area), white
# stays raised and polished. The techniques differ only in WHAT is black:
#   line   — the letter strokes and motif lines are black on white; the
#            laser cuts the lines themselves.
#   relief — the whole field is solid black and is cut away, so the name
#            and motif stand raised in white (the HULDA-style filled
#            relief). The relief block below is added to the prompt and
#            the OUTPUT section is swapped, so the generated artwork
#            itself carries the relief polarity — white lettering on a
#            black field — and cleans/traces exactly like a line design.
TECHNIQUES = ("line", "relief")

RELIEF_DIRECTION = """
TECHNIQUE — FILLED RELIEF:
Render the design as a deep filled relief, not as line work. The whole
composition area is one solid filled BLACK field: a filled round field
for a round composition, filling the shape's safe area almost to its
boundary and leaving only a narrow, even white margin outside the field
on the canvas. The name and the motif are drawn as bold solid WHITE
shapes standing out of the black field — the white shapes are what
stays raised and polished, the black field around them is what gets
engraved away. Every letter and motif element must be a strong filled
form with thick, sturdy strokes: widen any stroke that would be a thin
line into a bold shape, and turn fine decorative linework into solid
silhouettes. No thin lines, no hairline details, no hatching-only or
outline-only elements anywhere — if an element cannot be drawn as a
bold filled white shape, leave it out. The field's edge is the filled
shape itself: draw no circle outline, ring border or contour line
around or inside the field.
"""

RELIEF_OUTPUT = """Flat 2D black-and-white artwork. One solid pure black (#000000) filled
field on a pure white (#FFFFFF) canvas, with the name and motif as solid
pure white (#FFFFFF) shapes inside the field. The black field represents
the area to engrave away; the white shapes stay raised. Use crisp,
smooth, vector-friendly contours and clear gaps between the white
shapes. Avoid gray, gradients, shadows, textures, crosshatching, tiny
islands, speckles and hairlines. No metal, product photograph, mockup
or 3D effect."""

LINE_OUTPUT = """Flat 2D black-and-white artwork. Solid pure black (#000000) shapes on a
pure white (#FFFFFF) background. Black areas represent the areas to engrave.
Use crisp, smooth, vector-friendly contours, sturdy strokes and clear gaps.
Avoid gray, gradients, shadows, textures, crosshatching, tiny islands,
speckles and hairlines. No metal, product photograph, mockup or 3D effect."""


def build_prompt(
    name: str, style: str, shape: str = "round", technique: str = "line"
) -> str:
    relief = technique == "relief"
    return f"""Create an original personalized engraving design.

NAME: {name}
STYLE: {style}

STYLE DIRECTION:
{STYLES[style]}
{RELIEF_DIRECTION if relief else ""}
COMPOSITION:
{SHAPES[shape]}

Make the name the dominant visual element. Invent original lettering and
decorative elements appropriate to the style. Center the complete artwork
on a square white canvas with generous margins. Keep all details connected
or clearly separated and suitable for a 25–30 mm engraving.

TEXT:
The only text must be exactly "{name}". Spell it exactly as provided.
Preserve the capitalization and any accent marks. Show the name once.
No extra letters, numbers, signatures or watermarks.

OUTPUT:
{RELIEF_OUTPUT if relief else LINE_OUTPUT}
"""


THRESHOLD = 180
MIN_BLACK_AREA = 35
MAX_WHITE_HOLE_AREA = 35


def clean_artwork(image):
    import cv2
    import numpy as np

    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    _, bw = cv2.threshold(gray, THRESHOLD, 255, cv2.THRESH_BINARY)
    black = cv2.bitwise_not(bw)
    count, labels, stats, _ = cv2.connectedComponentsWithStats(black, connectivity=8)
    keep = stats[:, cv2.CC_STAT_AREA] >= MIN_BLACK_AREA
    keep[0] = False
    black = (keep[labels].astype(np.uint8) * 255)
    bw = cv2.bitwise_not(black)
    count, labels, stats, _ = cv2.connectedComponentsWithStats(bw, connectivity=8)
    height, width = bw.shape
    fill = np.zeros(count, dtype=bool)
    for label in range(1, count):
        x, y, w, h, area = stats[label]
        touches_edge = x == 0 or y == 0 or x + w >= width or y + h >= height
        fill[label] = area < MAX_WHITE_HOLE_AREA and not touches_edge
    bw[fill[labels]] = 0
    return bw


def generate_artwork(prompt, api_key, model, size):
    import base64

    import cv2
    import numpy as np
    from google import genai

    client = genai.Client(api_key=api_key)
    try:
        response = client.interactions.create(
            model=model,
            input=prompt,
            response_format={"type": "image", "aspect_ratio": "1:1", "image_size": size},
        )
        result = response.output_image
        if not result or not result.data:
            raise RuntimeError("Gemini did not return an image.")
        data = base64.b64decode(result.data)
        image = cv2.imdecode(np.frombuffer(data, np.uint8), cv2.IMREAD_COLOR)
        if image is None:
            raise RuntimeError("Could not decode the Gemini image.")
        return image
    finally:
        client.close()


def save_png(path, image):
    import cv2

    ok, encoded = cv2.imencode(".png", image)
    if not ok:
        raise RuntimeError(f"Could not encode {path}")
    path.write_bytes(encoded.tobytes())


def trace(clean_path, svg_path):
    # Local vtracer trace with the same configuration the Ideogram pipeline
    # uses for its production SVG.
    import vtracer

    cfg = vtracer.Config.bw()
    cfg.filter_speckle = 12
    cfg.corner_threshold = 60
    cfg.length_threshold = 4.0
    cfg.splice_threshold = 45
    cfg.path_precision = 3
    cfg.simplify = 1.5
    vtracer.convert_file(str(clean_path), str(svg_path), cfg)


HAMMER_CONTOUR = Path(__file__).resolve().parent / "design-assets" / "HAMMER-Contour.svg"
# Even margin kept between the fitted artwork and the blank's bounding box,
# as a fraction of the box width.
HAMMER_FIT_MARGIN = 0.04
# Fallback frame only: margin kept around the contour's bounding box if a
# contour export ever puts the silhouette on a mostly-empty page again
# (see hammer_crop_viewbox), as a fraction of the box width, on every side.
HAMMER_CROP_MARGIN = 0.03
# If the silhouette covers less than this share of the contour's viewBox
# in either dimension, the viewBox is treated as a page, not a frame, and
# the bounding-box crop above takes over.
HAMMER_FRAME_MIN_COVERAGE = 0.6

_hammer_geometry_cache = None


def _hammer_geometry():
    """Parse the contour SVG once: viewBox, silhouette path, ring hole,
    and the silhouette's bounding box in SVG units.

    The file (HAMMER-Contour.svg) draws the outline stroke-only
    (fill: none) on a viewBox already tight around the hammer
    (190.27 x 245.16); the silhouette is the outline path FILLED, and
    the ring hole is a separate <ellipse> element. The bounding box is
    measured by rendering the filled silhouette once at a probe scale
    and reading back where it actually sits.
    """
    global _hammer_geometry_cache
    if _hammer_geometry_cache is not None:
        return _hammer_geometry_cache

    import re

    import numpy as np

    svg = HAMMER_CONTOUR.read_text(encoding="utf-8")
    vb = re.search(r'viewBox="([\d.]+) ([\d.]+) ([\d.]+) ([\d.]+)"', svg)
    path_d = re.search(r'<path[^>]*\bd="([^"]+)"', svg)
    if not vb or not path_d:
        raise RuntimeError("The hammer contour file could not be read.")
    vb_x, vb_y, vb_w, vb_h = (float(vb.group(i)) for i in range(1, 5))

    hole = re.search(
        r'<ellipse[^>]*\bcx="([\d.]+)"[^>]*\bcy="([\d.]+)"[^>]*\brx="([\d.]+)"[^>]*\bry="([\d.]+)"',
        svg,
    )
    hole = tuple(float(hole.group(i)) for i in range(1, 5)) if hole else None

    probe_scale = 4.0
    probe = _render_filled(
        path_d.group(1),
        vb_x,
        vb_y,
        vb_w,
        vb_h,
        max(1, round(vb_w * probe_scale)),
        max(1, round(vb_h * probe_scale)),
    )
    ys, xs = np.nonzero(probe < 128)
    if len(xs) == 0:
        raise RuntimeError("The hammer contour rendered empty.")
    bbox = (
        vb_x + xs.min() / probe_scale,
        vb_y + ys.min() / probe_scale,
        vb_x + (xs.max() + 1) / probe_scale,
        vb_y + (ys.max() + 1) / probe_scale,
    )
    _hammer_geometry_cache = {
        "path_d": path_d.group(1),
        "hole": hole,
        "bbox": bbox,
        "viewbox": (vb_x, vb_y, vb_w, vb_h),
    }
    return _hammer_geometry_cache


def _render_filled(path_d, vb_x, vb_y, vb_w, vb_h, out_w, out_h):
    """Render the filled silhouette for one viewBox as a grey array
    (0 inside the silhouette, 255 outside)."""
    import io

    import cairosvg
    import numpy as np
    from PIL import Image

    filled = (
        f'<svg xmlns="http://www.w3.org/2000/svg" '
        f'viewBox="{vb_x} {vb_y} {vb_w} {vb_h}">'
        f'<path d="{path_d}" fill="#000000"/></svg>'
    )
    png = cairosvg.svg2png(
        bytestring=filled.encode("utf-8"),
        output_width=out_w,
        output_height=out_h,
    )
    # CairoSVG draws on transparency; composite over white before reading
    # the grey values, or the empty canvas reads as black.
    rgba = Image.open(io.BytesIO(png)).convert("RGBA")
    white_bg = Image.new("RGBA", rgba.size, (255, 255, 255, 255))
    return np.asarray(Image.alpha_composite(white_bg, rgba).convert("L"))


def hammer_crop_viewbox():
    """The frame the fitted image is rendered in, in SVG units
    (x, y, width, height).

    Normally this is the contour file's own viewBox: HAMMER-Contour.svg
    is already cropped tight around the hammer, so the silhouette fills
    the frame. Safety net: if the measured silhouette covers only a
    small share of the viewBox in either dimension (a page-style export
    with the hammer small in the middle), fall back to the silhouette's
    bounding box plus a small margin on every side.
    """
    geo = _hammer_geometry()
    vb_x, vb_y, vb_w, vb_h = geo["viewbox"]
    bx0, by0, bx1, by1 = geo["bbox"]
    if (bx1 - bx0) >= HAMMER_FRAME_MIN_COVERAGE * vb_w and (
        by1 - by0
    ) >= HAMMER_FRAME_MIN_COVERAGE * vb_h:
        return (vb_x, vb_y, vb_w, vb_h)
    margin = HAMMER_CROP_MARGIN * (bx1 - bx0)
    return (
        bx0 - margin,
        by0 - margin,
        (bx1 - bx0) + 2 * margin,
        (by1 - by0) + 2 * margin,
    )


def hammer_mask(width: int, height: int):
    """The owner's exact hammer blank as a binary mask at canvas size.

    Returns a uint8 array (height x width) that is 255 inside the filled
    silhouette from design-assets/HAMMER-Contour.svg and 0 outside. The
    SVG is an outline drawing (a stroked path, fill: none, plus a small
    ellipse for the ring hole), so the mask is built by filling the
    path; the ring hole (the ellipse) is punched back out, because no
    artwork can sit where the ring goes through the blank. Only the
    frame from hammer_crop_viewbox() — the contour's own viewBox — is
    mapped onto the canvas, with a uniform scale, centred, so the
    hammer fills the frame and is never stretched.
    """
    import cv2
    import numpy as np

    geo = _hammer_geometry()
    crop_x, crop_y, crop_w, crop_h = hammer_crop_viewbox()
    scale = min(width / crop_w, height / crop_h)
    render_w = max(1, round(crop_w * scale))
    render_h = max(1, round(crop_h * scale))
    rendered = _render_filled(
        geo["path_d"], crop_x, crop_y, crop_w, crop_h, render_w, render_h
    )

    mask = np.full((height, width), 255, dtype=np.uint8)
    off_x = (width - render_w) // 2
    off_y = (height - render_h) // 2
    mask[off_y : off_y + render_h, off_x : off_x + render_w] = rendered
    mask = np.where(mask < 128, 255, 0).astype(np.uint8)

    if geo["hole"]:
        cx_svg, cy_svg, rx_svg, ry_svg = geo["hole"]
        cx = int(round(off_x + (cx_svg - crop_x) * scale))
        cy = int(round(off_y + (cy_svg - crop_y) * scale))
        axes = (
            max(1, int(round(rx_svg * scale))),
            max(1, int(round(ry_svg * scale))),
        )
        cv2.ellipse(mask, (cx, cy), axes, 0, 0, 360, 0, thickness=-1)
    return mask


def fit_to_hammer(clean):
    """Scale the cleaned artwork into the exact hammer blank and clip it.

    The output frame is the contour's own viewBox (see
    hammer_crop_viewbox), sized so its long edge matches the cleaned
    artwork's long edge — the hammer fills the preview instead of
    sitting small in the middle of a page. The artwork's own bounding
    box is scaled
    (uniformly, never stretched) to fit inside the contour's bounding
    box with an even margin of HAMMER_FIT_MARGIN of the box width on
    every side, centred on the box; then every pixel outside the
    filled contour (ring hole included) is cut to white, so anything
    Gemini drew outside the real blank is gone. Proportions are exact
    throughout, so the traced SVG corresponds to the real blank once
    scaled to its 25/30 mm width.
    """
    import cv2
    import numpy as np

    _, _, crop_w, crop_h = hammer_crop_viewbox()
    long_edge = max(clean.shape)
    if crop_w >= crop_h:
        width, height = long_edge, max(1, round(long_edge * crop_h / crop_w))
    else:
        width, height = max(1, round(long_edge * crop_w / crop_h)), long_edge

    mask = hammer_mask(width, height)
    ys, xs = np.nonzero(mask)
    if len(xs) == 0:
        raise RuntimeError("The hammer contour rendered empty.")
    bx0, bx1 = int(xs.min()), int(xs.max())
    by0, by1 = int(ys.min()), int(ys.max())
    box_w = bx1 - bx0 + 1

    margin = HAMMER_FIT_MARGIN * box_w
    ix0, iy0 = bx0 + margin, by0 + margin
    ix1, iy1 = bx1 - margin, by1 - margin
    inner_w, inner_h = ix1 - ix0, iy1 - iy0

    black = clean < 128
    ays, axs = np.nonzero(black)
    if len(axs) == 0:
        raise RuntimeError("The cleaned artwork is empty — nothing to fit.")
    ax0, ax1 = int(axs.min()), int(axs.max())
    ay0, ay1 = int(ays.min()), int(ays.max())
    art_w, art_h = ax1 - ax0 + 1, ay1 - ay0 + 1

    scale = min(inner_w / art_w, inner_h / art_h)
    new_w = max(1, int(round(art_w * scale)))
    new_h = max(1, int(round(art_h * scale)))
    crop = clean[ay0 : ay1 + 1, ax0 : ax1 + 1]
    interp = cv2.INTER_AREA if scale < 1 else cv2.INTER_LINEAR
    resized = cv2.resize(crop, (new_w, new_h), interpolation=interp)
    _, resized = cv2.threshold(resized, THRESHOLD, 255, cv2.THRESH_BINARY)

    fitted = np.full((height, width), 255, dtype=np.uint8)
    px = int(round(ix0 + (inner_w - new_w) / 2))
    py = int(round(iy0 + (inner_h - new_h) / 2))
    fitted[py : py + new_h, px : px + new_w] = resized
    fitted[mask == 0] = 255
    return fitted


def run_job(
    job_dir: Path,
    name: str,
    style: str,
    size: str,
    shape: str = "round",
    technique: str = "line",
) -> int:
    # Resolve the Gemini credential FIRST, before importing cv2 /
    # google-genai: until the workshop sets GEMINI_API_KEY, every
    # lettering job ends here with the honest not-connected message and
    # never touches an attempt.
    try:
        gemini_key = gemini_credential()
    except Exception:
        return fail(job_dir, NOT_CONNECTED)

    if style not in STYLES:
        return fail(job_dir, f"Unknown lettering style: {style}.")

    if shape not in SHAPES:
        return fail(job_dir, f"Unknown tag shape: {shape}.")

    if technique not in TECHNIQUES:
        return fail(job_dir, f"Unknown engraving technique: {technique}.")

    # The name goes to the prompt exactly as the customer typed it — the
    # prompt preserves capitalization, so it is never uppercased here.
    prompt = build_prompt(name, style, shape, technique)
    # Keep the exact prompt with the job, so a run can be verified against
    # the style and shape blocks it was built from.
    (job_dir / "prompt.txt").write_text(prompt, encoding="utf-8")
    model = os.getenv("GEMINI_IMAGE_MODEL", "gemini-3-pro-image").strip() or "gemini-3-pro-image"

    try:
        write_status(job_dir, {"status": "running", "stage": "generating"})
        image = generate_artwork(prompt, gemini_key, model, size)
        save_png(job_dir / "raw.png", image)

        write_status(job_dir, {"status": "running", "stage": "cleaning"})
        clean_path = job_dir / "clean.png"
        clean = clean_artwork(image)
        save_png(clean_path, clean)

        trace_source = clean_path
        if shape == "hammer":
            # Fit the artwork into the workshop's exact blank before
            # tracing: what is traced (and previewed) is the fitted image,
            # with nothing left outside the real silhouette.
            write_status(job_dir, {"status": "running", "stage": "fitting"})
            fitted_path = job_dir / "fitted.png"
            save_png(fitted_path, fit_to_hammer(clean))
            trace_source = fitted_path

        # The preview the completion callback stores is the image that
        # gets traced: the fitted artwork for the hammer, the cleaned
        # artwork for the other shapes.
        (job_dir / "composite.png").write_bytes(trace_source.read_bytes())

        write_status(job_dir, {"status": "running", "stage": "tracing"})
        trace(trace_source, job_dir / "production.svg")
    except Exception as exc:  # a failed step reports; it never fakes a file
        return fail(job_dir, f"The lettering generation did not come through ({exc}).")

    write_status(job_dir, {"status": "done", "stage": "done"})
    return 0


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("mode", choices=["run"])
    parser.add_argument("--job-dir", required=True, type=Path)
    parser.add_argument("--name", required=True)
    parser.add_argument("--style", required=True)
    parser.add_argument("--size", required=True, choices=["1K", "2K", "4K"])
    parser.add_argument("--shape", choices=["round", "octagonal", "hammer"], default="round")
    parser.add_argument("--technique", choices=list(TECHNIQUES), default="line")
    args = parser.parse_args()
    args.job_dir.mkdir(parents=True, exist_ok=True)
    try:
        return run_job(
            args.job_dir, args.name, args.style, args.size, args.shape, args.technique
        )
    except Exception as exc:
        return fail(args.job_dir, f"Generation failed unexpectedly ({exc}).")


if __name__ == "__main__":
    raise SystemExit(main())
