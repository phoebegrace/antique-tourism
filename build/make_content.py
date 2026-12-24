"""Builds docs/content.js from research/antique.json plus the blog posts written here.
Every fact in the posts comes from the research file; where the research could not confirm something, the post says so."""
import json, os, re, html
here = os.path.dirname(__file__)
d = json.load(open(os.path.join(here, '../research/antique.json')))
e = html.escape
P = d['province']
first, rest = re.match(r'(.+?[.!?])\s+(.*)', P['overview'], re.S).groups()
P.update({'overview_lead': first, 'overview_rest': rest, 'highest_m': 2117, 'area_km2': round(P['area_km2']),
          'tagline_line': 'Mountains to the east, the Sulu Sea to the west, and one long road between them.'})
# road distance from San Jose de Buenavista in km (Wikipedia town articles, via the research file). North is positive, south is negative.
# Tobias Fornier is the exception: the research file gives no figure for it, so its 27 km is our own estimate from the map.
# It is listed in `estimated`, and My trip says so in words whenever such a town is one of the stops.
road = {'San Jose de Buenavista': 0, 'Belison': 15, 'Patnongon': 25, 'Bugasong': 43, 'Laua-an': 56, 'Barbaza': 62, 'Tibiao': 75, 'Culasi': 92, 'Sebaste': 112, 'Pandan': 127, 'Libertad': 150,
        'Hamtic': -7, 'Tobias Fornier': -27, 'Anini-y': -40}
side = {'Sibalom': [0, 11], 'San Remigio': [0, 21], 'Valderrama': [43, 10]}      # inland towns: where the side road leaves the highway, and how far in
estimated = ['Tobias Fornier']                                                    # towns whose figure above is not from the research file

L, B, N = d['lin_ay_kang_antique'], d['binirayan'], d['other_recent_news'][0]
PE = L['previous_editions']; LS = L['sources'] + [u for lead in L.get('unverified_leads', []) for u in lead.get('links', [])]
north = next(r for r in d['routes'] if 'north' in r['name'].lower())
posts = [
 {'slug': 'lin-ay-kang-antique', 'kicker': 'Binirayan', 'date': '23 December 2026',
  'title': 'Lin-ay kang Antique: what the crown means, and what we can and cannot confirm',
  'excerpt': 'Antique’s search for its ambassadress of goodwill is as old as Binirayan itself. Here is what the pageant is, who holds the title, and where the facts run out on the talk around it.',
  'html': f'''<p>Every December the Binirayan Festival builds to one night the whole province watches: the search for Lin-ay kang Antique. The winner spends a year as Antique’s ambassadress of goodwill.</p>
<h3>Where it comes from</h3><p>{e(L['about'])}</p>
<h3>Recent titleholders</h3><ul>
<li><b>{L['latest_edition']['year']}.</b> Reported as {e(L['latest_edition']['winner_and_town'])}, in a results post dated 20 December 2026.</li>
<li><b>{PE[0]['year']}.</b> Reported as {e(PE[0]['winner_and_town'])}.</li>
<li><b>{PE[1]['year']}.</b> {e(PE[1]['winner_and_town'].split(' (')[0])}. {e(PE[1]['date'])}.</li></ul>
<p>All three results come from one pageant-results website. We did not find them in a news outlet or on an official page we could open, so check names and spellings with the provincial tourism office before you quote them.</p>
<h3>About the issues people are talking about</h3>
<p>You may have heard talk of issues around the pageant. On 23 December 2026 we looked for them in the Philippine News Agency, Panay News, Daily Guardian, Politiko, Bombo Radyo, YouTube and across the open web. We found no report from a news outlet, and no official statement, of a dispute, protest or complaint about the pageant in 2024, 2025 or 2026. Two things are circulating that we could not confirm:</p>
<ul><li><b>The 2024 coronation night.</b> Two videos uploaded by viewers carry titles that point to a mistake in announcing the Top 5. We found no news report, organiser’s explanation or provincial statement that says what happened or how it was settled.</li>
<li><b>The 2025 coronation night.</b> One newsletter says AI-generated music was used and that reactions were split. No news outlet or official source repeats this.</li></ul>
<p class="note">We are not treating either as established fact, and we will not name anyone in connection with them or guess at causes. Much of the conversation is on Facebook, including the pageant’s own pages, which we could not open while researching this. If the organisers or the provincial government publish a statement, we will update this story.</p>
<p>For context, the pageant has drawn commentary for years, as most pageants do. Opinion writers have questioned the place of a beauty contest in a cultural festival, and an older blog post complained about towns fielding candidates who did not grow up there. Those are opinions, not findings.</p>
<h3>What happens next</h3><p>When the organisers or the provincial government publish this year’s result, or respond to any concern, we will add it here with the date and a link.</p>''',
  'sources': LS},
 {'slug': 'binirayan-2026', 'kicker': 'Festival', 'date': '20 December 2026',
  'title': 'Binirayan 2026: Antique retraces the voyage of the ten datus',
  'excerpt': 'The province’s biggest festival is back in San Jose de Buenavista and Malandog this December, with a new tableau, a folk dance night and the booths of all 18 towns.',
  'html': f'''<p>{e(B['about'])}</p>
<h3>How it began</h3><p>{e(B['history'])}</p>
<h3>This year</h3><p>{e(B['latest_edition']['dates'])}</p><ul>{''.join(f"<li>{e(h)}</li>" for h in B['latest_edition']['highlights'])}</ul>
<p class="note">These details come from reports published before and during the festival. Schedules can change, so confirm with the provincial tourism office before you plan around a particular night. {e(B['latest_edition']['theme'])}</p>
<h3>How to enjoy it</h3><ul>
<li>Base yourself in San Jose de Buenavista. Most events are at the Evelio B. Javier Freedom Park, in front of the capitol.</li>
<li>Walk the Pasundayag booths early in the evening, when each town sells its own food and crafts.</li>
<li>Go to Malandog in Hamtic, 7 km south of the capital, for the landing site that the festival remembers.</li>
<li>Book a room early. December is the busiest month in town.</li></ul>''',
  'sources': B['sources']},
 {'slug': 'dot-video-mana', 'kicker': 'News', 'date': '9 December 2026',
  'title': 'A tourism video, a song called “Mana”, and why Antique objected',
  'excerpt': 'A national tourism video paired Antique with a song many read as a nod to the manananggal of folklore. The provincial board asked for a correction and an apology.',
  'html': f'''<p>{e(N['what_happened'])}</p><p>{e(N['who_said_what'])}</p>
<p class="note">Status when we wrote this: {e(N['status'])}. This matter is about a tourism promotion. It is separate from the Lin-ay kang Antique pageant and the Binirayan Festival.</p>
<h3>Why it matters here</h3><p>Antique has spent years telling a different story about itself: mountains, rivers, islands, weaving and sugar. The province’s own rallying cry is <em>Kruhay</em>, a welcome and a cheer in one word. How a place is introduced to visitors matters to the people who live there.</p>''',
  'sources': N['sources']},
 {'slug': 'three-days-north', 'kicker': 'Route', 'date': '28 November 2026',
  'title': f"{north['days']} days in the north: a hot bath in a pot, an island and a cold blue river",
  'excerpt': 'The classic first trip to Antique runs up the highway from Tibiao to Pandan. Here is how to pace it.',
  'html': f'''<p>{e(north['for'])}.</p><ol>{''.join(f"<li><b>{e(s['town'])}.</b> {e(s['do'])}</li>" for s in north['stops'])}</ol><p>{e(north['notes'])}</p>
<p class="note">Add this route to your trip from the Routes section of this site, and the map will draw it for you.</p>''',
  'sources': d['sources'].get('spots', [])[:6]},
 {'slug': 'getting-to-antique', 'kicker': 'Guide', 'date': '15 November 2026',
  'title': 'Getting to Antique: buses, vans and the airport question',
  'excerpt': 'There are three ways in. Two of them are dependable.',
  'html': '<ul>' + ''.join(f"<li>{e(g)}</li>" for g in P['getting_there']) + '</ul><h3>Once you are here</h3><ul>' + ''.join(f"<li>{e(t)}</li>" for t in d['practical']['transport']) + f"</ul><p>{e(d['distances'])}</p>",
  'sources': d['sources'].get('province', [])[:6]},
]
# reading time from the words actually in each post, at 200 words a minute
for p in posts: p['read'] = f"{max(1, round(len(re.sub(r'<[^>]+>', ' ', p['html']).split()) / 200))} minute read"
out = {k: d[k] for k in ('province', 'history', 'language', 'municipalities', 'capital_focus', 'top_spots', 'routes', 'food_and_crafts', 'festivals', 'practical', 'sources')}
# the weaving feature: every sentence is taken from the research file (Bugasong's entry, the Bagtason entries under top_spots and food_and_crafts, the crafts route and the etiquette list)
bug = next(m for m in d['municipalities'] if m['name'] == 'Bugasong'); wspot = next(s for s in d['top_spots'] if 'patadyong' in s['name'].lower())
wcraft = next(f for f in d['food_and_crafts'] if f['name'] == 'Patadyong'); loomspot = next(s for s in bug['spots'] if 'Weavers' in s['name'])
wroute = next(r for r in d['routes'] if any('patadyong' in s['do'].lower() for s in r['stops']))
weaving = {'town': 'Bugasong', 'barangay': 'Bagtason', 'lead': bug['known_for'] + ': Bugasong, ' + str(road['Bugasong']) + ' km north of the capital.',
           'story': next(x for x in re.split(r'(?<=[.])\s+', bug['story']) if 'Bagtason' in x),
           'points': [['The cloth', wcraft['what']], ['At the looms', loomspot['what']], ['When you visit', wspot['what'].split('. ', 1)[1] + ' ' + wspot['tip']],
                      ['Good manners', next(x for x in d['practical']['etiquette'] if 'weavers' in x)]],
           'route': wroute['name'], 'route_i': d['routes'].index(wroute),
           # not from the research: two plain sentences that only say how the two garments relate, and claim nothing else
           'malong': 'The malong is the tube garment of Mindanao. The patadyong is Antique’s own tube skirt, worn like a malong.'}
out.update({'posts': posts, 'road': road, 'road_estimated': estimated, 'side': side, 'weaving': weaving, 'researched_on': d['_meta']['researched_on']})
open(os.path.join(here, '../docs/content.js'), 'w').write('// made by build/make_content.py from research/antique.json\nwindow.CONTENT = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('content.js', os.path.getsize(os.path.join(here, '../docs/content.js')), 'bytes;', len(posts), 'posts;', len(d['municipalities']), 'towns')
