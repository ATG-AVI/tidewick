'use strict';
// Players are otters: one solid body shape, real arms and a big face, so emotes and clothes read at any size.
// Drawn about 100px tall with the feet at 0,0, then scaled.
const FUR = { '#b9794f': 'Chestnut', '#7a5646': 'Cocoa', '#e0a45e': 'Honey', '#f2ddc0': 'Cream', '#8794a8': 'Slate', '#4fa8b8': 'Lagoon', '#6f8fe0': 'Bluebell', '#9a78cf': 'Plum', '#e87f86': 'Coral', '#6fb36c': 'Fern', '#f0a3bd': 'Blossom', '#4a4f66': 'Midnight' };
const HAIRC = { '#5b3a3a': 'Bark', '#2f3550': 'Ink', '#f2b134': 'Gold', '#e2603f': 'Ginger', '#f4efe4': 'Chalk', '#e86f9a': 'Pink', '#3fa7b8': 'Teal', '#8a62c9': 'Violet' };
const SLOTS = { fur: 'Fur', hair: 'Hair', head: 'Head', face: 'Face', neck: 'Neck', body: 'Clothes', hand: 'Hand', bg: 'Scene' };
// slot, kind, colour, name, and a price if it has to be bought on Style Street
const ITEMS = Object.fromEntries([
  ['hair', 'tuft', 0, 'Tuft'], ['hair', 'swoop', 0, 'Swoop'], ['hair', 'curls', 0, 'Curls'], ['hair', 'mohawk', 0, 'Mohawk'], ['hair', 'bob', 0, 'Bob'], ['hair', 'buns', 0, 'Buns'],
  ['head', 'beanie', '#e9574f', 'Red beanie'], ['head', 'beanie', '#4d9a58', 'Green beanie'], ['head', 'souwester', '#f6c445', 'Storm hat'], ['head', 'captain', '#31486b', 'Captain cap'], ['head', 'crown', '#ff8fa8', 'Flower crown'], ['head', 'topper', '#e9574f', 'Top hat'], ['head', 'phones', '#f6b93b', 'Headphones'],
  ['face', 'glasses', '#7a3b52', 'Round glasses'], ['face', 'shades', '#22304d', 'Sunglasses'], ['face', 'blush', '#ff6f7e', 'Rosy cheeks'],
  ['neck', 'scarf', '#e9574f', 'Red scarf'], ['neck', 'scarf', '#3f8fc4', 'Blue scarf'], ['neck', 'bow', '#7c4fa3', 'Bow tie'], ['neck', 'medal', '#ffcf4a', 'Medal'],
  ['body', 'jumper', '#e9574f', 'Striped jumper'], ['body', 'jumper', '#2f8f9d', 'Sea jumper'], ['body', 'raincoat', '#f6b93b', 'Raincoat'], ['body', 'dungarees', '#4a72b8', 'Dungarees'], ['body', 'dress', '#e86f9a', 'Spotty dress'], ['body', 'vest', '#5a4a8a', 'Waistcoat'], ['body', 'apron', '#4d9a58', 'Café apron'], ['body', 'suit', '#e9574f', 'Star suit'],
  ['body', 'sailcoat', '#fff3dc', 'Sailcloth coat', 120], ['body', 'tutu', '#ff9fc0', 'Tutu', 75], ['body', 'dress', '#3fa7b8', 'Lagoon dress', 60], ['body', 'raincoat', '#e86f9a', 'Pink raincoat', 60], ['body', 'dungarees', '#4d9a58', 'Garden dungarees', 55], ['body', 'jumper', '#8a62c9', 'Plum jumper', 45],
  ['neck', 'scarf', '#f6b93b', 'Sunny scarf', 30], ['neck', 'bow', '#e9574f', 'Red bow tie', 25],
  ['head', 'ribbon', '#e86f9a', 'Big bow', 35], ['head', 'beret', '#d8433f', 'Beret', 40], ['head', 'crown', '#ffc73d', 'Sunflower crown', 50], ['head', 'topper', '#3fb6c8', 'Evening top hat', 80], ['head', 'beanie', '#8a62c9', 'Plum beanie', 30],
  ['face', 'shades', '#d8433f', 'Red sunglasses', 45], ['face', 'glasses', '#2f8f9d', 'Teal glasses', 35],
  ['hand', 'pebble', '#8fa6c8', 'Lucky pebble'], ['hand', 'lantern', '#ffd873', 'Lantern'], ['hand', 'balloon', '#e9574f', 'Balloon'], ['hand', 'ice', '#ffc2cd', 'Ice cream'],
  ['bg', 'bay', '#58c4cc', 'The bay'], ['bg', 'sunset', '#ff9d78', 'Sunset'], ['bg', 'night', '#40408a', 'Starry night'], ['bg', 'meadow', '#8fd07b', 'Meadow'], ['bg', 'stripes', '#ffcf4a', 'Beach hut'],
].map(([slot, kind, c, name, price]) => { const id = name.toLowerCase().replace(/[^a-z]+/g, '-'); return [id, { id, slot, kind, c, name, price }]; }));
const HERO = { fur: '#b9794f', hairc: '#5b3a3a', hair: 'tuft', body: 'raincoat', neck: null, head: null, face: null, hand: null, bg: 'the-bay' };
const MOODS = { happy: 'Happy', laugh: 'Laughing', love: 'In love', wow: 'Surprised', sad: 'Sad', cross: 'Grumpy', sleepy: 'Sleepy', wink: 'Wink' };
const ACTIONS = { wave: 'Wave', dance: 'Dance', sit: 'Sit', cheer: 'Cheer' };

const pathBody = g => { g.beginPath(); g.moveTo(0, -97); g.bezierCurveTo(18, -97, 29, -86, 29, -70); g.bezierCurveTo(29, -60, 24, -55, 24, -48); g.bezierCurveTo(31, -36, 32, -19, 25, -7); g.bezierCurveTo(15, -1, -15, -1, -25, -7); g.bezierCurveTo(-32, -19, -31, -36, -24, -48); g.bezierCurveTo(-24, -55, -29, -60, -29, -70); g.bezierCurveTo(-29, -86, -18, -97, 0, -97); g.closePath(); };

function otter(g, k, o = {}) {
  const t = o.t || 0, pose = o.pose || 'idle', back = !!o.back, it = s => ITEMS[k[s]] || null, fur = k.fur, pale = mix(fur, '#fff1dc', .68);
  const walk = pose === 'walk', dance = pose === 'dance', sit = pose === 'sit', cheer = pose === 'cheer', ph = t * (dance ? 7.5 : cheer ? 8 : 9), sw = Math.sin(ph);
  const out = (c, w = 1.7) => { g.strokeStyle = dark(c, .6); g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.stroke(); };
  const fill = (c, x0 = -26, y0 = -90, x1 = 28, y1 = 0) => { const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, lite(c, .28)); q.addColorStop(.5, c); q.addColorStop(1, dark(c, .2)); g.fillStyle = q; g.fill(); };
  const path = d => { g.beginPath(); d(); };
  const body = it('body'), C = body && body.c, B = body && body.kind;
  g.save(); g.scale((o.s || 1) * (o.flip ? -1 : 1), o.s || 1);
  const hop = walk ? Math.abs(sw) * 3 : dance ? Math.abs(sw) * 6 : cheer ? Math.abs(sw) * 13 : 0;
  if (!o.noShadow) ell(g, 1, -1, 30 - hop * .5, 10 - hop * .2, 'rgba(43,36,102,.28)');
  const foot = (x, y, a = 0) => { g.save(); g.translate(x, y); g.rotate(a); path(() => { g.moveTo(-8, 3); g.bezierCurveTo(-11, -7, 6, -9, 11, -2); g.quadraticCurveTo(14, 4, 8, 4); g.quadraticCurveTo(0, 6, -8, 3); }); fill(dark(fur, .2), -10, -8, 12, 5); out(fur, 1.5); line(g, [[6, 3.4], [6.5, .8]], rgba(dark(fur, .6), .6), 1.2); line(g, [[10, 2.8], [9.800, .6]], rgba(dark(fur, .6), .6), 1.2); g.restore(); };
  const tail = () => { const w = sw * (walk || dance ? 4 : 0) + Math.sin(t * 2) * 1.5; path(() => { g.moveTo(-14, -24); g.bezierCurveTo(-34, -22, -44, -12 + w, -50, -20 + w); g.bezierCurveTo(-52, -6 + w, -30, 2, -12, -5); g.closePath(); }); fill(dark(fur, .08), -50, -24, -10, 0); out(fur); };
  if (!back) tail();
  if (!sit) for (const i of [-1, 1]) foot(i * 12 - (back ? 2 : 0), -3 - (walk || dance ? Math.max(0, sw * i) * 6 : 0) - hop * (cheer ? 1 : 0), cheer ? i * .25 : 0);
  g.translate(0, sit ? 5 : -hop); if (walk) g.rotate(sw * .065); else if (dance) g.rotate(sw * .13); else if (!sit) { const b = Math.sin(t * 2.1) * .007; g.scale(1 - b, 1 + b); }

  // ears, then the body
  for (const i of [-1, 1]) { path(() => g.ellipse(i * 23, -87, 7.5, 7.5, 0, 0, TAU)); fill(fur, -30, -95, 30, -80); out(fur); if (!back) ell(g, i * 23 + 1, -86.5, 4, 4.2, mix(fur, '#ff9d9d', .55)); }
  pathBody(g); fill(fur); g.save(); pathBody(g); g.clip(); const f = back ? 0 : 4;
  if (!back) { ell(g, f, -23, 19, 24, pale); g.fillStyle = pale; }
  const cloth = (c, y = -47, d = 9, b = -11) => { path(() => { g.moveTo(-40, y); g.quadraticCurveTo(f, y + d, 40, y); g.lineTo(40, b); g.quadraticCurveTo(0, b + 7, -40, b); g.closePath(); }); fill(c); };
  if (B === 'jumper') { cloth(C); for (let i = 0; i < 3; i++) { path(() => { g.moveTo(-36, -36 + i * 9); g.quadraticCurveTo(f, -28 + i * 9, 36, -36 + i * 9); }); g.strokeStyle = '#fff6e4'; g.lineWidth = 3.8; g.stroke(); } }
  if (B === 'raincoat') { cloth(C, -47, 9, -7); if (!back) { line(g, [[f, -43], [f + .5, 0]], dark(C, .4), 1.6); for (let i = 0; i < 3; i++) ell(g, f + 5.5, -34 + i * 9, 2.1, 2.1, dark(C, .5)); rr(g, -19, -24, 11, 8, 2, dark(C, .12)); } path(() => { g.moveTo(-40, -11); g.quadraticCurveTo(f, -4, 40, -11); }); g.strokeStyle = '#fff6e4'; g.lineWidth = 3; g.stroke(); }
  if (B === 'dungarees') { cloth(C, -27, 5, -4); rr(g, f - 11, -40, 22, 18, 3, C); for (const i of [-1, 1]) { line(g, [[f + i * 9, -38], [f + i * 15, -52]], C, 4.4); if (!back) ell(g, f + i * 8, -37, 2, 2, '#ffd25e'); } if (!back) { rr(g, f - 6, -32, 12, 9, 2, dark(C, .2)); } }
  if (B === 'vest') { if (back) cloth(C); else { cloth('#fff6e4'); poly(g, [[-40, -52], [-10, -48], [f, -28], [f - 1, -8], [-40, -8]], C); poly(g, [[40, -52], [17, -48], [f, -28], [f + 1, -8], [40, -8]], dark(C, .14)); ell(g, f - 4, -20, 1.8, 1.8, '#ffd25e'); ell(g, f - 4, -13, 1.8, 1.8, '#ffd25e'); } }
  if (B === 'apron') { if (!back) { cloth(C, -30, 3, -7); rr(g, f - 12, -43, 24, 22, 3, C); line(g, [[f - 10, -42], [-20, -54]], C, 3); line(g, [[f + 10, -42], [22, -54]], C, 3); rr(g, f - 8, -26, 16, 10, 3, lite(C, .35)); ell(g, f, -35, 4, 3, '#fff6e4'); } line(g, [[-40, -25], [40, -25]], dark(C, .3), 2.2); }
  if (B === 'suit') { cloth('#eef2f8', -49, 8, 4); g.fillStyle = C; g.fillRect(-40, -18, 80, 4.5); if (!back) { rr(g, f - 9, -37, 18, 12, 3, '#31486b'); ell(g, f - 4, -31, 2.3, 2.3, '#ff6f5e'); ell(g, f + 3.5, -31, 2.3, 2.3, '#7fe3c4'); } }
  if (B === 'sailcoat') { cloth(C, -48, 9, -5); g.fillStyle = '#31486b'; if (!back) { poly(g, [[f - 15, -52], [f + 1, -30], [f - 4, -28], [f - 20, -46]], '#31486b'); poly(g, [[f + 15, -52], [f - 1, -30], [f + 4, -28], [f + 22, -46]], '#31486b'); for (const i of [-1, 1]) for (const y of [-23, -14]) ell(g, f + i * 6, y, 2.3, 2.3, '#e9574f'); } path(() => { g.moveTo(-40, -9); g.quadraticCurveTo(f, -2, 40, -9); }); g.strokeStyle = '#e9574f'; g.lineWidth = 3; g.stroke(); }
  if (B === 'tutu') cloth(C, -45, 8, -24);
  if (body && body.c2) { cloth(body.c2, -25, 7, -9); } // the lower half of something dipped twice
  g.restore();
  pathBody(g); out(fur, 2); if (B === 'tutu') for (const [y, w, c] of [[-13, 41, dark(C, .08)], [-19, 38, C], [-25, 33, lite(C, .4)]]) { path(() => { g.moveTo(-22, y - 5); g.quadraticCurveTo(f, y + 1, 22, y - 5); g.lineTo(w, y + 3); for (let i = 0; i < 6; i++) g.quadraticCurveTo(w - (i + .5) * w / 3, y + 12, w - (i + 1) * w / 3, y + 3); g.closePath(); }); fill(c, -w, y, w, y + 9); out(C, 1.2); }
  if (B === 'dress') { const d = () => { g.moveTo(-26, -44); g.quadraticCurveTo(f, -36, 26, -44); g.bezierCurveTo(30, -30, 34, -20, 37, -9); for (let i = 0; i < 5; i++) g.quadraticCurveTo(37 - (i + .5) * 14.8, -1, 37 - (i + 1) * 14.8, -9); g.bezierCurveTo(-34, -20, -30, -30, -26, -44); }; path(d); fill(C); g.save(); g.clip(); for (let i = 0; i < 15; i++) ell(g, -30 + (i * 23) % 62, -38 + i * 2.1, 2.6, 2.6, '#fff6e4'); g.restore(); path(d); out(C); }
  if (back) { path(() => { const w = sw * 4; g.moveTo(-10, -22); g.bezierCurveTo(-12, -6, -24 + w, 2, -18 + w, 9); g.bezierCurveTo(2, 10, 14, -6, 10, -22); g.closePath(); }); fill(dark(fur, .06), -20, -22, 16, 8); out(fur); }
  if (sit) for (const i of [-1, 1]) { g.save(); g.translate(i * 15 + 3, -7); g.scale(1, 1.1); ell(g, 0, 0, 9.5, 9, dark(fur, .12)); out(fur, 1.6); ell(g, .5, 2, 5, 4, mix(fur, '#ff9d9d', .5)); for (const j of [-5, 0, 5]) ell(g, j + .5, -4.500, 1.8, 1.9, mix(fur, '#ff9d9d', .5)); g.restore(); }

  // arms
  const arm = (i, a) => {
    g.save(); g.translate(i * 23, -44); g.rotate(a); path(() => { g.moveTo(-6.5, 0); g.bezierCurveTo(-8, 10, -7, 20, -5.5, 25); g.quadraticCurveTo(0, 31, 5.5, 25); g.bezierCurveTo(7, 20, 8, 10, 6.5, 0); g.quadraticCurveTo(0, -7, -6.5, 0); }); const sl = { jumper: C, raincoat: C, vest: '#fff6e4', suit: '#eef2f8', sailcoat: C }[B]; fill(fur, -8, -4, 9, 28);
    if (sl) { g.save(); g.clip(); g.fillStyle = sl; g.fillRect(-12, -10, 24, 28); if (B === 'jumper') { g.fillStyle = '#fff6e4'; g.fillRect(-12, 5, 24, 4); } g.fillStyle = dark(sl, .18); g.fillRect(-12, 15, 24, 3); g.restore(); } out(fur, 1.7);
    const h = it('hand'); if (i > 0 && h) { g.translate(0, 25); g.rotate(-a); held(g, h, t, out, fill, path); } g.restore();
  };
  const A = { idle: [.28, -.28], walk: [.32 + sw * .5, -.32 + sw * .5], wave: [.3, -2.5 + Math.sin(t * 9) * .32], dance: [1.5 + sw * 1.1, -1.5 + sw * 1.1], sit: [.55, -.55], cheer: [2.55 + sw * .2, -2.55 + sw * .2], hang: [2.95, -2.95], throw: [.5, -2.9 + Math.min(1, (o.k ?? 0) * 1.6) * 2.5] }[pose] || [.28, -.28];
  arm(-1, A[0]); arm(1, A[1]);

  const n = it('neck');
  if (n && !back) {
    if (n.kind === 'scarf') { rr(g, 9, -46, 11, 23, 4); fill(dark(n.c, .08), 5, -46, 20, -22); out(n.c, 1.4); for (const y of [-29, -26]) line(g, [[10, y], [19, y]], '#fff6e4', 1.6); path(() => { g.moveTo(-25, -53); g.quadraticCurveTo(3, -42, 26, -53); g.quadraticCurveTo(28, -45, 23, -42); g.quadraticCurveTo(2, -33, -23, -42); g.quadraticCurveTo(-28, -46, -25, -53); }); fill(n.c, -24, -54, 24, -36); out(n.c); }
    if (n.kind === 'bow') { for (const i of [-1, 1]) { path(() => { g.moveTo(f, -44); g.lineTo(f + i * 11, -50); g.quadraticCurveTo(f + i * 14, -44, f + i * 11, -38); g.closePath(); }); fill(n.c, -8, -50, 16, -38); out(n.c, 1.4); } ell(g, f, -44, 3.2, 3.6, lite(n.c, .3)); out(n.c, 1.2); }
    if (n.kind === 'medal') { line(g, [[-17, -49], [f, -33], [22, -49]], '#4a72b8', 4); ell(g, f, -28, 7, 7, '#e0a02c'); ell(g, f, -28.500, 5.4, 5.4, n.c); g.font = '800 7px Grandstander'; } 
  } else if (n && n.kind === 'scarf') { path(() => { g.moveTo(-25, -53); g.quadraticCurveTo(0, -45, 25, -53); g.lineTo(23, -42); g.quadraticCurveTo(0, -35, -23, -42); g.closePath(); }); fill(n.c, -24, -54, 24, -36); out(n.c); }

  if (!back) drawFace(g, k, o, { t, path, out, pale, pose });
  hair(g, k, it('hair'), !!it('head') && it('head').kind !== 'phones' && it('head').kind !== 'crown' && it('head').kind !== 'ribbon', back, t, fill, out, path);
  const h = it('head'); if (h) { g.save(); g.translate(0, h.kind === 'souwester' || h.kind === 'topper' ? -21 : -16); g.scale(.92, .92); hat(g, h, back, fill, out, path); g.restore(); }
  g.restore();
}

function drawFace(g, k, o, { t, path, out, pale, pose }) {
  const e = 5, mood = o.mood || (pose === 'dance' || pose === 'cheer' ? 'laugh' : pose === 'wave' ? 'happy' : null), x1 = e - 13.5, x2 = e + 12.5, y = -73, blink = !mood && (t + (o.seed || 0)) % 4.1 < .13, F = ITEMS[k.face];
  ell(g, e - 7, -61, 10.5, 8.6, pale); ell(g, e + 7, -61, 10.5, 8.6, pale); ell(g, e, -57, 9, 6, pale);
  const ink = (w = 2.2) => { g.strokeStyle = INK; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(); }, arc = (x, up) => { path(() => up ? g.arc(x, y + 2, 4.8, Math.PI * 1.1, Math.PI * 1.9) : g.arc(x, y - 2, 4.8, Math.PI * .1, Math.PI * .9)); ink(2.5); };
  const eye = (x, s = 1) => { ell(g, x, y, 4.6 * s, 6.1 * s, INK); ell(g, x - 1.4, y - 2.4, 1.8 * s, 2.1 * s, '#fff'); ell(g, x + 1.6, y + 2.4, 1, 1, 'rgba(255,255,255,.75)'); };
  for (const [x, i] of [[x1, -1], [x2, 1]]) {
    if (mood === 'laugh' || mood === 'happy' && pose !== 'wave') arc(x, true); else if (mood === 'sleepy' || blink) arc(x, false); else if (mood === 'wink' && i > 0) arc(x, true);
    else if (mood === 'love') { path(() => { g.moveTo(x, y + 6); g.bezierCurveTo(x - 10, y - 1, x - 5, y - 8, x, y - 3); g.bezierCurveTo(x + 5, y - 8, x + 10, y - 1, x, y + 6); }); g.fillStyle = '#e9415f'; g.fill(); }
    else eye(x, mood === 'wow' ? 1.18 : 1);
    if (mood === 'cross') line(g, [[x - i * 6, y - 10 + 3.6], [x + i * 6, y - 12]].map(([a, b], j) => [a, j ? b : b + 1]), INK, 2.8);
    if (mood === 'sad') line(g, [[x - i * 5, y - 12], [x + i * 5, y - 9]], INK, 2.4);
    if (mood === 'wow') { path(() => g.arc(x, y - 7, 5.5, Math.PI * 1.2, Math.PI * 1.8)); ink(2); }
  }
  for (const i of [-1, 1]) { ell(g, e + i * 20.500, -62, 4, 2.700, F && F.kind === 'blush' ? 'rgba(255,80,105,.75)' : 'rgba(255,92,110,.34)'); for (const d of [-2, 2.5]) line(g, [[e + i * 12, -60 + d * .6], [e + i * 24, -61 + d * 1.5]], rgba(dark(k.fur, .5), .4), 1); }
  if (mood === 'sad') { ell(g, x1 - 1, y + 10 + (t * 9) % 9, 2.3, 3.2, '#6fd0ee'); }
  path(() => { g.moveTo(e - 5.5, -67.500); g.quadraticCurveTo(e, -71, e + 5.5, -67.500); g.quadraticCurveTo(e + 4, -62, e, -61.500); g.quadraticCurveTo(e - 4, -62, e - 5.5, -67.500); }); g.fillStyle = INK; g.fill(); ell(g, e - 1.5, -67.300, 1.8, .9, 'rgba(255,255,255,.55)');
  const open = mood === 'laugh' || mood === 'love' || pose === 'wave' && !o.mood || o.talk && Math.sin(t * 13) > 0;
  if (open) { path(() => { g.moveTo(e - 7, -58); g.quadraticCurveTo(e, -60, e + 7, -58); g.quadraticCurveTo(e + 5, -47.500, e, -47.500); g.quadraticCurveTo(e - 5, -47.500, e - 7, -58); }); g.fillStyle = '#8c2f4b'; g.fill(); g.save(); g.clip(); ell(g, e, -48, 5, 3.6, '#ff8a94'); g.restore(); path(() => { g.moveTo(e - 7, -58); g.quadraticCurveTo(e, -60, e + 7, -58); g.quadraticCurveTo(e + 5, -47.500, e, -47.500); g.quadraticCurveTo(e - 5, -47.500, e - 7, -58); }); ink(1.7); }
  else if (mood === 'wow') { ell(g, e, -54, 3.6, 4.4, '#8c2f4b'); ink(1.6); }
  else if (mood === 'sad' || mood === 'cross') { path(() => { g.moveTo(e - 5, -53); g.quadraticCurveTo(e, -58, e + 5, -53); }); ink(2); }
  else { path(() => { g.moveTo(e - 6.5, -58.500); g.quadraticCurveTo(e - 3, -53, e, -58); g.quadraticCurveTo(e + 3, -53, e + 6.5, -58.500); }); ink(1.9); }
  if (F && F.kind === 'glasses') { for (const x of [x1, x2]) { ell(g, x, y, 9.5, 9.5, 'rgba(255,255,255,.2)'); g.strokeStyle = F.c; g.lineWidth = 2.3; g.stroke(); } line(g, [[x1 + 9, y - 1], [x2 - 9, y - 1]], F.c, 2.3); }
  if (F && F.kind === 'shades') { for (const x of [x1, x2]) { rr(g, x - 10, y - 7, 20, 14, [3, 3, 8, 8], F.c); line(g, [[x - 6, y + 2], [x, y - 4]], 'rgba(255,255,255,.55)', 2.4); } line(g, [[x1 - 12, y - 6], [x2 + 12, y - 6]], F.c, 3); }
}

function held(g, h, t, out, fill, path) {
  if (h.kind === 'pebble') { path(() => { g.moveTo(-8, 3); g.bezierCurveTo(-10, -7, 7, -9, 10, 0); g.bezierCurveTo(10, 8, -6, 9, -8, 3); }); fill(h.c, -9, -7, 10, 8); out(h.c, 1.4); line(g, [[-3, -3], [3, -3.500]], '#fff', 1.800); }
  if (h.kind === 'lantern') { line(g, [[0, 0], [0, 6]], '#4a3b55', 1.800); glow(g, 0, 14, 30, '#ffc94a', .6); rr(g, -7, 6, 14, 16, 3, h.c); out('#8a5a2c', 2); rr(g, -8, 4, 16, 4, 2, '#4a3b55'); }
  if (h.kind === 'balloon') { const w = Math.sin(t * 1.6) * 4; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(8 + w, -32, 10 + w, -62); g.strokeStyle = '#6a5a7a'; g.lineWidth = 1.4; g.stroke(); path(() => g.ellipse(10 + w, -81, 16, 19, 0, 0, TAU)); fill(h.c, -4 + w, -98, 26 + w, -62); out(h.c, 1.5); ell(g, 4 + w, -88, 3.500, 5.500, 'rgba(255,255,255,.6)'); }
  if (h.kind === 'ice') { poly(g, [[-6, -6], [6, -6], [0, 13]], '#e0a45e'); out('#e0a45e', 1.400); path(() => g.arc(0, -10, 8.500, 0, TAU)); fill(h.c, -8, -18, 8, -2); out(h.c, 1.400); path(() => g.arc(0, -20, 6.500, 0, TAU)); fill('#fff6e4', -6, -26, 6, -14); out('#c9a78f', 1.400); ell(g, 1, -27, 2.700, 2.700, '#e9415f'); }
}

function hair(g, k, h, under, back, t, fill, out, path) {
  if (!h) return; const c = k.hairc, K = h.kind, paint = (w = 1.600) => { fill(c, -24, -112, 26, -78); out(c, w); };
  if (K === 'buns') for (const i of [-1, 1]) { path(() => g.arc(i * 24, -99 + (under ? 10 : 0), 9.500, 0, TAU)); paint(); }
  if (K === 'bob') { for (const i of [-1, 1]) { path(() => { g.moveTo(i * 20, -92); g.bezierCurveTo(i * 37, -84, i * 35, -64, i * 30, -55); g.quadraticCurveTo(i * 25, -56, i * 25, -64); g.quadraticCurveTo(i * 27, -78, i * 20, -92); }); paint(); } }
  if (under) return;
  if (K === 'tuft') { path(() => { g.moveTo(-11, -94); g.quadraticCurveTo(-16, -106, -5, -109); g.quadraticCurveTo(-4, -104, -1, -102); g.quadraticCurveTo(0, -114, 13, -112); g.quadraticCurveTo(7, -106, 12, -95); g.quadraticCurveTo(1, -90, -11, -94); }); paint(); }
  if (K === 'swoop') { path(() => { g.moveTo(-24, -84); g.bezierCurveTo(-26, -106, 6, -113, 26, -99); g.quadraticCurveTo(33, -93, 27, -84); g.quadraticCurveTo(20, -92, 8, -88); g.quadraticCurveTo(-10, -82, -24, -84); }); paint(); }
  if (K === 'curls') { for (const [x, y, r] of [[-20, -88, 8], [20, -89, 8], [-11, -97, 9.500], [11, -98, 9.500], [0, -101, 10], [-6, -89, 7], [7, -90, 7]]) { path(() => g.arc(x, y, r, 0, TAU)); paint(1.300); } }
  if (K === 'mohawk') { path(() => { g.moveTo(-10, -92); for (const [x, y] of [[-15, -106], [-4, -101], [-2, -117], [6, -103], [15, -110]]) g.lineTo(x, y); g.lineTo(11, -92); g.quadraticCurveTo(0, -87, -10, -92); }); paint(); }
  if (K === 'bob') { path(() => { g.moveTo(-26, -80); g.bezierCurveTo(-28, -104, 28, -106, 28, -80); if (back) g.quadraticCurveTo(0, -60, -26, -80); else { g.quadraticCurveTo(20, -88, 12, -84); g.quadraticCurveTo(2, -81, -8, -85); g.quadraticCurveTo(-18, -87, -26, -80); } }); paint(); }
  if (K === 'buns') { path(() => { g.moveTo(-23, -86); g.bezierCurveTo(-18, -102, 20, -103, 25, -86); g.quadraticCurveTo(10, -95, 2, -87); g.quadraticCurveTo(-8, -95, -23, -86); }); paint(); }
}

function hat(g, h, back, fill, out, path) {
  const c = h.c, K = h.kind;
  if (K === 'beanie') { ball(g, 0, -103, 7, lite(c, .6)); path(() => { g.moveTo(-29, -72); g.bezierCurveTo(-28, -106, 28, -106, 29, -72); g.quadraticCurveTo(0, -80, -29, -72); }); fill(c, -25, -104, 25, -70); out(c); path(() => { g.moveTo(-31, -69); g.quadraticCurveTo(0, -80, 31, -69); g.lineTo(31, -80); g.quadraticCurveTo(0, -91, -31, -80); g.closePath(); }); fill(lite(c, .5), -30, -90, 30, -70); out(c); }
  if (K === 'souwester') { path(() => g.ellipse(0, -76, 42, 11, 0, 0, TAU)); fill(c, -35, -90, 35, -66); out(c); path(() => { g.moveTo(-25, -78); g.bezierCurveTo(-24, -107, 24, -107, 25, -78); g.quadraticCurveTo(0, -69, -25, -78); }); fill(c, -25, -105, 25, -72); out(c); line(g, [[-25, -79], [-12, -75.5], [0, -74.5], [12, -75.5], [25, -79]], '#31486b', 3); }
  if (K === 'captain') { path(() => { g.moveTo(-30, -84); g.bezierCurveTo(-38, -106, 36, -108, 30, -84); g.closePath(); }); fill('#f8f6ee', -30, -106, 30, -80); out('#b9b4cc'); path(() => { g.moveTo(-28, -76); g.quadraticCurveTo(0, -84, 28, -76); g.lineTo(29, -86); g.quadraticCurveTo(0, -93, -29, -86); g.closePath(); }); fill(c, -28, -90, 28, -74); out(c); if (!back) { path(() => { g.moveTo(-18, -79); g.quadraticCurveTo(6, -70, 30, -77); g.quadraticCurveTo(8, -86, -18, -79); }); fill('#22304d', -18, -84, 28, -70); ell(g, 6, -88, 5, 5, '#ffd25e'); out('#a87a22', 1.2); } }
  if (K === 'crown') for (let i = 0; i < 7; i++) { const a = Math.PI * (1.08 + i * .14), x = Math.cos(a) * 29, y = -74 + Math.sin(a) * 13, f = [c, '#fff3dc', '#ffd25e'][i % 3]; ell(g, x + 4, y + 3, 5, 3, '#4d9a58'); for (let j = 0; j < 5; j++) ell(g, x + Math.cos(j * 1.257) * 3.8, y + Math.sin(j * 1.257) * 3.8, 3.2, 3.2, f); ell(g, x, y, 2.4, 2.4, '#e58a2e'); }
  if (K === 'topper') { path(() => g.ellipse(0, -79, 34, 9, 0, 0, TAU)); fill('#4a3468', -30, -90, 30, -72); out('#4a3468'); path(() => { g.moveTo(-18, -81); g.lineTo(-21, -113); g.quadraticCurveTo(0, -120, 21, -113); g.lineTo(18, -81); g.quadraticCurveTo(0, -75, -18, -81); }); fill('#5d4384', -20, -116, 22, -78); out('#4a3468'); path(() => { g.moveTo(-18, -81); g.lineTo(-18.7, -89); g.quadraticCurveTo(0, -83, 18.7, -89); g.lineTo(18, -81); g.quadraticCurveTo(0, -75, -18, -81); }); fill(c, -18, -90, 18, -78); }
  if (K === 'beret') { path(() => { g.moveTo(-30, -80); g.bezierCurveTo(-42, -104, 14, -112, 34, -92); g.bezierCurveTo(42, -80, 30, -76, 24, -77); g.quadraticCurveTo(0, -84, -30, -80); }); fill(c, -32, -106, 34, -76); out(c); line(g, [[2, -102], [5, -110]], dark(c, .3), 3.5); path(() => { g.moveTo(-27, -76); g.quadraticCurveTo(0, -85, 26, -76); }); g.strokeStyle = dark(c, .35); g.lineWidth = 4; g.stroke(); }
  if (K === 'ribbon') { for (const i of [-1, 1]) { path(() => { g.moveTo(0, -93); g.bezierCurveTo(i * 10, -116, i * 34, -116, i * 30, -96); g.bezierCurveTo(i * 32, -80, i * 12, -80, 0, -93); }); fill(c, -28, -112, 30, -80); out(c); line(g, [[i * 8, -95], [i * 20, -100]], dark(c, .25), 2); } rr(g, -6, -100, 12, 14, 5); fill(lite(c, .2), -6, -100, 6, -86); out(c); }
  if (K === 'phones') { path(() => g.arc(0, -62, 33, Math.PI * 1.06, Math.PI * 1.94)); g.strokeStyle = '#31486b'; g.lineWidth = 5; g.lineCap = 'round'; g.stroke(); for (const i of [-1, 1]) { rr(g, i * 32 - 6, -72, 12, 21, 6); fill(c, -35, -76, 35, -50); out(c); } }
}

// Square scene behind the character on the player card.
function cardScene(g, id, w, h) {
  const b = ITEMS[id] || ITEMS['the-bay'], c = b.c; g.fillStyle = vg(g, 0, h, lite(c, .45), c); g.fillRect(0, 0, w, h); const R = rng(4);
  if (b.kind === 'bay') { for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, h * (.62 + i * .1) + Math.sin(x / w * 9 + i * 2) * h * .015); g.lineTo(w, h); g.fillStyle = ['#3fa9bd', '#2f90aa', '#f1cf97'][i]; g.fill(); } for (const [x, y, r] of [[.2, .18, .07], [.29, .16, .09], [.38, .19, .06]]) ell(g, x * w, y * h, r * w, r * w * .75, '#fff9ee'); }
  if (b.kind === 'sunset') { ell(g, w * .5, h * .56, w * .27, w * .27, '#ffe08a'); g.fillStyle = '#7c5aa0'; g.fillRect(0, h * .58, w, h); for (let i = 0; i < 6; i++) { rr(g, w * (.5 - .2 + i * .03), h * (.62 + i * .05), w * (.4 - i * .06), h * .012, 4, 'rgba(255,224,138,.7)'); } }
  if (b.kind === 'night') { for (let i = 0; i < 46; i++) ell(g, R() * w, R() * h * .8, 1 + R() * 2.5, 1 + R() * 2.5, '#fff6cf'); ell(g, w * .8, h * .16, w * .09, w * .09, '#ffe9a8'); g.beginPath(); g.ellipse(w * .5, h * 1.02, w * .75, h * .24, 0, 0, TAU); g.fillStyle = '#2b2a66'; g.fill(); }
  if (b.kind === 'meadow') { g.fillStyle = '#a7e3ec'; g.fillRect(0, 0, w, h * .6); for (const [x, r, k] of [[.15, .5, '#7cc476'], [.85, .55, '#6ab56c'], [.5, .62, '#8fd07b']]) ell(g, x * w, h * .98, r * w, h * .42, k); for (let i = 0; i < 24; i++) ell(g, R() * w, h * (.72 + R() * .28), 3, 3, ['#fff', '#ffd25e', '#ff9fb4'][i % 3]); }
  if (b.kind === 'stripes') for (let i = 0; i < 9; i += 2) { g.fillStyle = '#fff6e4'; g.fillRect(w * i / 9, 0, w / 9, h); }
}
