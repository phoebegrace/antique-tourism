"""The one map projection, shared by make_map.py (towns) and make_barangays.py (barangays), so the two layers sit exactly on each other."""
import math
LON0, LON1, LAT0, LAT1 = 121.22, 122.40, 10.36, 12.25          # the frame: Caluya in the north-west to Anini-y in the south
K = math.cos(math.radians(11.3)); H = 1100; S = H / (LAT1 - LAT0); W = round((LON1 - LON0) * K * S)
px = lambda lon, lat: ((lon - LON0) * K * S, (LAT1 - lat) * S)
NAMES = {'Anini-Y': 'Anini-y', 'Laua-An': 'Laua-an', 'San Jose': 'San Jose de Buenavista'}
def rings(geo): return [r for poly in (geo['coordinates'] if geo['type'] == 'MultiPolygon' else [geo['coordinates']]) for r in poly[:1]]
def path(rs): return ''.join('M' + 'L'.join(f'{x:.1f},{y:.1f}' for x, y in (px(*p[:2]) for p in r)) + 'Z' for r in rs)
def centroid(r):                                              # area centroid of one ring, in screen units
    a = cx = cy = 0; pts = [px(*p[:2]) for p in r]
    for (x0, y0), (x1, y1) in zip(pts, pts[1:] + pts[:1]): c = x0 * y1 - x1 * y0; a += c; cx += (x0 + x1) * c; cy += (y0 + y1) * c
    return (cx / (3 * a), cy / (3 * a), abs(a) / 2) if a else (pts[0][0], pts[0][1], 0)
def bbox(rs):                                                 # [x0, y0, x1, y1] of every ring, in screen units
    pts = [px(*p[:2]) for r in rs for p in r]
    return [round(min(p[0] for p in pts), 1), round(min(p[1] for p in pts), 1), round(max(p[0] for p in pts), 1), round(max(p[1] for p in pts), 1)]
slug = lambda name: name.lower().replace(' ', '-')
