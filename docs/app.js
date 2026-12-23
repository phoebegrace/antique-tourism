// Antique: the map, the trip, and everything else on the page. All words come from content.js.
{
const $ = s => document.querySelector(s), C = window.CONTENT, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const byName = Object.fromEntries(C.municipalities.map(m => [m.name, m]));
const towns = MAP.towns.map(t => ({ ...t, info: byName[t.name] || { name: t.name } }));       // north to south
const idOf = n => towns.findIndex(t => t.name === n);
const num = n => Number(n).toLocaleString('en-PH');
const state = { town: -1, filter: 'all', trip: [] };
// photographs: every one carries its credit, and a place without a checked photo simply shows none
const PH = Object.assign({ items: {}, hero: [], spots: {}, towns: {}, posts: {}, gallery: [] }, window.PHOTOS || {});
const by = p => `Photo: ${esc(p.author)}, ${esc(p.licence)}, via Wikimedia Commons`;
const fig = (key, eager) => { const p = PH.items[key]; return p ? `<div class="ph"><img src="img/${esc(p.src)}" alt="${esc(p.alt)}" width="${p.w}" height="${p.h}"${p.pos ? ` style="object-position:${esc(p.pos)}"` : ''}${eager ? '' : ' loading="lazy"'}><a class="credit" href="${esc(p.source)}">${by(p)}</a></div>` : ''; };
try { state.trip = (JSON.parse(localStorage.getItem('antique-trip')) || []).filter(n => idOf(n) >= 0); } catch (e) {}
const save = () => { try { localStorage.setItem('antique-trip', JSON.stringify(state.trip)); } catch (e) {} };

/* ---------- the opening photographs ---------- */
const slidesEl = $('#slides'), heroKeys = PH.hero.filter(k => PH.items[k]); let slide = 0, slideTimer, playing = !calm;
slidesEl.innerHTML = heroKeys.map((k, i) => { const p = PH.items[k]; return `<div class="slide${i ? '' : ' on'}"><img ${i ? 'data-src' : 'src'}="img/${esc(p.src)}" alt="${esc(p.alt)}"${p.pos ? ` style="object-position:${esc(p.pos)}"` : ''}${i ? '' : ' fetchpriority="high"'}></div>`; }).join('');
$('#dots').innerHTML = heroKeys.map(() => '<i></i>').join(''); $('#slidebar').hidden = !heroKeys.length;
function showSlide(n) { if (!heroKeys.length) return; slide = (n + heroKeys.length) % heroKeys.length; const els = [...slidesEl.children];
  els.forEach((el, i) => { const im = el.firstChild; if ((i === slide || i === (slide + 1) % els.length) && im.dataset.src) { im.src = im.dataset.src; delete im.dataset.src; } el.classList.toggle('on', i === slide); el.setAttribute('aria-hidden', i !== slide); });
  const p = PH.items[heroKeys[slide]]; $('#slideCap').innerHTML = `${esc(p.caption)}. <a href="${esc(p.source)}">${by(p)}</a>`;
  [...$('#dots').children].forEach((d, i) => d.classList.toggle('on', i === slide));
  clearInterval(slideTimer); if (playing && heroKeys.length > 1) slideTimer = setInterval(() => { if (!document.hidden) showSlide(slide + 1); }, 6500); }
function setPlaying(on) { playing = on; const b = $('#slidePause'); b.textContent = on ? '❚❚' : '▶'; b.setAttribute('aria-label', on ? 'Pause the slideshow' : 'Play the slideshow'); showSlide(slide); }
$('#slidePrev').onclick = () => { playing = false; setPlaying(false); showSlide(slide - 1); }; $('#slideNext').onclick = () => { playing = false; setPlaying(false); showSlide(slide + 1); };
$('#slidePause').onclick = () => setPlaying(!playing); $('#slidePause').hidden = calm || heroKeys.length < 2; setPlaying(playing);
$('#home').addEventListener('keydown', e => { if (e.key === 'ArrowLeft') showSlide(slide - 1); if (e.key === 'ArrowRight') showSlide(slide + 1); });
showSlide(0);

/* ---------- opening words and numbers ---------- */
$('#introPhoto').innerHTML = fig(PH.intro); if (!PH.items[PH.intro]) document.querySelector('.intro').classList.add('solo');
$('#overview').textContent = C.province.overview_lead; $('#overviewMore').textContent = C.province.overview_rest;
$('#stats').innerHTML = [[C.province.municipalities_count || 18, 'towns'], [C.province.population_2020, 'people call it home'], [C.province.area_km2, 'square kilometres'], [C.province.highest_m || 2117, 'metres to the top of <span style="white-space:nowrap">Mt. Madja-as</span>']]
  .map(s => `<div><dd data-n="${s[0]}">${num(s[0])}</dd><dt>${s[1]}</dt></div>`).join('');

/* ---------- the map ---------- */
// the view is wider than the land and sits a little east of it, so the names of the inland towns on the east side stay inside it
const svg = $('#map'), VX = 32, VW = MAP.w + 91; svg.setAttribute('viewBox', `${VX} 0 ${VW} ${MAP.h}`);
const INLAND = new Set(['Valderrama', 'San Remigio', 'Sibalom']);
// labels sit in the sea for coastal towns and to the east for inland ones; layLabels() below sizes them and pushes them apart
const labs = towns.map((t, i) => { const east = INLAND.has(t.name), x = t.name === 'Caluya' ? t.x1 + 16 : east ? t.x1 + 14 : t.x0 - 26; return { i, east: east || t.name === 'Caluya', x, y: t.y, ax: east ? t.x1 - 6 : t.name === 'Caluya' ? t.x1 : t.x0 + 6, ay: t.y }; });
svg.innerHTML = `<defs>
  <pattern id="waves" width="46" height="18" patternUnits="userSpaceOnUse"><path d="M0 9q11.5-8 23 0t23 0" fill="none" stroke="#fff" stroke-opacity=".07" stroke-width="1.2"/></pattern></defs>
  <rect x="-600" width="${VW + 1200}" height="${MAP.h}" fill="url(#waves)"/>
  ${MAP.context.map(c => `<path class="ctx" d="${c.d}"/>`).join('')}
  <text class="seat" x="${MAP.w * .14}" y="${MAP.h * .56}" transform="rotate(-78 ${MAP.w * .14} ${MAP.h * .56})">Sulu Sea</text>
  ${towns.map((t, i) => `<g class="town d-${esc(t.info.district || 'central')}" data-i="${i}" tabindex="0" role="button" aria-label="${esc(t.name)}"><path d="${t.d}"/></g>`).join('')}
  ${towns.map(t => `<path class="high" d="${t.d}"/>`).join('')}
  <path id="routeLine" d=""/><g id="stops"></g>
  ${labs.map(l => `<path class="leader" d="M${l.ax},${l.ay}L${l.x + (l.east ? -5 : 5)},${l.y - 4}"/><text class="lab" data-i="${l.i}" x="${l.x}" y="${l.y}" text-anchor="${l.east ? 'start' : 'end'}">${esc(towns[l.i].name)}</text>`).join('')}
  <path class="peak" d="M${MAP.peak.x - 7},${MAP.peak.y + 5}l7-12l7,12z"/><text class="peakt" x="${MAP.peak.x + 11}" y="${MAP.peak.y + 4}">${MAP.peak.name}</text>
  <g id="scale" transform="translate(${MAP.w - 120},${MAP.h - 34})"><path d="M0 0v6h52.4v-6" fill="none" stroke="#fff" stroke-opacity=".7"/><text class="lab" x="26" y="22" text-anchor="middle">10 km</text></g>`;
const groups = [...svg.querySelectorAll('.town')], labels = [...svg.querySelectorAll('.lab[data-i]')], leaders = [...svg.querySelectorAll('.leader')];
// the names stay about 11px tall on screen however small the map is drawn, and are pushed apart so none overlap
function layLabels() { const k = svg.getScreenCTM()?.a || 1; let fs = Math.max(14, 11 / k);
  // on the narrowest screens they shrink a little rather than run past the east edge (4% is kept spare for the bold name of the chosen town)
  labs.forEach(l => { if (l.east) { const t = labels[l.i], w = t.getComputedTextLength() / parseFloat(getComputedStyle(t).fontSize); if (w > 0) fs = Math.min(fs, (VX + VW - 4 - l.x) / (w * 1.04)); } }); const gap = fs * 1.36;
  for (const side of [true, false]) labs.filter(l => l.east === side).sort((a, b) => a.ay - b.ay).forEach((l, j, g) => l.y = j && l.ay - g[j - 1].y < gap ? g[j - 1].y + gap : l.ay);
  labs.forEach(l => { labels[l.i].style.fontSize = fs + 'px'; labels[l.i].setAttribute('y', l.y); leaders[l.i].setAttribute('d', `M${l.ax},${l.ay}L${l.x + (l.east ? -5 : 5)},${l.y - fs * .3}`); });
  const pk = svg.querySelector('.peakt'), sc = $('#scale'); pk.style.fontSize = fs * .93 + 'px'; pk.setAttribute('y', MAP.peak.y + fs * .3);
  sc.setAttribute('transform', `translate(${MAP.w - 120},${MAP.h - 20 - fs})`); sc.lastChild.style.fontSize = fs + 'px'; sc.lastChild.setAttribute('y', fs + 10); }
layLabels(); if (window.ResizeObserver) new ResizeObserver(layLabels).observe(svg); else addEventListener('resize', layLabels);
document.fonts?.ready.then(layLabels);

const THEMES = [['all', 'Everything'], ['north', 'North'], ['central', 'Central'], ['south', 'South'], ['island', 'Islands'], ['river', 'Rivers and falls'], ['mountain', 'Mountains'], ['heritage', 'Heritage'], ['craft', 'Craft and food']];
const spotTypes = t => new Set(C.top_spots.filter(s => s.town === t.name).map(s => s.type));
// a town fits a theme when one of the See and do places there is of that kind, or when its own headline or one of its own sights names one
const KIND = { river: /river|falls/, craft: /craft|food/, island: /island|beach/ };
const WORD = { river: /\b(rivers?|falls|waterfalls?)\b/i, mountain: /\bmt\.|mountain|highland/i, heritage: /church|cathedral|convent|museo|ruins|terraces|datu/i, craft: /weav|patadyong|banig|muscovado/i, island: /island/i };
const said = t => [t.info.known_for, ...(t.info.spots || []).map(s => s.name)].join(' | ');
const fits = (t, f) => f === 'all' || t.info.district === f || [...spotTypes(t)].some(k => k === f || KIND[f]?.test(k)) || !!WORD[f]?.test(said(t));
$('#filters').innerHTML = THEMES.map(f => `<button data-f="${f[0]}" aria-pressed="${f[0] === 'all'}">${f[1]}</button>`).join('');
$('#filters').onclick = e => { const b = e.target.closest('[data-f]'); if (!b) return; state.filter = b.dataset.f; [...$('#filters').children].forEach(x => x.setAttribute('aria-pressed', x === b)); paint(); if (state.town < 0) panel(); };

function paint() {
  // the town that is open is never dimmed, whatever the filter says
  groups.forEach((g, i) => { g.classList.toggle('on', i === state.town); g.classList.toggle('dim', i !== state.town && !fits(towns[i], state.filter)); g.classList.toggle('in-trip', state.trip.includes(towns[i].name)); });
  labels.forEach(l => l.classList.toggle('on', +l.dataset.i === state.town));
  const stops = state.trip.map(idOf).sort((a, b) => a - b).map(i => towns[i]);
  $('#routeLine').setAttribute('d', stops.length > 1 ? 'M' + stops.map(t => `${t.x},${t.y}`).join('L') : '');
  $('#stops').innerHTML = stops.map(t => `<circle class="stop" cx="${t.x}" cy="${t.y}" r="6"/>`).join('');
}
function panel() {
  const p = $('#panel');
  if (state.town < 0) {
    const list = towns.filter(t => fits(t, state.filter));
    p.innerHTML = `<div class="body"><h3 tabindex="-1">Pick a town</h3><p class="known">${esc(C.province.tagline_line || 'Mountains to the east, the sea to the west, and one road that runs between them.')}</p>
      <p style="margin-top:1rem">${esc(C.province.geography)}</p><h4>${list.length} ${list.length === 1 ? 'town' : 'towns'}, north to south</h4>
      <div class="townlist">${list.map(t => `<button data-i="${idOf(t.name)}">${esc(t.name)}</button>`).join('')}</div></div>`;
    return;
  }
  const t = towns[state.town], m = t.info, inTrip = state.trip.includes(t.name);
  p.innerHTML = `${fig(PH.towns[t.name])}<div class="body"><h3 tabindex="-1">${esc(t.name)}</h3><p class="known">${esc(m.known_for || '')}</p>
    <div class="facts">${m.population_2020 ? `<span><b>${num(m.population_2020)}</b>people (2020)</span>` : ''}${m.barangays ? `<span><b>${m.barangays}</b>barangays</span>` : ''}<span><b>${num(t.km2)}</b>square km</span></div>
    <p>${esc(m.story || '')}</p>
    ${m.spots?.length ? `<h4>See and do</h4><ul>${m.spots.map(s => `<li><b>${esc(s.name)}</b>${esc(s.what)}</li>`).join('')}</ul>` : ''}
    ${m.festival?.name ? `<h4>Festival</h4><p><b>${esc(m.festival.name)}</b>${m.festival.when ? ', ' + esc(m.festival.when) : ''}. ${esc(m.festival.about || '')}</p>` : ''}
    ${m.food_or_product ? `<h4>Taste or take home</h4><p>${esc(m.food_or_product)}</p>` : ''}
    <div class="row"><button class="btn" data-trip="${esc(t.name)}">${inTrip ? 'Remove from my trip' : 'Add to my trip'}</button><button class="btn line" data-i="-1">All towns</button></div></div>`;
}
function pick(i, scroll) { state.town = i; paint(); panel(); if (scroll && innerWidth < 861) show($('#panel')); }
groups.forEach((g, i) => { g.onclick = () => pick(i, true); g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(i, true); } }; });
// these parts are rebuilt when something in them is pressed, so keyboard focus is put back on what replaced it
const focusOn = el => el?.focus({ preventScroll: true });
$('#panel').onclick = e => { const b = e.target.closest('[data-i]'), tr = e.target.closest('[data-trip]'); if (tr) { toggleTrip(tr.dataset.trip); focusOn($('#panel [data-trip]')); } else if (b) { pick(+b.dataset.i); focusOn($('#panel h3')); if (+b.dataset.i < 0) show(innerWidth < 861 ? $('#panel') : $('.mapgrid')); } };

/* ---------- the trip ---------- */
const R = 6371, rad = d => d * Math.PI / 180;
const km = (a, b) => 2 * R * Math.asin(Math.sqrt(Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2));
function toggleTrip(name, forceAdd) { const k = state.trip.indexOf(name); if (k >= 0 && !forceAdd) state.trip.splice(k, 1); else if (k < 0) state.trip.push(name); save(); paint(); panel(); trip(); spots(); }
function trip() {
  const stops = state.trip.map(idOf).sort((a, b) => a - b).map(i => towns[i]), box = $('#trip');
  if (!stops.length) { box.innerHTML = `<h3 tabindex="-1">My trip</h3><p style="margin-top:.6rem">Nothing here yet. Add towns from the map, places from the list, or start with a ready-made route.</p>`; return; }
  // distance from the road distances in content.js: the stretch of highway between the furthest stops, plus any side roads inland
  const names = stops.map(t => t.name), pos = names.filter(n => n in C.road).map(n => C.road[n]), sides = names.filter(n => C.side[n]);
  sides.forEach(n => pos.push(C.side[n][0])); let d = pos.length ? Math.max(...pos) - Math.min(...pos) : 0;
  const inland = {}; sides.forEach(n => { const k = C.side[n][0]; inland[k] = Math.max(inland[k] || 0, C.side[n][1]); }); d += Object.values(inland).reduce((a, b) => a + 2 * b, 0);
  // a side road at either end of the trip is driven once; one in the middle is a detour, there and back
  if (pos.length) { const lo = Math.min(...pos), hi = Math.max(...pos); d -= inland[lo] || 0; if (hi !== lo) d -= inland[hi] || 0; }
  // a stop whose road distance is our own reading of the map, and not a figure from the research, is named as such under the estimate
  const land = stops.filter(t => t.name !== 'Caluya'), hrs = d / 40, own = names.filter(n => (C.road_estimated || []).includes(n));
  box.innerHTML = `<h3 tabindex="-1">My trip</h3><small>Stops are listed north to south.</small><ol style="--n:${stops.length}">${stops.map(t => `<li><span>${esc(t.name)}</span><button data-rm="${esc(t.name)}" aria-label="Remove ${esc(t.name)}">×</button></li>`).join('')}</ol>
    ${land.length > 1 && d > 0 ? `<p class="est">About ${Math.round(d)} km of road, ${hrs < .8 ? 'under an hour' : 'roughly ' + (hrs < 1.3 ? 'an hour' : (Math.round(hrs * 2) / 2) + ' hours')} of driving.</p><small>From road distances measured from San Jose de Buenavista, at an easy 40 km an hour. ${land.length < stops.length ? 'Caluya is reached only by boat, so allow much longer.' : 'Mountain roads take longer.'}</small>${own.length ? `<small>The distance to ${esc(own.join(' and '))} is our own estimate from the map, not a measured road distance.</small>` : ''}` : land.length < stops.length ? '<p class="est">Caluya is reached only by boat.</p>' : '<p class="est">Add one more stop to see the distance.</p>'}
    <div class="row"><button class="btn" id="tripCopy">Copy my route</button><button class="btn line" id="tripClear">Start over</button><a class="btn line" href="#mapbox">See it on the map</a></div>`;
}
$('#trip').onclick = async e => { const rm = e.target.closest('[data-rm]');
  if (rm) { const k = [...$('#trip').querySelectorAll('[data-rm]')].indexOf(rm); toggleTrip(rm.dataset.rm); const left = $('#trip').querySelectorAll('[data-rm]'); focusOn(left[Math.min(k, left.length - 1)] || $('#trip h3')); }
  else if (e.target.id === 'tripClear') { state.trip = []; save(); paint(); panel(); trip(); spots(); focusOn($('#trip h3')); }
  else if (e.target.id === 'tripCopy') { const names = state.trip.map(idOf).sort((a, b) => a - b).map(i => towns[i].name), b = e.target, text = 'My Antique route, north to south: ' + names.join(' → '); let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch (err) {
      // the clipboard is closed to some embedded views, so try the older way before giving up
      const ta = document.createElement('textarea'); ta.value = text; ta.readOnly = true; ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; document.body.append(ta);
      try { ta.select(); ok = document.execCommand('copy'); } catch (err2) {}
      ta.remove(); b.focus({ preventScroll: true }); }
    if (ok) { b.textContent = 'Copied'; setTimeout(() => b.textContent = 'Copy my route', 2400); return; }
    // neither worked: show the route as text the visitor can copy by hand
    if (!$('#tripText')) $('#trip').insertAdjacentHTML('beforeend', '<small>Copying is blocked in this view. Select the route below and copy it.</small><input id="tripText" readonly aria-label="My route">');
    const box = $('#tripText'); box.value = text; box.focus({ preventScroll: true }); box.select(); box.scrollIntoView({ block: 'nearest' }); } };

/* ---------- see and do ---------- */
const TYPES = [...new Set(C.top_spots.map(s => s.type))]; let spotType = 'all';
$('#spotFilters').innerHTML = [['all', 'All']].concat(TYPES.map(t => [t, t[0].toUpperCase() + t.slice(1)])).map(t => `<button data-t="${esc(t[0])}" aria-pressed="${t[0] === 'all'}">${esc(t[1])}</button>`).join('');
$('#spotFilters').onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; spotType = b.dataset.t; [...$('#spotFilters').children].forEach(x => x.setAttribute('aria-pressed', x === b)); spots(); };
const hasPhoto = s => PH.items[PH.spots[s.name]] ? 1 : 0;
function spots() { $('#spotGrid').innerHTML = C.top_spots.filter(s => spotType === 'all' || s.type === spotType).sort((a, b) => hasPhoto(b) - hasPhoto(a)).map(s => `<article class="spot" data-type="${esc(s.type)}">${fig(PH.spots[s.name])}<div class="body"><span class="type">${esc(s.type[0].toUpperCase() + s.type.slice(1))} in ${esc(s.town)}</span><h3>${esc(s.name)}</h3><p>${esc(s.what)}</p>${s.tip ? `<p class="tip">${esc(s.tip)}</p>` : ''}
  <div class="row">${idOf(s.town) >= 0 ? `<button data-show="${idOf(s.town)}">Show on the map</button><button data-trip="${esc(s.town)}"${state.trip.includes(s.town) ? ` aria-label="Remove ${esc(s.town)} from my trip">Remove from my trip` : '>Add ' + esc(s.town) + ' to my trip'}</button>` : ''}</div></div></article>`).join(''); }
$('#spotGrid').onclick = e => { const s = e.target.closest('[data-show]'), t = e.target.closest('[data-trip]'); if (s) { pick(+s.dataset.show); show($('.mapgrid')); }
  else if (t) { const k = [...$('#spotGrid').children].indexOf(t.closest('.spot')); toggleTrip(t.dataset.trip); focusOn($('#spotGrid').children[k]?.querySelector('[data-trip]')); } };
spots();      // drawn here, before the motion below looks for the cards

/* ---------- ready-made routes ---------- */
$('#routeList').innerHTML = C.routes.map((r, i) => `<details class="route"${i ? '' : ' open'}><summary><h3>${esc(r.name)}</h3><span>${r.days} ${r.days === 1 ? 'day' : 'days'}</span></summary><div class="in"><p>${esc(r.for || '')}</p><ol>${r.stops.map(s => `<li><b>${esc(s.town)}.</b> ${esc(s.do)}</li>`).join('')}</ol>${r.notes ? `<p><small>${esc(r.notes)}</small></p>` : ''}<p style="margin-top:.9rem"><button class="btn" data-route="${i}">Use this route</button></p></div></details>`).join('');
$('#routeList').onclick = e => { const b = e.target.closest('[data-route]'); if (!b) return; state.trip = [...new Set([...state.trip, ...C.routes[+b.dataset.route].stops.map(s => s.town).filter(n => idOf(n) >= 0)])]; save(); paint(); panel(); trip(); spots(); b.textContent = 'Added to my trip'; setTimeout(() => b.textContent = 'Use this route', 2200); drawRoute(); };

/* ---------- capital, history, language, made here ---------- */
$('#capAbout').textContent = C.capital_focus.about; $('#capPhoto').innerHTML = fig(PH.capital);
$('#walk').innerHTML = C.capital_focus.walk.map(w => `<li><div><b>${esc(w.stop)}</b>${esc(w.what)}</div></li>`).join('');
$('#timeline').innerHTML = C.history.map(h => `<article><p class="when">${esc(h.when)}</p>${h.is_legend ? '<span class="legend">Legend</span>' : ''}<h3>${esc(h.title)}</h3><p>${esc(h.text)}</p></article>`).join('');
$('#langAbout').textContent = C.language.about;
$('#phrases').innerHTML = C.language.phrases.map((p, i) => `<button class="flip" data-p="${i}" aria-pressed="false"><b>${esc(p.kinaraya)}</b><span>Tap to see what it means</span></button>`).join('');
$('#phrases').onclick = e => { const b = e.target.closest('[data-p]'); if (!b) return; const p = C.language.phrases[+b.dataset.p], on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on);
  b.innerHTML = on ? `<b>${esc(p.english)}</b><span>${esc(p.kinaraya)}${p.note ? (/[.!?]$/.test(p.kinaraya) ? ' ' : '. ') + esc(p.note) : ''}</span>` : `<b>${esc(p.kinaraya)}</b><span>Tap to see what it means</span>`; };
let score = 0, asked = 0;
function quiz() { const P = C.language.phrases; if (P.length < 4) { $('#quiz').hidden = true; return; }
  const q = P[Math.floor(Math.random() * P.length)], opts = [q, ...P.filter(p => p.english !== q.english).sort(() => Math.random() - .5).slice(0, 3)].sort(() => Math.random() - .5);
  $('#quiz').innerHTML = `<p class="type">Quick quiz${asked ? `: ${score} of ${asked} right` : ''}</p><h3 tabindex="-1">What does “${esc(q.kinaraya)}” mean?</h3><div class="opts">${opts.map(o => `<button data-ok="${o === q}">${esc(o.english)}</button>`).join('')}</div><p id="quizSay">Choose an answer.</p>`;
  $('#quiz').onclick = e => { const b = e.target.closest('[data-ok]'); if (!b || $('#quiz').dataset.done) return; $('#quiz').dataset.done = 1; asked++; const ok = b.dataset.ok === 'true'; if (ok) score++;
    [...$('#quiz').querySelectorAll('[data-ok]')].forEach(x => x.classList.add(x.dataset.ok === 'true' ? 'right' : x === b ? 'wrong' : 'x'));
    $('#quizSay').innerHTML = `${ok ? 'Husto! That is right.' : 'Not quite. It means “' + esc(q.english) + '”.'} <button class="btn small" id="quizNext" style="margin-left:.6rem">Next one</button>`; $('#quizNext').onclick = ev => { ev.stopPropagation(); delete $('#quiz').dataset.done; quiz(); focusOn($('#quiz h3')); }; }; }
$('#made').innerHTML = C.food_and_crafts.map(f => `<li><span>${esc(f.town)}</span><b>${esc(f.name)}</b>${esc(f.what)}</li>`).join('');

/* ---------- festivals by month ---------- */
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const fests = C.festivals.map(f => ({ ...f, months: MONTHS.map((m, i) => new RegExp(m.slice(0, 3), 'i').test(f.when || '') ? i : -1).filter(i => i >= 0) }));
let month = new Date().getMonth(); if (!fests.some(f => f.months.includes(month))) month = (fests.find(f => f.months.length) || { months: [0] }).months[0];
const undated = fests.filter(f => !f.months.length);
$('#months').innerHTML = MONTHS.map((m, i) => `<button data-m="${i}" class="${fests.some(f => f.months.includes(i)) ? 'has' : ''}" aria-label="${m}">${m.slice(0, 3)}</button>`).join('') + (undated.length ? '<button data-m="12" class="wide">Dates to confirm</button>' : '');
function festivals() { [...$('#months').children].forEach((b, i) => b.setAttribute('aria-pressed', i === month)); const list = month === 12 ? undated : fests.filter(f => f.months.includes(month));
  $('#festList').innerHTML = list.length ? list.map(f => `<article><h3>${esc(f.name)}</h3><p class="where">${esc(f.town)}${f.when ? ', ' + esc(f.when) : ''}</p><p>${esc(f.about || 'Ask the municipal tourism office for this year’s dates.')}</p></article>`).join('') : `<article><h3>A quiet month</h3><p>No big festival is listed for ${MONTHS[month]}. It is a good time for the islands and the mountains.</p></article>`; }
$('#months').onclick = e => { const b = e.target.closest('[data-m]'); if (b) { month = +b.dataset.m; festivals(); } };

/* ---------- guide, blog, sources ---------- */
const P = C.practical, G = [['Getting here', C.province.getting_there], ['Getting around', P.transport], ['When to go', [C.province.best_time]], ['Money and signal', [P.money_and_signal]], ['Good manners', P.etiquette], ['Staying safe', P.safety]].filter(g => g[1] && g[1].filter(Boolean).length);
$('#guideList').innerHTML = G.map((g, i) => `<details${i ? '' : ' open'}><summary>${g[0]}</summary><div>${g[1].length > 1 ? '<ul>' + g[1].map(x => `<li>${esc(x)}</li>`).join('') + '</ul>' : `<p>${esc(g[1][0])}</p>`}</div></details>`).join('');
$('#posts').innerHTML = C.posts.map((p, i) => `<article class="post${i < 2 ? ' big' : ''}" data-post="${esc(p.slug)}">${fig(PH.posts[p.slug])}<div class="body"><span class="meta">${esc(p.kicker)}, ${esc(p.date)}</span><h3>${esc(p.title)}</h3><p>${esc(p.excerpt)}</p><button class="more">Read the story</button></div></article>`).join('');
$('#galleryGrid').innerHTML = PH.gallery.filter(k => PH.items[k]).map(k => `<figure>${fig(k)}<figcaption>${esc(PH.items[k].caption)}</figcaption></figure>`).join(''); $('#gallery').hidden = !$('#galleryGrid').children.length;
const reader = $('#reader'); let keepY = null; // where the page was when a story opened, so closing it cannot move the page
function openPost(slug) { const p = C.posts.find(x => x.slug === slug); if (!p) return;
  $('#readerBody').innerHTML = `<p class="meta">${esc(p.kicker)}, ${esc(p.date)}, ${esc(p.read)}</p><h2>${esc(p.title)}</h2>${fig(PH.posts[p.slug])}${p.html}${p.sources?.length ? `<p class="src"><b>Sources:</b> ${p.sources.map(s => esc(s)).join('; ')}</p>` : ''}`;
  if (!reader.open) { keepY = scrollY; reader.showModal(); } reader.scrollTop = 0;
  // opening a story adds a step to the browser's history, so the Back button closes the story and stays on the site
  if (location.hash !== '#post-' + slug) try { history.pushState({ post: 1 }, '', '#post-' + slug); } catch (e) {} }
$('#posts').onclick = e => { const b = e.target.closest('[data-post]'); if (b && !e.target.closest('.credit')) openPost(b.dataset.post); };
$('#readerClose').onclick = () => reader.close();
// closed with the button, Escape or a click outside: step back over the story's own address (one reached by a direct link has no step to go back to)
reader.addEventListener('close', () => { if (location.hash.startsWith('#post-')) try { if (history.state?.post) return history.back(); keepY = null; history.replaceState(null, '', '#blog'); } catch (e) { keepY = null; } });
reader.addEventListener('click', e => { if (e.target === reader) reader.close(); });
const route = () => { if (location.hash.startsWith('#post-')) openPost(location.hash.slice(6)); else if (reader.open) reader.close(); }; addEventListener('hashchange', route);
// stepping back from a story lands on the address before it, and a #section there would pull the page to that section: put the page back where the visitor was reading
addEventListener('popstate', () => { route(); if (keepY === null || location.hash.startsWith('#post-')) return;
  const y = keepY, put = () => scrollTo({ top: y, behavior: 'instant' }); keepY = null; put(); requestAnimationFrame(put); setTimeout(put, 60); });
$('#sources').innerHTML = Object.entries(C.sources || {}).map(([k, v]) => `<p><b>${esc(k[0].toUpperCase() + k.slice(1))}:</b> ${v.map(u => esc(u)).join('; ')}</p>`).join('')
  + '<h4>Photographs</h4>' + Object.values(PH.items).map(p => `<p><b>${esc(p.caption)}.</b> “${esc(p.file)}” by ${esc(p.author)}, ${esc(p.licence)}${p.licence_url ? ' (' + esc(p.licence_url) + ')' : ''}, via Wikimedia Commons. ${p.changed ? 'Cropped and resized.' : 'Resized.'} ${esc(p.source)}</p>`).join('');

/* ---------- the menu on phones ---------- */
// below 861px the section links fold into a panel under the bar: it closes on a link, Escape, a tap outside or when focus leaves the bar
const bar = $('#top'), menu = $('#menu'), menuBtn = $('#menuBtn');
function setMenu(on, refocus) { if (bar.classList.contains('open') === on) return; bar.classList.toggle('open', on); menuBtn.setAttribute('aria-expanded', on); menuBtn.textContent = on ? 'Close' : 'Menu';
  if (on) focusOn(menu.querySelector('a')); else if (refocus) focusOn(menuBtn); }
menuBtn.onclick = () => setMenu(!bar.classList.contains('open'), true);
menu.onclick = e => { if (e.target.closest('a')) setMenu(false); };
addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false, true); });
addEventListener('pointerdown', e => { if (!menu.contains(e.target) && !menuBtn.contains(e.target)) setMenu(false, menu.contains(document.activeElement)); });
addEventListener('focusin', e => { if (!bar.contains(e.target)) setMenu(false); });
matchMedia('(min-width: 861px)').addEventListener?.('change', () => setMenu(false));

/* ---------- motion (GSAP) ---------- */
addEventListener('scroll', () => bar.classList.toggle('solid', scrollY > innerHeight * .7), { passive: true });
let drawRoute = () => {}, settle = () => {};
// jumps to the map or a panel: the page is measured again first, so nothing interrupts the scroll on its way
const show = el => { settle(); el.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }); };
if (window.gsap && !calm) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.from('.hero-in > *', { y: 40, opacity: 0, duration: 1.1, stagger: .12, ease: 'power3.out', delay: .15 });
  gsap.to('.hero-in', { yPercent: -28, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom 35%', scrub: true } });
  gsap.utils.toArray('main h2, .sub, .lead').forEach(el => gsap.from(el, { y: 36, opacity: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 86%', once: true } }));
  document.querySelectorAll('#stats dd').forEach(dd => { const end = +dd.dataset.n, o = { v: 0 }; gsap.to(o, { v: end, duration: 1.6, ease: 'power2.out', scrollTrigger: { trigger: dd, start: 'top 90%', once: true }, onUpdate: () => dd.textContent = num(Math.round(o.v)) }); });
  gsap.from(groups, { opacity: 0, scale: .6, transformOrigin: '50% 50%', duration: .7, ease: 'back.out(1.6)', stagger: .045, scrollTrigger: { trigger: '#map', start: 'top 95%', once: true } });
  gsap.from('.lab, .leader', { opacity: 0, duration: .6, stagger: .01, delay: .5, scrollTrigger: { trigger: '#map', start: 'top 95%', once: true } });
  for (const [sel, trig] of [['.spot', '#spotGrid'], ['.route', '#routeList'], ['.flip', '#phrases'], ['.made li', '#made'], ['.post', '#posts'], ['.walk li', '#walk'], ['.guide details', '#guideList']])
    ScrollTrigger.create({ trigger: trig, start: 'top 82%', once: true, onEnter: () => gsap.from(sel, { y: 40, opacity: 0, scale: .96, duration: .8, ease: 'power3.out', stagger: .06, clearProps: 'all' }) });
  // history: on wide screens the page holds still while the timeline slides past
  gsap.matchMedia().add('(min-width: 861px)', () => { const rail = $('#timeline'), story = $('.story'), hint = $('.story .sub'), was = hint.textContent, far = () => rail.scrollWidth - rail.clientWidth;
    // in a short window the section is taller than the screen, so it is held a little higher: the cards must end above the bottom edge
    const over = () => Math.max(0, Math.round(rail.getBoundingClientRect().bottom - story.getBoundingClientRect().top - innerHeight));
    rail.style.overflowX = 'hidden'; rail.style.scrollSnapType = 'none'; rail.scrollLeft = 0; hint.textContent = 'From legend to province. Keep scrolling and the years slide past.';
    const tw = gsap.to(rail, { scrollLeft: far, ease: 'none', scrollTrigger: { trigger: '.story', start: () => 'top top-=' + over(), end: () => '+=' + far(), pin: true, scrub: .6, invalidateOnRefresh: true } });
    return () => { tw.scrollTrigger?.kill(); rail.scrollLeft = 0; rail.style.overflowX = ''; rail.style.scrollSnapType = ''; hint.textContent = was; }; });
  drawRoute = () => { const l = $('#routeLine'), len = l.getTotalLength?.() || 0; if (len) gsap.fromTo(l, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut', onComplete: () => l.style.strokeDasharray = '1 9' }); };
  // photographs: big ones drift a little against the scroll, and each settles into place as it arrives
  gsap.utils.toArray('.intro .ph img, .capital .ph img, .gallery figure:nth-child(5n+1) .ph img').forEach(im => { gsap.set(im, { scale: 1.16 }); gsap.fromTo(im, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: im.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } }); });
  gsap.utils.toArray('.gallery figure, .intro .ph, .capital .ph').forEach(el => gsap.from(el, { clipPath: 'inset(14% 0% 14% 0%)', opacity: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } }));
  gsap.to('.slides', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  addEventListener('load', () => ScrollTrigger.refresh());
  // panels, filters and accordions change the page's height, so the scroll positions above are measured again when it does
  const main = document.querySelector('main'); let lastH = main.offsetHeight, timer;
  new ResizeObserver(() => { clearTimeout(timer); timer = setTimeout(() => { if (Math.abs(main.offsetHeight - lastH) > 2) { ScrollTrigger.refresh(); lastH = main.offsetHeight; } }, 160); }).observe(main);
  settle = () => { clearTimeout(timer); ScrollTrigger.refresh(); lastH = main.offsetHeight; };
}

paint(); panel(); trip(); quiz(); festivals(); route();
window.__antique = { state, pick, towns, toggleTrip };
}
