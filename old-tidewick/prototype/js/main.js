'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const S = { screen: 'menu', look: { ...HERO }, name: 'Pim', dusk: false, calm: matchMedia('(prefers-reduced-motion: reduce)').matches, tideOut: false, back: false, pose: 'idle', poseEnd: 0, poseAt: 0, mood: null, moodEnd: 0, bubEnd: 0, tab: 'fur', cardTab: 'body', load: 0, p: [11.2, 12.6], path: [], flip: false, up: false, goal: null, cam: null };
const REDUCED = () => S.calm;
const cv = $('#stage'), g = cv.getContext('2d'); let W, H, D;
// the log in and loading pages keep the plaza as a little island at dusk
const plaza = makePlaza(1), postcard = makePlaza(), cabin = makeCabin(), cafeRoom = makeCafe();

// Places you can walk around. use: what happens when you get there; anything without one says "Coming soon".
const PLAZA_SPOTS = DOORS.map(([id, name, go]) => ({ id, name, go, hull: plaza.objs.find(o => o.id === id).hull }));
const ROOMS = {
  plaza: { name: 'Everhaven Plaza', scene: plaza, spots: PLAZA_SPOTS, back: [5.7, 7.7], side: 560, view: sm => [Math.max(Math.min(W / 1120, H / 700), H / (sm ? 800 : 750)), sm ? 200 : 160] },
  cafe: { name: 'The Daily Grind', scene: cafeRoom, spots: CAFE_SPOTS.map(([id, name, go, hull]) => ({ id, name, go, hull, gentle: !['brew', 'exit', 'cellar'].includes(id) })), back: [1.9, 12.1], side: 520, view: sm => [H / (sm ? 790 : 668), sm ? 150 : 132] },
};
const SPOTS = [...ROOMS.plaza.spots, ...ROOMS.cafe.spots], USE = {
  grind: () => wipe(() => go('cafe-loading')), exit: () => wipe(() => go('game')), brew: () => panel('pour'),
  oven: () => { feel('sleepy'); bubble('', 'sleepy'); }, cake: () => { feel('love'); bubble('', 'love'); }, disc: () => { Sound.music = !Sound.music; Sound.apply(); $$('[data-toggle=music]').forEach(b => b.setAttribute('aria-pressed', Sound.music)); if (Sound.music) act('dance', 3); },
  stage: () => { perch([2.5, 2.6], .4); act('dance', 6); }, seat: () => { perch([.75, 8.5], .66); S.flip = false; act('sit'); },
};
// step up onto something you cannot walk on; the next walk starts from the floor beside it
const perch = (p, z) => { S.perch = { from: S.p, z }; S.p = p; };
const wipe = fn => { if (S.calm) return fn(); const q = P(...S.p), v = S.view; S.wipe = { at: performance.now(), fn, x: v.x + q[0] * v.z, y: v.y + (q[1] - 34) * v.z }; };
// the same screens under the names used in links
const VIA = { game: ['game', 'plaza'], cafe: ['game', 'cafe'], loading: ['loading', 'plaza'], 'cafe-loading': ['loading', 'cafe'] };

// ---------- navigation between screens ----------
function go(id) {
  if (S.wipe?.fn) S.wipe = null; if (id === 'room') id = S.room === 'cafe' ? 'cafe' : 'game'; const link = id, via = VIA[id]; if (via) id = via[0];
  if (id === 'game' && S.room !== via[1]) { S.p = S.room ? ROOMS[via[1]].back : via[1] === 'cafe' ? ROOMS.cafe.back : S.p; S.room = via[1]; S.perch = S.spotKey = null; S.path = []; for (const s of SPOTS) { OPEN[s.id] = 0; spotEl[s.id].hidden = !ROOMS[S.room].spots.includes(s); } $('#game').setAttribute('aria-label', ROOMS[S.room].name); }
  if (id === 'loading') { S.to = via[1]; const n = ROOMS[S.to].name; $('#load-to').textContent = S.to === 'cafe' ? 'Off to' : 'Sailing to'; $('#load-name').textContent = n; $('#bar').setAttribute('aria-label', `Loading ${n}`); }
  if (!document.getElementById(id)?.classList.contains('screen')) return go('menu');
  const moved = S.at !== link; S.at = link; S.screen = id; $$('.screen').forEach(s => s.classList.toggle('on', s.id === id)); $$('#review [data-go]').forEach(b => b.dataset.go === link ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  if (location.hash !== '#' + link) history.replaceState(null, '', '#' + link);
  if ($('#panel').open) $('#panel').close(); S.goal = S.used = null; $('#toast').hidden = true; S.pose = 'idle'; S.back = false; S.mood = null; S.aim = false; $('#bubble').hidden = true; closePops(); $$('.pin').forEach(p => p.setAttribute('aria-pressed', false));
  if (id === 'loading') { S.load = 0; S.tip = -1; S.run = newRun(); $('#loading').classList.toggle('run', S.to === 'cafe'); } if (id === 'create') drawLook(); if (id === 'pour') pourCard(); if (id === 'auth' && !S.auth) auth('login'); if (id === 'game') { S.cam = null; face($('#face'), S.look, 1.5); } if (id === 'map') { $('#place').hidden = true; layoutMap(); tide(); }
  resize(); if (moved) { const el = document.getElementById(id); document.title = `${el.getAttribute('aria-label')} - Tidewick design prototype`; el.focus({ preventScroll: true }); }
}
const closePops = () => { $$('.pop').forEach(o => o.hidden = true); $$('[data-pop]').forEach(b => b.setAttribute('aria-expanded', false)); };
function face(c, look, s, o = {}) { const q = c.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, c.width, c.height); q.translate(c.width / 2 - 4 * s, c.height / 2 + 74 * s); otter(q, look, { s, t: 1, noShadow: true, ...o }); }

// ---------- log in, sign up ----------
const AUTH = {
  login: ['Welcome back aboard', 'Your islet has been watered while you were out.', [['Email', 'email', 'email'], ['Password', 'password', 'current-password']], 'Log in', 'Return ticket'],
  signup: ['Book your first crossing', 'One ticket, no return date.', [['Name on the ticket', 'text', 'nickname'], ['Email', 'email', 'email'], ['Password', 'password', 'new-password']], 'Sign up', 'New arrival'],
  guest: ['Travel as a guest', 'Look around without an account. Your progress stays on this device only.', [], 'Play as guest', 'Day pass'],
  forgot: ['Lost your ticket?', 'Tell us the email on it and we will send a link to set a new password.', [['Email', 'email', 'email']], 'Send reset link', 'Replacement'],
};
function auth(k) {
  S.auth = k; const [t, sub, fields, cta, stub] = AUTH[k]; $('#auth-title').textContent = t; $('#auth-sub').textContent = sub; $('#stub-kind').textContent = stub; $$('#auth .tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.auth === k));
  $('#auth-form').innerHTML = fields.map(([l, ty, ac]) => `<label>${l}<input type="${ty}" autocomplete="${ac}" required></label>`).join('') + `<div class="row"><button class="btn main">${cta}</button>${k === 'login' ? '<button type="button" class="link" data-auth="forgot">Forgot password?</button>' : k === 'forgot' ? '<button type="button" class="link" data-auth="login">Back to log in</button>' : ''}</div><p class="note" role="status" id="auth-note">Design preview: nothing you type is saved or sent.</p>`;
}
$('#auth-form').onsubmit = e => { e.preventDefault(); if (S.auth === 'forgot') return $('#auth-note').textContent = 'In the real game, a reset link would be on its way. Nothing was sent from this preview.'; if (S.auth === 'signup') { const n = $('#name'); n.value = $('#auth-form input').value.trim().slice(0, 14); n.dispatchEvent(new Event('input', { bubbles: true })); } go(S.auth === 'login' ? 'loading' : 'create'); };

// ---------- picking looks: shared by character creation and the player card ----------
const CREATE_TABS = ['fur', 'hair', 'body', 'head', 'face', 'neck'];
// scale and foot position of the preview for each slot
const VIEW = { hair: [1.8, 214], head: [1.65, 220], face: [2.2, 246], neck: [2.2, 188], body: [1.6, 164], hand: [1.05, 156] };
function drawPicker(host, slot) {
  const sw = { fur: [FUR, 'fur'], hair: [HAIRC, 'hairc'] }[slot]; let h = '';
  if (sw) h += `<div class="sw">${Object.entries(sw[0]).map(([c, n]) => `<button style="background:${c}" data-slot="${sw[1]}" data-v="${c}" aria-label="${n}" title="${n}" aria-pressed="${S.look[sw[1]] === c}"></button>`).join('')}</div>`;
  if (slot !== 'fur') h += `<div class="opts">${[...(slot === 'bg' ? [] : [{ id: '', name: 'None' }]), ...Object.values(ITEMS).filter(i => i.slot === slot)].map(i => `<button class="opt" data-slot="${slot}" data-v="${i.id}" aria-pressed="${(S.look[slot] || '') === i.id}"><canvas width="168" height="168"></canvas>${i.name}</button>`).join('')}</div>`;
  host.innerHTML = h; host.dataset.picker = slot;
  host.querySelectorAll('.opt').forEach(b => { const q = b.firstChild.getContext('2d'), id = b.dataset.v || null; if (slot === 'bg') return cardScene(q, id, 168, 168); const [z, y] = VIEW[slot], look = { ...S.look, [slot]: id }; if (slot === 'hair') look.head = null; q.translate(slot === 'hand' ? 62 : 80, y); otter(q, look, { s: z, t: 1, noShadow: true }); });
}
function wear(b) {
  const { slot, v } = b.dataset, host = b.closest('[data-picker]'), top = host.scrollTop; S.look[slot] = v || null; drawPicker(host, host.dataset.picker); host.scrollTop = top; host.querySelector(`[data-slot="${slot}"][data-v="${v}"]`).focus({ preventScroll: true }); face($('#face'), S.look, 1.5);
}
const tabs = (list, on, key) => list.map(k => `<button data-${key}="${k}" aria-pressed="${k === on}">${SLOTS[k] || 'Stamps'}</button>`).join('');
function drawLook() { $('#look-tabs').innerHTML = tabs(CREATE_TABS, S.tab, 'tab'); drawPicker($('#look-body'), S.tab); }
const pick = a => a[Math.random() * a.length | 0];
function shuffle() { S.look.fur = pick(Object.keys(FUR)); S.look.hairc = pick(Object.keys(HAIRC)); for (const k of CREATE_TABS.slice(1)) S.look[k] = pick([k === 'body' ? 'raincoat' : null, ...Object.values(ITEMS).filter(i => i.slot === k).map(i => i.id)]); act('dance', 1.6); drawLook(); }
const act = (p, s) => { S.pose = p; S.poseAt = performance.now(); S.poseEnd = p === 'sit' ? Infinity : S.poseAt + s * 1000; };
const feel = m => { S.mood = m; S.moodEnd = performance.now() + 4500; };
const TRY = ['wave', 'laugh', 'cheer', 'love', 'sit', 'wow', 'dance', 'sleepy'];
function tryNext() { S.back = false; const k = TRY[S.tries = ((S.tries ?? -1) + 1) % TRY.length]; S.mood = null; S.pose = 'idle'; ACTIONS[k] ? act(k, 2.4) : feel(k); $('#try-name').textContent = ACTIONS[k] || MOODS[k]; }
// What you say or feel, in a bubble over your head
function bubble(text, mood) { const b = $('#bubble'); b.hidden = false; $('#bubble-text').textContent = mood ? MOODS[mood] : text; $('#bubble-text').className = mood ? 'sr' : ''; $('#bubble canvas').hidden = !mood; if (mood) face($('#bubble canvas'), S.look, 2.35, { mood }); S.bubEnd = performance.now() + (mood ? 4500 : 6000); }
function toss(to) { S.aim = false; $('#game').classList.remove('aim'); $('#throw').setAttribute('aria-pressed', false); S.path = []; S.flip = to[0] - to[1] < S.p[0] - S.p[1]; act('throw', .7); S.shot = { a: [...S.p], b: to, at: performance.now() + 250 }; }

// ---------- world map ----------
let M = { s: 1 };
function layoutMap() {
  const s = Math.max(.72, Math.min(innerWidth / 1600, innerHeight / 1000)), sh = $('#sheet'); M.s = s; sh.style.width = 1600 * s + 'px'; sh.style.height = 1000 * s + 'px'; sh.style.marginTop = Math.max(0, (innerHeight - 1000 * s) / 2) + 'px';
  if (!sh.children.length) sh.innerHTML = ['plaza', ...ORDER.filter(i => i !== 'plaza'), 'flats'].map(spot).map(p => `<button class="pin" data-place="${p.id}" aria-label="${p.name}, ${p.sample ? 'you are here' : 'coming soon'}" aria-pressed="false"></button>`).join('') + '<div id="map-tag" aria-hidden="true" hidden></div>';
  $$('.pin').forEach(e => shape(e, SITES[e.dataset.place].hit.map(p => [p[0] * s, p[1] * s])));
  const sc = $('.scroller'); sc.scrollLeft = 760 * s - innerWidth / 2; sc.scrollTop = 560 * s - innerHeight / 2;
}
function tide() { $('#tide-btn').textContent = S.tideOut ? 'Show high tide' : 'Show low tide'; $('#tide-line').textContent = S.tideOut ? 'Low tide: you can walk out to the flats' : 'Pick a place to see the way there'; const f = $('[data-place=flats]'); if (f) f.hidden = !S.tideOut; if (!S.tideOut && S.dest === 'flats') closePlace(); }
function closePlace() { $('#place').hidden = true; S.dest = null; $$('.pin').forEach(b => b.setAttribute('aria-pressed', false)); }
function showPlace(id) {
  const p = spot(id), box = $('#place'), way = trip(id).map(i => spot(i).name); S.dest = id; $$('.pin').forEach(b => b.setAttribute('aria-pressed', b.dataset.place === id)); box.hidden = false; if (innerWidth < 1200) $('.scroller').scrollTo({ left: SITES[id].foot[0] * M.s - innerWidth * (innerWidth < 760 ? .5 : .32), top: SITES[id].foot[1] * M.s - innerHeight * .4 });
  box.innerHTML = `<h2>${p.name}</h2><p>${p.line}</p>${p.sample ? '' : `<p class="way"><b>Way there</b> ${HOW[trip(id)[1]]}${way.length > 2 ? ` Then walk on${way.length > 3 ? ` past ${way.slice(2, -1).join(' and ')}` : ''} to ${p.name}.` : ''}</p>`}<div class="row">${p.sample ? '<button class="btn small" data-go="game">Go there</button>' : '<b class="soon">Coming soon</b>'}<button class="btn small" id="place-x">Close</button></div>`;
}

// ---------- panels ----------
const STAMPS = [['First footprint', 'shell', 1], ['Early bird', 'feather', 1], ['Ferry rider', 'ticket', 1], ['Beachcomber', 'glass', 0], ['Nine kelp buns', 'bun', 0]];
const CARD_TABS = ['body', 'head', 'face', 'neck', 'hand', 'hair', 'fur', 'bg', 'stamps'];
function icon(q, k) {
  q.scale(1.7, 1.7); q.translate(50, 52); const o = c => { q.strokeStyle = dark(c, .55); q.lineWidth = 2; q.lineJoin = 'round'; q.stroke(); }, f = (c, d) => { q.beginPath(); d(); q.fillStyle = hg(q, -28, 28, lite(c, .35), c, dark(c, .2)); q.fill(); o(c); };
  if (k === 'shell') { f('#ff9a86', () => { q.moveTo(-28, 18); q.quadraticCurveTo(-32, -24, 4, -28); q.quadraticCurveTo(34, -22, 27, 8); q.quadraticCurveTo(14, 26, -28, 18); }); q.beginPath(); for (let a = 0; a < 12; a += .3) { const r = 21 - a * 1.7; q.lineTo(5 + Math.cos(a) * r, -3 + Math.sin(a) * r); } o('#c9524f'); }
  if (k === 'feather') { q.rotate(.6); f('#eef3fb', () => { q.moveTo(0, 32); q.quadraticCurveTo(-19, 4, 0, -32); q.quadraticCurveTo(19, 0, 0, 32); }); line(q, [[0, 38], [0, -24]], '#5f7aa6', 2); }
  if (k === 'glass') { f('#63cdbb', () => { q.moveTo(-26, 4); q.lineTo(-10, -23); q.lineTo(20, -17); q.lineTo(27, 9); q.lineTo(4, 23); q.closePath(); }); poly(q, [[-16, 0], [-6, -15], [4, -13], [-8, 4]], 'rgba(255,255,255,.55)'); }
  if (k === 'ticket') { q.rotate(-.2); f('#ffcf4a', () => q.roundRect(-31, -17, 62, 34, 5)); rr(q, -31, -17, 62, 8, [5, 5, 0, 0], '#d8433f'); label(q, 'Ferry', -6, 5, 15, INK); line(q, [[15, -6], [15, 14]], '#fff', 2.5); }
  if (k === 'bun') { f('#e5a45c', () => { q.moveTo(-29, 12); q.bezierCurveTo(-31, -27, 31, -27, 29, 12); q.quadraticCurveTo(0, 23, -29, 12); }); for (const [a, b] of [[-12, -5], [0, -11], [11, -4], [-2, 2]]) ell(q, a, b, 3, 1.8, '#3f7f58'); }
}
const PANEL = {
  settings: ['Settings', () => `<div class="set"><label for="v-m">Music volume</label><input id="v-m" data-vol="music" type="range" min="0" max="1" step=".05" value="${Sound.vol.music}"><label for="s-m">Music</label><input id="s-m" data-snd="music" type="checkbox" ${Sound.music ? 'checked' : ''}><label for="v-s">Sound volume</label><input id="v-s" data-vol="sound" type="range" min="0" max="1" step=".05" value="${Sound.vol.sound}"><label for="s-s">Waves and sounds</label><input id="s-s" data-snd="sound" type="checkbox" ${Sound.sound ? 'checked' : ''}><label for="s-d">Evening light</label><input id="s-d" data-opt="dusk" type="checkbox" ${S.dusk ? 'checked' : ''}><label for="s-c">Reduce motion</label><input id="s-c" data-opt="calm" type="checkbox" ${S.calm ? 'checked' : ''}><label for="s-b">Larger text</label><input id="s-b" data-opt="big" type="checkbox" ${S.big ? 'checked' : ''}></div>`],
  credits: ['Credits', () => '<p>All characters, places, icons and sound in this preview were made for Tidewick and are drawn or played by code.</p><p>Lettering: Bagel Fat One by the Bagel Fat Project Authors, and Grandstander by the Grandstander Project Authors. Both use the SIL Open Font License.</p>'],
  pour: ['Play Perfect Pour?', () => '<p>Make six drinks. Hold a tap to pour, let go at the line, then drop the topping in the middle.</p><div class="row"><button class="btn main" id="pour-yes" autofocus>Play</button><button class="btn" id="pour-no">Not now</button></div>'],
  card: ['', () => '<div class="card-l"><canvas id="doll" width="600" height="720" role="img" aria-label="Your character"></canvas><dl><div><dt>Coins</dt><dd>340</dd></div><div><dt>Stamps</dt><dd>3 of 5</dd></div><div><dt>Days here</dt><dd>12</dd></div></dl></div><div class="card-r"><div class="tabs" id="card-tabs" role="group" aria-label="Your things"></div><div id="card-items" class="look-body"></div></div>'],
};
function panel(k) {
  const [t, fn] = PANEL[k], d = $('#panel'); $('#panel-title').textContent = k === 'card' ? S.name : t; $('#panel-body').innerHTML = fn(); d.classList.toggle('card', k === 'card'); $('#panel-close').hidden = k === 'pour'; if (!d.open) d.showModal(); if (k === 'card') cardTab(S.cardTab);
}
function cardTab(k) {
  S.cardTab = k; $('#card-tabs').innerHTML = tabs(CARD_TABS, k, 'cardtab'); const h = $('#card-items'); if (k !== 'stamps') return drawPicker(h, k); h.innerHTML = `<div class="opts">${STAMPS.map(([n, i, got]) => `<div class="opt stamp${got ? '' : ' no'}"><canvas width="168" height="168" data-icon="${i}"></canvas>${n}<small>${got ? 'Earned' : 'Not yet'}</small></div>`).join('')}</div>`; h.querySelectorAll('[data-icon]').forEach(c => icon(c.getContext('2d'), c.dataset.icon));
}
function drawDoll(t) { const c = $('#doll'); if (!c || !$('#panel').open) return; const q = c.getContext('2d'), k = S.look; q.setTransform(1, 0, 0, 1, 0, 0); cardScene(q, k.bg, 600, 720); q.translate(300, 655); otter(q, k, { s: 4.5, t }); }

// ---------- in-game ----------
// Invisible buttons cut to the shape of each building and gate. Hover and focus open them; see OPEN.
$('#spots').innerHTML = SPOTS.map(s => `<button class="spot" data-spot="${s.id}" aria-label="${s.name}${USE[s.id] ? '' : ', coming soon'}"></button>`).join('');
const spotEl = Object.fromEntries($$('.spot').map(e => [e.dataset.spot, e]));
function shape(e, q) { const l = Math.min(...q.map(p => p[0])), t = Math.min(...q.map(p => p[1])); Object.assign(e.style, { left: l + 'px', top: t + 'px', width: Math.max(...q.map(p => p[0])) - l + 'px', height: Math.max(...q.map(p => p[1])) - t + 'px', clipPath: `polygon(${q.map(p => `${p[0] - l}px ${p[1] - t}px`)})` }); }
function placeSpots({ x, y, z }) {
  const key = [x, y, z].map(n => n.toFixed(1)).join(); if (key === S.spotKey) return; S.spotKey = key;
  for (const s of ROOMS[S.room].spots) { s.px = s.hull.map(p => P(...p)).map(p => [x + p[0] * z, y + p[1] * z]); shape(spotEl[s.id], s.px); }
}
// middle and top of a spot on the screen
const spotPx = id => { const q = SPOTS.find(s => s.id === id).px, x = q.map(p => p[0]); return [(Math.min(...x) + Math.max(...x)) / 2, Math.min(...q.map(p => p[1]))]; };
const walkTo = (p, goal = null) => { if (S.wipe) return; if (S.perch) { S.p = S.perch.from; S.perch = null; } S.pose = 'idle'; S.path = route(ROOMS[S.room].scene.walk, S.p, p); S.goal = goal; S.used = null; $('#toast').hidden = true; if (!S.path.length) arrive(); };
function arrive() { const s = S.goal; S.goal = null; if (!s) return; S.used = s.id; S.usedEnd = performance.now() + 2600; if (USE[s.id]) return USE[s.id](); $('#toast').hidden = false; }
$('#game').addEventListener('pointerdown', e => { if (!S.view || e.target.id !== 'game' && e.target.id !== 'spots') return; const c = S.view, x = (e.clientX - c.x) / c.z, y = (e.clientY - c.y) / c.z, a = x / U, b = y / V, p = [(a + b) / 2, (b - a) / 2], me = P(...S.p); closePops(); if (S.aim) return toss(p); if (Math.abs(x - me[0]) < 20 && y < me[1] && y > me[1] - 66) return panel('card'); S.ping = [...p, performance.now()]; walkTo(p); });

// ---------- Perfect Pour ----------
// S.pouring is true while a round is being played; the card shows before and after.
function pourCard(G) {
  S.pouring = false; if (!G) S.pour = newPour(); $('#drop').hidden = true; $('#taps').hidden = false; const c = $('#pour-card'), r = G && pourScore(G); c.hidden = false; $('#taps').inert = true;
  c.innerHTML = G ? `<h2>${['', 'A bit of a splash', 'Nicely poured', 'Perfect shift!'][r.beans]}</h2><p class="beans" role="img" aria-label="${r.beans} of 3 beans">${[1, 2, 3].map(i => `<canvas width="120" height="120" data-bean="${i <= r.beans}"></canvas>`).join('')}</p><p>You earned <b>${r.got + r.bonus} coins</b>${r.bonus ? `, with ${r.bonus} extra for perfects in a row` : ''}.</p><p class="note">Design preview: coins are not added yet.</p><div class="row"><button class="btn main" id="pour-play">Play again</button><button class="btn" data-go="cafe">Back to the café</button></div>`
    : '<h2>Perfect Pour</h2><ol><li>Look at the picture in the glass.</li><li>Hold the tap that matches.</li><li>Let go at the line.</li><li>Drop the topping in the middle.</li></ol><p class="note">Keyboard: hold 1, 2 or 3. Space drops the topping.</p><div class="row"><button class="btn main" id="pour-play">Play</button><button class="btn" data-go="cafe">Not now</button></div>';
  c.querySelectorAll('[data-bean]').forEach(b => { const q = b.getContext('2d'); q.translate(60, 60); if (b.dataset.bean !== 'true') q.globalAlpha = .22; tapIcon(q, 0, 3.6); }); if (G) $('#pour-play').focus();
}
const startPour = () => { S.pour = newPour(); S.pouring = true; $('#pour-card').hidden = true; $('#drop').hidden = true; $('#taps').hidden = false; $('#taps').inert = false; $('.tap').focus({ preventScroll: true }); };
const poured = v => { if (v) { Sound.blip(v[0] === 3 ? 12 : v[0] ? 7 : -7); $('#pour-say').textContent = v[1]; } };
const press = i => { if (S.screen === 'pour' && S.pouring) { if (S.pour.phase === 'top') return pourDrop(S.pour); pourStart(S.pour, i); $$('.tap').forEach((b, j) => b.classList.toggle('on', j === S.pour.tap)); } };
const release = () => { if (S.pour) poured(pourStop(S.pour)); $$('.tap').forEach(b => b.classList.remove('on')); };
$('#taps').innerHTML = TAPS.map(([n, c], i) => `<button class="tap hint" data-tap="${i}" aria-label="${n}" style="--c:${c}"><canvas width="120" height="120" aria-hidden="true"></canvas></button>`).join('');
$$('.tap').forEach((b, i) => { const q = b.firstChild.getContext('2d'); q.translate(60, 60); tapIcon(q, i, 3.2); b.onpointerdown = e => { if (e.button === 0) press(i); }; b.oncontextmenu = e => e.preventDefault(); b.onkeydown = e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) press(i); }; });
for (const e of ['pointerup', 'pointercancel', 'keyup', 'blur']) addEventListener(e, release); addEventListener('keydown', e => { if (e.repeat) return; if ('123'.includes(e.key)) press(e.key - 1); if (S.screen === 'loading' && [' ', 'ArrowUp', 'Enter'].includes(e.key) && !e.target.closest('button')) hop(S.run); });
$('#pour').addEventListener('pointerdown', e => { if (S.pouring && !e.target.closest('.pour-x') && S.pour.phase === 'top') pourDrop(S.pour); }); $('#drop').onclick = $('#drop').onkeydown = e => { if (e.type === 'click' || e.key === ' ' || e.key === 'Enter') pourDrop(S.pour); };
$('#loading').addEventListener('pointerdown', () => hop(S.run));

// ---------- events ----------
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset; Sound.blip();
  if (d.go) go(d.go); else if (d.auth) { const inForm = b.closest('form'); auth(d.auth); if (inForm) $('#auth-form input').focus(); if (S.screen !== 'auth') go('auth'); } else if (d.panel) panel(d.panel);
  else if (d.toggle) { Sound[d.toggle] = !Sound[d.toggle]; b.setAttribute('aria-pressed', Sound[d.toggle]); Sound.apply(); }
  else if (d.tab) { S.tab = d.tab; drawLook(); $(`[data-tab=${d.tab}]`).focus(); } else if (d.cardtab) { cardTab(d.cardtab); $(`[data-cardtab=${d.cardtab}]`).focus(); } else if (d.slot) wear(b);
  else if (d.pop) { const o = $('#' + d.pop), open = o.hidden; closePops(); o.hidden = !open; b.setAttribute('aria-expanded', open); if (open && d.pop === 'emotes') $$('#emotes canvas').forEach(c => face(c, S.look, 2.35, { mood: c.dataset.face })); }
  else if (d.place) showPlace(d.place); else if (d.spot) { const s = SPOTS.find(s => s.id === d.spot); walkTo(s.go, s); } else if (d.act) { act(d.act, 3); closePops(); $('[data-pop=actions]').focus(); } else if (d.mood) { feel(d.mood); bubble('', d.mood); closePops(); $('[data-pop=emotes]').focus(); }
  else ({ turn: () => S.back = !S.back, try: tryNext, shuffle, 'pour-play': startPour, 'pour-yes': () => { $('#panel').close(); wipe(() => { go('pour'); startPour(); }); }, 'tide-btn': () => { S.tideOut = !S.tideOut; tide(); }, 'place-x': () => { const p = $('.pin[aria-pressed=true]'); closePlace(); p?.focus(); }, 'panel-close': () => $('#panel').close(), 'pour-no': () => $('#panel').close(), throw: () => { if (!e.detail) return toss([S.p[0] + (S.flip ? -2 : 2), S.p[1] + (S.flip ? 2 : -2)]); S.aim = !S.aim; $('#game').classList.toggle('aim', S.aim); b.setAttribute('aria-pressed', S.aim); closePops(); } })[b.id]?.();
});
addEventListener('keydown', e => { if (e.key !== 'Escape' || $('#panel').open) return; { const b = $('[data-pop][aria-expanded=true]'); closePops(); b?.focus(); if (S.aim) $('#throw').click(); if (S.screen === 'map') $('#place-x')?.click(); if (S.screen === 'pour') go('cafe'); } });
document.addEventListener('input', e => { const d = e.target.dataset, v = e.target; if (v.id === 'name') { S.name = v.value.trim() || 'Pim'; $$('.pname').forEach(n => n.textContent = S.name); } if (d.vol) { Sound.vol[d.vol] = +v.value; Sound.apply(); } if (d.snd) { Sound[d.snd] = v.checked; $$(`[data-toggle=${d.snd}]`).forEach(b => b.setAttribute('aria-pressed', v.checked)); Sound.apply(); } if (d.opt) { S[d.opt] = v.checked; document.body.classList.toggle('calm', S.calm); document.documentElement.style.setProperty('--u', S.big ? 1.18 : 1); } });
$('#chat').onsubmit = e => { e.preventDefault(); const i = $('#chat input'), v = i.value.trim(); if (v) bubble(v); i.value = ''; };
$('#emotes').innerHTML = Object.entries(MOODS).map(([k, n]) => `<button data-mood="${k}"><canvas width="168" height="168" data-face="${k}"></canvas>${n}</button>`).join(''); $('#actions').innerHTML = Object.entries(ACTIONS).map(([k, n]) => `<button data-act="${k}">${n}</button>`).join('');
addEventListener('hashchange', () => go(location.hash.slice(1))); addEventListener('resize', () => { resize(); if (S.screen === 'map') layoutMap(); });
function resize() { D = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * D; cv.height = H * D; }

// ---------- drawing each screen ----------
const scene = (s, x, y, z, t, night, actors) => { s.env.night = night; s.env.tide = S.tideOut ? 0 : 1; s.bake(Math.min(z * D, 3)); g.save(); g.translate(x, y); g.scale(z, z); s.render(g, t, actors); g.restore(); };
const actor = (p, fn) => ({ x: p[0], y: p[1], d: p[0] + p[1], live: (g, t) => at(g, p[0], p[1], 0, g => fn(g, t)) });
const boat = (x, y, s, t, E, flip) => { g.save(); g.translate(x, y); if (flip) g.scale(-1, 1); ferry(g, t, s, E); g.restore(); };
const BOAT = P(10.6, 21.8);
const DRAW = {
  menu(t, now) {
    const sm = W < 760, z = sm ? Math.max(.5, W / 1000) : Math.min(W / 1700, H / 1180), x = sm ? W / 2 : W * .655, y = sm ? H * .47 : H * .5 - 262 * z + Math.sin(t * .25) * 4; sea(g, W, H, t, SKY.dusk, 1); clouds(g, W, H, t, .75);
    const a = t * .06, bx = x + Math.cos(a) * 840 * z, by = y + 340 * z + Math.sin(a) * 430 * z; const sb = () => { g.save(); g.translate(bx, by); sailboat(g, t, '#ff8a7a', 1.1 * z); g.restore(); };
    if (Math.sin(a) < 0) sb();
    boatNow = [x + BOAT[0] * z, y + BOAT[1] * z]; scene(postcard, x, y, z, t, SKY.dusk.night, [actor([11.2, 12.6], (g, t) => otter(g, S.look, { s: .62, t, pose: 'wave' }))]); boat(...boatNow, 1.15 * z, t, { night: 1 }); if (Math.sin(a) >= 0) sb();
    for (let i = 0; i < 4; i++) gull(g, (i * 260 + t * 26) % (W + 200) - 100, H * (.14 + i * .05) + Math.sin(t + i) * 10, t + i, .8);
  },
  loading(t, now, dt) {
    S.load = Math.min(100, S.load + dt * (S.to === 'cafe' ? 24 : 26) * (1 + .6 * Math.sin(now / 400))); // pretend loading: about four seconds
    const n = S.load | 0, z = Math.max(.6, Math.min(W / 1400, H / 1020)), cafe = S.to === 'cafe'; if (cafe) drawRun(g, W, H, t, dt, S.load, S.look, S.run); else { sea(g, W, H, t, SKY.dusk, 1); clouds(g, W, H, t, .7); scene(postcard, W * (W < 760 ? .5 : .56), W < 760 ? H * .42 : 365 * z, z, t, SKY.dusk.night, [actor([11.2, 12.6], (g, t) => otter(g, S.look, { s: .62, t }))]); }
    const TIPS = cafe ? CAFE_TIPS : ['Click your character to open your card and change clothes.', 'Doors and gates open when you point at them.', 'Use the emotes button to show how you feel.', 'Every gate out of the plaza leads somewhere.'], k = cafe ? Math.min(2, n / 38 | 0) : Math.floor(n / 26) % 4; if (k !== S.tip) { S.tip = k; $('#tip').textContent = TIPS[k]; }
    const b = $('#bar'), v = cafe ? n > 99 ? 'Ready' : n + '%' : n > 99 ? 'Nearly ashore' : n + '%'; if (b.textContent !== v) { b.textContent = v; b.setAttribute('aria-valuenow', n); }
    if (S.load >= 100) { S.hold = (S.hold || 0) + dt; if (S.hold > .7) { S.hold = 0; go(cafe ? 'cafe' : 'game'); } } else S.hold = 0; if (cafe) return;
    const top = H * .79, x0 = W * .1, x1 = W * .9, bx = lerp(x0, x1, n / 100), wy = (x, i) => top + i * 20 + Math.sin(x * .012 + t * (1.2 - i * .3) + i * 2) * 8;
    const wave = (i, c) => { g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 20; x += 20) g.lineTo(x, wy(x, i)); g.lineTo(W, H); g.closePath(); g.fillStyle = c; g.fill(); };
    wave(0, '#58b7c6'); g.setLineDash([2, 16]); g.lineCap = 'round'; g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); for (let x = x0; x <= bx; x += 8) g.lineTo(x, wy(x, 0) + 9); g.stroke(); g.setLineDash([]);
    g.save(); g.translate(x1 + 10, wy(x1, 0) + 6); rr(g, -12, -50, 24, 54, 5, hg(g, -12, 12, '#fff8ea', '#c9b9d6')); rr(g, -12, -36, 24, 13, 0, '#e9574f'); rr(g, -8, -68, 16, 18, 3, n > 98 ? '#fff0a8' : '#7c89b8'); poly(g, [[-13, -68], [0, -84], [13, -68]], '#2f8f9d'); if (n > 98) glow(g, 0, -60, 130, '#ffd25e', .9); g.restore();
    g.save(); g.translate(bx - 26, wy(bx, 0) + 5); sailboat(g, t, '#ff8a7a', 1.15); g.restore(); wave(1, '#2f8fae'); wave(2, '#1b6a8c');
  },
  auth(t) {
    sea(g, W, H, t, SKY.day, 1); clouds(g, W, H, t, .95); const z = Math.min(W / 900, H / 560, 2.6) * (W < 760 ? .7 : 1), x = W < 760 ? W * .5 : W * .25, y = W < 760 ? H * .3 : H * .58;
    for (let i = 0; i < 4; i++) { const k = (t * .25 + i / 4) % 1; g.beginPath(); g.ellipse(x + 10 * z, y + 26 * z, (70 + k * 90) * z, (34 + k * 44) * z, 0, 0, TAU); g.strokeStyle = `rgba(255,255,255,${.5 * (1 - k)})`; g.lineWidth = 4 * (1 - k) * z; g.stroke(); }
    boat(x, y, z * 1.35, t, {}); g.save(); g.translate(x - 46 * z, y - 11 * z + Math.sin(t * 1.3) * 4 * z); otter(g, S.look, { s: .84 * z, t, pose: 'wave' }); g.restore(); g.save(); g.translate(W * .08, H * .36); sailboat(g, t + 2, '#ffcf4a', .8); g.restore(); for (let i = 0; i < 5; i++) gull(g, (i * 190 + t * 30) % (W + 160) - 80, H * (.16 + (i % 3) * .07) + Math.sin(t + i) * 12, t + i);
  },
  create(t, now) {
    const sm = W < 760, k = g.createLinearGradient(0, 0, 0, H); k.addColorStop(0, '#2a5f7d'); k.addColorStop(1, '#173a5a'); g.fillStyle = k; g.fillRect(0, 0, W, H); const z = sm ? W / 330 : Math.min((W - 470) / 330, H / 335), x = sm ? W / 2 : (W - 530) / 2 + 10, y = sm ? H * .14 : H * .5 - 32 * z; glow(g, x, y + 50 * z, 330 * z, '#ffcf7a', .25);
    scene(cabin, x, y, z, t, 0, [actor([3.35, 3.35], g => otter(g, S.look, { s: .95, t, pose: now < S.poseEnd ? S.pose : 'idle', mood: now < S.moodEnd ? S.mood : null, back: S.back }))]);
  },
  map(t) {
    const r = $('#sheet').getBoundingClientRect(), z = M.s * D; sea(g, W, H, t, SKY.day);
    const paint = (w, h, fn) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * z); c.height = Math.ceil(h * z); const q = c.getContext('2d'); q.scale(z, z); fn(q); return c; };
    if (M.z !== z) { M.z = z; M.c = paint(1600, 1000, paintMap); for (const id of ORDER) { const s = SITES[id], [l, u, w, d] = s.box; s.spr = paint(l + w, u + d, q => { q.translate(l - s.at[0], u - s.at[1]); drawSite(q, s); }); } }
    const pins = $$('.pin'), pin = pins.find(e => e.matches(':focus-visible')) || pins.find(e => e.matches(':hover')) || pins.find(e => e.dataset.place === S.dest), hot = pin?.dataset.place;
    if (hot !== M.hot) { M.hot = hot; if (hot) Sound.blip(7); const tag = $('#map-tag'); tag.hidden = !hot; if (hot) { const p = spot(hot), q = SITES[hot].hit; tag.innerHTML = `${p.name}<small>${p.sample ? 'You are here' : 'Coming soon'}</small>`; tag.style.left = clamp((Math.min(...q.map(p => p[0])) + Math.max(...q.map(p => p[0]))) / 2, 110 / M.s, 1600 - 110 / M.s) * M.s + 'px'; tag.style.top = Math.max(64, (Math.min(...q.map(p => p[1])) - 8) * M.s) + 'px'; } }
    g.save(); g.translate(r.left, r.top); g.scale(M.s, M.s); foam(g, ISLE.pts, t); foam(g, ISLET.pts, t);
    const k = M.k = lerp(M.k ?? 0, S.tideOut ? 1 : 0, S.calm ? 1 : .05);
    if (k > .02) { // the sandbank and its wreck rise at low tide
      g.globalAlpha = k; for (const [w, c] of [[40, 'rgba(255,255,255,.4)'], [28, '#e8c184'], [18, '#f8dfa6']]) { trail(g, WALKS['plaza-flats']); g.lineCap = 'round'; g.strokeStyle = c; g.lineWidth = w; g.stroke(); } for (const [a, b, c] of [[132, 50, 'rgba(255,255,255,.5)'], [120, 43, '#e8c184'], [108, 35, '#f8dfa6']]) ell(g, 860, 884, a, b, c); ell(g, 905, 896, 38, 11, '#8fdcd8'); ell(g, 800, 888, 24, 7, '#8fdcd8');
      for (let i = 0; i < 6; i++) { const x = 826 + i * 14, h = 30 + Math.sin(i / 5 * Math.PI) * 16; g.beginPath(); g.moveTo(x - 9, 884); g.quadraticCurveTo(x - 15, 884 - h, x + 2, 880 - h); g.strokeStyle = '#8a5a52'; g.lineWidth = 4.5; g.stroke(); } line(g, [[812, 886], [906, 882]], '#6a3f45', 6); g.globalAlpha = 1;
    }
    g.drawImage(M.c, 0, 0, 1600, 1000);
    g.save(); g.translate(655, 738 + Math.sin(t * 1.3) * 2); g.scale(.36, .36); ferry(g, t, 1, {}); g.restore();
    if (S.dest) { const w = trip(S.dest); for (let i = 1; i < w.length; i++) { const fwd = WALKS[`${w[i - 1]}-${w[i]}`], pts = fwd || WALKS[`${w[i]}-${w[i - 1]}`]; if (!pts) continue; trail(g, pts); g.lineCap = 'round'; g.strokeStyle = '#fff'; g.lineWidth = 14; g.stroke(); g.setLineDash([2, 15]); g.lineDashOffset = S.calm ? 0 : t * (fwd ? -26 : 26); g.strokeStyle = '#d8433f'; g.lineWidth = 9; g.stroke(); g.setLineDash([]); g.lineDashOffset = 0; } }
    for (const id of ORDER) { // the place you point at stands up a little
      const s = SITES[id], [l, u, w, d] = s.box, [x, y] = s.at, [fx, fy] = s.foot, o = s.o = S.calm ? +(hot === id) : lerp(s.o || 0, +(hot === id), .2), b = 1 + (s.lift || .09) * o; g.save(); g.translate(fx, fy); g.scale(b, b); g.translate(-fx, -fy);
      if (o > .05) { g.shadowColor = `rgba(255,255,255,${o})`; g.shadowBlur = 16 * z; } g.drawImage(s.spr, x - l, y - u, l + w, u + d); g.shadowColor = 'transparent'; s.live && model(g, s.at, g => s.live(g, t)); g.restore();
    }
    const [mx, my] = town(13.2, 14.6), up = S.calm ? 0 : Math.abs(Math.sin(t * 2.6)) * 9; g.save(); g.translate(mx, my); otter(g, S.look, { s: .46, t, pose: 'wave' }); g.translate(0, -62 - up); poly(g, [[-13, -12], [13, -12], [0, 6]], '#ffc73d', INK, 3); g.restore();
    g.restore(); clouds(g, W, H * .5, t, .3);
  },
  pour(t, now, dt) {
    const G = S.pour; if (!G) return; if (G.say) G.say[2] += dt; const was = G.phase, lv = G.level, v = S.pouring ? pourStep(G, dt) : null; poured(v); const top = S.pouring && /top|drop/.test(G.phase); if ($('#drop').hidden === top) { $('#drop').hidden = !top; $('#taps').hidden = top; if (document.activeElement === document.body || $('#pour').contains(document.activeElement)) (top ? $('#drop') : $('.tap')).focus({ preventScroll: true }); } if (G.tap != null && Math.floor(G.level * 14) > Math.floor(lv * 14)) Sound.blip(Math.floor(G.level * 14) - 5);
    if (G.phase === 'end' && was !== 'end') { S.pouring = false; pourCard(G); } drawPour(g, W, H, t, G, S.look);
  },
  game(t, now, dt) {
    const R = ROOMS[S.room], inn = S.room === 'cafe';
    if (now > S.poseEnd || S.path.length) S.pose = 'idle'; if (now > S.moodEnd) S.mood = null; let move = false;
    if (S.path.length) { let d = dt * 4; while (d > 0 && S.path.length) { const n = S.path[0], x = n[0] - S.p[0], y = n[1] - S.p[1], l = Math.hypot(x, y); S.flip = x - y < -.02 ? true : x - y > .02 ? false : S.flip; S.up = x + y < -.05; if (l <= d) { S.p = n; S.path.shift(); d -= l; } else { S.p = [S.p[0] + x / l * d, S.p[1] + y / l * d]; d = 0; } } move = true; if (!S.path.length) { S.up = false; arrive(); } }
    // One fixed view of the whole square. Only screens too narrow for it follow the player.
    const sm = W < 760, [z, mid] = R.view(sm), c = P(...S.p), side = Math.max(0, R.side - W / 2 / z), tx = clamp(c[0], -side, side); S.cam = S.cam != null && !S.calm ? lerp(S.cam, tx, 1 - .03 ** dt) : tx;
    const X = W / 2 - S.cam * z, Y = H / 2 - mid * z, night = S.dusk ? SKY.dusk.night : 0; S.view = { x: X, y: Y, z }; if (inn) { g.fillStyle = vg(g, 0, H, '#1d4a5c', '#14283f'); g.fillRect(0, 0, W, H); glow(g, X, Y + 150 * z, 760 * z, '#ffb968', .3); } else sea(g, W, H, t, S.dusk ? SKY.dusk : SKY.day);
    placeSpots(S.view); if (S.used && now > S.usedEnd) { S.used = null; $('#toast').hidden = true; }
    let hot = null, tag = false; for (const s of R.spots) { const e = spotEl[s.id], f = e.matches(':focus-visible'), on = !S.aim && e.matches(':hover') || f || S.goal === s || S.used === s.id; if (on) hot = s.id; if (on && s.id === 'brew') tag = true; if (f) S.ring = s; else if (S.ring === s) S.ring = null; const to = on ? s.gentle ? .4 : 1 : 0; OPEN[s.id] = S.calm ? to : lerp(OPEN[s.id] || 0, to, 1 - .0009 ** dt); }
    { const b = $('#game-tag'), q = tag && !$('#panel').open && spotPx('brew'); b.hidden = !q; if (q) { b.style.left = clamp(q[0], 90, W - 90) + 'px'; b.style.top = Math.max(70, q[1] - 8) + 'px'; } }
    if (hot !== S.hot) { S.hot = hot; if (hot) Sound.blip(7); }
    if (S.ping && now - S.ping[2] < 700) { S.pk = (now - S.ping[2]) / 700; } else S.pk = 1;
    const ping = S.pk < 1 ? [{ d: 0, live: g => at(g, S.ping[0], S.ping[1], 0, g => { g.beginPath(); g.ellipse(0, 0, 8 + S.pk * 22, 4 + S.pk * 11, 0, 0, TAU); g.strokeStyle = `rgba(255,255,255,${1 - S.pk})`; g.lineWidth = 4; g.stroke(); }) }] : [];
    if (S.shot && now > S.shot.at) { // a water balloon: flies in an arc, then splashes
      const k = (now - S.shot.at) / 650, { a, b } = S.shot, A = P(...a, .9), B = P(...b), c = [lerp(A[0], B[0], k), lerp(A[1], B[1], k) - Math.sin(k * Math.PI) * 90]; if (k > 1.7) S.shot = null;
      else ping.push({ d: k < 1 ? 999 : b[0] + b[1], live: g => { if (k < 1) { ell(g, lerp(A[0], B[0], k), lerp(A[1] + 34, B[1], k), 6, 3, SH); ball(g, ...c, 7, '#5cc6e8'); } else { const j = (k - 1) / .7; for (let i = 0; i < 9; i++) { const u = i * .7; ell(g, B[0] + Math.cos(u) * 30 * j, B[1] + Math.sin(u) * 13 * j - Math.sin(j * Math.PI) * 24, 4 * (1 - j), 5 * (1 - j), '#8fe0f5'); } g.beginPath(); g.ellipse(...B, 6 + 24 * j, 3 + 11 * j, 0, 0, TAU); g.strokeStyle = `rgba(255,255,255,${1 - j})`; g.lineWidth = 3; g.stroke(); } } });
    }
    // little dust puffs behind the feet, and trees that fade when you walk behind them
    S.dust = (S.dust || []).filter(d => now - d[2] < 500); if (move && !S.calm && now - (S.dustAt || 0) > 170) { S.dustAt = now; S.dust.push([...S.p, now]); }
    for (const [x, y, at0] of S.dust) { const k = (now - at0) / 500; ping.push({ d: x + y - .1, live: g => at(g, x, y, 0, g => { for (const s of [-1, 1]) ell(g, s * (4 + k * 7), -2 - k * 6, 3 + k * 4, 2.4 + k * 3, `rgba(255,255,255,${.6 * (1 - k)})`); }) }); }
    const pink = R.scene.objs.find(o => o.bloom); if (pink && !S.calm) for (let i = 0; i < 5; i++) { const k = (t * .16 + i / 5) % 1; ping.push({ d: pink.d + .1, live: g => at(g, pink.x, pink.y, 0, g => ell(g, -30 + i * 15 + Math.sin(t * 1.6 + i * 2) * 10 - k * 26, -74 + k * 76, 3.4, 2.2, `rgba(255,214,226,${Math.min(1, 4 * (1 - k))})`)) }); }
    for (const o of plaza.objs) if (!inn && o.sway) { const q = P(o.x, o.y), b = o.d > S.p[0] + S.p[1] && Math.abs(q[0] - c[0]) < 46 && q[1] - c[1] < 120; o.fade = S.calm ? +b : lerp(o.fade || 0, +b, .15); }
    const bub = $('#bubble'); if (now > S.bubEnd) bub.hidden = true; else { const q = P(...S.p); bub.style.left = clamp(X + q[0] * z, 110, W - 110) + 'px'; bub.style.top = Y + (q[1] - 76 - (S.perch ? S.perch.z * Z : 0)) * z + 'px'; }
    scene(R.scene, X, Y, z, t, night, [actor(S.p, g => { if (S.perch) g.translate(0, -S.perch.z * Z); otter(g, S.look, { s: .62, t: move ? now / 1000 : t, pose: move ? 'walk' : S.pose, mood: S.mood, k: (now - S.poseAt) / 600, flip: S.flip, back: S.up && move }); }), ...ping]);
    if (!inn) boat(X + BOAT[0] * z, Y + BOAT[1] * z, .85 * z, t, { night }); if (!inn) for (let i = 0; i < 2; i++) gull(g, (i * 620 + t * 34) % (W + 200) - 100, H * (.1 + i * .07), t + i, 1.1);
    if (S.ring) for (const [c, w] of [['#123047', 8], ['#fff', 4]]) { g.beginPath(); S.ring.px.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); }
    if (S.used) { const s = SPOTS.find(s => s.id === S.used), b = $('#toast').style, xs = s.px.map(p => p[0]), ys = s.px.map(p => p[1]); b.left = clamp((Math.min(...xs) + Math.max(...xs)) / 2, 90, W - 90) + 'px'; b.top = Math.max(112, Math.min(...ys) - 6) + 'px'; }
  },
};
let boatNow = [0, 0], last = 0, clock = 3;
function frame(now) { const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; if (!S.calm) clock += dt; g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); DRAW[S.screen](clock, now, dt); drawDoll(clock);
  if (S.wipe) { // a round hatch closes on you and opens again on the next screen
    const w = S.wipe, k = (now - w.at) / 420; if (k >= 1 && w.fn) { const f = w.fn; w.fn = null; w.at = now; f(); w.x = W / 2; w.y = H / 2; } const r = Math.hypot(W, H) * (w.fn ? 1 - clamp(k) : clamp((now - w.at) / 420)) ** 1.6; g.beginPath(); g.rect(0, 0, W, H); g.arc(w.x, w.y, Math.max(0, r), 0, TAU, true); g.fillStyle = INK; g.fill(); if (!w.fn && now - w.at > 420) S.wipe = null;
  } requestAnimationFrame(frame); }
(async () => { await Promise.all([document.fonts.load('40px "Bagel Fat One"'), document.fonts.load('800 40px Grandstander')]).catch(() => {}); document.body.classList.toggle('calm', S.calm); { const q = $('#stamp').getContext('2d'); q.translate(126, 258); otter(q, HERO, { s: 2, t: 1, noShadow: true }); } tide(); resize(); go(location.hash.slice(1) || 'menu'); requestAnimationFrame(frame); })();
