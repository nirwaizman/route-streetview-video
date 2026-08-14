---
name: route-streetview-video
description: "Generate an MP4 'Street View hyperlapse' video that simulates traveling a route between two addresses (any language, e.g. Hebrew or English) by walking, bicycling, or driving, stitched from Google Street View Static API images with ffmpeg crossfades. Use when the user asks for a street view video, a driving/walking/cycling route video, a hyperlapse between two addresses, or to 'show me the route from A to B' as a video."
---

# /route-streetview-video

Builds an MP4 that simulates traveling a route by stitching Google Street
View Static API images sampled along the path, with a forward-facing camera
heading and ffmpeg crossfades between frames — no live video capture. Same
idea as the old Teehan+Lax "Street View Hyperlapse" tool. Each frame also
gets a distance-progress readout and the current turn-by-turn street name
burned in (see Step 6).

Scripts live in `scripts/` next to this file, under
`~/.claude/skills/route-streetview-video/`. Always invoke them with the
absolute path so it works regardless of the user's current directory:

```bash
SKILL_DIR="$HOME/.claude/skills/route-streetview-video"
python3 "$SKILL_DIR/scripts/fetch_frames.py" ...
python3 "$SKILL_DIR/scripts/assemble_video.py" ...
```

## Step 1 — Prerequisites (every invocation)

Check the API key is set, **without ever printing its value**:

```bash
if [ -n "$GOOGLE_MAPS_API_KEY" ]; then echo "set"; else echo "not set"; fi
```

If it's not set: tell the user to create a Google Cloud API key with
**Directions API**, **Geocoding API**, and **Street View Static API**
enabled, and a **billing account linked** to the project. Google gives each
billing account a free monthly allowance per API (several thousand calls) —
a single route (tens to low hundreds of frames) stays well within it, so in
practice this typically costs **$0**; confirmed empirically by checking the
Cloud Billing report after a real run and seeing no Maps line item at all.
They export the key themselves, e.g. add to `~/.zshrc`:

```bash
export GOOGLE_MAPS_API_KEY="their-key-here"
```

**Never ask the user to paste the raw key into chat.** Stop here until it's
set — do not proceed to later steps.

## Step 2 — Verify setup (first run, or if something seems broken)

```bash
python3 "$SKILL_DIR/scripts/check_setup.py"
```

Tell the user this makes exactly one small billed Geocoding API call to
confirm the key/billing/enabled-APIs actually work. Skip this step on
routine subsequent runs once it has passed once.

## Step 3 — Collect inputs

Ask for whichever of these the user didn't already give:
- **Origin address** and **destination address** — pass them through
  verbatim, in whatever language the user gave them (Hebrew, English,
  anything). Do not guess or autocomplete an address yourself.
- **Mode**: `walking`, `bicycling`, or `driving` — never default this
  silently; ask if unclear.

## Step 4 — Always dry-run first (free)

```bash
python3 "$SKILL_DIR/scripts/fetch_frames.py" \
  --origin "<origin>" --destination "<destination>" --mode <mode> \
  --output-dir "<output-dir>" --dry-run
```

Pick `<output-dir>` under the user's current project, e.g.
`./route-streetview-video-output/<short-slug>/`. This step only makes free
Geocoding/Directions/Street-View-metadata calls — no images are downloaded
and no files are written.

Relay the result in plain language: resolved addresses (so the user can
catch a wrong geocode, especially for ambiguous/Hebrew input), total
distance, sample interval actually used, and how many frames would be kept
vs. skipped (no coverage / duplicate panorama). **Stop and get explicit
go-ahead** before proceeding if:
- a resolved address looks wrong,
- the route is unexpectedly long for the chosen mode, or
- the frame count is large.

## Step 5 — Fetch for real (only after go-ahead — this is the billed step)

```bash
python3 "$SKILL_DIR/scripts/fetch_frames.py" \
  --origin "<origin>" --destination "<destination>" --mode <mode> \
  --output-dir "<output-dir>"
```

If the dry-run reported the kept-frame count exceeds the confirm threshold
(default 100), add `--yes` (only after the user has actually confirmed they
want to proceed). Report the contents of `<output-dir>/fetch_summary.txt` to
the user.

Exit codes to branch on: `0` success · `2` geocoding failure (bad/ambiguous
address) · `3` no route found for that mode · `4` API key env var not set ·
`5` needs `--yes` confirmation · `1` unexpected error (network/API issue —
see stderr).

## Step 6 — Assemble the video (free, local, fast)

```bash
python3 "$SKILL_DIR/scripts/assemble_video.py" --run-dir "<output-dir>"
```

By default this burns a distance-progress readout ("650 m / 1,612 m (40%)",
bottom-left), the current Directions API step's street name (top-left), and
the Street View image's own capture date ("Captured Feb 2019", bottom-right
— useful since frames along a route are often captured years apart) into
each frame with Pillow — not ffmpeg's `drawtext` filter,
since that needs a freetype-enabled ffmpeg build that isn't guaranteed to be
installed (this machine's homebrew ffmpeg doesn't have it). Pass
`--no-overlay` for the plain hyperlapse without captions.

Mention this can be re-run cheaply with different `--hold-s`,
`--transition-s`, `--transition`, `--fps`, or `--no-overlay` to change
pacing/style, without re-fetching any images.

## Step 7 — Hand off

Report: the absolute path to the resulting `route_hyperlapse.mp4`, its
duration, resolution, and frame count (from the ffmpeg output / manifest).
Mention the expected caveat: Street View frames along a route were often
captured in different years, seasons, and lighting conditions, so visible
jumps in lighting/vehicles/season between frames are normal, not a bug.

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| `REQUEST_DENIED` from any API | That API isn't enabled, billing isn't linked, or the key is restricted to different APIs/referrers |
| `ZERO_RESULTS` from geocoding | Address not found — ask the user to refine it |
| `ZERO_RESULTS` / `NOT_FOUND` from directions | No route exists for that mode between those points — try a different mode or check the addresses |
| `OVER_QUERY_LIMIT` | Quota or billing issue — don't just retry blindly, tell the user |
| Many `no_coverage` skips | Street View simply has no imagery along stretches of that route (common on rural driving routes) — expected, not an error |

## Constraints

- Max Street View image size is 640×640 per side without a Google Maps
  Platform premium plan.
- Never write output outside the chosen `--output-dir`.
- Never log the API key value or an unmasked URL containing it.
- Deeper reference material (exact API params, the bearing/haversine/resample
  math, the batching hard-cut tradeoff) is in `references/technical-notes.md`
  — read it only if you need to debug or modify the scripts themselves.
