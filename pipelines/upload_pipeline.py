#!/usr/bin/env python3
"""Customer-upload pipeline for one own-design job (standalone).

Modes:
  run  --job-dir D --shape round|octagon|square
       The action staged the customer's artwork in the job dir:
       source.png always (the client rasterises every upload to a
       PNG of at most 2000 px, so JPG/WebP/SVG all arrive in one
       shape) and source.svg when the original upload was a vector.

       Outputs, mirroring the generation pipelines:
         composite.png   the artwork fitted on a white square — the
                         stage draws it onto the tag exactly like a
                         generated design's composite;
         production.svg  the engraving file: the customer's own SVG
                         when they uploaded one (scripts stripped),
                         otherwise a local vtracer trace of the
                         thresholded artwork with the shop's standard
                         configuration;
         status.json     state/error only.

       No AI is involved and no preview attempt was reserved, so a
       failure here costs the customer nothing.
"""

from __future__ import annotations

import argparse
import json
import re
import sys
import time
from pathlib import Path


def write_status(job_dir: Path, payload: dict) -> None:
    payload = {**payload, "updated_at": int(time.time() * 1000)}
    tmp = job_dir / "status.json.tmp"
    tmp.write_text(json.dumps(payload, ensure_ascii=False), encoding="utf-8")
    tmp.replace(job_dir / "status.json")


def fail(job_dir: Path, message: str) -> int:
    write_status(job_dir, {"status": "failed", "error": message})
    print(message, file=sys.stderr)
    return 1


def trace(clean_path: Path, svg_path: Path) -> None:
    # The shop's standard vtracer configuration, identical to the
    # Ideogram and lettering pipelines.
    import vtracer

    cfg = vtracer.Config.bw()
    cfg.filter_speckle = 12
    cfg.corner_threshold = 60
    cfg.length_threshold = 4.0
    cfg.splice_threshold = 45
    cfg.path_precision = 3
    cfg.simplify = 1.5
    vtracer.convert_file(str(clean_path), str(svg_path), cfg)


def sanitise_svg(text: str) -> str | None:
    """The customer's own vector, made safe to store and hand to the
    workshop: scripts and event handlers out, everything else kept."""
    if "<svg" not in text:
        return None
    text = re.sub(r"<script\b[^>]*>.*?</script>", "", text, flags=re.I | re.S)
    text = re.sub(r"\son\w+\s*=\s*(\"[^\"]*\"|'[^']*')", "", text, flags=re.I)
    text = re.sub(r"javascript\s*:", "", text, flags=re.I)
    return text


def run_job(job_dir: Path, shape: str) -> int:
    from PIL import Image, ImageFilter

    source_png = job_dir / "source.png"
    if not source_png.is_file():
        return fail(job_dir, "The uploaded file did not reach the workshop. Please try again.")
    write_status(job_dir, {"status": "running", "stage": "compositing"})
    try:
        art = Image.open(source_png)
        art.load()
    except Exception:
        return fail(job_dir, "That file could not be read as an image. Please try a PNG or JPG.")

    # Flatten transparency onto white: the engraving map is black on
    # white, and the preview composite is a white square like every
    # generated design's.
    flat = Image.new("RGB", art.size, (255, 255, 255))
    if art.mode in ("RGBA", "LA") or (art.mode == "P" and "transparency" in art.info):
        flat.paste(art, mask=art.convert("RGBA").split()[3])
    else:
        flat.paste(art.convert("RGB"))

    # Preview composite: the artwork contained in a 1200x1200 white
    # square, centred — the stage clips it to the tag's shape.
    canvas = Image.new("RGB", (1200, 1200), (255, 255, 255))
    fitted = flat.copy()
    fitted.thumbnail((1200, 1200), Image.LANCZOS)
    canvas.paste(fitted, ((1200 - fitted.width) // 2, (1200 - fitted.height) // 2))
    canvas.save(job_dir / "composite.png")

    write_status(job_dir, {"status": "running", "stage": "tracing"})
    source_svg = job_dir / "source.svg"
    if source_svg.is_file():
        cleaned = sanitise_svg(source_svg.read_text(encoding="utf-8", errors="ignore"))
        if cleaned:
            (job_dir / "production.svg").write_text(cleaned, encoding="utf-8")
            write_status(job_dir, {"status": "done", "stage": "done"})
            return 0
    # Raster path: median-3 clean, threshold at 160 (the Ideogram
    # pipeline's rule), then the standard trace.
    grey = flat.convert("L").filter(ImageFilter.MedianFilter(3))
    bw = grey.point(lambda v: 0 if v < 160 else 255)
    bw.save(job_dir / "clean.png")
    try:
        trace(job_dir / "clean.png", job_dir / "production.svg")
    except Exception as exc:
        return fail(job_dir, f"The design could not be prepared for engraving ({exc}).")
    if not (job_dir / "production.svg").is_file():
        return fail(job_dir, "The design could not be prepared for engraving.")
    write_status(job_dir, {"status": "done", "stage": "done"})
    return 0


def main() -> int:
    parser = argparse.ArgumentParser()
    sub = parser.add_subparsers(dest="mode", required=True)
    run = sub.add_parser("run")
    run.add_argument("--job-dir", required=True)
    run.add_argument("--shape", default="round")
    args = parser.parse_args()
    return run_job(Path(args.job_dir), args.shape)


if __name__ == "__main__":
    sys.exit(main())
