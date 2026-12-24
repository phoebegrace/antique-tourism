"""Turns the boundary files into docs/map-data.js: one SVG path per town of Antique, plus the neighbouring provinces for context.
Boundaries: PSA/NAMRIA via github.com/faeldon/philippines-json-maps (MIT)."""
import json, os
here = os.path.dirname(__file__)
import sys; sys.path.insert(0, here)
from projection import W, H, px, NAMES, rings, path, centroid, bbox, slug
towns = []
for f in json.load(open(os.path.join(here, 'antique-municipalities.geojson')))['features']:
    rs = rings(f['geometry']); big = max(rs, key=lambda r: centroid(r)[2]); cx, cy, _ = centroid(big)
    name = NAMES.get(f['properties']['adm3_en'], f['properties']['adm3_en'])
    lon = sum(p[0] for p in big) / len(big); lat = sum(p[1] for p in big) / len(big)
    bx = [px(*p[:2])[0] for p in big]
    towns.append({'name': name, 'id': slug(name), 'd': path(rs), 'bb': bbox(rs), 'x': round(cx, 1), 'y': round(cy, 1), 'x0': round(min(bx), 1), 'x1': round(max(bx), 1), 'km2': f['properties']['area_km2'], 'lat': round(lat, 4), 'lon': round(lon, 4), 'islands': len(rs) - 1})
towns.sort(key=lambda t: -t['lat'])                            # north to south, the order of the coast road
ctx = []
for f in json.load(open(os.path.join(here, 'region6-provinces.geojson')))['features']:
    n = f['properties']['adm2_en']
    if n in ('Aklan', 'Capiz', 'Iloilo'): ctx.append({'name': n, 'd': path(rings(f['geometry']))})
peak = px(122.161, 11.384)                                     # Mount Madja-as, Culasi
out = {'w': W, 'h': H, 'towns': towns, 'context': ctx, 'peak': {'name': 'Mt. Madja-as', 'x': round(peak[0], 1), 'y': round(peak[1], 1)}}
open(os.path.join(here, '../docs/map-data.js'), 'w').write('// made by build/make_map.py from PSA/NAMRIA boundaries (philippines-json-maps, MIT)\nconst MAP = ' + json.dumps(out, separators=(',', ':')) + ';\n')
print(W, H, len(towns), [t['name'] for t in towns], os.path.getsize(os.path.join(here, '../docs/map-data.js')))
