"""Step 2 of the photo work: for the photographs chosen in build/photo_choices.json, read each one's author and
licence from its file page, download it, resize it and write docs/photos.js and docs/img/CREDITS.md.

    python3 build/make_photos.py <work folder used by harvest_photos.py>

A photo whose author or licence cannot be read is left out, so nothing appears on the site without a credit.
"""
import html, json, os, re, subprocess, sys, time, urllib.parse
from PIL import Image

here = os.path.dirname(os.path.abspath(__file__)); WORK = sys.argv[1]
UA = 'AntiqueConceptSite/1.0 (travel concept site; collecting photo credits)'
choices = json.load(open(here + '/photo_choices.json')); cands = {c['id']: c for c in json.load(open(WORK + '/candidates.json'))}
out = here + '/../docs/img'; os.makedirs(out, exist_ok=True); os.makedirs(WORK + '/meta', exist_ok=True); os.makedirs(WORK + '/big', exist_ok=True)


def get(url, dest):
    if os.path.exists(dest) and os.path.getsize(dest) > 2000: return True
    for wait in (2.5, 9, 16):
        r = subprocess.run(['curl', '-sSL', '-m', '60', '-A', UA, '-o', dest, '-w', '%{http_code}', url], capture_output=True, text=True)
        code = r.stdout.strip(); time.sleep(wait)
        if code == '200': return True
        if os.path.exists(dest): os.replace(dest, dest + '.failed')
        if code != '429': break
    return False


def clean(s):
    s = re.sub(r'<style.*?</style>', '', s, flags=re.S); s = html.unescape(re.sub(r'<[^>]+>', ' ', s)); s = re.sub(r'\(\s*talk\s*\)', '', s, flags=re.I)
    return re.sub(r'\s+', ' ', s).strip(' .,;')


items, lines, left_out = {}, [], []
for key, c in choices['items'].items():
    cand = cands.get(c['id'])
    if not cand: left_out.append((key, 'not in the candidate list')); continue
    title = cand['file'].replace('_', ' '); safe = re.sub(r'[^A-Za-z0-9]+', '_', cand['file'])[:80]; page = f'{WORK}/meta/{safe}.html'
    url_name = urllib.parse.quote(cand['file'])
    if not get('https://en.wikipedia.org/wiki/File:' + url_name, page): left_out.append((key, 'file page did not load')); continue
    t = open(page, encoding='utf-8', errors='ignore').read()
    lic = re.search(r'class="licensetpl_short"[^>]*>(.*?)</span>', t, re.S); link = re.search(r'class="licensetpl_link"[^>]*>(.*?)</span>', t, re.S)
    aut = re.search(r'id="fileinfotpl_aut"[^>]*>.*?</t[dh]>\s*<td[^>]*>(.*?)</td>', t, re.S)
    author = c.get('credit_as') or (clean(aut.group(1)) if aut else ''); licence = clean(lic.group(1)) if lic else ''  # credit_as: only where the file page names no photographer
    if not author or not licence or len(author) > 90: left_out.append((key, f'no clear author or licence ({author[:40]!r}, {licence!r})')); continue
    want = c.get('width', 1100); enc = cand['base'].split('/')[-1]; big = f'{WORK}/big/{safe}.jpg'
    # the picture host only serves a few standard widths, and never one wider than the original
    sizes = [w for w in ((1920, 1280, 960) if want > 1280 else (1280, 960)) if w < cand['w']] or [960]
    big = f'{WORK}/big/{safe}_{sizes[0]}.jpg'; ok = get(f"{cand['base']}/{sizes[0]}px-{enc}", big)
    if not ok and len(sizes) > 1: big = f'{WORK}/big/{safe}_{sizes[1]}.jpg'; ok = get(f"{cand['base']}/{sizes[1]}px-{enc}", big)
    if not ok: left_out.append((key, 'picture did not download')); continue
    im = Image.open(big).convert('RGB')
    if c.get('crop'): x0, y0, x1, y1 = c['crop']; im = im.crop((round(x0 * im.width), round(y0 * im.height), round(x1 * im.width), round(y1 * im.height)))
    if im.width > want: im = im.resize((want, round(im.height * want / im.width)), Image.LANCZOS)
    im.save(f'{out}/{key}.jpg', quality=78, optimize=True, progressive=True)
    source = 'https://commons.wikimedia.org/wiki/File:' + url_name
    items[key] = {'src': key + '.jpg', 'w': im.width, 'h': im.height, 'alt': c['alt'], 'caption': c['caption'], 'author': author, 'licence': licence,
                  'licence_url': clean(link.group(1)) if link else '', 'source': source, 'file': title}
    if c.get('crop'): items[key]['changed'] = 'cropped'
    lic_md = f"[{licence}]({items[key]['licence_url']})" if items[key]['licence_url'] else licence
    lines.append(f"| `{key}.jpg` | {c['caption']} | {title} | {author} | {lic_md} | {'Cropped and resized' if c.get('crop') else 'Resized'} | {source} |")
    if c.get('pos'): items[key]['pos'] = c['pos']
    desc = re.search(r'id="fileinfotpl_desc"[^>]*>.*?</t[dh]>\s*<td[^>]*>(.*?)</td>', t, re.S)
    print('ok', key, '|', author, '|', licence, '|', im.size, '|', (clean(desc.group(1)) if desc else '')[:170], flush=True)

keep = lambda k: k in items
photos = {'items': items, 'hero': [k for k in choices['hero'] if keep(k)], 'intro': choices.get('intro') if keep(choices.get('intro')) else None,
          'capital': choices.get('capital') if keep(choices.get('capital')) else None,
          'spots': {n: k for n, k in choices['spots'].items() if keep(k)}, 'towns': {n: k for n, k in choices['towns'].items() if keep(k)},
          'posts': {n: k for n, k in choices['posts'].items() if keep(k)}, 'gallery': [k for k in choices['gallery'] if keep(k)]}
open(here + '/../docs/photos.js', 'w').write('// made by build/make_photos.py: the photographs, where each is used and who to credit\nwindow.PHOTOS = ' + json.dumps(photos, ensure_ascii=False, separators=(',', ':')) + ';\n')
open(out + '/CREDITS.md', 'w').write('# Photo credits\n\nEvery photograph on this site comes from Wikimedia Commons and is used under the licence shown. Each was resized to fit the page and a few were also cropped, as the Changes column says; nothing else was altered. The text and code of the site are not covered by these licences, and the photographs stay under their own.\n\n'
                                     '| File here | Shows | Title on Wikimedia Commons | Author | Licence | Changes | Source |\n|---|---|---|---|---|---|---|\n' + '\n'.join(lines) + '\n')
print(len(items), 'photos written;', 'left out:', left_out)
