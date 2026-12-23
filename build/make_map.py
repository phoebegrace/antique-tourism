"""Turns the boundary files into docs/map-data.js: one SVG path per town of Antique, plus the neighbouring provinces for context.
Boundaries: PSA/NAMRIA via github.com/faeldon/philippines-json-maps (MIT)."""
import json, math, os
here = os.path.dirname(__file__)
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
towns = []
for f in json.load(open(os.path.join(here, 'antique-municipalities.geojson')))['features']:
    rs = rings(f['geometry']); big = max(rs, key=lambda r: centroid(r)[2]); cx, cy, _ = centroid(big)
    name = NAMES.get(f['properties']['adm3_en'], f['properties']['adm3_en'])
    lon = sum(p[0] for p in big) / len(big); lat = sum(p[1] for p in big) / len(big)
    bx = [px(*p[:2])[0] for p in big]
    towns.append({'name': name, 'id': name.lower().replace(' ', '-'), 'd': path(rs), 'x': round(cx, 1), 'y': round(cy, 1), 'x0': round(min(bx), 1), 'x1': round(max(bx), 1), 'km2': f['properties']['area_km2'], 'lat': round(lat, 4), 'lon': round(lon, 4), 'islands': len(rs) - 1})
towns.sort(key=lambda t: -t['lat'])                            # north to south, the order of the coast road
ctx = []
for f in json.load(open(os.path.join(here, 'region6-provinces.geojson')))['features']:
    n = f['properties']['adm2_en']
    if n in ('Aklan', 'Capiz', 'Iloilo'): ctx.append({'name': n, 'd': path(rings(f['geometry']))})
peak = px(122.161, 11.384)                                     # Mount Madja-as, Culasi
out = {'w': W, 'h': H, 'towns': towns, 'context': ctx, 'peak': {'name': 'Mt. Madja-as', 'x': round(peak[0], 1), 'y': round(peak[1], 1)}}
open(os.path.join(here, '../docs/map-data.js'), 'w').write('// made by build/make_map.py from PSA/NAMRIA boundaries (philippines-json-maps, MIT)\nconst MAP = ' + json.dumps(out, separators=(',', ':')) + ';\n')
print(W, H, len(towns), [t['name'] for t in towns], os.path.getsize(os.path.join(here, '../docs/map-data.js')))
