'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const S = { screen: 'menu', look: { ...HERO }, name: 'Pim', dusk: false, calm: matchMedia('(prefers-reduced-motion: reduce)').matches, tideOut: false, back: false, pose: 'idle', poseEnd: 0, tab: 'skin', load: 0, p: [9.6, 14.6], path: [], flip: false, up: false, goal: null, cam: null };
const REDUCED = () => S.calm;
const cv = $('#stage'), g = cv.getContext('2d'); let W, H, D;
const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const plaza = makePlaza(), cabin = makeCabin(), regions = makeRegions();

const FOLK = [
  { id: 'marrow', name: 'Marrow, harbour keeper', verb: 'Talk to Marrow', at: [12.6, 13.9], look: { skin: '#b39ae6', wick: '#f6f0e4', hair: 'curl', outfit: 'waistcoat', cloth: '#5a6fd6', hat: 'captain', extra: 'none' }, say: ['There you are. The Tide Clock has lost a cog, and without it nobody knows when the low paths open. Your wick will brighten when you are near it.', 'Low tide is when the good paths show. Keep an eye on the basin: when the water drops, go for a walk.'] },
  { id: 'tansy', name: 'Tansy, café cook', verb: 'Talk to Tansy', at: [5.5, 10.6], look: { skin: '#f194a8', wick: '#5b3a5e', hair: 'bob', outfit: 'dungarees', cloth: '#4d9a58', hat: 'none', extra: 'none' }, say: ['The café opens soon. Until then I am testing kelp buns on anyone who stands still.', 'Too salty? You can say. I have nine more.'] },
  { id: 'brindle', name: 'Odd Brindle, fruit seller', verb: 'Talk to Odd Brindle', at: [16.2, 9.1], look: { skin: '#f4d06f', wick: '#57b36a', hair: 'sprout', outfit: 'jumper', cloth: '#e9574f', hat: 'none', extra: 'scarf' }, say: ['Half of this washed in this morning. The other half I grew. I no longer know which is which.', 'Lovely wick you have. Very awake.'] },
  { id: 'juno', name: 'Juno', verb: 'Say hello to Juno', at: [8.1, 7], look: { skin: '#a8cf7c', wick: '#ffcf4a', hair: 'braids', outfit: 'dress', cloth: '#7c4fa3', hat: 'crown', extra: 'none' }, say: ['I counted the lighthouse stripes again. Seven. It was seven yesterday too, but you have to check.', 'Race you round the fountain. Later. My boots are wet.'] },
];
const soon = (id, name, at, go) => ({ id, name, at, go, soon: 1 });
const SPOTS = [...FOLK.map(f => ({ ...f, at: [...f.at, 1.95], go: [f.at[0] - .9, f.at[1] + .7] })), soon('grind', 'The Daily Grind', [4.5, 11.1, 2.1], [5.1, 11.6]), soon('pixel', 'Pixel Palace', [11.7, 4.3, 1.9], [11.7, 5]), soon('style', 'Style Street', [7.6, 4, 2], [7.5, 4.8]), soon('ferry', 'Ferry office', [3.7, 7, 2], [4.5, 7.3]),
  { id: 'clock', verb: 'Look at the Tide Clock', at: [10.3, 10.3, 3.4], go: [10.3, 12.9], name: 'The Tide Clock', say: ['The basin is the clock. When the water sits high, the ferry runs. When it drops, sand paths rise between the isles and you can walk.'] }, { id: 'board', verb: 'Read the notice board', at: [14.2, 5.5, 2.3], go: [14, 6.3], name: 'Notice board', say: ['Lost: one brass cog, slightly bent. Found: eleven left boots. Wanted: someone who knows what Brindle is selling.'] }];
const snail = { p: [8.6, 14.9], flip: false };

// ---------- navigation between screens ----------
function go(id) {
  if (!document.getElementById(id)?.classList.contains('screen')) id = 'menu';
  const moved = S.screen !== id; S.screen = id; $$('.screen').forEach(s => s.classList.toggle('on', s.id === id)); $$('#review [data-go]').forEach(b => b.dataset.go === id ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  if (location.hash !== '#' + id) history.replaceState(null, '', '#' + id);
  if ($('#panel').open) $('#panel').close(); $('#talk').hidden = true; $('.belt').hidden = false; S.pose = 'idle'; S.back = false; closeEmotes(); $$('.pin').forEach(p => p.setAttribute('aria-pressed', false));
  if (id === 'loading') { S.load = 0; S.tip = -1; } if (id === 'create') drawLook(); if (id === 'auth' && !S.auth) auth('login'); if (id === 'game') { S.cam = null; face($('#face'), S.look, 1.5); } if (id === 'map') { $('#place').hidden = true; layoutMap(); tide(); }
  resize(); if (moved) { const el = document.getElementById(id); document.title = `${el.getAttribute('aria-label')} - Tidewick design prototype`; el.focus({ preventScroll: true }); }
}
const closeEmotes = () => { $('#emotes').hidden = true; $('#emote').setAttribute('aria-expanded', false); };
const endTalk = () => { $('#talk').hidden = true; $('.belt').hidden = false; spotEl[S.from]?.focus({ preventScroll: true }); };
function face(c, look, s, full) { const q = c.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, c.width, c.height); q.translate(c.width / 2, full ? c.height - 16 : c.height * .5 + 62 * s); wickling(q, look, { s, t: 1, noShadow: !full }); }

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

// ---------- character creation ----------
const TABS = { skin: 'Body', hair: 'Wick', outfit: 'Outfit', hat: 'Hat', extra: 'Extras' };
const SW = { skin: ['skin', 'Body colour', ['Sea glass', 'Apricot', 'Lilac', 'Honey', 'Sky', 'Rose', 'Pear', 'Clay', 'Pearl', 'Slate']], hair: ['wick', 'Wick colour', ['Ember', 'Lamp', 'Coral', 'Violet', 'Lagoon', 'Plum', 'Chalk', 'Fern']], outfit: ['cloth', 'Cloth colour', ['Buoy red', 'Marigold', 'Teal', 'Cornflower', 'Grape', 'Moss', 'Blush', 'Canvas', 'Navy']] };
function drawLook() {
  $('#look-tabs').innerHTML = Object.entries(TABS).map(([k, v]) => `<button data-tab="${k}" aria-pressed="${k === S.tab}">${v}</button>`).join('');
  const k = S.tab, sw = SW[k] || (k === 'hat' ? SW.outfit : null); let h = '';
  if (sw) h += `<p><b>${sw[1]}</b></p><div class="sw">${LOOKS[sw[0]].map((c, i) => `<button style="background:${c}" data-set="${sw[0]}" data-v="${c}" aria-label="${sw[2][i]}" title="${sw[2][i]}" aria-pressed="${S.look[sw[0]] === c}"></button>`).join('')}</div>`;
  if (k !== 'skin') h += `<div class="opts">${Object.entries(LOOKS[k]).map(([v, n]) => `<button class="opt" data-set="${k}" data-v="${v}" aria-pressed="${S.look[k] === v}"><canvas width="168" height="168"></canvas>${n}</button>`).join('')}</div>`; else h += '<p>Coming soon: fins, freckles and tails.</p>';
  $('#look-body').innerHTML = h; $$('#look-body .opt').forEach(b => { const look = { ...S.look, [k]: b.dataset.v }, q = b.firstChild.getContext('2d'); if (k === 'hair') look.hat = 'none'; q.translate(84, k === 'outfit' || k === 'extra' ? 157 : 190); wickling(q, look, { s: k === 'outfit' || k === 'extra' ? 1.2 : 1.35, t: 1, noShadow: true }); });
}
const pick = a => a[Math.random() * a.length | 0];
function shuffle() { for (const k of ['skin', 'wick', 'cloth']) S.look[k] = pick(LOOKS[k]); for (const k of ['hair', 'outfit', 'hat', 'extra']) S.look[k] = pick(Object.keys(LOOKS[k])); act('dance', 1.6); drawLook(); }
const act = (p, s) => { S.pose = p; S.poseEnd = performance.now() + s * 1000; };

// ---------- world map ----------
let M = { s: 1, x: 0, y: 0 };
function layoutMap() {
  const s = Math.max(.72, Math.min(innerWidth / 1600, innerHeight / 1000)), sh = $('#sheet'); M.s = s; sh.style.width = 1600 * s + 'px'; sh.style.height = 1000 * s + 'px'; sh.style.marginTop = Math.max(0, (innerHeight - 1000 * s) / 2) + 'px';
  if (!sh.children.length) {
    sh.innerHTML = Object.values(REGIONS).map(r => `<div class="region" data-x="${r.at[0]}" data-y="${r.at[1] + (r.at[1] === 490 ? 136 : 172)}">${r.name}</div>`).join('') + PLACES.map(p => `<button class="pin${p.sample ? ' sample' : ''}" data-place="${p.id}" data-x="${p.x}" data-y="${p.y}" aria-pressed="false">${p.name}<small>${p.sample ? 'Design in review' : 'Coming soon'}</small></button>`).join('');
  }
  for (const e of sh.children) { e.style.left = e.dataset.x * s + 'px'; e.style.top = e.dataset.y * s + 'px'; }
  const sc = $('.scroller'); sc.scrollLeft = (1600 * s - innerWidth) / 2; sc.scrollTop = (1000 * s - innerHeight) / 2;
}
function tide() { $('#tide-btn').textContent = S.tideOut ? 'Show high tide' : 'Show low tide'; $('#tide-line').textContent = S.tideOut ? 'Low tide: sand paths join the isles' : 'High tide: travel by ferry'; const f = $('[data-place=flats]'); if (f) f.hidden = !S.tideOut; $('#tide-chip').textContent = S.tideOut ? 'Low tide, paths are open' : 'High tide, ferry is running'; }
function showPlace(id) {
  const p = PLACES.find(p => p.id === id), box = $('#place'); $$('.pin').forEach(b => b.setAttribute('aria-pressed', b.dataset.place === id)); box.hidden = false; box.classList.toggle('up', p.y > 600);
  box.innerHTML = `<h2>${p.name}</h2><p>${p.line}</p><div class="row">${p.sample ? '<button class="btn small" data-go="game">Visit the sample</button>' : '<b>Coming soon</b>'}<button class="btn small" id="place-x">Close</button></div>`;
}

// ---------- panels ----------
const FINDS = [['Spiral shell', 'shell'], ['Gull feather', 'feather'], ['Sea glass', 'glass'], ['Ferry ticket', 'ticket'], ['Kelp bun', 'bun']];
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
  profile: ['Your profile', () => `<canvas class="big-face" width="300" height="380"></canvas><h3>${esc(S.name)}</h3><dl><dt>Wick glow</dt><dd>4</dd><dt>Arrived</dt><dd>On the morning ferry</dd><dt>Places found</dt><dd>1 of 15</dd><dt>Journal finds</dt><dd>5</dd><dt>Badges</dt><dd>First Footprint, Snail Friend</dd></dl><p style="clear:both"><button class="btn small" data-go="create">Change look</button></p>`],
  quests: ['Journal', () => '<h3>The clock runs slow</h3><p>Marrow needs the Tide Clock working before the next low tide.</p><ul class="steps"><li class="done">Ask Marrow about the Tide Clock</li><li>Look for the missing cog near the fountain</li><li>Bring the cog back to Marrow</li></ul><h3>Today in the plaza</h3><ul class="steps"><li>Say hello to three neighbours</li><li>Find something that washed in last night</li></ul>'],
  inventory: ['Satchel', () => `<h3>Hats</h3><p>Pick one to wear it.</p><div class="slots">${Object.entries(LOOKS.hat).slice(0, 5).map(([v, n]) => `<button class="opt" data-wear="${v}" aria-pressed="${S.look.hat === v}"><canvas width="168" height="168"></canvas>${n}</button>`).join('')}</div><h3>Finds</h3><div class="slots">${FINDS.map(([n, k]) => `<div class="opt" style="text-align:center"><canvas width="168" height="168" data-icon="${k}"></canvas>${n}</div>`).join('')}</div>`],
};
function panel(k) {
  const [t, fn] = PANEL[k]; $('#panel-title').textContent = t; $('#panel-body').innerHTML = fn(); const d = $('#panel'); if (!d.open) d.showModal();
  $$('#panel [data-icon]').forEach(c => icon(c.getContext('2d'), c.dataset.icon)); $$('#panel [data-wear]').forEach(b => { const q = b.firstChild.getContext('2d'); q.translate(84, 192); wickling(q, { ...S.look, hat: b.dataset.wear }, { s: 1.3, t: 1, noShadow: true }); }); const f = $('#panel .big-face'); f && face(f, S.look, 2.5, true);
}

// ---------- in-game ----------
$('#spots').innerHTML = SPOTS.map(s => `<button class="spot" data-spot="${s.id}"><span>${s.verb || s.name}${s.soon ? '<small>Coming soon</small>' : ''}</span></button>`).join('');
const spotEl = Object.fromEntries($$('.spot').map(e => [e.dataset.spot, e]));
const walkTo = (p, goal = null) => { S.path = route(plaza.walk, S.p, p); S.goal = goal; $('#talk').hidden = true; $('.belt').hidden = false; if (!S.path.length) arrive(); };
function arrive() { const s = S.goal; S.goal = null; if (!s) return; S.from = s.id; s.soon ? say({ name: s.name, say: ['Coming soon. The sign is up and the door is locked.'] }, 0) : say(s, 0); }
function say(s, i) {
  S.talk = [s, i]; $('#talk').hidden = false; $('.belt').hidden = true; $('#talk-name').textContent = s.name; $('#talk-text').textContent = s.say[i]; $('#talk-face').hidden = !s.look; if (s.look) face($('#talk-face'), s.look, 1.9);
  $('#talk-row').innerHTML = (s.say[i + 1] ? '<button class="btn small" id="talk-next">Tell me more</button>' : '') + '<button class="btn small" id="talk-end">Goodbye</button>'; $('#talk-row button').focus({ preventScroll: true }); Sound.blip(i * 3);
}
$('#game').addEventListener('pointerdown', e => { if (!S.view || e.target.id !== 'game' && e.target.id !== 'spots') return; const c = S.view, x = (e.clientX - c.x) / c.z, y = (e.clientY - c.y) / c.z, a = x / U, b = y / V, p = [(a + b) / 2, (b - a) / 2]; S.ping = [...p, performance.now()]; walkTo(p); });

// ---------- events ----------
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset; Sound.blip();
  if (d.go) go(d.go); else if (d.auth) { const inForm = b.closest('form'); auth(d.auth); if (inForm) $('#auth-form input').focus(); if (S.screen !== 'auth') go('auth'); } else if (d.panel) panel(d.panel);
  else if (d.toggle) { Sound[d.toggle] = !Sound[d.toggle]; b.setAttribute('aria-pressed', Sound[d.toggle]); Sound.apply(); }
  else if (d.tab) { S.tab = d.tab; drawLook(); $(`[data-tab=${d.tab}]`).focus(); } else if (d.set) { S.look[d.set] = d.v; const n = $('#look-body').scrollTop; drawLook(); $('#look-body').scrollTop = n; $(`#look-body [data-set="${d.set}"][data-v="${d.v}"]`).focus(); }
  else if (d.place) showPlace(d.place); else if (d.wear) { S.look.hat = d.wear; face($('#face'), S.look, 1.5); panel('inventory'); $(`[data-wear="${d.wear}"]`).focus(); } else if (d.spot) { const s = SPOTS.find(s => s.id === d.spot); walkTo(s.go, s); } else if (d.emote) { act(d.emote, 2.6); closeEmotes(); $('#emote').focus(); }
  else ({ turn: () => S.back = !S.back, wave: () => { S.back = false; act('wave', 2); }, shuffle, 'tide-btn': () => { S.tideOut = !S.tideOut; tide(); }, 'place-x': () => { $('#place').hidden = true; $('.pin[aria-pressed=true]')?.focus(); }, 'panel-close': () => $('#panel').close(), emote: () => { const o = $('#emotes'); o.hidden = !o.hidden; b.setAttribute('aria-expanded', !o.hidden); }, 'talk-next': () => say(S.talk[0], S.talk[1] + 1), 'talk-end': endTalk })[b.id]?.();
});
addEventListener('keydown', e => { if (e.key !== 'Escape' || $('#panel').open) return; if (!$('#talk').hidden) endTalk(); else if (!$('#emotes').hidden) { closeEmotes(); $('#emote').focus(); } });
document.addEventListener('input', e => { const d = e.target.dataset, v = e.target; if (v.id === 'name') { S.name = v.value.trim() || 'Pim'; $$('.pname').forEach(n => n.textContent = S.name); } if (d.vol) { Sound.vol[d.vol] = +v.value; Sound.apply(); } if (d.snd) { Sound[d.snd] = v.checked; $$(`[data-toggle=${d.snd}]`).forEach(b => b.setAttribute('aria-pressed', v.checked)); Sound.apply(); } if (d.opt) { S[d.opt] = v.checked; document.body.classList.toggle('calm', S.calm); document.documentElement.style.setProperty('--u', S.big ? 1.18 : 1); } });
addEventListener('hashchange', () => go(location.hash.slice(1))); addEventListener('resize', () => { resize(); if (S.screen === 'map') layoutMap(); });
function resize() { D = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * D; cv.height = H * D; }

// ---------- drawing each screen ----------
const scene = (s, x, y, z, t, night, actors) => { s.env.night = night; s.env.tide = S.tideOut ? 0 : 1; s.bake(Math.min(z * D, 3)); g.save(); g.translate(x, y); g.scale(z, z); s.render(g, t, actors); g.restore(); };
const actor = (p, fn) => ({ x: p[0], y: p[1], d: p[0] + p[1], live: (g, t) => at(g, p[0], p[1], 0, g => fn(g, t)) });
const folk = () => FOLK.map((f, i) => actor(f.at, (g, t) => wickling(g, f.look, { s: .62, t: t + i * 1.7, seed: i, flip: f.at[0] > 12, pose: S.talk?.[0].id === f.id && !$('#talk').hidden ? 'wave' : 'idle' })));
const boat = (x, y, s, t, E, flip) => { g.save(); g.translate(x, y); if (flip) g.scale(-1, 1); ferry(g, t, s, E); g.restore(); };
const DRAW = {
  menu(t, now) {
    const sm = W < 760, z = sm ? Math.max(.5, W / 1000) : Math.min(W / 1700, H / 1180), x = sm ? W / 2 : W * .655, y = sm ? H * .47 : H * .5 - 262 * z + Math.sin(t * .25) * 4; sea(g, W, H, t, SKY.dusk, 1); clouds(g, W, H, t, .75);
    const a = t * .06, bx = x + Math.cos(a) * 840 * z, by = y + 340 * z + Math.sin(a) * 430 * z; const sb = () => { g.save(); g.translate(bx, by); sailboat(g, t, '#ff8a7a', 1.1 * z); g.restore(); };
    if (Math.sin(a) < 0) sb();
    const q = [[14, 11.7], [8, 12.6], [12.8, 8.2]].map((p, i) => actor(p, (g, t) => wickling(g, [S.look, FOLK[2].look, FOLK[3].look][i], { s: .62, t: t + i, pose: i === 1 ? 'dance' : 'wave' })));
    boatNow = [x + P(13.6, 24)[0] * z, y + P(13.6, 24)[1] * z + 30 * z]; scene(plaza, x, y, z, t, SKY.dusk.night, [...folk().slice(0, 3), ...q]); boat(...boatNow, 1.15 * z, t, { night: 1 }); if (Math.sin(a) >= 0) sb();
    for (let i = 0; i < 4; i++) gull(g, (i * 260 + t * 26) % (W + 200) - 100, H * (.14 + i * .05) + Math.sin(t + i) * 10, t + i, .8);
  },
  loading(t, now, dt) {
    S.load = Math.min(100, S.load + dt * 15 * (1 + .6 * Math.sin(now / 400))); const n = S.load | 0, z = Math.max(.6, Math.min(W / 1400, H / 1020)); sea(g, W, H, t, SKY.dusk, 1); clouds(g, W, H, t, .7); scene(plaza, W * (W < 760 ? .5 : .56), W < 760 ? H * .42 : 365 * z, z, t, SKY.dusk.night, folk());
    const TIPS = ['Your wick glows brighter when a secret is close. Slow down and look around.', 'The fountain in the plaza is a clock. When its water drops, the sand paths open.', 'Neighbours remember what you tell them. Brindle remembers it slightly wrong.', 'Every hat in Tidewick has a hole for your wick. The tailors insist.'], k = Math.floor(n / 26) % 4; if (k !== S.tip) { S.tip = k; $('#tip').textContent = TIPS[k]; }
    const top = H * .79, x0 = W * .1, x1 = W * .9, bx = lerp(x0, x1, n / 100), wy = (x, i) => top + i * 20 + Math.sin(x * .012 + t * (1.2 - i * .3) + i * 2) * 8;
    const wave = (i, c) => { g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 20; x += 20) g.lineTo(x, wy(x, i)); g.lineTo(W, H); g.closePath(); g.fillStyle = c; g.fill(); };
    wave(0, '#58b7c6'); g.setLineDash([2, 16]); g.lineCap = 'round'; g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); for (let x = x0; x <= bx; x += 8) g.lineTo(x, wy(x, 0) + 9); g.stroke(); g.setLineDash([]);
    g.save(); g.translate(x1 + 10, wy(x1, 0) + 6); g.scale(1, 1); rr(g, -12, -50, 24, 54, 5, hg(g, -12, 12, '#fff8ea', '#c9b9d6')); rr(g, -12, -36, 24, 13, 0, '#e9574f'); rr(g, -8, -68, 16, 18, 3, n > 98 ? '#fff0a8' : '#7c89b8'); poly(g, [[-13, -68], [0, -84], [13, -68]], '#2f8f9d'); if (n > 98) glow(g, 0, -60, 130, '#ffd25e', .9); g.restore();
    g.save(); g.translate(bx - 26, wy(bx, 0) + 5); sailboat(g, t, '#ff8a7a', 1.15); g.restore(); wave(1, '#2f8fae'); wave(2, '#1b6a8c'); const b = $('#bar'), v = n > 99 ? 'Nearly ashore' : n + '%'; if (b.textContent !== v) { b.textContent = v; b.setAttribute('aria-valuenow', n); }
    if (S.load >= 100) { S.hold = (S.hold || 0) + dt; if (S.hold > 1.1) { S.hold = 0; go('game'); } } else S.hold = 0;
  },
  auth(t) {
    sea(g, W, H, t, SKY.day, 1); clouds(g, W, H, t, .95); const z = Math.min(W / 900, H / 560, 2.6) * (W < 760 ? .7 : 1), x = W < 760 ? W * .5 : W * .25, y = W < 760 ? H * .3 : H * .58;
    for (let i = 0; i < 4; i++) { const k = (t * .25 + i / 4) % 1; g.beginPath(); g.ellipse(x + 10 * z, y + 26 * z, (70 + k * 90) * z, (34 + k * 44) * z, 0, 0, TAU); g.strokeStyle = `rgba(255,255,255,${.5 * (1 - k)})`; g.lineWidth = 4 * (1 - k) * z; g.stroke(); }
    boat(x, y, z * 1.35, t, {}); g.save(); g.translate(x - 46 * z, y - 11 * z + Math.sin(t * 1.3) * 4 * z); wickling(g, S.look, { s: .84 * z, t, pose: 'wave' }); g.restore(); g.save(); g.translate(W * .08, H * .36); sailboat(g, t + 2, '#ffcf4a', .8); g.restore(); for (let i = 0; i < 5; i++) gull(g, (i * 190 + t * 30) % (W + 160) - 80, H * (.16 + (i % 3) * .07) + Math.sin(t + i) * 12, t + i);
  },
  create(t, now) {
    const sm = W < 760, k = g.createLinearGradient(0, 0, 0, H); k.addColorStop(0, '#2a5f7d'); k.addColorStop(1, '#173a5a'); g.fillStyle = k; g.fillRect(0, 0, W, H); const z = sm ? W / 330 : Math.min((W - 470) / 330, H / 335), x = sm ? W / 2 : (W - 530) / 2 + 10, y = sm ? H * .14 : H * .5 - 32 * z; glow(g, x, y + 50 * z, 330 * z, '#ffcf7a', .25);
    scene(cabin, x, y, z, t, 0, [actor([3.35, 3.35], g => wickling(g, S.look, { s: .95, t, pose: now < S.poseEnd ? S.pose : 'idle', back: S.back }))]);
  },
  map(t) {
    const sc = $('.scroller'), r = $('#sheet').getBoundingClientRect(); sea(g, W, H, t, SKY.day); g.save(); g.translate(r.left, r.top); g.scale(M.s, M.s); M.k = lerp(M.k ?? 0, S.tideOut ? 1 : 0, S.calm ? 1 : .05); const k = M.k;
    for (const [a, b, mx, my] of ROUTES) { const A = REGIONS[a].at, B = REGIONS[b].at, p = () => { g.beginPath(); g.moveTo(...A); g.quadraticCurveTo(mx, my, ...B); }; g.lineCap = 'round'; if (k > .02) { for (const [w, c] of [[62, 'rgba(255,255,255,.45)'], [48, '#e8c184'], [34, '#f8dfa6']]) { p(); g.globalAlpha = k; g.strokeStyle = c; g.lineWidth = w * (.5 + k * .5); g.stroke(); } } g.globalAlpha = a === 'heart' ? 1 - k : 0; p(); g.setLineDash([1, 17]); g.strokeStyle = '#fff'; g.lineWidth = 6; g.stroke(); g.setLineDash([]); g.globalAlpha = 1; }
    if (k > .02) { g.globalAlpha = k; for (const [rx, ry, c] of [[138, 62, 'rgba(255,255,255,.5)'], [126, 54, '#e8c184'], [112, 45, '#f8dfa6']]) ell(g, 785, 800, rx * (.7 + .3 * k), ry * (.7 + .3 * k), c); for (const [x, y, c] of [[720, 790, '#ff9a86'], [850, 805, '#b39ae6'], [815, 775, '#fff']]) { ell(g, x, y, 7, 5, c); } g.globalAlpha = 1; }
    for (const [id, s] of Object.entries(regions).sort((a, b) => REGIONS[a[0]].at[1] - REGIONS[b[0]].at[1])) scene(s, ...REGIONS[id].at, .88, t, 0);
    plaza.env.night = 0; scene(plaza, 800, 335, .37, t, 0); for (const [i, s, c] of [[0, .9, '#ff8a7a'], [1, .8, '#ffcf4a'], [2, .85, '#b39ae6']]) { const a = t * .05 + i * 2.1; g.save(); g.translate(800 + Math.cos(a) * (330 + i * 30), 520 + Math.sin(a) * (225 + i * 12)); g.globalAlpha = 1 - k * .9; sailboat(g, t + i, c, s); g.restore(); } g.restore(); clouds(g, W, H * .5, t, .35);
  },
  game(t, now, dt) {
    if (now > S.poseEnd) S.pose = 'idle'; let move = false;
    if (S.path.length) { let d = dt * 3.4; while (d > 0 && S.path.length) { const n = S.path[0], x = n[0] - S.p[0], y = n[1] - S.p[1], l = Math.hypot(x, y); S.flip = x - y < -.02 ? true : x - y > .02 ? false : S.flip; S.up = x + y < -.05; if (l <= d) { S.p = n; S.path.shift(); d -= l; } else { S.p = [S.p[0] + x / l * d, S.p[1] + y / l * d]; d = 0; } } move = true; if (!S.path.length) { S.up = false; arrive(); } }
    const sx = S.p[0] - snail.p[0], sy = S.p[1] - snail.p[1], sl = Math.hypot(sx, sy), sw = sl > 1.2; if (sw) { const v = Math.min(dt * 2.7, sl - 1.1); snail.p = [snail.p[0] + sx / sl * v, snail.p[1] + sy / sl * v]; snail.flip = sx - sy < 0; }
    const z = W < 760 ? 1.15 : Math.max(1.35, Math.min(W / 950, H / 590)), c = P(...S.p), tx = clamp(c[0], -Math.max(0, 660 - W / 2 / z), Math.max(0, 660 - W / 2 / z)), ty = clamp(c[1] - 40, H / 2 / z - 190, 860 - H / 2 / z); S.cam = S.cam && !S.calm ? [lerp(S.cam[0], tx, 1 - .03 ** dt), lerp(S.cam[1], ty, 1 - .03 ** dt)] : [tx, ty];
    const X = W / 2 - S.cam[0] * z, Y = H / 2 - S.cam[1] * z, night = S.dusk ? SKY.dusk.night : 0; S.view = { x: X, y: Y, z }; sea(g, W, H, t, S.dusk ? SKY.dusk : SKY.day); const b = P(13.6, 24), E = { night }; 
    if (S.ping && now - S.ping[2] < 700) { S.pk = (now - S.ping[2]) / 700; } else S.pk = 1;
    const ping = S.pk < 1 ? [{ d: 0, live: g => at(g, S.ping[0], S.ping[1], 0, g => { g.beginPath(); g.ellipse(0, 0, 8 + S.pk * 22, 4 + S.pk * 11, 0, 0, TAU); g.strokeStyle = `rgba(255,255,255,${1 - S.pk})`; g.lineWidth = 4; g.stroke(); }) }] : [];
    scene(plaza, X, Y, z, t, night, [...folk(), actor(S.p, g => wickling(g, S.look, { s: .62, t: move ? now / 1000 : t, pose: move ? 'walk' : S.pose, flip: S.flip, back: S.up && move })), actor(snail.p, g => glowsnail(g, { s: .62, t: now / 1000, walk: sw, flip: snail.flip })), ...ping]);
    boat(X + b[0] * z, Y + b[1] * z + 30 * z, 1.15 * z, t, E); for (let i = 0; i < 3; i++) gull(g, (i * 420 + t * 34) % (W + 200) - 100, H * (.2 + i * .13), t + i, 1.1);
    let best = null, bd = 1.7; for (const s of SPOTS) { const p = P(...s.at), e = spotEl[s.id]; e.style.left = X + p[0] * z + 'px'; e.style.top = Y + p[1] * z + 'px'; const d = Math.hypot(s.go[0] - S.p[0], s.go[1] - S.p[1]); if (d < bd) { bd = d; best = s.id; } } for (const k in spotEl) spotEl[k].classList.toggle('near', k === best && $('#talk').hidden);
  },
};
let boatNow = [0, 0], last = 0, clock = 3;
function frame(now) { const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; if (!S.calm) clock += dt; g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); DRAW[S.screen](clock, now, dt); requestAnimationFrame(frame); }
(async () => { await Promise.all([document.fonts.load('40px "Bagel Fat One"'), document.fonts.load('800 40px Grandstander')]).catch(() => {}); document.body.classList.toggle('calm', S.calm); { const q = $('#stamp').getContext('2d'); q.translate(130, 250); wickling(q, HERO, { s: 2, t: 1, noShadow: true }); } tide(); resize(); go(location.hash.slice(1) || 'menu'); requestAnimationFrame(frame); })();
