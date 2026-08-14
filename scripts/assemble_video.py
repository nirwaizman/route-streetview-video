#!/usr/bin/env python3
"""Assemble downloaded Street View frames into an MP4 crossfade hyperlapse.

Each frame becomes a looped still of duration hold_s + transition_s; frames
are chained with ffmpeg xfade filters (offset = k * hold_s) for a smooth
crossfade rather than hard cuts. For more than --batch-size frames, batches
are rendered independently with identical codec settings and joined with the
concat demuxer (-c copy) — this accepts one hard cut per batch boundary in
exchange for not re-encoding at the seams.

Free and local: re-run with different --hold-s/--transition-s/--fps to
change pacing without re-fetching any Street View images.

By default, each frame also gets a distance-progress readout and the current
Directions API step's turn-by-turn text burned in with Pillow (not ffmpeg's
drawtext filter, which needs a freetype-enabled ffmpeg build that isn't
guaranteed to be installed) before ffmpeg ever sees it. Pass --no-overlay to
skip this and assemble the raw frames as-is.
"""

from __future__ import annotations

import argparse
import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

MODE_PACING = {
    "walking": (1.0, 0.35),
    "bicycling": (0.8, 0.30),
    "driving": (0.6, 0.25),
}
DEFAULT_PACING = (0.8, 0.30)

FONT_CANDIDATES = [
    "/System/Library/Fonts/Supplemental/Arial.ttf",
    "/System/Library/Fonts/Helvetica.ttc",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
]


def load_font(size: int) -> ImageFont.FreeTypeFont:
    for path in FONT_CANDIDATES:
        if Path(path).exists():
            try:
                return ImageFont.truetype(path, size)
            except OSError:
                continue
    return ImageFont.load_default()


def format_progress(distance_m: float, total_m: float) -> str:
    pct = (distance_m / total_m * 100) if total_m > 0 else 0.0
    return f"{distance_m:,.0f} m / {total_m:,.0f} m  ({pct:.0f}%)"


_MONTH_NAMES = [
    "", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
]


def format_capture_date(date_str: str | None) -> str:
    """Street View metadata dates are "YYYY-MM" -> "Mon YYYY"; falls back to the raw string."""
    if not date_str:
        return ""
    parts = date_str.split("-")
    if len(parts) == 2 and parts[1].isdigit() and 1 <= int(parts[1]) <= 12:
        return f"{_MONTH_NAMES[int(parts[1])]} {parts[0]}"
    return date_str


def truncate(text: str, max_len: int = 64) -> str:
    text = text.strip()
    if len(text) <= max_len:
        return text
    return text[: max_len - 1].rstrip() + "…"


def draw_label(draw: ImageDraw.ImageDraw, xy: tuple[int, int], text: str, font, pad: int = 6, anchor_right: bool = False) -> None:
    x, y = xy
    bbox = draw.textbbox((0, 0), text, font=font)
    w, h = bbox[2] - bbox[0], bbox[3] - bbox[1]
    if anchor_right:
        x -= w + 2 * pad
    draw.rectangle([x, y, x + w + 2 * pad, y + h + 2 * pad], fill=(0, 0, 0, 140))
    draw.text((x + pad, y + pad - bbox[1]), text, font=font, fill=(255, 255, 255, 255))


def overlay_frame(src: Path, dst: Path, progress_text: str, street_text: str, capture_text: str) -> None:
    img = Image.open(src).convert("RGBA")
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    if street_text:
        draw_label(draw, (10, 10), truncate(street_text), load_font(18))
    if progress_text:
        draw_label(draw, (10, img.size[1] - 40), progress_text, load_font(16))
    if capture_text:
        # Plain text, not an emoji/icon glyph — Arial.ttf has no emoji coverage in PIL's renderer.
        draw_label(draw, (img.size[0] - 10, img.size[1] - 40), f"Captured {capture_text}", load_font(16), anchor_right=True)
    Image.alpha_composite(img, layer).convert("RGB").save(dst, quality=90)


def find_ffmpeg() -> str:
    path = shutil.which("ffmpeg")
    if not path:
        print("[fail] ffmpeg not found on PATH")
        sys.exit(1)
    return path


def parse_size(size: str) -> tuple[int, int]:
    w_str, h_str = size.lower().split("x")
    return int(w_str), int(h_str)


def run_ffmpeg(ffmpeg: str, args: list[str]) -> None:
    cmd = [ffmpeg, "-y", "-loglevel", "error", *args]
    result = subprocess.run(cmd, capture_output=True, text=True)
    if result.returncode != 0:
        print("[fail] ffmpeg command failed:")
        print(" ".join(cmd))
        print(result.stderr)
        sys.exit(1)


def render_batch(
    ffmpeg: str,
    frames: list[Path],
    out_path: Path,
    hold_s: float,
    transition_s: float,
    transition: str,
    fps: int,
    size: tuple[int, int],
    crf: int,
    preset: str,
    tmp_dir: Path,
) -> None:
    w, h = size
    n = len(frames)

    if n == 1:
        run_ffmpeg(
            ffmpeg,
            [
                "-loop", "1", "-t", str(hold_s), "-i", str(frames[0]),
                "-vf", f"scale={w}:{h},setsar=1,format=yuv420p",
                "-r", str(fps),
                "-pix_fmt", "yuv420p",
                "-c:v", "libx264",
                "-crf", str(crf),
                "-preset", preset,
                "-movflags", "+faststart",
                str(out_path),
            ],
        )
        return

    total_frame_duration = hold_s + transition_s
    inputs: list[str] = []
    for f in frames:
        inputs += ["-loop", "1", "-t", str(total_frame_duration), "-i", str(f)]

    lines = [f"[{i}:v]scale={w}:{h},setsar=1,format=yuv420p[v{i}];" for i in range(n)]
    prev_label = "v0"
    for k in range(1, n):
        offset = k * hold_s
        out_label = f"x{k}" if k < n - 1 else "vout"
        lines.append(
            f"[{prev_label}][v{k}]xfade=transition={transition}:duration={transition_s}:offset={offset:.3f}[{out_label}];"
        )
        prev_label = out_label

    script_path = tmp_dir / f"filter_{out_path.stem}.txt"
    script_path.write_text("\n".join(lines))

    run_ffmpeg(
        ffmpeg,
        [
            *inputs,
            "-filter_complex_script", str(script_path),
            "-map", "[vout]",
            "-r", str(fps),
            "-pix_fmt", "yuv420p",
            "-c:v", "libx264",
            "-crf", str(crf),
            "-preset", preset,
            "-movflags", "+faststart",
            str(out_path),
        ],
    )


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--run-dir")
    parser.add_argument("--frames-dir")
    parser.add_argument("--manifest")
    parser.add_argument("--output")
    parser.add_argument("--hold-s", type=float, default=None)
    parser.add_argument("--transition-s", type=float, default=None)
    parser.add_argument("--transition", default="fade")
    parser.add_argument("--fps", type=int, default=30)
    parser.add_argument("--batch-size", type=int, default=40)
    parser.add_argument("--crf", type=int, default=20)
    parser.add_argument("--preset", default="medium")
    parser.add_argument("--keep-temp", action="store_true")
    parser.add_argument("--overwrite", action="store_true")
    parser.add_argument("--no-overlay", action="store_true", help="skip the distance/street-name burn-in")
    args = parser.parse_args()

    if not args.run_dir and not args.frames_dir:
        parser.error("either --run-dir or --frames-dir is required")

    run_dir = Path(args.run_dir) if args.run_dir else None
    frames_dir = Path(args.frames_dir) if args.frames_dir else run_dir / "frames"
    manifest_path = Path(args.manifest) if args.manifest else (run_dir / "manifest.json" if run_dir else None)
    default_output = run_dir / "route_hyperlapse.mp4" if run_dir else Path("route_hyperlapse.mp4")
    output_path = Path(args.output) if args.output else default_output

    manifest: dict = {}
    if manifest_path and manifest_path.exists():
        manifest = json.loads(manifest_path.read_text())

    size = parse_size(manifest.get("size", "640x400"))
    mode = manifest.get("mode")
    default_hold, default_transition = MODE_PACING.get(mode, DEFAULT_PACING)
    hold_s = args.hold_s if args.hold_s is not None else default_hold
    transition_s = args.transition_s if args.transition_s is not None else default_transition

    frames = sorted(frames_dir.glob("frame_*.jpg"))
    if not frames:
        print(f"[fail] no frames found in {frames_dir}")
        return 1

    if output_path.exists() and not args.overwrite:
        print(f"[fail] {output_path} already exists. Pass --overwrite to replace it.")
        return 1

    ffmpeg = find_ffmpeg()

    print(
        f"Assembling {len(frames)} frames -> {output_path} "
        f"(hold={hold_s}s transition={transition_s}s fps={args.fps} size={size[0]}x{size[1]})"
    )

    if args.keep_temp:
        tmp_dir = output_path.parent / "tmp_batches"
        tmp_dir.mkdir(parents=True, exist_ok=True)
        _cleanup = None
    else:
        _tmp_ctx = tempfile.TemporaryDirectory()
        tmp_dir = Path(_tmp_ctx.name)
        _cleanup = _tmp_ctx

    try:
        total_m = manifest.get("total_distance_m")
        frame_data = {s["frame_file"]: s for s in manifest.get("samples", []) if s.get("frame_file")}
        if not args.no_overlay and frame_data and total_m:
            print("Burning in distance/street-name/capture-date overlay...")
            overlay_dir = tmp_dir / "overlay_frames"
            overlay_dir.mkdir(parents=True, exist_ok=True)
            overlaid_frames = []
            for f in frames:
                rec = frame_data.get(f.name)
                dst = overlay_dir / f.name
                if rec:
                    overlay_frame(
                        f, dst,
                        format_progress(rec.get("distance_m", 0.0), total_m),
                        rec.get("street_text", ""),
                        format_capture_date(rec.get("capture_date")),
                    )
                else:
                    shutil.copyfile(f, dst)
                overlaid_frames.append(dst)
            frames = overlaid_frames

        batches = [frames[i : i + args.batch_size] for i in range(0, len(frames), args.batch_size)]
        batch_outputs: list[Path] = []
        for i, batch in enumerate(batches):
            batch_out = tmp_dir / f"batch_{i:04d}.mp4"
            print(f"  rendering batch {i + 1}/{len(batches)} ({len(batch)} frames)...")
            render_batch(
                ffmpeg, batch, batch_out, hold_s, transition_s, args.transition,
                args.fps, size, args.crf, args.preset, tmp_dir,
            )
            batch_outputs.append(batch_out)

        if len(batch_outputs) == 1:
            shutil.copyfile(batch_outputs[0], output_path)
        else:
            concat_list = tmp_dir / "concat_list.txt"
            concat_list.write_text(
                "\n".join(f"file '{p.resolve()}'" for p in batch_outputs)
            )
            run_ffmpeg(
                ffmpeg,
                ["-f", "concat", "-safe", "0", "-i", str(concat_list), "-c", "copy", str(output_path)],
            )
    finally:
        if _cleanup is not None:
            _cleanup.cleanup()

    size_bytes = output_path.stat().st_size
    print(f"\nDone: {output_path} ({size_bytes / 1e6:.1f} MB)")
    if len(batches) > 1:
        print(f"Note: {len(batches) - 1} hard cut(s) at batch boundaries (every {args.batch_size} frames).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
