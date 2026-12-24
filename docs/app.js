// Antique: the map, the trip, and everything else on the page. All words come from content.js.
{
const $ = s => document.querySelector(s), C = window.CONTENT, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const byName = Object.fromEntries(C.municipalities.map(m => [m.name, m]));
const towns = MAP.towns.map(t => ({ ...t, info: byName[t.name] || { name: t.name } }));       // north to south
const idOf = n => towns.findIndex(t => t.name === n);
const num = n => Number(n).toLocaleString('en-PH');
const state = { town: -1, brgy: -1, filter: 'all', trip: [] };
// photographs: every one carries its credit, and a place without a checked photo simply shows none
const PH = Object.assign({ items: {}, hero: [], spots: {}, towns: {}, posts: {}, gallery: [] }, window.PHOTOS || {});
const by = p => `Photo: ${esc(p.author)}, ${esc(p.licence)}, via Wikimedia Commons`;
const fig = (key, eager) => { const p = PH.items[key]; return p ? `<div class="ph"><img src="img/${esc(p.src)}" alt="${esc(p.alt)}" width="${p.w}" height="${p.h}"${p.pos ? ` style="object-position:${esc(p.pos)}"` : ''}${eager ? '' : ' loading="lazy"'}><a class="credit" href="${esc(p.source)}">${by(p)}</a></div>` : ''; };
try { state.trip = (JSON.parse(localStorage.getItem('antique-trip')) || []).filter(n => idOf(n) >= 0); } catch (e) {}
const save = () => { try { localStorage.setItem('antique-trip', JSON.stringify(state.trip)); } catch (e) {} };
// places marked "I have been here": towns and sights by name, barangays as "town id/barangay name". They have their own key, apart from the trip,
// and without storage they simply last for the visit
const been = { towns: [], sights: [], brgys: [] }; let beenKept = false;
try { const s = JSON.parse(localStorage.getItem('antique-been')) || {}, arr = k => Array.isArray(s[k]) ? [...new Set(s[k].filter(x => typeof x === 'string'))] : []; beenKept = true;
  been.towns = arr('towns').filter(n => idOf(n) >= 0); been.sights = arr('sights').filter(n => C.top_spots.some(x => x.name === n)); been.brgys = arr('brgys').filter(k => towns.some(t => k.startsWith(t.id + '/'))); } catch (e) {}
const saveBeen = () => { try { localStorage.setItem('antique-been', JSON.stringify(been)); beenKept = true; } catch (e) { beenKept = false; } };
const isBeen = (kind, key) => been[kind].includes(key);
// the pin is drawn in code: its tip is at 0,0 and it stands 24 units tall
const PIN = 'M0 0C-2.6-6.5-8-10.4-8-16a8 8 0 1 1 16 0C8-10.4 2.6-6.5 0 0z';
const pinIcon = `<svg class="pin-i" viewBox="-10 -26 20 28" aria-hidden="true"><path d="${PIN}"/><circle class="dot" cy="-16" r="3"/><path class="ck" d="M-3.8-16.2l2.7 2.9 4.8-5.6"/></svg>`;
const beenBtn = (kind, key, name, more = '') => `<button class="been ${more}" type="button" data-been="${kind}" data-key="${esc(key)}" aria-pressed="${isBeen(kind, key)}" aria-label="I have been here: ${esc(name)}">${pinIcon}<span>I have been here</span></button>`;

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
  <g id="brgys" role="group"></g><path id="bsel" class="brgy on" d="" style="pointer-events:none"/><g id="bdots"></g><g id="bpins"></g>
  <path id="routeLine" d=""/><g id="stops"></g><g id="pins"></g>
  ${labs.map(l => `<path class="leader" d="M${l.ax},${l.ay}L${l.x + (l.east ? -5 : 5)},${l.y - 4}"/><text class="lab" data-i="${l.i}" x="${l.x}" y="${l.y}" text-anchor="${l.east ? 'start' : 'end'}">${esc(towns[l.i].name)}</text>`).join('')}
  <path class="peak" d="M${MAP.peak.x - 7},${MAP.peak.y + 5}l7-12l7,12z"/><text class="peakt" x="${MAP.peak.x + 11}" y="${MAP.peak.y + 4}">${MAP.peak.name}</text>
  <g id="scale" transform="translate(${MAP.w - 120},${MAP.h - 34})"><path d="M0 0v6h52.4v-6" fill="none" stroke="#fff" stroke-opacity=".7"/><text class="lab" x="26" y="22" text-anchor="middle">10 km</text></g>`;
const groups = [...svg.querySelectorAll('.town')], labels = [...svg.querySelectorAll('.lab[data-i]')], leaders = [...svg.querySelectorAll('.leader')];
// the names stay about 11px tall on screen however small the map is drawn, and are pushed apart so none overlap
function layLabels() { if (svg.classList.contains('zoomed')) return; const k = svg.getScreenCTM()?.a || 1; let fs = Math.max(14, 11 / k);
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
  paintPins();
}
function panel() {
  const p = $('#panel');
  if (state.town < 0) {
    const list = towns.filter(t => fits(t, state.filter));
    p.innerHTML = `<div class="body"><h3 tabindex="-1">Pick a town</h3><p class="known">${esc(C.province.tagline_line || 'Mountains to the east, the sea to the west, and one road that runs between them.')}</p>
      <p style="margin-top:1rem">${esc(C.province.geography)}</p><h4>${list.length} ${list.length === 1 ? 'town' : 'towns'}, north to south</h4>
      <div class="townlist">${list.map(t => `<button data-i="${idOf(t.name)}">${pinIcon}${esc(t.name)}</button>`).join('')}</div></div>`;
    markChips(); return;
  }
  const t = towns[state.town], m = t.info, inTrip = state.trip.includes(t.name), T = townData(state.town);
  p.innerHTML = `${fig(PH.towns[t.name])}<div class="body"><h3 tabindex="-1">${esc(t.name)}</h3><p class="known">${esc(m.known_for || '')}</p>
    <div class="facts">${m.population_2020 ? `<span><b>${num(m.population_2020)}</b>people (2020)</span>` : ''}${m.barangays ? `<span><b>${m.barangays}</b>barangays</span>` : ''}<span><b>${num(t.km2)}</b>square km</span></div>
    <p>${esc(m.story || '')}</p>
    <div id="leadSlot">${leadHTML(T)}</div>
    ${m.spots?.length ? `<h4>See and do</h4><ul class="pl">${m.spots.map(s => `<li class="wv-b"><b>${esc(s.name)}</b>${esc(s.what)}</li>`).join('')}</ul>` : ''}
    ${m.festival?.name ? `<h4>Festival</h4><p><b>${esc(m.festival.name)}</b>${m.festival.when ? ', ' + esc(m.festival.when) : ''}. ${esc(m.festival.about || '')}</p>` : ''}
    ${m.food_or_product ? `<h4>Taste or take home</h4><p>${esc(m.food_or_product)}</p>` : ''}
    <div id="histSlot">${histHTML(T)}</div>
    <div class="row"><button class="btn" data-trip="${esc(t.name)}">${inTrip ? 'Remove from my trip' : 'Add to my trip'}</button>${beenBtn('towns', t.name, t.name)}<button class="btn line" data-i="-1">Whole province</button></div>
    <div id="brgySlot">${brgyHTML(T, t)}</div></div>`;
  bList();
}

/* ---------- zooming into a town, and its barangays ---------- */
// each town's leaders, barangay outlines and barangay histories live in their own small file, brgy/<town>.js, fetched the first time the town is opened
const VB0 = [VX, 0, VW, MAP.h], mapTitle = $('#mapTitle'), mapBack = $('#mapBack'), hint = $('#maphint'), tip = $('#mapTip'), bLayer = $('#brgys'), bSel = $('#bsel');
window.BRGY = window.BRGY || {}; const loading = {}; let vb = [...VB0], vbTween = null, failed = false, bq = '', bOnly = false, closer = false, byKey = false, lastTo = '', afterZoom = null;
function townData(i) { return i >= 0 ? window.BRGY[towns[i].id] : null; }
function loadTown(i) { const id = towns[i].id; if (window.BRGY[id]) return Promise.resolve();
  return loading[id] = loading[id] || new Promise((ok, no) => { const el = document.createElement('script'); el.src = `brgy/${id}.js`; el.onload = () => window.BRGY[id] ? ok() : no(); el.onerror = () => { delete loading[id]; el.remove(); no(); }; document.head.append(el); }); }
const setVB = v => { vb = v; svg.setAttribute('viewBox', v.map(n => +n.toFixed(2)).join(' ')); };
// the frame takes the proportions of the box the map is drawn in (in a short window that box is wider than the province is), so a town fills it
function stageA() { const w = svg.getBoundingClientRect().width || 500, mh = parseFloat(getComputedStyle(svg).maxHeight); return w / Math.min(w * MAP.h / VW, mh > 0 ? mh : 1e9); }
function frameOf(bb, pad = 1.16, least = 50) { const A = stageA(), W = Math.max((bb[2] - bb[0]) * pad, (bb[3] - bb[1]) * pad * A, least), H = W / A; return [(bb[0] + bb[2]) / 2 - W / 2, (bb[1] + bb[3]) / 2 - H / 2, W, H]; }
const townFrame = () => frameOf(townData(state.town)?.bb || towns[state.town].bb);
// "closer" is a second step for towns with many small barangays: the view moves in on the chosen barangay and those around it
function target() { if (state.town < 0) return VB0; const tf = townFrame(), el = closer && bEl(state.brgy); if (!el) return tf;
  const b = el.getBBox(); return frameOf([b.x, b.y, b.x + b.width, b.y + b.height], 3.4, tf[2] / 3.2); }
// a barangay counts as small when it is drawn under 30px across in the town view
function isSmall(k) { const el = bEl(k); if (!el) return false; const b = el.getBBox(), px = (svg.getBoundingClientRect().width || 500) / townFrame()[2]; return Math.min(b.width, b.height) * px < 30; }
function zoom() { const to = target(); svg.classList.toggle('zoomed', state.town >= 0); hideTip(); vbTween?.kill(); lastTo = to.join();
  // only the open town stays in the Tab order while zoomed in, so the next Tab reaches its barangays
  groups.forEach((g, i) => g.setAttribute('tabindex', state.town < 0 || i === state.town ? 0 : -1));
  const r = 3.6 * to[2] / (svg.getBoundingClientRect().width || 500); $('#bdots').querySelectorAll('circle').forEach(c => c.setAttribute('r', r.toFixed(2)));
  paintPins();
  const done = () => { setVB(to); layLabels(); const f = afterZoom; afterZoom = null; f?.(); };
  if (calm || !window.gsap) return done();          // with reduced motion the map simply shows the new view
  const from = [...vb], o = { t: 0 }; vbTween = gsap.to(o, { t: 1, duration: .95, ease: 'power3.inOut', onUpdate: () => setVB(from.map((a, k) => a + (to[k] - a) * o.t)), onComplete: done }); }
const bEl = k => bLayer.querySelector(`[data-b="${k}"]`);
// zoomed in, the view is fitted again when the window (and so the map's box) changes shape
if (window.ResizeObserver) new ResizeObserver(() => { if (state.town < 0 || vbTween?.isActive()) return; const to = target(); if (to.join() !== lastTo) { lastTo = to.join(); setVB(to); const r = 3.6 * to[2] / (svg.getBoundingClientRect().width || 500); $('#bdots').querySelectorAll('circle').forEach(c => c.setAttribute('r', r.toFixed(2))); paintPins(); hideTip(); } }).observe(svg);
function drawBrgys() { const T = townData(state.town); svg.classList.toggle('cut', !!T); bSel.setAttribute('d', '');
  if (!T) { bLayer.innerHTML = $('#bdots').innerHTML = ''; paintPins(); return; }
  bLayer.setAttribute('aria-label', `Barangays of ${towns[state.town].name}. Arrow keys move between them.`);
  bLayer.innerHTML = T.list.map((b, k) => b.d ? `<path class="brgy s${k % 4}" data-b="${k}" d="${b.d}" role="button" tabindex="-1" aria-label="${esc(b.n)}${b.h ? ', has a recorded story' : ''}"/>` : '').join('');
  // a red dot marks each barangay with a recorded story; it is sized for the zoomed view
  const r = 3.6 * target()[2] / (svg.getBoundingClientRect().width || 500);
  $('#bdots').innerHTML = T.list.map(b => b.d && b.h ? `<circle class="bdot" cx="${b.x}" cy="${b.y}" r="${r.toFixed(2)}"/>` : '').join(''); roving(); paintPins();
  // a town opened from the keyboard hands focus straight to its barangays
  if (byKey && groups[state.town] === document.activeElement) focusOn(bLayer.querySelector('[tabindex="0"]')); byKey = false; }
// one barangay is in the Tab order at a time; the arrow keys move between them
function roving() { const all = [...bLayer.children]; all.forEach(p => p.setAttribute('tabindex', -1)); (bEl(state.brgy) || all[0])?.setAttribute('tabindex', 0); }
function tipAt(el, text) { const m = svg.getScreenCTM(); if (!el || !m) return; const box = tip.parentNode.getBoundingClientRect(), bb = el.getBBox();
  tip.textContent = text; tip.hidden = false; const half = tip.offsetWidth / 2 + 4;
  tip.style.left = Math.min(Math.max(m.a * (bb.x + bb.width / 2) + m.e - box.left, half), box.width - half) + 'px'; tip.style.top = Math.max(m.d * bb.y + m.f - box.top, 38) + 'px'; }
function showTip(k) { const b = townData(state.town)?.list[k]; if (b) tipAt(bEl(k), b.n); }
function hideTip() { tip.hidden = true; }
function pickBrgy(k, from) { const T = townData(state.town); if (!T) return;
  state.brgy = state.brgy === k && from === 'list' ? -1 : k;                     // pressing an open row in the list closes it again
  const b = T.list[state.brgy]; bSel.setAttribute('d', b?.d || ''); roving();
  if (b && bq && !b.n.toLowerCase().includes(bq.trim().toLowerCase())) { bq = ''; if ($('#bq')) $('#bq').value = ''; }
  if (!b) closer = false; if (target().join() !== lastTo) zoom();
  bList(); hintText();
  if (from === 'list') focusOn($(`#blist [data-b="${k}"]`));
  else if (b && from !== 'quiet' && innerWidth >= 861) $('#blist li.on')?.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); }
bLayer.addEventListener('click', e => { const p = e.target.closest('[data-b]'); if (p) pickBrgy(+p.dataset.b, 'map'); });
bLayer.addEventListener('pointerover', e => { const p = e.target.closest('[data-b]'); if (p && e.pointerType === 'mouse') showTip(+p.dataset.b); });
bLayer.addEventListener('pointerout', hideTip);
bLayer.addEventListener('focusin', e => { const p = e.target.closest('[data-b]'); if (p) showTip(+p.dataset.b); });
bLayer.addEventListener('focusout', hideTip);
bLayer.addEventListener('keydown', e => { const p = e.target.closest('[data-b]'); if (!p) return; const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickBrgy(+p.dataset.b, 'map'); }
  else if (step) { e.preventDefault(); const all = [...bLayer.children], next = all[(all.indexOf(p) + step + all.length) % all.length]; all.forEach(x => x.setAttribute('tabindex', x === next ? 0 : -1)); next.focus({ preventScroll: true }); } });
const mapCloser = $('#mapCloser'); mapCloser.onclick = () => { closer = !closer; zoom(); hintText(); };
function hintText() { const T = townData(state.town);
  mapCloser.hidden = !(closer || (state.brgy >= 0 && isSmall(state.brgy))); mapCloser.textContent = closer ? 'Whole town' : 'Zoom closer';
  if (state.town < 0) { mapBack.hidden = true; mapTitle.innerHTML = `Antique<span>${towns.length} towns. North is up, the sea is to the west.</span>`; hint.innerHTML = '<span>Choose a town to zoom in and see its barangays.</span>'; return; }
  const t = towns[state.town], b = T?.list[state.brgy]; mapBack.hidden = false;
  mapTitle.innerHTML = `${esc(t.name)}<span>${T ? T.list.length + ' barangays' : failed ? 'The barangays could not be loaded' : 'Loading the barangays'}</span>`;
  hint.innerHTML = b ? `<span><b>${esc(b.n)}</b>${b.p != null ? ' ' + num(b.p) + ' people in 2020' : ''}</span><button class="btn small" data-read>${b.h ? 'Read its story' : 'See it in the list'}</button>${beenBtn('brgys', t.id + '/' + b.n, b.n + ', ' + t.name, 'tight')}`
    : T ? `<span>${T.told ? `<i class="key"></i>${T.told} of ${T.list.length} barangays have a recorded story. ` : ''}Choose a barangay.<span class="keys"> Arrow keys move between barangays.</span></span><button class="btn small phone" data-about>About ${esc(t.name)}</button>`
    : `<span>${failed ? 'Check your connection and choose the town again.' : ''}</span>`; }
hint.onclick = e => { if (e.target.closest('[data-read]')) { const li = $('#blist li.on'); if (li) { settle(); li.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' }); focusOn(li.querySelector('button')); } }
  else if (e.target.closest('[data-about]')) { show($('#panel')); focusOn($('#panel h3')); } };
mapBack.onclick = () => { const was = state.town; pick(-1); focusOn(groups[was]); };
// Escape steps back out to the whole province while the map is on screen or in use
addEventListener('keydown', e => { if (e.key !== 'Escape' || state.town < 0 || e.target.matches?.('input') || $('#reader').open || $('#beenBox').open || $('#top').classList.contains('open')) return;
  const r = $('#mapbox').getBoundingClientRect(), inside = $('#explore').contains(document.activeElement); if (!inside && (r.bottom < 0 || r.top > innerHeight)) return;
  if (closer) { closer = false; zoom(); hintText(); if (document.activeElement === document.body) focusOn(bEl(state.brgy)); return; }      // from the closer view, Escape first steps back to the whole town
  const was = state.town; pick(-1); if (inside) focusOn(groups[was]); });
const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return 'source'; } };
const srcs = list => list.map(u => `<a href="${esc(u)}">${esc(host(u))}</a>`).join(', ');
function leadHTML(T) { if (!T) return `<p class="fine2">${failed ? 'Who leads the town and its barangays could not be loaded. Check your connection and choose the town again.' : 'Loading who leads the town, and its barangays.'}</p>`;
  return `<h4>Who leads the town</h4><div class="lead2">${T.lead.map(l => `<div><span class="role">${esc(l.role)}, elected May 2025</span><b>${esc(l.name)}</b>${l.src.length ? `Source: ${srcs(l.src)}${l.basis ? ' (' + esc(l.basis) + ')' : ''}.` : ''}${l.note ? `<span class="warn">${esc(l.note)}</span>` : ''}</div>`).join('')}</div>
    <p class="fine2">Names are given as the linked sources give them. Confirm with the municipal hall before you rely on one.</p>`; }
function histHTML(T) { return T?.history ? `<h4>How the town began</h4><p>${esc(T.history)}</p>${T.hsrc.length ? `<p class="fine2">Source: ${srcs(T.hsrc)}</p>` : ''}` : ''; }
function brgyHTML(T, t) { if (!T) return '';
  return `<h4 id="bTitle" tabindex="-1">The ${T.list.length} barangays of ${esc(t.name)}</h4><p class="fine2" style="margin:0 0 .9rem">Population is from the 2020 census. Published histories were found for ${T.told} of ${T.list.length} barangays here. They are marked Story, and each links to its source. No stories were made up for the rest.</p>
    <div class="bhead"><input id="bq" type="search" placeholder="Find a barangay" aria-label="Find a barangay in ${esc(t.name)}" value="${esc(bq)}">${T.told && T.told < T.list.length ? `<button id="bOnly" aria-pressed="${bOnly}">With a story (${T.told})</button>` : ''}</div><ul class="blist" id="blist" aria-label="Barangays of ${esc(t.name)}"></ul>`; }
function bList() { const T = townData(state.town), ul = $('#blist'); if (!T || !ul) return; const q = bq.trim().toLowerCase();
  ul.innerHTML = T.list.map((b, k) => { const on = k === state.brgy; if (!on && ((bOnly && !b.h) || (q && !b.n.toLowerCase().includes(q)))) return '';
    return `<li class="${on ? 'on' : ''}"><button data-b="${k}" aria-expanded="${on}"><span>${esc(b.n)}</span>${b.h ? '<span class="tag">Story</span>' : ''}<span class="pop">${b.p != null ? num(b.p) + ' people' : ''}</span></button>${beenBtn('brgys', towns[state.town].id + '/' + b.n, b.n + ', ' + towns[state.town].name, 'ico')}${on ? `<div class="bh">${b.h ? `<p>${esc(b.h)}</p><p class="src">Source: ${srcs(b.s)}</p>` : '<p>No published history was found for this barangay, so none is told here.</p>'}${b.d ? '<p><button class="btn small phone" data-tomap>See it on the map</button></p>' : ''}</div>` : ''}</li>`; }).join('') || '<li id="bempty">No barangay matches.</li>'; }
function fillTown() { if (state.town < 0) return; const T = townData(state.town); $('#leadSlot').innerHTML = leadHTML(T); $('#histSlot').innerHTML = histHTML(T); $('#brgySlot').innerHTML = brgyHTML(T, towns[state.town]); bList(); }
function pick(i) { const same = i === state.town; state.town = i; if (!same) { state.brgy = -1; bq = ''; bOnly = false; failed = false; closer = false; } paint(); panel();
  if (!same) { drawBrgys(); zoom(); } hintText();
  if (i >= 0 && !townData(i)) loadTown(i).then(() => { if (state.town === i) { drawBrgys(); fillTown(); hintText(); settle(); again(); } }, () => { if (state.town === i) { failed = true; fillTown(); hintText(); } }); }
// zoomed in, the neighbouring towns have no printed names, so each says its name when pointed at or focused
groups.forEach((g, i) => { const say = e => { if (state.town >= 0 && state.town !== i && (e.type === 'focus' || e.pointerType === 'mouse')) tipAt(g, towns[i].name); };
  g.addEventListener('pointerenter', say); g.addEventListener('focus', say); g.addEventListener('pointerleave', hideTip); g.addEventListener('blur', hideTip); });
groups.forEach((g, i) => { g.onclick = () => pick(i); g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); byKey = true; pick(i); } }; });
$('#panel').addEventListener('input', e => { if (e.target.id === 'bq') { bq = e.target.value; bList(); } });
// pointing at a row in the list lights the same barangay on the map
$('#panel').addEventListener('pointerover', e => { const b = e.target.closest('#blist [data-b]'); bLayer.querySelector('.hot')?.classList.remove('hot'); if (b && e.pointerType === 'mouse') { bEl(+b.dataset.b)?.classList.add('hot'); if (innerWidth >= 861) showTip(+b.dataset.b); } else hideTip(); });
$('#panel').addEventListener('pointerleave', () => { bLayer.querySelector('.hot')?.classList.remove('hot'); hideTip(); });
// these parts are rebuilt when something in them is pressed, so keyboard focus is put back on what replaced it
const focusOn = el => el?.focus({ preventScroll: true });
$('#panel').onclick = e => { const b = e.target.closest('[data-i]'), tr = e.target.closest('[data-trip]'), br = e.target.closest('#blist [data-b]');
  if (e.target.closest('[data-tomap]')) { if (isSmall(state.brgy) && !closer) { closer = true; zoom(); hintText(); } show($('.mapgrid')); focusOn($('#mapBack')); }
  else if (tr) { toggleTrip(tr.dataset.trip); focusOn($('#panel [data-trip]')); } else if (br) pickBrgy(+br.dataset.b, 'list');
  else if (e.target.id === 'bOnly') { bOnly = !bOnly; e.target.setAttribute('aria-pressed', bOnly); bList(); }
  else if (b) { pick(+b.dataset.i); focusOn($('#panel h3')); if (+b.dataset.i < 0 || innerWidth < 861) toMap(+b.dataset.i); } };

/* ---------- places I have been ---------- */
const sightOf = n => C.top_spots.find(s => s.name === n), brgyOf = k => { const c = k.indexOf('/'); return { t: towns.findIndex(t => t.id === k.slice(0, c)), n: k.slice(c + 1) }; };
// a sight has no surveyed position in the research, so its pin stands beside its town's own pin: a few pixels off the middle of the town, one place for each sight there
const FAN = { 1: [[15, 9]], 2: [[-15, 9], [15, 9]], 3: [[-15, 9], [15, 9], [0, 21]], 4: [[-15, 7], [15, 7], [-8, 23], [8, 23]] };
function sightAt(s, k) { const t = towns[idOf(s.town)], sib = C.top_spots.filter(x => x.town === s.town), j = sib.indexOf(s), f = FAN[sib.length]?.[j] || [15 * Math.cos(j * 1.3), 12 + 12 * Math.sin(j * 1.3)]; return [t.x + f[0] / k, t.y + f[1] / k]; }
const pinG = (cls, x, y, s, name, data) => `<g class="pin ${cls}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(3)})" role="img" aria-label="${esc(name)}" data-name="${esc(name)}" ${data}><path d="${PIN}"/><circle cy="-16" r="3.2"/></g>`;
// pins keep their size on screen: the province ones are sized from how large the whole map is drawn, the barangay ones from the zoomed view
function paintPins() { const box = svg.getBoundingClientRect(), k = Math.min(box.width / VW, box.height / MAP.h) || .65, part = {};
  been.brgys.forEach(b => { const i = brgyOf(b).t; part[i] = (part[i] || 0) + 1; });
  const up = t => state.trip.includes(t.name) ? 6 : 0;          // on a trip stop the pin stands just above the amber dot, so both show
  $('#pins').innerHTML = towns.map((t, i) => isBeen('towns', t.name) ? '' : part[i] ? pinG('part', t.x, t.y - up(t), 20 / 24 / k, `${t.name}: I have been to ${part[i]} of its barangays`, `data-i="${i}"`) : '').join('')
    + been.sights.map(n => { const s = sightOf(n), p = sightAt(s, k); return pinG('sight', p[0], p[1], 17 / 24 / k, `${n}, a sight I have seen in ${s.town}`, `data-i="${idOf(s.town)}"`); }).join('')
    + towns.map((t, i) => isBeen('towns', t.name) ? pinG('', t.x, t.y - up(t), 26 / 24 / k, `${t.name}, a town I have been to`, `data-i="${i}"`) : '').join('');
  const T = townData(state.town), u = state.town >= 0 ? target()[2] / (box.width || 500) : 1;
  $('#bpins').innerHTML = T ? T.list.map((b, j) => b.d && isBeen('brgys', towns[state.town].id + '/' + b.n) ? pinG('', b.x, b.y, 22 / 24 * u, `${b.n}, a barangay I have been to`, `data-b="${j}"`) : '').join('') : ''; }
function tipPin(el) { const box = tip.parentNode.getBoundingClientRect(), r = el.getBoundingClientRect(); tip.textContent = el.dataset.name.replace(/[,:] .*/, ''); tip.hidden = false; const half = tip.offsetWidth / 2 + 4;
  tip.style.left = Math.min(Math.max(r.left + r.width / 2 - box.left, half), box.width - half) + 'px'; tip.style.top = Math.max(r.top - box.top, 38) + 'px'; }
for (const layer of [$('#pins'), $('#bpins')]) {
  layer.addEventListener('pointerover', e => { const g = e.target.closest('.pin'); if (g && e.pointerType === 'mouse') tipPin(g); });
  layer.addEventListener('pointerout', hideTip);
  // a pin stands on its place, so pressing it does what pressing the place does
  layer.addEventListener('click', e => { const g = e.target.closest('.pin'); if (!g) return; if (g.dataset.b) pickBrgy(+g.dataset.b, 'map'); else pick(+g.dataset.i); }); }
if (window.ResizeObserver) new ResizeObserver(paintPins).observe(svg); else addEventListener('resize', paintPins);
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const tallyText = () => been.towns.length + been.sights.length + been.brgys.length ? `${been.towns.length} of ${towns.length} towns, ${plural(been.sights.length, 'sight')}, ${plural(been.brgys.length, 'barangay')}` : 'None marked yet';
function markChips() { document.querySelectorAll('.townlist [data-i]').forEach(b => { const n = towns[+b.dataset.i].name, v = isBeen('towns', n); b.classList.toggle('was', v); if (v) b.setAttribute('aria-label', n + ', I have been here'); else b.removeAttribute('aria-label'); }); }
// every toggle on the page, the pins, the tally and the open list are brought into line after each change; nothing else is redrawn, so focus stays where it is
function syncBeen() { document.querySelectorAll('[data-been]').forEach(b => b.setAttribute('aria-pressed', isBeen(b.dataset.been, b.dataset.key))); markChips(); paintPins();
  $('#tallyText').textContent = tallyText(); if (beenBox.open) beenList(); }
const nameOf = (kind, key) => kind === 'brgys' ? brgyOf(key).n : key;
function setBeen(kind, key, on) { const a = been[kind], k = a.indexOf(key); if (on && k < 0) a.push(key); else if (!on && k >= 0) a.splice(k, 1); saveBeen(); syncBeen();
  $(beenBox.open ? '#beenSay' : '#say').textContent = `${nameOf(kind, key)} ${on ? 'marked as a place I have been' : 'is no longer marked'}. ${tallyText()}.`; }
document.addEventListener('click', e => { const b = e.target.closest('[data-been]'); if (b) setBeen(b.dataset.been, b.dataset.key, b.getAttribute('aria-pressed') !== 'true'); });
// the list of everything marked, in a sheet like the journal's reader
const beenBox = $('#beenBox'); let asking = false;
function beenList() { const total = been.towns.length + been.sights.length + been.brgys.length;
  const row = (kind, key, name, where) => `<li><span>${esc(name)}${where ? `<small>${esc(where)}</small>` : ''}</span><button type="button" data-go="${kind}" data-key="${esc(key)}" aria-label="Show ${esc(name)} on the map">Show on the map</button><button type="button" data-un="${kind}" data-key="${esc(key)}" aria-label="Remove ${esc(name)}">×</button></li>`;
  const part = (title, rows, note) => rows.length ? `<h3>${title}</h3>${note ? `<p class="fine2">${note}</p>` : ''}<ul class="vlist">${rows.join('')}</ul>` : '';
  const ts = towns.filter(t => isBeen('towns', t.name)), bs = been.brgys.map(k => ({ k, ...brgyOf(k) })).sort((a, b) => a.t - b.t || a.n.localeCompare(b.n));
  $('#beenSum').textContent = total ? tallyText() + '.' : 'Nothing is marked yet.';
  $('#beenList').innerHTML = (total ? part(`Towns, north to south`, ts.map(t => row('towns', t.name, t.name)))
      + part('Sights', C.top_spots.filter(s => isBeen('sights', s.name)).map(s => row('sights', s.name, s.name, 'in ' + s.town)), 'On the map a sight’s pin stands beside its town, not on the exact spot.')
      + part('Barangays', bs.map(b => row('brgys', b.k, b.n, 'in ' + towns[b.t].name)))
    : '<p>Press “I have been here” on a town, on a place under See and do, or on a barangay, and it gets a pin on the map and a line in this list.</p>')
    + `<p class="fine2">${beenKept ? 'Your marks are kept in this browser only.' : 'This browser is not saving your marks, so they last until you leave the page.'}</p>`
    + (total ? `<div class="clear" id="beenClear">${asking ? `<p id="clearQ">Remove ${total === 1 ? 'the one mark' : 'all ' + total + ' marks'}? This cannot be undone.</p><div class="row"><button class="btn" type="button" id="clearYes">Yes, clear ${total === 1 ? 'it' : 'them all'}</button><button class="btn line" type="button" id="clearNo">Keep ${total === 1 ? 'it' : 'them'}</button></div>` : '<button class="btn line" type="button" id="clearAsk">Clear all</button>'}</div>` : ''); }
$('#tally').onclick = () => { asking = false; $('#beenSay').textContent = ''; beenList(); beenBox.showModal(); beenBox.scrollTop = 0; };
$('#beenClose').onclick = () => beenBox.close();
beenBox.addEventListener('click', e => { if (e.target === beenBox) return beenBox.close();
  const go = e.target.closest('[data-go]'), un = e.target.closest('[data-un]');
  if (un) { const k = [...beenBox.querySelectorAll('[data-un]')].indexOf(un); asking = false; setBeen(un.dataset.un, un.dataset.key, false); const left = beenBox.querySelectorAll('[data-un]'); focusOn(left[Math.min(k, left.length - 1)] || $('#beenTitle')); }
  else if (go) { beenBox.close(); showBeen(go.dataset.go, go.dataset.key); }
  else if (e.target.id === 'clearAsk') { asking = true; beenList(); $('#beenSay').textContent = $('#clearQ').textContent; focusOn($('#clearNo')); }
  else if (e.target.id === 'clearNo') { asking = false; beenList(); focusOn($('#clearAsk')); }
  else if (e.target.id === 'clearYes') { asking = false; been.towns = []; been.sights = []; been.brgys = []; saveBeen(); syncBeen(); $('#beenSay').textContent = 'All marks removed.'; focusOn($('#beenTitle')); } });
// jumping to a place: a town opens, a barangay opens inside its town, and a sight is pointed out by name on the province map, where its pin is
function showBeen(kind, key) {
  if (kind === 'towns') { const i = idOf(key); pick(i); toMap(i); }
  else if (kind === 'brgys') { const { t, n } = brgyOf(key); pick(t); toMap(t, () => { const k = townData(t)?.list.findIndex(b => b.n === n); if (state.town === t && k >= 0 && state.brgy !== k) pickBrgy(k, 'quiet'); }); }
  else { const point = () => { const g = [...$('#pins').children].find(g => g.dataset.name.startsWith(key + ',')); if (g) { g.classList.add('hot'); tipPin(g); } };
    if (state.town >= 0) { afterZoom = point; pick(-1); } else point(); toMap(-1); } }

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
    <div class="row"><button class="btn" id="tripCopy">Copy my route</button><button class="btn line" id="tripClear">Start over</button><a class="btn line" href="#mapbox" id="tripMap">See it on the map</a></div>`;
}
$('#trip').onclick = async e => { const rm = e.target.closest('[data-rm]'); if (e.target.id === 'tripMap') pick(-1);       // the whole route is only on the province map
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
function spots() { $('#spotGrid').innerHTML = C.top_spots.filter(s => spotType === 'all' || s.type === spotType).sort((a, b) => hasPhoto(b) - hasPhoto(a)).map(s => `<article class="spot wv-b" data-type="${esc(s.type)}">${fig(PH.spots[s.name])}<div class="body"><span class="type">${esc(s.type[0].toUpperCase() + s.type.slice(1))} in ${esc(s.town)}</span><h3>${esc(s.name)}</h3><p>${esc(s.what)}</p>${s.tip ? `<p class="tip">${esc(s.tip)}</p>` : ''}
  <div class="row">${idOf(s.town) >= 0 ? `<button data-show="${idOf(s.town)}">Show on the map</button><button data-trip="${esc(s.town)}"${state.trip.includes(s.town) ? ` aria-label="Remove ${esc(s.town)} from my trip">Remove from my trip` : '>Add ' + esc(s.town) + ' to my trip'}</button>` : ''}${beenBtn('sights', s.name, s.name)}</div></div></article>`).join(''); }
$('#spotGrid').onclick = e => { const s = e.target.closest('[data-show]'), t = e.target.closest('[data-trip]'); if (s) { pick(+s.dataset.show); toMap(+s.dataset.show); }
  else if (t) { const k = [...$('#spotGrid').children].indexOf(t.closest('.spot')); toggleTrip(t.dataset.trip); focusOn($('#spotGrid').children[k]?.querySelector('[data-trip]')); } };
spots();      // drawn here, before the motion below looks for the cards

/* ---------- ready-made routes ---------- */
$('#routeList').innerHTML = C.routes.map((r, i) => `<details class="route wv-b"${i ? '' : ' open'}><summary><h3>${esc(r.name)}</h3><span>${r.days} ${r.days === 1 ? 'day' : 'days'}</span></summary><div class="in"><p>${esc(r.for || '')}</p><ol>${r.stops.map(s => `<li><b>${esc(s.town)}.</b> ${esc(s.do)}</li>`).join('')}</ol>${r.notes ? `<p><small>${esc(r.notes)}</small></p>` : ''}<p style="margin-top:.9rem"><button class="btn" data-route="${i}">Use this route</button></p></div></details>`).join('');
function useRoute(i, b) { const was = b.textContent; state.trip = [...new Set([...state.trip, ...C.routes[i].stops.map(s => s.town).filter(n => idOf(n) >= 0)])]; save(); paint(); panel(); trip(); spots(); b.textContent = 'Added to my trip'; setTimeout(() => b.textContent = was, 2200); drawRoute(); }
$('#routeList').onclick = e => { const b = e.target.closest('[data-route]'); if (b) useRoute(+b.dataset.route, b); };

/* ---------- the weaving feature ---------- */
// the words are the research file's own; the two sentences about the malong (written in build/make_content.py) only say how the two garments relate
const WV = C.weaving, CLOTHS = [['red', 'Red'], ['indigo', 'Indigo'], ['earth', 'Earth'], ['forest', 'Forest'], ['night', 'Night']];
if (WV) {
  $('#weavePhoto').innerHTML = fig(PH.spots['Bagtason patadyong weavers']); if (!$('#weavePhoto').firstChild) $('.clothframe').hidden = true;
  $('#weaveLead').textContent = WV.lead;
  $('#weaveBody').innerHTML = `<p class="say">${esc(WV.story)} ${esc(WV.malong)}</p><ul class="wpoints">${WV.points.map(p => `<li><b>${esc(p[0])}</b>${esc(p[1])}</li>`).join('')}</ul>`;
  $('#weaveRow').innerHTML = `<button class="btn" id="weaveShow">Find ${esc(WV.barangay)} on the map</button><button class="btn line" id="weaveRoute">Add the ${esc(WV.route)} to my trip</button>`;
  $('#weaveShow').onclick = () => { const i = idOf(WV.town); pick(i); toMap(i, () => { const k = townData(i)?.list.findIndex(b => b.n === WV.barangay); if (state.town === i && k >= 0 && state.brgy !== k) pickBrgy(k, 'quiet'); }); };
  $('#weaveRoute').onclick = e => useRoute(WV.route_i, e.currentTarget);
  // the sampaguita: eight petals around a centre, set where the plain squares of the check fall
  const petal = a => `<path transform="rotate(${a})" d="M0-3.5 3-9 0-16-3-9z"/>`, flower = (x, y) => `<g transform="translate(${x} ${y})">${[0, 45, 90, 135, 180, 225, 270, 315].map(petal).join('')}<rect x="-1.6" y="-1.6" width="3.2" height="3.2" transform="rotate(45)"/></g>`;
  $('#loom').innerHTML = `<div><h3>The checks on this site</h3><p>Every woven band, frame and edge on these pages is drawn in code after patadyong checks: one set of stripes laid twice, upright and across, so the colours cross as threads do on a loom. The indigo and earth cloths follow the two checked pieces in the photograph, and the small flowers stand in for the sampaguita design.</p>
    <div class="chips" id="cloths" role="group" aria-label="Choose a cloth">${CLOTHS.map((c, i) => `<button data-cloth="${c[0]}" aria-pressed="${!i}"><i class="wv w-${c[0]}"></i>${c[1]}</button>`).join('')}</div></div>
    <div class="swatchbig wv w-red" id="swatch" role="img" aria-label="A patadyong check drawn in code, with sampaguita flowers"><svg aria-hidden="true"><defs><pattern id="sampa" x="-75" y="-75" width="300" height="300" patternUnits="userSpaceOnUse" fill="var(--we)">${flower(75, 75)}${flower(225, 225)}</pattern></defs><rect width="100%" height="100%" fill="url(#sampa)"/></svg></div>`;
  $('#cloths').onclick = e => { const b = e.target.closest('[data-cloth]'); if (!b) return; [...$('#cloths').children].forEach(x => x.setAttribute('aria-pressed', x === b)); $('#swatch').className = 'swatchbig wv w-' + b.dataset.cloth; };
} else $('#weaving').hidden = true;

/* ---------- capital, history, language, made here ---------- */
$('#capAbout').textContent = C.capital_focus.about; $('#capPhoto').innerHTML = fig(PH.capital);
$('#walk').innerHTML = C.capital_focus.walk.map(w => `<li><div><b>${esc(w.stop)}</b>${esc(w.what)}</div></li>`).join('');
$('#timeline').innerHTML = C.history.map(h => `<article class="wv-b"><p class="when">${esc(h.when)}</p>${h.is_legend ? '<span class="legend">Legend</span>' : ''}<h3>${esc(h.title)}</h3><p>${esc(h.text)}</p></article>`).join('');
$('#langAbout').textContent = C.language.about;
$('#phrases').innerHTML = C.language.phrases.map((p, i) => `<button class="flip wv-a" data-p="${i}" aria-pressed="false"><b>${esc(p.kinaraya)}</b><span>Tap to see what it means</span></button>`).join('');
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
  $('#festList').innerHTML = list.length ? list.map(f => `<article class="wv-b"><h3>${esc(f.name)}</h3><p class="where">${esc(f.town)}${f.when ? ', ' + esc(f.when) : ''}</p><p>${esc(f.about || 'Ask the municipal tourism office for this year’s dates.')}</p></article>`).join('') : `<article class="wv-b"><h3>A quiet month</h3><p>No big festival is listed for ${MONTHS[month]}. It is a good time for the islands and the mountains.</p></article>`; }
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
  + '<p><b>Town leaders, barangays and barangay histories:</b> each name and each history is linked to its own source in the town panels of the map. Barangay populations are 2020 census figures. Barangay and town boundaries: PSA and NAMRIA via github.com/faeldon/philippines-json-maps (MIT).</p>'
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
// the target is remembered for a moment: if the page changes height on the way (a town file arriving), the jump is made again
let pending = null, pendT;
const show = el => { settle(); pending = el; clearTimeout(pendT); pendT = setTimeout(() => pending = null, 1500); el.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }); };
const again = () => { if (pending) show(pending); };
for (const ev of ['wheel', 'touchstart', 'keydown']) addEventListener(ev, () => pending = null, { passive: true });
// jumps to the map once the chosen town's panel has its full height, so the scroll is not cut short by the page growing under it
function toMap(i, then) { const go = () => { then?.(); show($('.mapgrid')); }; if (i < 0 || townData(i)) go(); else loadTown(i).then(go, go); }
if (window.gsap && !calm) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.from('.hero-in > *', { y: 40, opacity: 0, duration: 1.1, stagger: .12, ease: 'power3.out', delay: .15 });
  gsap.to('.hero-in', { yPercent: -28, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom 35%', scrub: true } });
  gsap.utils.toArray('main h2, .sub, .lead').forEach(el => gsap.from(el, { y: 36, opacity: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 86%', once: true } }));
  document.querySelectorAll('#stats dd').forEach(dd => { const end = +dd.dataset.n, o = { v: 0 }; gsap.to(o, { v: end, duration: 1.6, ease: 'power2.out', scrollTrigger: { trigger: dd, start: 'top 90%', once: true }, onUpdate: () => dd.textContent = num(Math.round(o.v)) }); });
  gsap.from(groups, { opacity: 0, scale: .6, transformOrigin: '50% 50%', duration: .7, ease: 'back.out(1.6)', stagger: .045, scrollTrigger: { trigger: '#map', start: 'top 95%', once: true } });
  gsap.from('.lab, .leader', { opacity: 0, duration: .6, stagger: .01, delay: .5, scrollTrigger: { trigger: '#map', start: 'top 95%', once: true } });
  for (const [sel, trig] of [['.spot', '#spotGrid'], ['.wpoints li', '.wpoints'], ['.route', '#routeList'], ['.flip', '#phrases'], ['.made li', '#made'], ['.post', '#posts'], ['.walk li', '#walk'], ['.guide details', '#guideList']])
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
  gsap.utils.toArray('.intro .ph img, .capital .ph img, .clothframe .ph img, .gallery figure:nth-child(5n+1) .ph img').forEach(im => { gsap.set(im, { scale: 1.16 }); gsap.fromTo(im, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: im.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } }); });
  gsap.utils.toArray('.gallery figure, .intro .ph, .capital .ph, .clothframe').forEach(el => gsap.from(el, { clipPath: 'inset(14% 0% 14% 0%)', opacity: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } }));
  gsap.to('.slides', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  addEventListener('load', () => ScrollTrigger.refresh());
  // panels, filters and accordions change the page's height, so the scroll positions above are measured again when it does
  const main = document.querySelector('main'); let lastH = main.offsetHeight, timer;
  new ResizeObserver(() => { clearTimeout(timer); timer = setTimeout(() => { if (Math.abs(main.offsetHeight - lastH) > 2) { ScrollTrigger.refresh(); lastH = main.offsetHeight; } }, 160); }).observe(main);
  settle = () => { clearTimeout(timer); ScrollTrigger.refresh(); lastH = main.offsetHeight; };
}

paint(); panel(); hintText(); trip(); quiz(); festivals(); route();
$('#tallyText').textContent = tallyText();
window.__antique = { state, pick, pickBrgy, towns, toggleTrip, townData, VB0, been };
}
