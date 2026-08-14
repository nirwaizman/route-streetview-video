# route-streetview-video

Generate an MP4 "Street View hyperlapse" video that simulates traveling a
route between two addresses — on foot, by bike, or by car — stitched
entirely from Google Street View Static API images, with a forward-facing
camera and smooth ffmpeg crossfades between frames. No live video capture:
it's a flipbook built from static photos, the same idea as the old
Teehan+Lax "Street View Hyperlapse" tool.

Each frame also gets three burned-in labels:
- **street name** — the current turn-by-turn instruction (top-left)
- **distance progress** — e.g. `650 m / 1,612 m (40%)` (bottom-left)
- **capture date** — when that Street View photo was actually taken, e.g.
  `Captured Feb 2019` (bottom-right) — explains why lighting/season can jump
  between frames, since consecutive images are often years apart

## Example

Input: `Rothschild Blvd 1, Tel Aviv` → `Retsif Herbert Samuel St, Tel Aviv`,
mode `walking` → a ~2.5 minute video walking from downtown Tel Aviv to the
beach promenade, 146 frames, built for $0 (well within Google's free
monthly API allowance).

## Prerequisites

- Python 3.9+ with `requests` and `pillow` (see `requirements.txt`)
- `ffmpeg` / `ffprobe` on your `PATH`
- A Google Cloud API key with **Directions API**, **Geocoding API**, and
  **Street View Static API** enabled, and a billing account linked to the
  project (usage is metered but a single route typically costs $0 — it
  falls within Google's free monthly per-API allowance)

Set the key as an environment variable — never hardcode it:

```bash
export GOOGLE_MAPS_API_KEY="your-key-here"
```

## Usage

### As a Claude Code / Codex / claude.ai skill

Drop this folder into your agent's skills directory (e.g.
`~/.claude/skills/route-streetview-video`, `~/.codex/skills/route-streetview-video`,
or upload it as a Skill in Claude Desktop / claude.ai) and invoke it with
`/route-streetview-video`, or just ask for a "street view hyperlapse
video". See [`SKILL.md`](SKILL.md) for the full agent playbook.

### As standalone scripts

```bash
# 1. Check everything is set up correctly (makes one small billed Geocoding call)
python3 scripts/check_setup.py

# 2. Free dry run — see how many frames a route would use before spending anything
python3 scripts/fetch_frames.py \
  --origin "Rothschild Blvd 1, Tel Aviv" \
  --destination "Retsif Herbert Samuel St, Tel Aviv" \
  --mode walking \
  --output-dir ./my-route \
  --dry-run

# 3. Fetch the frames for real (the only step that spends Street View image budget)
python3 scripts/fetch_frames.py \
  --origin "Rothschild Blvd 1, Tel Aviv" \
  --destination "Retsif Herbert Samuel St, Tel Aviv" \
  --mode walking \
  --output-dir ./my-route

# 4. Assemble the video (free, local, re-run anytime with different pacing)
python3 scripts/assemble_video.py --run-dir ./my-route
```

`--mode` is `walking`, `bicycling`, or `driving`. Output lands at
`./my-route/route_hyperlapse.mp4`.

Useful flags: `--no-overlay` (skip the burned-in captions), `--hold-s` /
`--transition-s` / `--fps` / `--transition` (pacing/style, re-render without
re-fetching), `--max-frames` (cost/runtime cap, default 180).

## How it works

1. **Geocode** both addresses (Geocoding API)
2. **Route** between them for the chosen mode (Directions API, using the
   per-step polylines rather than the simplified overview polyline)
3. **Resample** the route at a fixed distance interval (10m walking / 20m
   bicycling / 40m driving) and compute a forward-facing heading per sample
4. **Check coverage** for each point via the free Street View metadata
   endpoint, skipping gaps and deduplicating repeated panoramas
5. **Download** an image per surviving point, heading-matched to the
   direction of travel
6. **Assemble** with ffmpeg: each frame is a looped still, chained with
   `xfade` crossfades; large frame counts are rendered in batches and
   joined with the concat demuxer

Full technical detail (formulas, API params, design tradeoffs) is in
[`references/technical-notes.md`](references/technical-notes.md).

## Cost

This only reads your own `GOOGLE_MAPS_API_KEY` — nothing is shared or
billed to anyone but you. Google gives every billing account a free monthly
allowance per API (several thousand calls); a single route (tens to low
hundreds of frames) normally stays entirely within it.

## License

No license file yet — all rights reserved by default until one is added.
