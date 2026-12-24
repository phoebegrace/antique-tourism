"""Builds one small file per town, docs/brgy/<town-id>.js, loaded only when that town is opened on the map.
Each holds who leads the town, the town's own history, and every barangay: its outline, 2020 population and, where one was published, its history with the source.
Words and numbers: research/towns/<town-id>.json (every entry carries its source). Nothing is added here.
Outlines: build/barangays/01.json to 18.json, PSA/NAMRIA barangay boundaries via github.com/faeldon/philippines-json-maps (MIT), drawn with the projection of make_map.py."""
import json, os, re, glob, sys, unicodedata
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
from projection import px, NAMES, rings, path, centroid, bbox, slug
codes = {f['properties']['adm3_psgc']: NAMES.get(f['properties']['adm3_en'], f['properties']['adm3_en'])
         for f in json.load(open(os.path.join(here, 'antique-municipalities.geojson')))['features']}
geo = {}
for fn in sorted(glob.glob(os.path.join(here, 'barangays', '*.json'))):
    for f in json.load(open(fn))['features']: geo.setdefault(codes[f['properties']['adm3_psgc']], []).append(f)

# The boundary file and the research (PSA names, via PhilAtlas) spell a few barangays differently. Boundary spelling on the left, research spelling on the right.
# The site shows the research spelling. Anything that still fails to pair is printed, and kept, never dropped.
ALIAS = {('Barbaza', 'Lumboyan'): 'Lombuyan', ('Bugasong', 'Centro Ilauod'): 'Centro Ilawod (Poblacion)',
         ('Hamtic', 'Piapi I'): 'Piape I', ('Hamtic', 'Piapi II'): 'Piape II', ('Hamtic', 'Piapi III'): 'Piape III',
         ('Laua-an', 'Leon'): 'Loon', ('Sibalom', 'Bululacao'): 'Bulalacao',
         ('Tobias Fornier', 'Ballescas'): 'Balloscas', ('Tobias Fornier', 'Samalague'): 'Salamague'}
def key(s):                                                    # the same name whatever the accents, brackets, Sta./Sto. or punctuation
    s = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode().lower()
    s = re.sub(r'\(.*?\)', '', s); s = re.sub(r'\bsta\.?(?=\s)', 'santa', s); s = re.sub(r'\bsto\.?(?=\s)', 'santo', s)
    return re.sub(r'[^a-z0-9]+', ' ', s).strip()
def person(p):                                                 # "Rene Pollicar (ballot name; ...)" becomes the name and a flag
    raw = p.get('name') or ''; name = re.sub(r'\s*[\(\[].*?[\)\]]\s*', ' ', raw).strip()
    return name, bool(re.search(r'ballot name', raw, re.I))
links = lambda s: [u for u in re.split(r'\s*;\s*|\s+', (s or '').strip()) if u.startswith('http')]
def basis(url):                                                # what kind of source the name rests on, said in a few words
    for pat, words in (('rappler.com', 'from the election count carried by Rappler, which is labelled partial and unofficial'), ('gov.ph', 'from the municipal website'),
                       ('panaynews', 'reported by Panay News'), ('wikipedia.org', 'from Wikipedia'), ('tribune.net.ph', 'reported by the Daily Tribune')):
        if pat in url: return words
    return ''
# Offices the research note says could not be confirmed. The words are the note's own finding, shortened.
UNCONFIRMED = {('Barbaza', 'vice_mayor'): 'Full name not confirmed.', ('Belison', 'vice_mayor'): 'Likely, not officially confirmed.',
               ('Caluya', 'vice_mayor'): 'Not confirmed by an official source.', ('Culasi', 'mayor'): 'Won by 37 votes in the count; no proclamation report was found.',
               ('Culasi', 'vice_mayor'): 'Full name matched from the ballot name, not from a 2025 source.', ('Libertad', 'mayor'): 'Full legal name not confirmed.',
               ('Patnongon', 'vice_mayor'): 'Not confirmed by an official source.', ('San Jose de Buenavista', 'mayor'): 'No official proclamation page could be opened.',
               ('San Jose de Buenavista', 'vice_mayor'): 'No official proclamation page could be opened.', ('Sebaste', 'vice_mayor'): 'Full name rests on Wikipedia only.'}

out_dir = os.path.join(here, '../docs/brgy'); os.makedirs(out_dir, exist_ok=True)
for old in glob.glob(os.path.join(out_dir, '*.js')): os.remove(old)
total = told = size = 0; unmatched = []; renamed = []
for fn in sorted(glob.glob(os.path.join(here, '../research/towns/*.json'))):
    d = json.load(open(fn)); town = d['town']; feats = geo.get(town, []); tid = slug(town)
    assert os.path.basename(fn) == tid + '.json', (fn, tid)
    by_exact = {b['name']: b for b in d['barangays']}; by_key = {}
    for b in d['barangays']: by_key.setdefault(key(b['name']), []).append(b)
    shape = {}
    for f in feats:
        g = f['properties']['adm4_en']; want = ALIAS.get((town, g))
        b = by_exact.get(want or g) or (by_key.get(key(g), [None])[0] if len(by_key.get(key(g), [])) == 1 else None)
        if b is None: unmatched.append(f'{town}: boundary "{g}" has no research entry'); b = {'name': g, 'population_2020': None, 'poblacion': False, 'history': '', 'source': ''}; d['barangays'].append(b)
        elif b['name'] != g: renamed.append(f'{town}: boundary "{g}" = research "{b["name"]}"')
        shape.setdefault(id(b), []).extend(rings(f['geometry']))
    rows = []
    for b in d['barangays']:
        rs = shape.get(id(b)); row = {'n': b['name'], 'p': b.get('population_2020')}
        if b.get('poblacion'): row['c'] = 1
        if (b.get('history') or '').strip(): row['h'] = b['history'].strip(); row['s'] = links(b.get('source')); told += 1
        if rs: cx, cy, _ = centroid(max(rs, key=lambda r: centroid(r)[2])); row.update({'d': path(rs), 'x': round(cx, 1), 'y': round(cy, 1)})
        else: unmatched.append(f'{town}: research "{b["name"]}" has no boundary')
        rows.append(row); total += 1
    lead = []
    for k, label in (('mayor', 'Mayor'), ('vice_mayor', 'Vice mayor')):
        name, ballot = person(d[k]); src = links(d[k].get('source')); note = []
        if ballot: note.append('Ballot name; the full name is not confirmed.')
        if (town, k) in UNCONFIRMED and not ballot: note.append(UNCONFIRMED[(town, k)])
        lead.append({'role': label, 'name': name, 'src': src, 'basis': basis(src[0]) if src else '', 'note': ' '.join(note)})
    rec = {'town': town, 'lead': lead, 'history': (d.get('town_history') or '').strip(), 'hsrc': links(d.get('town_history_source')),
           'told': sum(1 for r in rows if 'h' in r), 'bb': bbox([r for f in feats for r in rings(f['geometry'])]) if feats else None, 'list': rows}
    js = f'// made by build/make_barangays.py from research/towns/{tid}.json and PSA/NAMRIA barangay boundaries (philippines-json-maps, MIT)\n(window.BRGY=window.BRGY||{{}})[{json.dumps(tid)}]=' + json.dumps(rec, ensure_ascii=False, separators=(',', ':')) + ';\n'
    open(os.path.join(out_dir, tid + '.js'), 'w').write(js); size += len(js.encode())
    print(f'{town}: {len(rows)} barangays, {rec["told"]} with a history, {len(feats)} outlines, {len(js.encode()) // 1024} KB;', ' / '.join(f'{l["role"]} {l["name"]}' + (' [' + l['note'] + ']' if l['note'] else '') for l in lead))
print(f'\n{total} barangays, {told} with a published history, {size // 1024} KB in all')
print('Spelled differently in the two files (research spelling shown on the site):'); [print('  ' + r) for r in renamed]
print('NOT MATCHED:' if unmatched else 'Every boundary has a research entry and every research entry has a boundary.'); [print('  ' + u) for u in unmatched]
