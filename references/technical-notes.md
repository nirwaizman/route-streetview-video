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

## Known limitations (v1, by design)

- No captions, route-map inset, or Remotion-based richer compositing — the
  user chose the minimal crossfade-only version for v1.
- No waypoints support yet (`geo_utils.dense_points_from_legs` already
  iterates all `legs[]`, so multi-leg support is ready if `--waypoints` is
  added to `fetch_frames.py` later).
- Long/rural driving routes can have significant `no_coverage` gaps —
  expected behavior of Street View coverage, not a bug in this tool.
- `--max-frames` (default 180) hard-caps cost/runtime by auto-recomputing
  the sample interval; very long routes will look coarser as a result.
