'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const S = { screen: 'menu', look: { ...HERO }, name: 'Pim', dusk: false, calm: matchMedia('(prefers-reduced-motion: reduce)').matches, tideOut: false, back: false, pose: 'idle', poseEnd: 0, poseAt: 0, mood: null, moodEnd: 0, bubEnd: 0, tab: 'fur', cardTab: 'body', load: 0, p: [9.6, 14.6], path: [], flip: false, up: false, goal: null, cam: null };
const REDUCED = () => S.calm;
const cv = $('#stage'), g = cv.getContext('2d'); let W, H, D;
const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const plaza = makePlaza(), cabin = makeCabin();

const FOLK = [
  { id: 'marrow', name: 'Marrow, harbour keeper', verb: 'Talk to Marrow', at: [12.6, 13.9], look: { fur: '#8794a8', hairc: '#f4efe4', hair: null, head: 'captain-cap', body: 'sea-jumper', neck: 'blue-scarf', bg: 'the-bay' }, say: ['There you are. The Tide Clock has lost a cog, and without it nobody knows when the sea will go out. Have a look around the fountain, would you?', 'Every path out of this square goes somewhere. West for the woods, north for the hills, east for the beach. Your own front door is over the bridge.'] },
  { id: 'tansy', name: 'Tansy, café cook', verb: 'Talk to Tansy', at: [5.5, 10.6], look: { fur: '#f0a3bd', hairc: '#5b3a3a', hair: 'buns', head: null, body: 'caf-apron', face: 'rosy-cheeks', bg: 'beach-hut' }, say: ['The café opens soon. Until then I am testing kelp buns on anyone who stands still.', 'Too salty? You can say. I have nine more.'] },
  { id: 'brindle', name: 'Odd Brindle, fruit seller', verb: 'Talk to Odd Brindle', at: [16.2, 9.1], look: { fur: '#e0a45e', hairc: '#e2603f', hair: 'curls', body: 'striped-jumper', face: 'round-glasses', bg: 'meadow' }, say: ['Half of this washed in this morning. The other half I grew. I no longer know which is which.', 'Lovely whiskers you have. Very awake.'] },
  { id: 'juno', name: 'Juno', verb: 'Say hello to Juno', at: [8.1, 7], look: { fur: '#6fb36c', hairc: '#8a62c9', hair: 'bob', head: 'flower-crown', body: 'spotty-dress', bg: 'sunset' }, say: ['I counted the lighthouse stripes again. Seven. It was seven yesterday too, but you have to check.', 'Race you round the fountain. Later. My feet are wet.'] },
];
const soon = (id, name, at, go) => ({ id, name, at, go, soon: 1 });
// Ways out of the plaza. Their signs stay on screen, pinned to the edge the path leaves by.
const way = (id, name, at, go) => ({ id, name, at, go, soon: 1, exit: 1 });
const SPOTS = [...FOLK.map(f => ({ ...f, at: [...f.at, 1.95], go: [f.at[0] - .9, f.at[1] + .7] })), soon('grind', 'The Daily Grind', [4.5, 11.1, 2.1], [5.1, 11.6]), soon('pixel', 'Pixel Palace', [11.7, 4.3, 1.9], [11.7, 5]), soon('style', 'Style Street', [7.6, 4, 2], [7.5, 4.8]), soon('ferry', 'Ferry office', [3.7, 7, 2], [4.5, 7.3]),
  way('woods', 'Whispering Woods', [-1.6, 15.6, 1.6], [1.2, 15.6]), way('star', 'Starport 9', [19, -1.6, 1.6], [19, 1.2]), way('cove', 'Coral Cove', [22.6, 10.4, 1.6], [20.2, 10.4]), way('mine', 'My Little Home', [10.4, 23.4, 1.2], [10.4, 20.2]),
  { id: 'clock', verb: 'Look at the Tide Clock', at: [10.3, 10.3, 3.4], go: [10.3, 12.9], name: 'The Tide Clock', say: ['The basin is the clock. When the water sits high, the sea is in. When it drops, the Lowtide Flats rise past the pier and you can walk out to them.'] }, { id: 'board', verb: 'Read the notice board', at: [14.2, 5.5, 2.3], go: [14, 6.3], name: 'Notice board', say: ['Lost: one brass cog, slightly bent. Found: eleven left boots. Wanted: someone who knows what Brindle is selling.'] }];
const snail = { p: [8.6, 14.9], flip: false };

// ---------- navigation between screens ----------
function go(id) {
  if (!document.getElementById(id)?.classList.contains('screen')) id = 'menu';
  const moved = S.screen !== id; S.screen = id; $$('.screen').forEach(s => s.classList.toggle('on', s.id === id)); $$('#review [data-go]').forEach(b => b.dataset.go === id ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  if (location.hash !== '#' + id) history.replaceState(null, '', '#' + id);
  if ($('#panel').open) $('#panel').close(); $('#talk').hidden = true; $('.dock').hidden = false; S.pose = 'idle'; S.back = false; S.mood = null; S.aim = false; $('#bubble').hidden = true; closePops(); $$('.pin').forEach(p => p.setAttribute('aria-pressed', false));
  if (id === 'loading') { S.load = 0; S.tip = -1; } if (id === 'create') drawLook(); if (id === 'auth' && !S.auth) auth('login'); if (id === 'game') { S.cam = null; face($('#face'), S.look, 1.5); } if (id === 'map') { $('#place').hidden = true; layoutMap(); tide(); }
  resize(); if (moved) { const el = document.getElementById(id); document.title = `${el.getAttribute('aria-label')} - Tidewick design prototype`; el.focus({ preventScroll: true }); }
}
const closePops = () => { $$('.pop').forEach(o => o.hidden = true); $$('[data-pop]').forEach(b => b.setAttribute('aria-expanded', false)); };
const endTalk = () => { $('#talk').hidden = true; $('.dock').hidden = false; spotEl[S.from]?.focus({ preventScroll: true }); };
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
  if (!sh.children.length) {
    sh.innerHTML = Object.values(REGIONS).map(([n, x, y]) => `<div class="region" data-x="${x}" data-y="${y}">${n}</div>`).join('') + PLACES.map(p => `<button class="pin${p.sample ? ' sample' : ''}" data-place="${p.id}" data-x="${p.x}" data-y="${p.y + 14}" aria-pressed="false">${p.name}<small>${p.sample ? 'You are here' : 'Coming soon'}</small></button>`).join('');
  }
  for (const e of sh.children) { e.style.left = e.dataset.x * s + 'px'; e.style.top = e.dataset.y * s + 'px'; }
  const sc = $('.scroller'); sc.scrollLeft = 760 * s - innerWidth / 2; sc.scrollTop = 520 * s - innerHeight / 2;
}
function tide() { $('#tide-btn').textContent = S.tideOut ? 'Show high tide' : 'Show low tide'; $('#tide-line').textContent = S.tideOut ? 'Low tide: you can walk out to the flats' : 'Pick a place to see the way there'; const f = $('[data-place=flats]'); if (f) f.hidden = !S.tideOut; if (!S.tideOut && S.dest === 'flats') closePlace(); }
function closePlace() { $('#place').hidden = true; S.dest = null; $$('.pin').forEach(b => b.setAttribute('aria-pressed', false)); }
function showPlace(id) {
  const p = spot(id), box = $('#place'), way = trip(id).map(i => spot(i).name); S.dest = id; $$('.pin').forEach(b => b.setAttribute('aria-pressed', b.dataset.place === id)); box.hidden = false; if (innerWidth < 760) $('.scroller').scrollTo({ left: p.x * M.s - innerWidth / 2, top: p.y * M.s - innerHeight * .36 });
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
  // k is null for your own card, or a neighbour
  card: ['', k => `<div class="card-l"><canvas id="doll" width="600" height="720" role="img" aria-label="${k ? esc(k.name) : 'Your character'}"></canvas>${k ? '' : '<dl><div><dt>Coins</dt><dd>340</dd></div><div><dt>Stamps</dt><dd>3 of 5</dd></div><div><dt>Days here</dt><dd>12</dd></div></dl>'}</div><div class="card-r">${k ? `<h3>Says</h3><p>${esc(k.say[0])}</p><h3>Wearing</h3><p>${['body', 'head', 'face', 'neck'].map(s => ITEMS[k.look[s]]?.name).filter(Boolean).join(', ')}</p>` : '<div class="tabs" id="card-tabs" role="group" aria-label="Your things"></div><div id="card-items" class="look-body"></div>'}</div>`],
  quests: ['Journal', () => '<h3>The clock runs slow</h3><p>Marrow needs the Tide Clock working before the next low tide.</p><ul class="steps"><li class="done">Ask Marrow about the Tide Clock</li><li>Look for the missing cog near the fountain</li><li>Bring the cog back to Marrow</li></ul><h3>Today in the plaza</h3><ul class="steps"><li>Say hello to three neighbours</li><li>Find something that washed in last night</li></ul>'],
};
function panel(k, who = null) {
  const [t, fn] = PANEL[k], d = $('#panel'); S.cardOf = who; $('#panel-title').textContent = k === 'card' ? who?.name || S.name : t; $('#panel-body').innerHTML = fn(who); d.classList.toggle('card', k === 'card'); d.classList.toggle('npc', !!who); if (!d.open) d.showModal(); if (k === 'card' && !who) cardTab(S.cardTab);
}
function cardTab(k) {
  S.cardTab = k; $('#card-tabs').innerHTML = tabs(CARD_TABS, k, 'cardtab'); const h = $('#card-items'); if (k !== 'stamps') return drawPicker(h, k); h.innerHTML = `<div class="opts">${STAMPS.map(([n, i, got]) => `<div class="opt stamp${got ? '' : ' no'}"><canvas width="168" height="168" data-icon="${i}"></canvas>${n}<small>${got ? 'Earned' : 'Not yet'}</small></div>`).join('')}</div>`; h.querySelectorAll('[data-icon]').forEach(c => icon(c.getContext('2d'), c.dataset.icon));
}
function drawDoll(t) { const c = $('#doll'); if (!c || !$('#panel').open) return; const q = c.getContext('2d'), k = S.cardOf ? S.cardOf.look : S.look; q.setTransform(1, 0, 0, 1, 0, 0); cardScene(q, k.bg, 600, 720); q.translate(300, 655); otter(q, k, { s: 4.5, t }); }

// ---------- in-game ----------
$('#spots').innerHTML = SPOTS.map(s => `<button class="spot${s.exit ? ' exit' : ''}" data-spot="${s.id}"><span>${s.exit ? '<i aria-hidden="true"></i>' : ''}${s.verb || s.name}${s.soon ? '<small>Coming soon</small>' : ''}</span></button>`).join('');
const spotEl = Object.fromEntries($$('.spot').map(e => [e.dataset.spot, e]));
const walkTo = (p, goal = null) => { S.path = route(plaza.walk, S.p, p); S.goal = goal; $('#talk').hidden = true; $('.dock').hidden = false; if (!S.path.length) arrive(); };
function arrive() { const s = S.goal; S.goal = null; if (!s) return; S.from = s.id; s.soon ? say({ name: s.name, place: s.exit && s.id, say: [s.exit ? `This is the way to ${s.name}. It is coming soon, so the path stops here for now.` : 'Coming soon. The sign is up and the door is locked.'] }, 0) : say(s, 0); }
function say(s, i) {
  S.talk = [s, i]; $('#talk').hidden = false; $('.dock').hidden = true; $('#talk-name').textContent = s.name; $('#talk-text').textContent = s.say[i]; $('#talk-face').hidden = !s.look; if (s.look) face($('#talk-face'), s.look, 1.9, { mood: 'happy' });
  $('#talk-row').innerHTML = (s.say[i + 1] ? '<button class="btn small" id="talk-next">Tell me more</button>' : '') + (s.look ? '<button class="btn small" id="talk-card">See card</button>' : '') + (s.place ? '<button class="btn small" id="talk-map">Show on map</button>' : '') + '<button class="btn small" id="talk-end">Goodbye</button>'; $('#talk-row button').focus({ preventScroll: true }); Sound.blip(i * 3);
}
$('#game').addEventListener('pointerdown', e => { if (!S.view || e.target.id !== 'game' && e.target.id !== 'spots') return; const c = S.view, x = (e.clientX - c.x) / c.z, y = (e.clientY - c.y) / c.z, a = x / U, b = y / V, p = [(a + b) / 2, (b - a) / 2], me = P(...S.p); closePops(); if (S.aim) return toss(p); if (Math.abs(x - me[0]) < 20 && y < me[1] && y > me[1] - 66) return panel('card'); S.ping = [...p, performance.now()]; walkTo(p); });

// ---------- events ----------
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset; Sound.blip();
  if (d.go) go(d.go); else if (d.auth) { const inForm = b.closest('form'); auth(d.auth); if (inForm) $('#auth-form input').focus(); if (S.screen !== 'auth') go('auth'); } else if (d.panel) panel(d.panel);
  else if (d.toggle) { Sound[d.toggle] = !Sound[d.toggle]; b.setAttribute('aria-pressed', Sound[d.toggle]); Sound.apply(); }
  else if (d.tab) { S.tab = d.tab; drawLook(); $(`[data-tab=${d.tab}]`).focus(); } else if (d.cardtab) { cardTab(d.cardtab); $(`[data-cardtab=${d.cardtab}]`).focus(); } else if (d.slot) wear(b);
  else if (d.pop) { const o = $('#' + d.pop), open = o.hidden; closePops(); o.hidden = !open; b.setAttribute('aria-expanded', open); if (open && d.pop === 'emotes') $$('#emotes canvas').forEach(c => face(c, S.look, 2.35, { mood: c.dataset.face })); }
  else if (d.place) showPlace(d.place); else if (d.spot) { const s = SPOTS.find(s => s.id === d.spot); walkTo(s.go, s); } else if (d.act) { act(d.act, 3); closePops(); $('[data-pop=actions]').focus(); } else if (d.mood) { feel(d.mood); bubble('', d.mood); closePops(); $('[data-pop=emotes]').focus(); }
  else ({ turn: () => S.back = !S.back, try: tryNext, shuffle, 'tide-btn': () => { S.tideOut = !S.tideOut; tide(); }, 'place-x': () => { const p = $('.pin[aria-pressed=true]'); closePlace(); p?.focus(); }, 'panel-close': () => $('#panel').close(), throw: () => { if (!e.detail) return toss([S.p[0] + (S.flip ? -2 : 2), S.p[1] + (S.flip ? 2 : -2)]); S.aim = !S.aim; $('#game').classList.toggle('aim', S.aim); b.setAttribute('aria-pressed', S.aim); closePops(); }, 'talk-card': () => panel('card', S.talk[0]), 'talk-map': () => { const k = S.talk[0].place; go('map'); showPlace(k); }, 'talk-next': () => say(S.talk[0], S.talk[1] + 1), 'talk-end': endTalk })[b.id]?.();
});
addEventListener('keydown', e => { if (e.key !== 'Escape' || $('#panel').open) return; if (!$('#talk').hidden) endTalk(); else { const b = $('[data-pop][aria-expanded=true]'); closePops(); b?.focus(); if (S.aim) $('#throw').click(); if (S.screen === 'map') $('#place-x')?.click(); } });
document.addEventListener('input', e => { const d = e.target.dataset, v = e.target; if (v.id === 'name') { S.name = v.value.trim() || 'Pim'; $$('.pname').forEach(n => n.textContent = S.name); } if (d.vol) { Sound.vol[d.vol] = +v.value; Sound.apply(); } if (d.snd) { Sound[d.snd] = v.checked; $$(`[data-toggle=${d.snd}]`).forEach(b => b.setAttribute('aria-pressed', v.checked)); Sound.apply(); } if (d.opt) { S[d.opt] = v.checked; document.body.classList.toggle('calm', S.calm); document.documentElement.style.setProperty('--u', S.big ? 1.18 : 1); } });
$('#chat').onsubmit = e => { e.preventDefault(); const i = $('#chat input'), v = i.value.trim(); if (v) bubble(v); i.value = ''; };
$('#emotes').innerHTML = Object.entries(MOODS).map(([k, n]) => `<button data-mood="${k}"><canvas width="168" height="168" data-face="${k}"></canvas>${n}</button>`).join(''); $('#actions').innerHTML = Object.entries(ACTIONS).map(([k, n]) => `<button data-act="${k}">${n}</button>`).join('');
addEventListener('hashchange', () => go(location.hash.slice(1))); addEventListener('resize', () => { resize(); if (S.screen === 'map') layoutMap(); });
function resize() { D = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * D; cv.height = H * D; }

// ---------- drawing each screen ----------
const scene = (s, x, y, z, t, night, actors) => { s.env.night = night; s.env.tide = S.tideOut ? 0 : 1; s.bake(Math.min(z * D, 3)); g.save(); g.translate(x, y); g.scale(z, z); s.render(g, t, actors); g.restore(); };
const actor = (p, fn) => ({ x: p[0], y: p[1], d: p[0] + p[1], live: (g, t) => at(g, p[0], p[1], 0, g => fn(g, t)) });
const folk = () => FOLK.map((f, i) => actor(f.at, (g, t) => otter(g, f.look, { s: .62, t: t + i * 1.7, seed: i, flip: f.at[0] > 12, pose: S.talk?.[0].id === f.id && !$('#talk').hidden ? 'wave' : 'idle' })));
const boat = (x, y, s, t, E, flip) => { g.save(); g.translate(x, y); if (flip) g.scale(-1, 1); ferry(g, t, s, E); g.restore(); };
const DRAW = {
  menu(t, now) {
    const sm = W < 760, z = sm ? Math.max(.5, W / 1000) : Math.min(W / 1700, H / 1180), x = sm ? W / 2 : W * .655, y = sm ? H * .47 : H * .5 - 262 * z + Math.sin(t * .25) * 4; sea(g, W, H, t, SKY.dusk, 1); clouds(g, W, H, t, .75);
    const a = t * .06, bx = x + Math.cos(a) * 840 * z, by = y + 340 * z + Math.sin(a) * 430 * z; const sb = () => { g.save(); g.translate(bx, by); sailboat(g, t, '#ff8a7a', 1.1 * z); g.restore(); };
    if (Math.sin(a) < 0) sb();
    const q = [[14, 11.7], [8, 12.6], [12.8, 8.2]].map((p, i) => actor(p, (g, t) => otter(g, [S.look, FOLK[2].look, FOLK[3].look][i], { s: .62, t: t + i, pose: i === 1 ? 'dance' : 'wave' })));
    boatNow = [x + P(13.6, 24)[0] * z, y + P(13.6, 24)[1] * z + 30 * z]; scene(plaza, x, y, z, t, SKY.dusk.night, [...folk().slice(0, 2), ...q]); boat(...boatNow, 1.15 * z, t, { night: 1 }); if (Math.sin(a) >= 0) sb();
    for (let i = 0; i < 4; i++) gull(g, (i * 260 + t * 26) % (W + 200) - 100, H * (.14 + i * .05) + Math.sin(t + i) * 10, t + i, .8);
  },
  loading(t, now, dt) {
    S.load = Math.min(100, S.load + dt * 15 * (1 + .6 * Math.sin(now / 400))); const n = S.load | 0, z = Math.max(.6, Math.min(W / 1400, H / 1020)); sea(g, W, H, t, SKY.dusk, 1); clouds(g, W, H, t, .7); scene(plaza, W * (W < 760 ? .5 : .56), W < 760 ? H * .42 : 365 * z, z, t, SKY.dusk.night, folk());
    const TIPS = ['Click your character to open your card and change clothes.', 'The fountain in the plaza is a clock. When its water drops, the flats open.', 'Neighbours remember what you tell them. Brindle remembers it slightly wrong.', 'Every path out of the plaza leads somewhere. Follow one to its end.'], k = Math.floor(n / 26) % 4; if (k !== S.tip) { S.tip = k; $('#tip').textContent = TIPS[k]; }
    const top = H * .79, x0 = W * .1, x1 = W * .9, bx = lerp(x0, x1, n / 100), wy = (x, i) => top + i * 20 + Math.sin(x * .012 + t * (1.2 - i * .3) + i * 2) * 8;
    const wave = (i, c) => { g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 20; x += 20) g.lineTo(x, wy(x, i)); g.lineTo(W, H); g.closePath(); g.fillStyle = c; g.fill(); };
    wave(0, '#58b7c6'); g.setLineDash([2, 16]); g.lineCap = 'round'; g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); for (let x = x0; x <= bx; x += 8) g.lineTo(x, wy(x, 0) + 9); g.stroke(); g.setLineDash([]);
    g.save(); g.translate(x1 + 10, wy(x1, 0) + 6); rr(g, -12, -50, 24, 54, 5, hg(g, -12, 12, '#fff8ea', '#c9b9d6')); rr(g, -12, -36, 24, 13, 0, '#e9574f'); rr(g, -8, -68, 16, 18, 3, n > 98 ? '#fff0a8' : '#7c89b8'); poly(g, [[-13, -68], [0, -84], [13, -68]], '#2f8f9d'); if (n > 98) glow(g, 0, -60, 130, '#ffd25e', .9); g.restore();
    g.save(); g.translate(bx - 26, wy(bx, 0) + 5); sailboat(g, t, '#ff8a7a', 1.15); g.restore(); wave(1, '#2f8fae'); wave(2, '#1b6a8c'); const b = $('#bar'), v = n > 99 ? 'Nearly ashore' : n + '%'; if (b.textContent !== v) { b.textContent = v; b.setAttribute('aria-valuenow', n); }
    if (S.load >= 100) { S.hold = (S.hold || 0) + dt; if (S.hold > 1.1) { S.hold = 0; go('game'); } } else S.hold = 0;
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
    if (M.z !== z) { M.z = z; M.c = document.createElement('canvas'); M.c.width = 1600 * z; M.c.height = 1000 * z; const q = M.c.getContext('2d'); q.scale(z, z); paintMap(q); }
    g.save(); g.translate(r.left, r.top); g.scale(M.s, M.s); for (const o of [ISLE, ISLET]) { g.save(); g.translate(...o.at); foam(g, o.pts, t); g.restore(); }
    const k = M.k = lerp(M.k ?? 0, S.tideOut ? 1 : 0, S.calm ? 1 : .05);
    if (k > .02) { g.globalAlpha = k; for (const [rx, ry, w, c] of [[132, 52, 34, 'rgba(255,255,255,.5)'], [120, 44, 26, '#e8c184'], [108, 36, 16, '#f8dfa6']]) { ell(g, 860, 884, rx, ry, c); line(g, [[835, 700], [858, 870]], c, w); } for (const [x, y, c] of [[790, 880, '#ff9a86'], [925, 890, '#b39ae6'], [905, 866, '#fff']]) ell(g, x, y, 7, 5, c); g.globalAlpha = 1; }
    g.drawImage(M.c, 0, 0, 1600, 1000); mapLive(g, t); if (k > .02) { g.globalAlpha = k; curve(g, ROADS.at(-1)); g.strokeStyle = '#fff2d6'; g.lineWidth = 11; g.lineCap = 'round'; g.stroke(); g.globalAlpha = 1; }
    if (S.dest) { const w = trip(S.dest); for (let i = 1; i < w.length; i++) { const road = ROADS.find(r => r.includes(w[i]) && r.includes(w[i - 1])), fwd = road[0] === w[i - 1]; curve(g, road); g.lineCap = 'round'; g.strokeStyle = '#fff'; g.lineWidth = 15; g.stroke(); g.setLineDash([2, 17]); g.lineDashOffset = S.calm ? 0 : t * (fwd ? -26 : 26); g.strokeStyle = '#d8433f'; g.lineWidth = 10; g.stroke(); g.setLineDash([]); g.lineDashOffset = 0; } }
    g.save(); g.translate(815, 582); otter(g, S.look, { s: .62, t, pose: 'wave' }); g.restore(); g.restore(); clouds(g, W, H * .5, t, .3);
  },
  game(t, now, dt) {
    if (now > S.poseEnd || S.path.length) S.pose = 'idle'; if (now > S.moodEnd) S.mood = null; let move = false;
    if (S.path.length) { let d = dt * 3.4; while (d > 0 && S.path.length) { const n = S.path[0], x = n[0] - S.p[0], y = n[1] - S.p[1], l = Math.hypot(x, y); S.flip = x - y < -.02 ? true : x - y > .02 ? false : S.flip; S.up = x + y < -.05; if (l <= d) { S.p = n; S.path.shift(); d -= l; } else { S.p = [S.p[0] + x / l * d, S.p[1] + y / l * d]; d = 0; } } move = true; if (!S.path.length) { S.up = false; arrive(); } }
    const sx = S.p[0] - snail.p[0], sy = S.p[1] - snail.p[1], sl = Math.hypot(sx, sy), sw = sl > 1.2; if (sw) { const v = Math.min(dt * 2.7, sl - 1.1); snail.p = [snail.p[0] + sx / sl * v, snail.p[1] + sy / sl * v]; snail.flip = sx - sy < 0; }
    const z = W < 760 ? 1.15 : Math.max(1.35, Math.min(W / 950, H / 590)), c = P(...S.p), tx = clamp(c[0], -Math.max(0, 800 - W / 2 / z), Math.max(0, 800 - W / 2 / z)), ty = clamp(c[1] - 40, H / 2 / z - 190, 860 - H / 2 / z); S.cam = S.cam && !S.calm ? [lerp(S.cam[0], tx, 1 - .03 ** dt), lerp(S.cam[1], ty, 1 - .03 ** dt)] : [tx, ty];
    const X = W / 2 - S.cam[0] * z, Y = H / 2 - S.cam[1] * z, night = S.dusk ? SKY.dusk.night : 0; S.view = { x: X, y: Y, z }; sea(g, W, H, t, S.dusk ? SKY.dusk : SKY.day); const b = P(13.6, 24), E = { night }; 
    if (S.ping && now - S.ping[2] < 700) { S.pk = (now - S.ping[2]) / 700; } else S.pk = 1;
    const ping = S.pk < 1 ? [{ d: 0, live: g => at(g, S.ping[0], S.ping[1], 0, g => { g.beginPath(); g.ellipse(0, 0, 8 + S.pk * 22, 4 + S.pk * 11, 0, 0, TAU); g.strokeStyle = `rgba(255,255,255,${1 - S.pk})`; g.lineWidth = 4; g.stroke(); }) }] : [];
    if (S.shot && now > S.shot.at) { // a water balloon: flies in an arc, then splashes
      const k = (now - S.shot.at) / 650, { a, b } = S.shot, A = P(...a, .9), B = P(...b), c = [lerp(A[0], B[0], k), lerp(A[1], B[1], k) - Math.sin(k * Math.PI) * 90]; if (k > 1.7) S.shot = null;
      else ping.push({ d: k < 1 ? 999 : b[0] + b[1], live: g => { if (k < 1) { ell(g, lerp(A[0], B[0], k), lerp(A[1] + 34, B[1], k), 6, 3, SH); ball(g, ...c, 7, '#5cc6e8'); } else { const j = (k - 1) / .7; for (let i = 0; i < 9; i++) { const u = i * .7; ell(g, B[0] + Math.cos(u) * 30 * j, B[1] + Math.sin(u) * 13 * j - Math.sin(j * Math.PI) * 24, 4 * (1 - j), 5 * (1 - j), '#8fe0f5'); } g.beginPath(); g.ellipse(...B, 6 + 24 * j, 3 + 11 * j, 0, 0, TAU); g.strokeStyle = `rgba(255,255,255,${1 - j})`; g.lineWidth = 3; g.stroke(); } } });
    }
    const bub = $('#bubble'); if (now > S.bubEnd) bub.hidden = true; else { const q = P(...S.p); bub.style.left = clamp(X + q[0] * z, 110, W - 110) + 'px'; bub.style.top = Y + (q[1] - 76) * z + 'px'; }
    scene(plaza, X, Y, z, t, night, [...folk(), actor(S.p, g => otter(g, S.look, { s: .62, t: move ? now / 1000 : t, pose: move ? 'walk' : S.pose, mood: S.mood, k: (now - S.poseAt) / 600, flip: S.flip, back: S.up && move })), actor(snail.p, g => glowsnail(g, { s: .62, t: now / 1000, walk: sw, flip: snail.flip })), ...ping]);
    boat(X + b[0] * z, Y + b[1] * z + 30 * z, 1.15 * z, t, E); for (let i = 0; i < 3; i++) gull(g, (i * 420 + t * 34) % (W + 200) - 100, H * (.2 + i * .13), t + i, 1.1);
    let best = null, bd = 1.7; for (const s of SPOTS) { const p = P(...s.at), e = spotEl[s.id], ex = X + p[0] * z, ey = Y + p[1] * z, m = W < 760 ? 82 : 100, cx = s.exit ? clamp(ex, m, W - m) : ex, cy = s.exit ? clamp(ey, W < 760 ? 210 : 170, H - (W < 760 ? 215 : 130)) : ey; e.style.left = cx + 'px'; e.style.top = cy + 'px'; if (s.exit) e.style.setProperty('--a', Math.atan2(P(s.at[0], s.at[1])[1] - P(...s.go)[1], P(s.at[0], s.at[1])[0] - P(...s.go)[0]) + 'rad'); const d = Math.hypot(s.go[0] - S.p[0], s.go[1] - S.p[1]); if (d < bd) { bd = d; best = s.id; } } for (const k in spotEl) spotEl[k].classList.toggle('near', k === best && $('#talk').hidden);
  },
};
let boatNow = [0, 0], last = 0, clock = 3;
function frame(now) { const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; if (!S.calm) clock += dt; g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); DRAW[S.screen](clock, now, dt); drawDoll(clock); requestAnimationFrame(frame); }
(async () => { await Promise.all([document.fonts.load('40px "Bagel Fat One"'), document.fonts.load('800 40px Grandstander')]).catch(() => {}); document.body.classList.toggle('calm', S.calm); { const q = $('#stamp').getContext('2d'); q.translate(126, 258); otter(q, HERO, { s: 2, t: 1, noShadow: true }); } tide(); resize(); go(location.hash.slice(1) || 'menu'); requestAnimationFrame(frame); })();
