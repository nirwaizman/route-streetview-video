# route-streetview-video — technical notes

Deeper reference material for debugging or modifying the scripts. `SKILL.md`
is the operational playbook; this file is the "why" behind it.

## API endpoints used

| Endpoint | Cost | Used for |
|---|---|---|
| `maps.googleapis.com/maps/api/geocode/json` | billed, cheap | origin/destination address -> lat/lng |
| `maps.googleapis.com/maps/api/directions/json` | billed, cheap | route polyline (per-step, not overview) |
| `maps.googleapis.com/maps/api/streetview/metadata` | **free** | coverage precheck, pano_id, capture date |
| `maps.googleapis.com/maps/api/streetview` | billed per image | the actual frame image |

Only the last one (image download) has a cost proportional to frame count.
Everything else, including the full `--dry-run` path, is either free or a
single cheap call.

## Why per-step polylines, not `overview_polyline`

The Directions API response includes a route-level `overview_polyline` that
is Douglas-Peucker simplified for display on a small map. Using it directly
for sampling causes the resampled path to cut corners at turns — the camera
can end up "teleporting" through buildings at intersections. The per-step
polylines (`legs[].steps[].polyline`) are much denser and preserve actual
turn geometry. Google guarantees each step's polyline starts exactly where
the previous step's ends, so concatenation just drops the duplicate leading
point of every step after the first.

## Geometry formulas (`geo_utils.py`)

**Haversine distance** (meters) between two lat/lng points — standard
great-circle formula, `R = 6371000`.

**Bearing** (initial forward bearing, degrees 0-360) from point 1 to point
2:
```
x = sin(Δλ) * cos(φ2)
y = cos(φ1)*sin(φ2) - sin(φ1)*cos(φ2)*cos(Δλ)
bearing = (atan2(x, y) in degrees + 360) % 360
```

**Resampling**: build a cumulative-distance array over the dense polyline
points, then walk target distances `k * interval_m` for increasing `k`,
linearly interpolating lat/lng within the bracketing segment. Linear
interpolation is a safe approximation here — the step polylines already
only omit intermediate vertices where the road is effectively straight,
which is the same assumption the Directions API itself made when generating
them. The true destination point is always appended as the final sample
even if it doesn't land exactly on an interval boundary.

**Heading per sample**: bearing from sample `i` to sample `i+1`. The last
sample has no "next" point and reuses the previous sample's heading.

Verified against known values: a polyline decoded from Google's own
documented example (`_p~iF~ps|U_ulLnnqC_mqNvxq\`@`) matches their published
output exactly; due-north/due-east synthetic points give bearings of
~0°/~90°; two points 1° of latitude apart measure ~111,195m by haversine
(matches the standard ~111.2km/degree figure).

## Coverage precheck and dedup logic (`fetch_frames.py`)

For every resampled point, the free metadata endpoint is called with
`source=outdoor` before any billed image request:

- `status != OK` → no imagery here, skip with reason `no_coverage`. Do not
  abort the run — this is expected and common, especially on rural driving
  routes.
- `status == OK` but `pano_id` equals the **immediately preceding kept
  point's** `pano_id` → skip with reason `duplicate_pano`. Comparing only
  against the previous kept point (not a global seen-set) is deliberate: it
  collapses over-dense sampling relative to actual Street View coverage
  density, while still allowing a legitimately revisited panorama later on
  a route that loops back on itself.
- `status` in `REQUEST_DENIED` / `OVER_QUERY_LIMIT` / `INVALID_REQUEST` on
  any single point is treated as a **fatal, whole-run error**, not a
  per-point skip — these indicate a systemic API/billing/key problem, and
  silently skipping every point would misreport a broken setup as "no
  coverage anywhere."

Images are downloaded using the exact `pano_id` from the metadata check
(via the `pano` param), not the raw `location` — this guarantees the
downloaded image matches what was already validated to exist, and avoids
Street View's `location`-based snapping picking a different/nearer
panorama than the one just checked.

## ffmpeg crossfade assembly (`assemble_video.py`)

Each frame is looped as a still input of duration `T = hold_s +
transition_s`. Frames are chained with `xfade` filters:

```
offset_k = k * hold_s   (k = 1-indexed link number)
```

giving `total_duration ≈ n * hold_s + transition_s`. The filter graph is
written to a temp file and passed via `-filter_complex_script` rather than
inlined, since the graph text grows to tens of KB for 100+ frames — keeping
it out of the subprocess argv also keeps errors easier to read.

**Batching for large N**: for more than `--batch-size` (default 40) frames,
the frame list is split into **non-overlapping** consecutive batches. Each
batch is rendered independently with identical codec settings (`-r`,
`-pix_fmt`, `-c:v`, `-crf`, `-preset`), then joined with the concat demuxer
and `-c copy`:

```
ffmpeg -f concat -safe 0 -i concat_list.txt -c copy final_output.mp4
```

This trades one hard cut per batch boundary (e.g. ≤4 cuts among ~180
crossfades at default settings) for avoiding a re-encode at the seams,
which would be required if batches instead overlapped by one shared frame.
For a "minimal v1" this tradeoff is worth it — it was verified end-to-end
with a forced `--batch-size 2` run against 5 synthetic frames, confirming
both the single-batch xfade chain and the multi-batch concat join produce
valid, correctly-timed MP4s (checked via `ffprobe` duration and a mid-
crossfade extracted frame showing a correct color blend).

`N == 1` frame is a special case: no filter graph at all, just a single
looped still encoded directly.

## Distance / street-name / capture-date overlay (`assemble_video.py`)

Each frame gets three labels burned in **before** ffmpeg ever sees it, using
Pillow's `ImageDraw`/`ImageFont` directly on the JPEG — not ffmpeg's
`drawtext` filter:
- bottom-left: distance-progress readout ("650 m / 1,612 m (40%)")
- top-left: the current Directions API step's turn-by-turn text (truncated
  to 64 chars)
- bottom-right: the Street View image's own capture date, from the
  metadata precheck's `date` field ("Captured Feb 2019") — plain text, not
  an emoji/icon glyph, since Arial.ttf has no emoji coverage in PIL's
  renderer and would render a missing-glyph box instead. Useful context
  since consecutive frames along a route are frequently captured years
  apart, which is exactly why lighting/season jump around (see Step 7 of
  SKILL.md). `drawtext` requires ffmpeg to be built with
libfreetype (and usually libfontconfig); this project's homebrew ffmpeg
(8.1.2) has neither (`ffmpeg -filters` doesn't list `drawtext` at all), and
that's not something this skill should silently patch by reinstalling a
shared system binary. Doing the burn-in with Pillow — already a hard
dependency — sidesteps the ffmpeg-build question entirely and is more
predictable to test. A semi-transparent black box (`fill=(0,0,0,140)`)
behind white text keeps both legible over arbitrary photo backgrounds.
Overlaid copies are written to `tmp_dir/overlay_frames/` (inside the same
temp dir used for batch rendering, so they share its cleanup) and only
those copies feed the existing xfade/batching pipeline — the original
downloaded frames in `frames/` are never modified. `--no-overlay` skips
this pass entirely.

Font lookup tries a short hardcoded list of common system paths (Arial.ttf
first, DejaVu as a Linux fallback) and falls back to Pillow's built-in
bitmap font if none exist — this keeps the feature working out of the box
without a font-discovery dependency, at the cost of not being configurable
via a CLI flag (not exposed since one working default was judged enough for
v1; revisit if a user needs a specific font/language).

The per-frame street text comes from `fetch_frames.py`'s
`clean_instruction()`, which strips HTML tags from each Directions API
step's `html_instructions` — replacing tags with a space (not empty string)
before collapsing whitespace, since Google sometimes embeds an unspaced
sub-instruction `<div>` (e.g. "...Ahad Ha'Am St**Restricted usage road**")
that would otherwise run two sentences together with no separator. Mapping
a resampled sample back to "which step is this" required extending
`geo_utils.dense_points_from_legs()` to also return a parallel
`step_index_per_point` list, and adding `resample_with_segments()` (sharing
its core loop with the original `resample_at_interval()` via a private
`_resample_core()`) so each sample also carries the dense-point segment
index it was interpolated from — `dense_step_idx[seg]` then gives the
owning step, and `step_texts[that_index]` gives its cleaned instruction.
Per-sample distance also switched from the old `i * actual_interval`
approximation to `cumulative_distances_m(samples)` — exact for the
resampled path itself, which matters now that it's user-visible instead of
just a rough progress log line.

## Known limitations (v1, by design)

- No route-map inset, background music, or Remotion-based richer
  compositing — the user chose distance-progress + street-name captions
  only, skipping the other v2 enhancement ideas offered (map inset, TTS
  narration, background music) as "not now".
- No waypoints support yet (`geo_utils.dense_points_from_legs` already
  iterates all `legs[]`, so multi-leg support is ready if `--waypoints` is
  added to `fetch_frames.py` later).
- Long/rural driving routes can have significant `no_coverage` gaps —
  expected behavior of Street View coverage, not a bug in this tool.
- `--max-frames` (default 180) hard-caps cost/runtime by auto-recomputing
  the sample interval; very long routes will look coarser as a result.
