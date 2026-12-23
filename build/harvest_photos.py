"""Step 1 of the photo work: list the Wikimedia Commons photographs used in Wikipedia's articles about Antique,
download a small copy of each and lay them out on contact sheets so a person can look at every one.

    python3 build/harvest_photos.py <work folder>

It is polite on purpose: one request at a time, a pause between requests, and a plain User-Agent.
"""
import html, json, os, re, subprocess, sys, time
from PIL import Image, ImageDraw

WORK = sys.argv[1]
UA = 'AntiqueConceptSite/1.0 (travel concept site; collecting photo credits)'
ARTICLES = ['Antique (province)', 'San Jose de Buenavista', 'Hamtic', 'Tobias Fornier', 'Anini-y', 'Sibalom', 'San Remigio, Antique', 'Belison',
            'Patnongon', 'Bugasong', 'Valderrama, Antique', 'Laua-an', 'Barbaza', 'Tibiao', 'Culasi', 'Sebaste, Antique', 'Pandan, Antique',
            'Libertad, Antique', 'Caluya', 'Mararison Island', 'Mount Madja-as', 'Malumpati Cold Spring', 'Sibalom Natural Park', 'Nogas Island',
            'Seco Island', 'Semirara Island', 'Binirayan Festival', 'Patadyong', 'Anini-y Church', 'Evelio Javier Airport', 'Bugang River',
            'Rafflesia speciosa', 'Kinaray-a language', 'Panay', 'Muscovado', 'Sira-an Hot Spring', 'Batabat Coral Reef', 'Igbaras',
            # a second pass: more specific articles, and the Wikivoyage guides, which use the same picture library
            'Seco Island', 'Semirara Island', 'Northwest Panay Peninsula Natural Park', 'Mount Nangtud', 'Central Panay Mountain Range', 'Evelio Javier',
            'Evelio B. Javier Airport', 'University of Antique', 'Sibalom River', 'Tibiao River', 'Caluya Islands', 'Sibay Island', 'Batbatan Island', 'Maniguin Island',
            'Malumpati Health Spring and Tourist Resort', 'Saint Joseph Cathedral (Antique)', 'Hamtic Church', 'Kawa (cauldron)', 'Banig', 'Bandi (food)',
            'https://en.wikivoyage.org/wiki/Antique', 'https://en.wikivoyage.org/wiki/Tibiao', 'https://en.wikivoyage.org/wiki/Culasi', 'https://en.wikivoyage.org/wiki/San_Jose_de_Buenavista',
            'https://en.wikivoyage.org/wiki/Pandan_(Antique)', 'https://tl.wikipedia.org/wiki/Antique', 'https://ceb.wikipedia.org/wiki/Antique_(lalawigan)', 'https://war.wikipedia.org/wiki/Antique']
SKIP = re.compile(r'(map|locator|seal|flag|logo|coat|icon|symbol|blank|montage|collage|signature|portrait|diagram|chart|stamp)', re.I)
os.makedirs(WORK + '/pages', exist_ok=True); os.makedirs(WORK + '/small', exist_ok=True)


def get(url, dest):
    """Fetch one address to a file. Waits between requests, and waits longer and tries again when told to slow down."""
    if os.path.exists(dest) and os.path.getsize(dest) > 200: return True
    for wait in (2.5, 9, 16):
        r = subprocess.run(['curl', '-sSL', '-m', '40', '-A', UA, '-o', dest, '-w', '%{http_code}', url], capture_output=True, text=True)
        code = r.stdout.strip(); time.sleep(wait)
        if code == '200': return True
        if os.path.exists(dest): os.replace(dest, dest + '.failed')
        if code != '429': break
    return False


found = {}
for title in ARTICLES:
    page = f"{WORK}/pages/{re.sub(r'[^A-Za-z0-9]+', '_', title)}.html"
    if not get(title if title.startswith('http') else 'https://en.wikipedia.org/wiki/' + title.replace(' ', '_'), page): print('no article:', title); continue
    text = open(page, encoding='utf-8', errors='ignore').read()
    n = 0
    for m in re.finditer(r'<img[^>]+>', text):
        tag = m.group(0); src = re.search(r'src="(//(?:upload|thumb)\.wikimedia\.org/wikipedia/commons/thumb/[^"?]+)', tag)
        if not src: continue
        parts = src.group(1).split('/'); name = html.unescape(parts[-2]); name = re.sub(r'%([0-9A-Fa-f]{2})', lambda q: bytes.fromhex(q.group(1)).decode('latin1'), name)
        try: name = name.encode('latin1').decode('utf-8')
        except Exception: pass
        if not re.search(r'\.jpe?g$', name, re.I) or SKIP.search(name): continue
        w = re.search(r'data-file-width="(\d+)"', tag); h = re.search(r'data-file-height="(\d+)"', tag)
        if not w or int(w.group(1)) < 900: continue
        after = text[m.end():m.end() + 900]
        cap = re.search(r'<(figcaption|div class="gallerytext"|div class="infobox-caption")[^>]*>(.*?)</(figcaption|div)>', after, re.S)
        caption = re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', cap.group(2)))).strip() if cap else ''
        alt = re.search(r'alt="([^"]*)"', tag)
        if name not in found and n < 12:
            found[name] = {'file': name, 'article': title, 'caption': caption or (html.unescape(alt.group(1)) if alt else ''), 'w': int(w.group(1)), 'h': int(h.group(1)) if h else 0,
                           'base': 'https:' + '/'.join(parts[:-1])}
            n += 1
    print(f'{title}: {n} new photos')

items = list(found.values())
for i, it in enumerate(items):
    it['id'] = i; small = f"{WORK}/small/{i:03d}.jpg"
    enc = it['base'].split('/')[-1]
    it['ok'] = get(f"{it['base']}/500px-{enc}", small)
    print(i, it['ok'], it['file'][:50], flush=True)
json.dump(items, open(WORK + '/candidates.json', 'w'), indent=1, ensure_ascii=False)

# contact sheets: 5 across, each picture numbered so it can be chosen by number
good = [it for it in items if it['ok']]; per = 30
for s in range(0, len(good), per):
    sheet = Image.new('RGB', (5 * 400, 6 * 300), 'white'); d = ImageDraw.Draw(sheet)
    for k, it in enumerate(good[s:s + per]):
        try: im = Image.open(f"{WORK}/small/{it['id']:03d}.jpg").convert('RGB')
        except Exception: continue
        im.thumbnail((392, 250)); x, y = (k % 5) * 400 + 4, (k // 5) * 300 + 4; sheet.paste(im, (x, y))
        d.text((x, y + 254), f"#{it['id']} {it['article'][:26]}", fill='black'); d.text((x, y + 268), (it['caption'] or it['file'])[:62], fill=(90, 90, 90))
    sheet.save(f"{WORK}/sheet{s // per}.jpg", quality=80)
print(len(items), 'candidates,', len(good), 'downloaded')
