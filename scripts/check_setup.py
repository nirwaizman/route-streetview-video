#!/usr/bin/env python3
"""Verify the route-streetview-video skill's prerequisites.

Checks, in order, without ever printing the API key value:
  1. ffmpeg / ffprobe are on PATH
  2. requests / Pillow are importable
  3. the API key env var is set (presence only)
  4. one live Geocoding API call succeeds (the only billed call this script makes)
"""

from __future__ import annotations

import argparse
import os
import shutil
import sys

import requests

GEOCODE_URL = "https://maps.googleapis.com/maps/api/geocode/json"


def mask_url(url: str) -> str:
    return "&".join(
        "key=***" if part.startswith("key=") else part for part in url.split("&")
    )


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--api-key-env", default="GOOGLE_MAPS_API_KEY")
    args = parser.parse_args()

    ok = True

    for binary in ("ffmpeg", "ffprobe"):
        path = shutil.which(binary)
        if path:
            print(f"[ok]   {binary} found at {path}")
        else:
            print(f"[fail] {binary} not found on PATH")
            ok = False

    try:
        import PIL  # noqa: F401

        print("[ok]   Pillow importable")
    except ImportError:
        print("[fail] Pillow not importable (pip install pillow)")
        ok = False

    try:
        import requests as _requests  # noqa: F401

        print("[ok]   requests importable")
    except ImportError:
        print("[fail] requests not importable (pip install requests)")
        ok = False

    api_key = os.environ.get(args.api_key_env)
    if api_key:
        print(f"[ok]   {args.api_key_env} is set")
    else:
        print(f"[fail] {args.api_key_env} is not set")
        print(
            "       Create a Google Cloud API key with Directions API, "
            "Geocoding API, and Street View Static API enabled (billing "
            "linked), then export it, e.g.:"
        )
        print(f'       export {args.api_key_env}="<your key>"')
        ok = False

    if not ok:
        print("\nFix the issues above before retrying.")
        return 1

    print("\nMaking one live Geocoding API call to confirm the key works...")
    params = {"address": "Tel Aviv, Israel", "key": api_key}
    try:
        resp = requests.get(GEOCODE_URL, params=params, timeout=10)
        resp.raise_for_status()
        data = resp.json()
    except requests.RequestException as exc:
        print(f"[fail] network error calling Geocoding API: {exc}")
        return 1

    status = data.get("status")
    if status == "OK":
        formatted = data["results"][0]["formatted_address"]
        print(f"[ok]   Geocoding API call succeeded (resolved: {formatted})")
        print("\nAll checks passed.")
        return 0

    print(f"[fail] Geocoding API returned status={status}")
    if data.get("error_message"):
        print(f"       {data['error_message']}")
    if status == "REQUEST_DENIED":
        print(
            "       Likely cause: API not enabled, billing not linked, or "
            "the key is restricted. Check Google Cloud Console > APIs & "
            "Services."
        )
    elif status == "OVER_QUERY_LIMIT":
        print("       Likely cause: quota exceeded or billing issue.")
    return 1


if __name__ == "__main__":
    sys.exit(main())
