#!/usr/bin/env python3
"""Geocode two addresses, fetch a route, and download Street View frames along it.

Pipeline: geocode origin/destination -> Directions API (per-step polylines,
not the simplified overview_polyline) -> resample at a fixed distance
interval -> compute forward heading per sample -> free Street View metadata
precheck (skips points with no coverage, dedupes consecutive samples that
snap to the same panorama) -> download images for the surviving points.

Only step 8 (image download) spends Street View image budget. Everything
before it, including --dry-run, uses free Geocoding/Directions/metadata
calls only.
"""

from __future__ import annotations

import argparse
import json
import os
import re
import shutil
import sys
import time
from pathlib import Path

import requests
from PIL import Image
from io import BytesIO

from geo_utils import (
    Point,
    bearing_deg,
    cumulative_distances_m,
    dense_points_from_legs,
    headings_for_samples,
    resample_with_segments,
)

_HTML_TAG_RE = re.compile(r"<[^>]+>")
_HTML_ENTITIES = {
    "&nbsp;": " ", "&amp;": "&", "&lt;": "<", "&gt;": ">", "&#39;": "'", "&quot;": '"',
}


def clean_instruction(html: str) -> str:
    """Strip HTML tags/entities from a Directions API step's html_instructions."""
    text = _HTML_TAG_RE.sub(" ", html or "")
    for entity, repl in _HTML_ENTITIES.items():
        text = text.replace(entity, repl)
    return " ".join(text.split())


def build_step_texts(legs: list[dict]) -> list[str]:
    return [clean_instruction(step.get("html_instructions", "")) for leg in legs for step in leg["steps"]]

GEOCODE_URL = "https://maps.googleapis.com/maps/api/geocode/json"
DIRECTIONS_URL = "https://maps.googleapis.com/maps/api/directions/json"
STREETVIEW_METADATA_URL = "https://maps.googleapis.com/maps/api/streetview/metadata"
STREETVIEW_IMAGE_URL = "https://maps.googleapis.com/maps/api/streetview"

MODE_INTERVAL_M = {"walking": 10.0, "bicycling": 20.0, "driving": 40.0}

EXIT_OK = 0
EXIT_UNEXPECTED = 1
EXIT_GEOCODE_FAILURE = 2
EXIT_DIRECTIONS_FAILURE = 3
EXIT_MISSING_KEY = 4
EXIT_NEEDS_CONFIRM = 5


def mask_url(url: str) -> str:
    return "&".join(
        "key=***" if part.startswith("key=") else part for part in url.split("&")
    )


def parse_size(size: str) -> tuple[int, int]:
    try:
        w_str, h_str = size.lower().split("x")
        w, h = int(w_str), int(h_str)
    except ValueError as exc:
        raise argparse.ArgumentTypeError(f"--size must be WxH, got {size!r}") from exc
    if w > 640 or h > 640 or w < 1 or h < 1:
        raise argparse.ArgumentTypeError(
            f"--size {size} exceeds the 640x640 max without a premium plan"
        )
    return w, h


def geocode(session: requests.Session, address: str, key: str, timeout: float) -> dict:
    resp = session.get(
        GEOCODE_URL, params={"address": address, "key": key}, timeout=timeout
    )
    resp.raise_for_status()
    data = resp.json()
    status = data.get("status")
    if status != "OK":
        msg = f"Geocoding failed for {address!r}: status={status}"
        if data.get("error_message"):
            msg += f" ({data['error_message']})"
        if status == "REQUEST_DENIED":
            msg += (
                "\nLikely cause: API not enabled, billing not linked, or the "
                "key is restricted. Check Google Cloud Console > APIs & Services."
            )
        raise RuntimeError(msg)
    result = data["results"][0]
    loc = result["geometry"]["location"]
    return {
        "input": address,
        "formatted_address": result["formatted_address"],
        "lat": loc["lat"],
        "lng": loc["lng"],
    }


def get_directions(
    session: requests.Session, origin: dict, destination: dict, mode: str, key: str, timeout: float
) -> dict:
    params = {
        "origin": f"{origin['lat']},{origin['lng']}",
        "destination": f"{destination['lat']},{destination['lng']}",
        "mode": mode,
        "key": key,
    }
    resp = session.get(DIRECTIONS_URL, params=params, timeout=timeout)
    resp.raise_for_status()
    data = resp.json()
    status = data.get("status")
    if status != "OK":
        msg = f"Directions failed: status={status}"
        if data.get("error_message"):
            msg += f" ({data['error_message']})"
        if status in ("ZERO_RESULTS", "NOT_FOUND"):
            msg += f"\nNo {mode} route found between these points — try a different mode or check the addresses."
        raise RuntimeError(msg)
    return data["routes"][0]


def streetview_metadata(
    session: requests.Session, point: Point, radius: int, source: str, key: str, timeout: float
) -> dict:
    params = {
        "location": f"{point.lat},{point.lng}",
        "radius": radius,
        "source": source,
        "key": key,
    }
    resp = session.get(STREETVIEW_METADATA_URL, params=params, timeout=timeout)
    resp.raise_for_status()
    return resp.json()


def download_streetview_image(
    session: requests.Session,
    pano_id: str,
    heading: float,
    fov: float,
    pitch: float,
    size: tuple[int, int],
    source: str,
    key: str,
    timeout: float,
) -> bytes | None:
    params = {
        "size": f"{size[0]}x{size[1]}",
        "pano": pano_id,
        "heading": f"{heading:.1f}",
        "fov": f"{fov:.1f}",
        "pitch": f"{pitch:.1f}",
        "source": source,
        "key": key,
    }
    resp = session.get(STREETVIEW_IMAGE_URL, params=params, timeout=timeout)
    if resp.status_code != 200 or not resp.headers.get("content-type", "").startswith("image/"):
        return None
    content = resp.content
    if len(content) < 1000:
        return None
    try:
        Image.open(BytesIO(content)).verify()
    except Exception:
        return None
    return content


def build_samples(
    route: dict, interval_m: float, max_frames: int
) -> tuple[list[Point], list[float], float, float, list[float], list[str]]:
    dense, dense_step_idx = dense_points_from_legs(route["legs"])
    step_texts = build_step_texts(route["legs"])
    total_m = route["legs"][-1].get("distance", {}).get("value")
    if total_m is None:
        # sum across legs if multi-leg (not expected without waypoints, but safe)
        total_m = sum(leg["distance"]["value"] for leg in route["legs"])

    actual_interval = interval_m
    est_points = int(total_m // interval_m) + 1 if interval_m > 0 else max_frames + 1
    if est_points > max_frames:
        actual_interval = total_m / max_frames
        print(
            f"[warn] downsampled interval {interval_m:.1f}m -> {actual_interval:.1f}m "
            f"to respect --max-frames {max_frames}"
        )

    samples, seg_indices = resample_with_segments(dense, actual_interval)
    headings = headings_for_samples(samples)
    sample_dists = cumulative_distances_m(samples)
    sample_texts = [step_texts[dense_step_idx[seg]] for seg in seg_indices] if dense_step_idx else [""] * len(samples)
    return samples, headings, actual_interval, float(total_m), sample_dists, sample_texts


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--origin", required=True)
    parser.add_argument("--destination", required=True)
    parser.add_argument("--mode", required=True, choices=["walking", "bicycling", "driving"])
    parser.add_argument("--output-dir", required=True)
    parser.add_argument("--interval-m", type=float, default=None)
    parser.add_argument("--max-frames", type=int, default=180)
    parser.add_argument("--confirm-threshold", type=int, default=100)
    parser.add_argument("--radius", type=int, default=50)
    parser.add_argument("--fov", type=float, default=100.0)
    parser.add_argument("--pitch", type=float, default=0.0)
    parser.add_argument("--size", type=parse_size, default=(640, 400))
    parser.add_argument("--source", choices=["default", "outdoor"], default="outdoor")
    parser.add_argument("--api-key-env", default="GOOGLE_MAPS_API_KEY")
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--yes", "-y", action="store_true")
    parser.add_argument("--request-timeout", type=float, default=10.0)
    parser.add_argument("--request-delay", type=float, default=0.05)
    parser.add_argument("--overwrite", action="store_true")
    parser.add_argument("--verbose", "-v", action="store_true")
    args = parser.parse_args()

    key = os.environ.get(args.api_key_env)
    if not key:
        print(f"[fail] {args.api_key_env} is not set. See check_setup.py for setup instructions.")
        return EXIT_MISSING_KEY

    interval_m = args.interval_m if args.interval_m is not None else MODE_INTERVAL_M[args.mode]
    session = requests.Session()

    try:
        origin = geocode(session, args.origin, key, args.request_timeout)
        destination = geocode(session, args.destination, key, args.request_timeout)
    except RuntimeError as exc:
        print(f"[fail] {exc}")
        return EXIT_GEOCODE_FAILURE

    print(f"Origin:      {origin['formatted_address']}")
    print(f"Destination: {destination['formatted_address']}")

    try:
        route = get_directions(session, origin, destination, args.mode, key, args.request_timeout)
    except RuntimeError as exc:
        print(f"[fail] {exc}")
        return EXIT_DIRECTIONS_FAILURE

    samples, headings, actual_interval, total_m, sample_dists, sample_texts = build_samples(
        route, interval_m, args.max_frames
    )
    print(f"Mode: {args.mode} | total distance: {total_m:.0f} m | interval: {actual_interval:.1f} m | samples: {len(samples)}")

    # Free metadata precheck: coverage + dedup against the previous kept point only.
    records: list[dict] = []
    prev_kept_pano: str | None = None
    for i, (pt, heading) in enumerate(zip(samples, headings)):
        try:
            meta = streetview_metadata(session, pt, args.radius, args.source, key, args.request_timeout)
        except requests.RequestException as exc:
            print(f"[fail] network error calling Street View metadata: {exc}")
            return EXIT_UNEXPECTED
        time.sleep(args.request_delay)

        status = meta.get("status")
        if status in ("REQUEST_DENIED", "OVER_QUERY_LIMIT", "INVALID_REQUEST"):
            print(f"[fail] Street View metadata call failed: status={status} — {meta.get('error_message', '')}")
            print("Likely cause: API not enabled, billing not linked, or the key is restricted.")
            return EXIT_UNEXPECTED

        record = {
            "index": i,
            "lat": pt.lat,
            "lng": pt.lng,
            "heading": heading,
            "distance_m": round(sample_dists[i], 1),
            "street_text": sample_texts[i],
        }

        if status != "OK":
            record["status"] = "no_coverage"
            records.append(record)
            continue

        pano_id = meta.get("pano_id")
        if pano_id is not None and pano_id == prev_kept_pano:
            record["status"] = "duplicate_pano"
            record["pano_id"] = pano_id
            records.append(record)
            continue

        loc = meta.get("location", {})
        record.update(
            status="kept",
            pano_id=pano_id,
            snapped_lat=loc.get("lat"),
            snapped_lng=loc.get("lng"),
            capture_date=meta.get("date"),
        )
        records.append(record)
        prev_kept_pano = pano_id

    kept = [r for r in records if r["status"] == "kept"]
    no_coverage = sum(1 for r in records if r["status"] == "no_coverage")
    duplicates = sum(1 for r in records if r["status"] == "duplicate_pano")

    print(f"Coverage precheck: kept={len(kept)} no_coverage={no_coverage} duplicate_pano={duplicates}")
    needs_confirm = len(kept) > args.confirm_threshold

    if args.dry_run:
        print(f"\n--dry-run: no images downloaded, no files written.")
        if needs_confirm:
            print(f"kept_count ({len(kept)}) exceeds --confirm-threshold ({args.confirm_threshold}); a real run will require --yes.")
        return EXIT_OK

    if needs_confirm and not args.yes:
        print(
            f"\n[stop] kept_count ({len(kept)}) exceeds --confirm-threshold "
            f"({args.confirm_threshold}). Re-run with --yes to proceed."
        )
        return EXIT_NEEDS_CONFIRM

    if not kept:
        print("[fail] no Street View coverage found along this route — nothing to download.")
        return EXIT_UNEXPECTED

    output_dir = Path(args.output_dir)
    frames_dir = output_dir / "frames"
    if output_dir.exists() and any(output_dir.iterdir()) and not args.overwrite:
        print(f"[fail] {output_dir} already exists and is non-empty. Pass --overwrite to reuse it.")
        return EXIT_UNEXPECTED
    if frames_dir.exists():
        shutil.rmtree(frames_dir)
    frames_dir.mkdir(parents=True, exist_ok=True)

    print(f"\nDownloading {len(kept)} frames to {frames_dir} ...")
    frame_num = 0
    downloaded = 0
    failed = 0
    for record in records:
        if record["status"] != "kept":
            continue
        frame_num += 1
        content = download_streetview_image(
            session,
            record["pano_id"],
            record["heading"],
            args.fov,
            args.pitch,
            args.size,
            args.source,
            key,
            args.request_timeout,
        )
        time.sleep(args.request_delay)
        if content is None:
            record["status"] = "download_failed"
            failed += 1
            if args.verbose:
                print(f"  [skip] frame {frame_num:04d}: download failed")
            continue
        frame_name = f"frame_{frame_num:04d}.jpg"
        (frames_dir / frame_name).write_bytes(content)
        record["frame_file"] = frame_name
        downloaded += 1
        if args.verbose:
            print(f"  [ok]   {frame_name} pano={record['pano_id']}")

    manifest = {
        "origin": origin,
        "destination": destination,
        "mode": args.mode,
        "interval_m_requested": interval_m,
        "interval_m_actual": actual_interval,
        "total_distance_m": total_m,
        "max_frames": args.max_frames,
        "size": f"{args.size[0]}x{args.size[1]}",
        "fov": args.fov,
        "pitch": args.pitch,
        "radius": args.radius,
        "source": args.source,
        "samples": records,
        "kept_count": len(kept),
        "downloaded_count": downloaded,
        "download_failed_count": failed,
        "skipped_no_coverage": no_coverage,
        "skipped_duplicate_pano": duplicates,
    }
    (output_dir / "manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False))

    summary = (
        f"Origin:      {origin['formatted_address']}\n"
        f"Destination: {destination['formatted_address']}\n"
        f"Mode:        {args.mode}\n"
        f"Distance:    {total_m:.0f} m\n"
        f"Interval:    {actual_interval:.1f} m\n"
        f"Frames downloaded: {downloaded} (failed: {failed})\n"
        f"Skipped: no_coverage={no_coverage} duplicate_pano={duplicates}\n"
        f"Output dir: {output_dir}\n"
        f"Next: python3 assemble_video.py --run-dir {output_dir}\n"
    )
    (output_dir / "fetch_summary.txt").write_text(summary)
    print(f"\n{summary}")

    return EXIT_OK if downloaded > 0 else EXIT_UNEXPECTED


if __name__ == "__main__":
    sys.exit(main())
