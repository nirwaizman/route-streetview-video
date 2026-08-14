"""Pure geometry helpers for route-streetview-video. No network calls, no API key needed."""

from __future__ import annotations

from dataclasses import dataclass
from math import atan2, cos, degrees, radians, sin, sqrt

EARTH_RADIUS_M = 6371000.0


@dataclass(frozen=True)
class Point:
    lat: float
    lng: float


def decode_polyline(encoded: str) -> list[Point]:
    """Decode a Google encoded polyline (precision 1e-5) into a list of Points."""
    points: list[Point] = []
    index = 0
    lat = 0
    lng = 0
    length = len(encoded)
    while index < length:
        for is_lat in (True, False):
            shift = 0
            result = 0
            while True:
                b = ord(encoded[index]) - 63
                index += 1
                result |= (b & 0x1F) << shift
                shift += 5
                if b < 0x20:
                    break
            delta = ~(result >> 1) if (result & 1) else (result >> 1)
            if is_lat:
                lat += delta
            else:
                lng += delta
        points.append(Point(lat / 1e5, lng / 1e5))
    return points


def dense_points_from_legs(legs: list[dict]) -> tuple[list[Point], list[int]]:
    """Concatenate per-step polylines across all legs into one dense path.

    Uses legs[].steps[].polyline rather than the route's overview_polyline,
    which is Douglas-Peucker simplified and cuts corners at turns. Each
    step's polyline starts exactly where the previous step's ends (guaranteed
    by the Directions API), so the first point of every step after the very
    first is dropped to avoid a duplicate vertex at every turn.

    Returns (points, step_index_per_point): step_index_per_point[i] is the
    step (flattened across all legs, 0-based) that produced dense point i —
    lets callers map a point back to that step's turn-by-turn instruction.
    """
    dense: list[Point] = []
    step_indices: list[int] = []
    first = True
    step_num = 0
    for leg in legs:
        for step in leg["steps"]:
            pts = decode_polyline(step["polyline"]["points"])
            kept = pts if first else pts[1:]
            dense.extend(kept)
            step_indices.extend([step_num] * len(kept))
            first = False
            step_num += 1
    return dense, step_indices


def haversine_m(p1: Point, p2: Point) -> float:
    """Great-circle distance between two points, in meters."""
    phi1 = radians(p1.lat)
    phi2 = radians(p2.lat)
    d_phi = radians(p2.lat - p1.lat)
    d_lambda = radians(p2.lng - p1.lng)
    a = sin(d_phi / 2) ** 2 + cos(phi1) * cos(phi2) * sin(d_lambda / 2) ** 2
    return EARTH_RADIUS_M * 2 * atan2(sqrt(a), sqrt(1 - a))


def bearing_deg(p1: Point, p2: Point) -> float:
    """Initial forward bearing from p1 to p2, in degrees [0, 360)."""
    phi1 = radians(p1.lat)
    phi2 = radians(p2.lat)
    d_lambda = radians(p2.lng - p1.lng)
    x = sin(d_lambda) * cos(phi2)
    y = cos(phi1) * sin(phi2) - sin(phi1) * cos(phi2) * cos(d_lambda)
    return (degrees(atan2(x, y)) + 360) % 360


def _interpolate(p1: Point, p2: Point, t: float) -> Point:
    return Point(p1.lat + t * (p2.lat - p1.lat), p1.lng + t * (p2.lng - p1.lng))


def cumulative_distances_m(points: list[Point]) -> list[float]:
    """Cumulative haversine distance along a dense point list, cum[0] == 0."""
    cum = [0.0]
    for i in range(1, len(points)):
        cum.append(cum[-1] + haversine_m(points[i - 1], points[i]))
    return cum


def _resample_core(points: list[Point], interval_m: float) -> tuple[list[Point], list[int]]:
    """Shared implementation behind resample_at_interval / resample_with_segments.

    Walks target distances k*interval_m along the cumulative-distance curve,
    linearly interpolating within the bracketing segment. Linear interpolation
    is a safe approximation because the step polylines already only omit
    intermediate vertices where the road is effectively straight. The true
    final point is always appended even if it doesn't land on an interval
    boundary, so the route always ends exactly at the destination.

    Also returns, per sample, the index into `points` of the segment
    (points[seg], points[seg+1]) it was interpolated from.
    """
    if not points:
        return [], []
    if len(points) == 1:
        return [points[0]], [0]

    cum = cumulative_distances_m(points)
    total = cum[-1]
    if total <= 0:
        return [points[0]], [0]

    samples: list[Point] = []
    seg_indices: list[int] = []
    seg = 0
    target = 0.0
    while target < total:
        while seg < len(cum) - 2 and cum[seg + 1] < target:
            seg += 1
        span = cum[seg + 1] - cum[seg]
        t = 0.0 if span <= 0 else (target - cum[seg]) / span
        samples.append(_interpolate(points[seg], points[seg + 1], t))
        seg_indices.append(seg)
        target += interval_m

    samples.append(points[-1])
    seg_indices.append(len(points) - 2)
    return samples, seg_indices


def resample_at_interval(points: list[Point], interval_m: float) -> list[Point]:
    """Resample a dense path at a fixed distance interval. See _resample_core."""
    return _resample_core(points, interval_m)[0]


def resample_with_segments(points: list[Point], interval_m: float) -> tuple[list[Point], list[int]]:
    """Like resample_at_interval, but also returns the source segment index per
    sample — lets callers map a resampled sample back to per-dense-point
    metadata (e.g. dense_points_from_legs' step indices)."""
    return _resample_core(points, interval_m)


def headings_for_samples(samples: list[Point]) -> list[float]:
    """Forward bearing from each sample to the next; last sample reuses the previous heading."""
    if not samples:
        return []
    if len(samples) == 1:
        return [0.0]
    headings = [bearing_deg(samples[i], samples[i + 1]) for i in range(len(samples) - 1)]
    headings.append(headings[-1])
    return headings
