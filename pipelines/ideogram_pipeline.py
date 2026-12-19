#!/usr/bin/env python3
"""Ideogram Precise Edit pipeline for one name generation (standalone).

Modes:
  run  --job-dir D --design-id ID --old-name OLD --new-name NEW --quality Q
       Calls the Ideogram 4.6 Precise Edit API directly with the
       IDEOGRAM_API_KEY environment variable, downloads the result,
       composites it with the original design (pixels outside the mask
       come from the original exactly), thresholds the composite and
       traces it to SVG with vtracer. Progress and the final outcome are
       written to <job-dir>/status.json (kept small: state and error
       only); the finished files are <job-dir>/composite.png and
       <job-dir>/production.svg.
"""

from __future__ import annotations

import argparse
import json
import mimetypes
import os
import subprocess
import sys
import time
import urllib.error
import urllib.request
import uuid
from pathlib import Path

ASSETS = Path(__file__).resolve().parent / "design-assets"
API_URL = "https://api.ideogram.ai/v2/image/precise-edit/ideogram-4-6"

NOT_CONNECTED = (
    "Design generation is not connected yet — the Ideogram API key has "
    "not been added by the workshop. It did not use one of your attempts."
)


def write_status(job_dir: Path, payload: dict) -> None:
    payload = {**payload, "updated_at": int(time.time() * 1000)}
    tmp = job_dir / "status.json.tmp"
    tmp.write_text(json.dumps(payload, ensure_ascii=False), encoding="utf-8")
    tmp.replace(job_dir / "status.json")


def fail(job_dir: Path, message: str) -> int:
    write_status(job_dir, {"status": "failed", "error": message})
    print(message, file=sys.stderr)
    return 1


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        raise RuntimeError("redirect refused, verify the endpoint")


def _add_field(parts: list[bytes], boundary: str, name: str, value: str) -> None:
    parts.append(
        (
            f"--{boundary}\r\n"
            f'Content-Disposition: form-data; name="{name}"\r\n\r\n'
            f"{value}\r\n"
        ).encode("utf-8")
    )


def _add_file(parts: list[bytes], boundary: str, name: str, path: Path) -> None:
    content_type = mimetypes.guess_type(path.name)[0] or "application/octet-stream"
    parts.append(
        (
            f"--{boundary}\r\n"
            f'Content-Disposition: form-data; name="{name}"; filename="{path.name}"\r\n'
            f"Content-Type: {content_type}\r\n\r\n"
        ).encode("utf-8")
    )
    parts.append(path.read_bytes())
    parts.append(b"\r\n")


def call_ideogram(api_key: str, prompt: str, image: Path, mask: Path, quality: str,
                  response_path: Path, timeout: float = 280.0) -> dict:
    """POST the Precise Edit request; returns the parsed JSON payload with
    'ok' and 'status' set, mirroring the old helper's contract."""
    boundary = f"----LumenForgeIdeogram{uuid.uuid4().hex}"
    parts: list[bytes] = []
    _add_field(parts, boundary, "prompt", prompt)
    _add_file(parts, boundary, "image", image)
    _add_file(parts, boundary, "mask", mask)
    _add_field(parts, boundary, "quality", quality)
    parts.append(f"--{boundary}--\r\n".encode("utf-8"))
    body = b"".join(parts)

    request = urllib.request.Request(API_URL, data=body, method="POST")
    request.add_header("Content-Type", f"multipart/form-data; boundary={boundary}")
    request.add_header("Accept", "application/json")
    request.add_header("Api-Key", api_key)

    status = None
    response_body = b""
    try:
        with urllib.request.build_opener(NoRedirect()).open(request, timeout=timeout) as response:
            status = response.status
            response_body = response.read()
    except urllib.error.HTTPError as exc:
        status = exc.code
        response_body = exc.read()
    response_path.parent.mkdir(parents=True, exist_ok=True)
    response_path.write_bytes(response_body)

    try:
        payload = json.loads(response_body.decode("utf-8"))
    except (UnicodeDecodeError, json.JSONDecodeError):
        return {"ok": False, "status": status, "error": "non_json_response"}
    if isinstance(payload, dict):
        payload.setdefault("status", status)
        payload.setdefault("ok", bool(status and 200 <= status < 300))
        return payload
    return {"status": status, "ok": bool(status and 200 <= status < 300), "data": payload}


def run_job(job_dir: Path, design_id: str, old_name: str, new_name: str, quality: str) -> int:
    # Resolve the API key FIRST: until the workshop sets IDEOGRAM_API_KEY,
    # every design job ends here with the honest not-connected message.
    api_key = os.getenv("IDEOGRAM_API_KEY", "").strip()
    if not api_key:
        return fail(job_dir, NOT_CONNECTED)

    source_path = ASSETS / f"{design_id}.png"
    mask_path = ASSETS / f"{design_id}-mask.png"
    if not source_path.is_file() or not mask_path.is_file():
        return fail(job_dir, f"Design assets missing for {design_id}.")

    prompt = (
        f"Replace the name '{old_name}' with '{new_name}' in the same bold black "
        "gothic blackletter lettering, pure black on pure white, keep everything "
        "else in the design unchanged."
    )
    write_status(job_dir, {"status": "running", "stage": "editing"})

    try:
        payload = call_ideogram(
            api_key, prompt, source_path, mask_path, quality, job_dir / "response.json"
        )
    except Exception as exc:
        return fail(job_dir, f"Ideogram did not answer ({exc}). The generation was not completed.")
    if not payload.get("ok"):
        message = payload.get("message") or payload.get("error") or "unknown error"
        return fail(job_dir, f"Ideogram rejected the edit ({message}).")
    data = payload.get("data") or []
    url = data[0].get("url") if data and isinstance(data[0], dict) else None
    if not url:
        return fail(job_dir, "Ideogram returned no image. The generation was not completed.")

    write_status(job_dir, {"status": "running", "stage": "downloading"})
    raw_path = job_dir / "raw.png"
    dl = subprocess.run(
        ["curl", "-fsSL", "--retry", "3", "--max-time", "120", "-o", str(raw_path), url],
        capture_output=True,
        text=True,
        timeout=150,
    )
    if dl.returncode != 0 or not raw_path.is_file():
        return fail(job_dir, "The edited image could not be downloaded. The generation was not completed.")

    write_status(job_dir, {"status": "running", "stage": "compositing"})
    try:
        from PIL import Image, ImageFilter

        source = Image.open(source_path).convert("RGB")
        edited = Image.open(raw_path).convert("RGB")
        if edited.size != source.size:
            edited = edited.resize(source.size, Image.LANCZOS)
        mask = Image.open(mask_path).convert("L")
        if mask.size != source.size:
            mask = mask.resize(source.size, Image.NEAREST)
        # Mask polarity: black = take the edit, white = keep the original pixel.
        composite = Image.composite(edited, source, mask.point(lambda v: 255 - v))
        composite.save(job_dir / "composite.png")

        # Production file: threshold (<160) after a median-3 clean, then trace.
        gray = composite.convert("L").filter(ImageFilter.MedianFilter(3))
        bw = gray.point(lambda v: 0 if v < 160 else 255).convert("RGB")
        bw_path = job_dir / "threshold.png"
        bw.save(bw_path)

        write_status(job_dir, {"status": "running", "stage": "tracing"})
        import vtracer

        cfg = vtracer.Config.bw()
        cfg.filter_speckle = 12
        cfg.corner_threshold = 60
        cfg.length_threshold = 4.0
        cfg.splice_threshold = 45
        cfg.path_precision = 3
        cfg.simplify = 1.5
        vtracer.convert_file(str(bw_path), str(job_dir / "production.svg"), cfg)
    except Exception as exc:  # processing failure: report, do not fake a file
        return fail(job_dir, f"The result could not be processed into an engraving file ({exc}).")

    write_status(job_dir, {"status": "done", "stage": "done"})
    return 0


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("mode", choices=["run"])
    parser.add_argument("--job-dir", required=True, type=Path)
    parser.add_argument("--design-id", required=True)
    parser.add_argument("--old-name", required=True)
    parser.add_argument("--new-name", required=True)
    parser.add_argument("--quality", required=True, choices=["medium", "high"])
    args = parser.parse_args()
    args.job_dir.mkdir(parents=True, exist_ok=True)
    try:
        return run_job(args.job_dir, args.design_id, args.old_name, args.new_name, args.quality)
    except subprocess.TimeoutExpired:
        return fail(args.job_dir, "Ideogram took too long to answer. The generation was not completed.")
    except Exception as exc:
        return fail(args.job_dir, f"Generation failed unexpectedly ({exc}).")


if __name__ == "__main__":
    raise SystemExit(main())
