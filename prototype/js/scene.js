'use strict';
function blob(cx, cy, rx, ry, seed = 1, rough = .05, sq = 2.6, n = 72) {
  const R = rng(seed), h = [1, 2, 3, 4].map(() => [R() * TAU, R()]);
  return Array.from({ length: n }, (_, i) => { const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a), q = 1 / Math.pow(Math.abs(c) ** sq + Math.abs(s) ** sq, 1 / sq), k = 1 + h.reduce((m, [p, w], j) => m + Math.sin(a * (j + 2) + p) * w * rough, 0); return [cx + c * q * rx * k, cy + s * q * ry * k]; });
}
const SKY = { day: { top: '#bfeee6', mid: '#57c3cc', low: '#1f8fae', night: 0 }, dusk: { top: '#ffd2a8', mid: '#a79be0', low: '#4a78b8', night: .62 } };

function sea(g, w, h, t, sky, horizon = 0) {
  const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, horizon ? sky.top : sky.mid); k.addColorStop(horizon ? .34 : .05, sky.mid); k.addColorStop(1, sky.low); g.fillStyle = k; g.fillRect(0, 0, w, h);
  if (horizon) { const hz = h * .17; g.save(); g.globalAlpha = .5; for (let i = 0; i < 7; i++) { const x = (i * .173 + .03) * w, b = 90 + (i * 53) % 90, e = 18 + (i * 31) % 34; g.beginPath(); g.moveTo(x - b, hz); g.quadraticCurveTo(x - b * .4, hz - e, x - b * .1, hz - e * 1.1); g.quadraticCurveTo(x + b * .5, hz - e * .9, x + b, hz); g.closePath(); g.fillStyle = mix(sky.top, sky.mid, .55); g.fill(); } g.fillStyle = rgba(lite(sky.top, .5), .6); g.fillRect(0, hz, w, 2); g.restore(); }
  const R = rng(7), y0 = horizon ? h * .19 : 0;
  for (let i = 0; i < 170; i++) { const a = R() * w, b = y0 + R() * (h - y0), q = R() * TAU, l = (7 + R() * 20) * (.5 + (b - y0) / h * .7), m = Math.sin(t * .8 + q); if (m < 0) continue; const x = (a + t * 5) % w; g.beginPath(); g.moveTo(x - l, b); g.quadraticCurveTo(x - l / 2, b - 4, x, b); g.quadraticCurveTo(x + l / 2, b - 4, x + l, b); g.strokeStyle = `rgba(255,255,255,${m * .42})`; g.lineWidth = 1.7; g.lineCap = 'round'; g.stroke(); }
}
function clouds(g, w, h, t, a = .8) { for (let i = 0; i < 4; i++) { const s = .7 + i * .22, x = ((i * .31 * w + t * (5 + i * 2)) % (w + 400)) - 200, y = h * (.05 + i * .045); g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = a; for (const [a, b, r] of [[-44, 4, 19], [-18, -8, 27], [14, -4, 24], [42, 5, 17]]) { g.beginPath(); g.arc(a, b, r, 0, TAU); g.fillStyle = '#fff7ea'; g.fill(); } g.globalAlpha = 1; g.restore(); } }

function island(g, pts, o = {}) {
  prism(g, pts, -1.25, .85, o.rock || '#a58ab4', { inset: .035 }); prism(g, pts, -.42, .24, o.sand || '#f1cf97', { inset: .004 }); prism(g, pts, -.18, .18, o.lip || '#63b766', { top: o.top || '#8fd07b' });
}
function foam(g, pts, t) { const c = pts.reduce((s, p) => [s[0] + p[0] / pts.length, s[1] + p[1] / pts.length], [0, 0]); for (let i = 0; i < 3; i++) { const k = ((t * .12 + i / 3) % 1); g.beginPath(); pts.forEach((p, j) => { const d = Math.hypot(p[0] - c[0], p[1] - c[1]), e = 1 + (k * .9 + .08 * Math.sin(j * .7 + t)) / d, q = P(c[0] + (p[0] - c[0]) * e, c[1] + (p[1] - c[1]) * e, -1.2); j ? g.lineTo(...q) : g.moveTo(...q); }); g.closePath(); g.strokeStyle = `rgba(255,255,255,${.6 * (1 - k)})`; g.lineWidth = 5 * (1 - k) + 1; g.stroke(); } }

class Scene {
  constructor(o) { Object.assign(this, { objs: [], env: { night: 0, tide: 1 } }, o); this.objs.sort((a, b) => a.d - b.d); this.key = ''; }
  bake(px) { // re-render sprites only when resolution or time of day changes
    const key = px.toFixed(2) + this.env.night; if (key === this.key) return; this.key = key; this.px = px;
    const mk = (x0, y0, w, h, fn) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * px); c.height = Math.ceil(h * px); const g = c.getContext('2d'); g.scale(px, px); g.translate(-x0, -y0); fn(g); return { c, x: x0, y: y0, w: c.width / px, h: c.height / px }; };
    const [x0, y0, w, h] = this.bounds; this.base = mk(x0, y0, w, h, g => { this.ground(g, this.env); for (const o of this.objs) o.shadow && o.shadow(g); });
    for (const o of this.objs) if (o.draw) { const p = P(o.x, o.y); o.spr = mk(p[0] - o.r, p[1] - o.h, o.r * 2, o.h + o.below, g => o.draw(g, this.env)); }
  }
  render(g, t, actors = []) {
    const put = s => g.drawImage(s.c, s.x, s.y, s.w, s.h), E = this.env;
    this.under && this.under(g, t); for (const p of this.outlines || []) foam(g, p, t); put(this.base);
    const all = actors.length ? [...this.objs, ...actors].sort((a, b) => a.d - b.d) : this.objs;
    for (const o of all) {
      g.globalAlpha = 1 - .6 * (o.fade || 0);
      if (o.spr) { if (o.sway && !REDUCED()) { const p = P(o.x, o.y); g.save(); g.translate(p[0], p[1]); g.transform(1, 0, Math.sin(t * 1.3 + o.x * .6 + o.y * .3) * o.sway, 1, 0, 0); g.translate(-p[0], -p[1]); put(o.spr); g.restore(); } else put(o.spr); }
      o.live && o.live(g, t, E);
    }
    g.globalAlpha = 1;
    if (E.night) { nightTint(g, g.canvas.width, g.canvas.height, E.night); this.lights(g, t, E); }
  }
  lights(g, t, E) {
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const o of this.objs) {
      if (o.light) { const p = P(o.x, o.y), l = o.light; glow(g, p[0] + l[0], p[1] + l[1], l[2], l[3], .5); }
      for (const l of o.lights || []) { const p = P(l[0], l[1], l[2]); glow(g, p[0], p[1], l[3], l[4], .42); }
      if (o.beam) { const p = P(...o.beam), a = t * .35; for (const s of [0, Math.PI]) { const f = (d, l) => [p[0] + Math.cos(a + s + d) * l, p[1] + Math.sin(a + s + d) * l * .5]; const q = f(0, 900), k = g.createLinearGradient(p[0], p[1], q[0], q[1]); k.addColorStop(0, 'rgba(255,226,138,.3)'); k.addColorStop(1, 'rgba(255,226,138,0)'); poly(g, [p, f(-.13, 900), f(.13, 900)], k); } }
    } g.restore();
  }
}
// Dusk grade: cool the paint, then let the lights add warmth back.
function nightTint(g, w, h, n) { if (!n) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'multiply'; const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, mix('#ffffff', '#e8a6b8', n)); k.addColorStop(1, mix('#ffffff', '#6d71c4', n)); g.fillStyle = k; g.fillRect(0, 0, w, h); g.restore(); }

// ---------- Everhaven Plaza, the one place painted for this design review ----------
const PLAZA = { size: 18 };
// Everything you can use: id, spoken name, and where you stand to use it. Back to front.
const DOORS = [['lamp', 'Lighthouse', [5.4, 4.9]], ['grind', 'The Daily Grind', [5.7, 7.7]], ['style', 'Style Street', [7.7, 4.9]], ['pixel', 'Pixel Palace', [11.8, 5.1]], ['woods', 'Gate to Whispering Woods', [1.5, 14.4]], ['star', 'Gate to Starport 9', [16.2, 1.5]], ['cove', 'Gate to Coral Cove', [16.6, 6]], ['mine', 'Gate to My Little Home', [6.1, 16.6]]];
// The land does not stop at the plaza: three necks of ground lead on, each already wearing the next region's colours.
const NECKS = [
  { pts: blob(-4.6, 14.4, 6, 2.5, 31, .05, 2.6), top: '#6fb877', lip: '#478f5e', path: [-10, 13.5, 11, 1.8], stone: ['#c9a27c', '#bd946f'] },
  { pts: blob(16.2, -4.6, 2.5, 6, 32, .05, 2.6), top: '#b9dcd6', lip: '#8f7cc4', path: [15.3, -10, 1.8, 11], stone: ['#d9d0f0', '#c6bbe6'] },
  { pts: blob(23, 6, 6, 2.5, 33, .05, 2.6), top: '#f8dfa6', lip: '#eec381', path: [17, 5.1, 12, 1.8], stone: ['#fff1cd', '#f1cf97'], front: 1 },
];
function neck(g, n) {
  island(g, n.pts, n); g.save(); g.beginPath(); n.pts.forEach((p, i) => { const q = P(...p); i ? g.lineTo(...q) : g.moveTo(...q); }); g.closePath(); g.clip();
  const R = rng(9), [x, y, w, d] = n.path; flat(g, 0, 0, 0, g => { rr(g, x, y, w, d, .6, n.stone[1]); for (let i = 0; i < 90; i++) { const a = x + .2 + R() * (w - .5), b = y + .2 + R() * (d - .4); ell(g, a, b, .16 + R() * .14, .12 + R() * .1, n.stone[0]); } }); g.restore();
}
function plazaGround(g) {
  const pts = PLAZA.pts; NECKS.filter(n => !n.front).forEach(n => neck(g, n)); island(g, pts); NECKS.filter(n => n.front).forEach(n => neck(g, n)); paving(g); pier(g);
}
// In the game the plaza sits inland, as it does on the world map. The one piece of water is the harbour where the boat waits.
const SHORE = [[-800, 3000], [-800, 900], [-800, 730], [-800, 560], [-786, 420], [-745, 338], [-680, 302], [-595, 299], [-531, 332], [-435, 379], [-365, 415], [-275, 458], [-179, 503], [-112, 545], [-88, 610], [-80, 700], [-80, 900], [-80, 3000]];
const COUNTRY = [ // the ground each gate leads to, and its road out of the picture
  { pts: blob(-13, 13, 13.4, 7, 31, .04, 2.2, 240), top: '#6fb877', rim: '#7ec27a', path: [-45, 13.5, 46, 1.8], stone: ['#c9a27c', '#bd946f'] },
  { pts: blob(14, -11, 9, 10.2, 32, .04, 2.2, 240), top: '#b9dcd6', rim: '#a3d5b4', path: [15.3, -45, 1.8, 46], stone: ['#d9d0f0', '#c6bbe6'] },
  { pts: blob(32, 7.6, 13, 7.8, 33, .04, 2.1, 240), top: '#f8dfa6', rim: '#ecd08f', path: [17, 5.1, 46, 1.8], stone: ['#fff1cd', '#f1cf97'] },
];
const MEADOW = '#86ca76', landPath = (g, dy = 0) => { g.beginPath(); smooth(SHORE, 0).forEach((p, i) => i ? g.lineTo(p[0], p[1] + dy) : g.moveTo(p[0], p[1] + dy)); for (const p of [[4000, 3000], [4000, -4000], [-4000, -4000], [-4000, 3000]]) g.lineTo(...p); g.closePath(); };
function harbour(g, t) { // drawn every frame under the painted ground: ripples, then land that reaches past any screen
  for (let i = 0; i < 3; i++) { const k = (t * .12 + i / 3) % 1; g.beginPath(); smooth(SHORE, 0).forEach(([x, y], j) => { const e = 1 - k * .16 - .01 * Math.sin(j * .7 + t), q = [-440 + (x + 440) * e, 660 + (y + 48 - 660) * e]; j ? g.lineTo(...q) : g.moveTo(...q); }); g.strokeStyle = `rgba(255,255,255,${.6 * (1 - k)})`; g.lineWidth = 5 * (1 - k) + 1; g.stroke(); }
  landPath(g); g.fillStyle = MEADOW; g.fill();
}
function inlandGround(g) {
  const R = rng(21), fill = (pts, c) => poly(g, pts.map(p => P(...p)), c), grow = (n, k) => { const c = n.reduce((s, p) => [s[0] + p[0] / n.length, s[1] + p[1] / n.length], [0, 0]); return n.map(p => [lerp(c[0], p[0], k), lerp(c[1], p[1], k)]); };
  for (let i = 48; i >= 0; i -= 2) { landPath(g, i); g.fillStyle = i > 16 ? mix('#a58ab4', '#75609a', (i - 16) / 32) : i > 7 ? '#f1cf97' : i ? '#63b766' : MEADOW; g.fill(); }
  g.save(); landPath(g); g.clip();
  for (const [x, y, w, h] of [[-60, -150, 330, 90], [330, -120, 260, 80], [-330, -60, 220, 70], [140, 500, 260, 60]]) { ell(g, x, y + 9, w, h, '#78bf6c'); ell(g, x - 10, y - 4, w * .96, h * .92, '#93d481'); } // soft hills
  for (const n of COUNTRY) { fill(grow(n.pts, 1.06), n.rim); fill(n.pts, n.top); }
  for (let i = 0; i < 900; i++) { const x = -1150 + R() * 2300, y = -240 + R() * 830; line(g, [[x, y], [x + 2, y - 5]], R() > .5 ? 'rgba(255,255,255,.28)' : 'rgba(60,140,90,.28)', 1.6); }
  for (const n of COUNTRY) { const [x, y, w, d] = n.path; flat(g, 0, 0, 0, g => { rr(g, x, y, w, d, .6, n.stone[1]); for (let i = 0; i < 380; i++) ell(g, x + .2 + R() * (w - .4), y + .2 + R() * (d - .4), .16 + R() * .14, .12 + R() * .1, n.stone[0]); }); }
  fill(grow(PLAZA.pts, 1.015), '#78bf6c'); fill(PLAZA.pts, '#8fd07b'); paving(g); g.restore();
  // far trees stand behind everything, so they are painted with the ground
  const far = []; for (let i = 0; i < 1500 && far.length < 60; i++) { const X = -1130 + R() * 2260, Y = -235 + R() * 420, x = (X / U + Y / V) / 2, y = (Y / V - X / U) / 2; if (x > -1.2 && y > -1.2 || y > 11.6 && y < 17 && x < 1 || x > 13.6 && x < 19 && y < 1 || x > 17 && y > 3 || Y > -95 && Math.abs(X) < 420 && R() > .12 || far.some(f => Math.hypot(f[0] - X, (f[1] - Y) * 1.7) < 74)) continue; far.push([X, Y, x, y, R()]); }
  for (const [, , x, y, r] of far.sort((a, b) => a[1] - b[1])) { const on = i => inside(COUNTRY[i].pts, x, y), o = on(0) ? pine(x, y, .95 + r * .4) : on(1) ? r > .5 ? crystal(x, y, 1, r > .75 ? '#b07be0' : '#3fb6c8') : tree(x, y, .8, '#4fb9b0') : on(2) ? palm(x, y, 1) : r > .88 ? tree(x, y, .95, '#f29ab2', { bloom: '#ffe3ea' }) : r > .78 ? tree(x, y, 1, '#f2b04f') : r > .7 ? bush(x, y, 1.1, '#4f9f57', '#fff') : tree(x, y, .9 + r * .4, r > .35 ? '#58ad5b' : '#4fa563'); o.shadow && o.shadow(g); o.draw(g, { night: 0 }); }
  pier(g);
}
// The square and its paths. The world map uses this too, so the two always match.
function paving(g) {
  const top = PLAZA.pts.map(p => P(...p)); g.save(); g.beginPath(); top.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.clip();
  const R = rng(5); for (let i = 0; i < 260; i++) { const p = P(R() * 18, R() * 18); line(g, [[p[0], p[1]], [p[0] + 2, p[1] - 5]], R() > .5 ? '#a9dd8c' : '#7dc573', 1.6); }
  const stones = ['#f1e4d4', '#eadccf', '#f6ebdb'], edge = '#cdbcc4';
  const pave = (x, y, w, d) => flat(g, 0, 0, 0, g => { rr(g, x - .12, y - .12, w + .24, d + .24, .3, edge); const q = .9; for (let j = 0; j * q < d; j++) for (let i = -1; i * q * 1.5 < w; i++) { const a = Math.max(x, x + i * q * 1.5 + (j % 2) * q * .75), b = Math.min(x + w, x + (i + 1) * q * 1.5 + (j % 2) * q * .75), e = Math.min(y + d, y + (j + 1) * q); if (b - a > .1 && e - y - j * q > .1) rr(g, a + .025, y + j * q + .025, b - a - .05, e - y - j * q - .05, .1, stones[R() * 3 | 0]); } });
  pave(-.5, 13.5, 8, 1.8); pave(15.3, -.5, 1.8, 8); pave(12, 5.1, 6.6, 1.8); pave(5.2, 12, 1.8, 6.6); pave(4.9, 5, 3, 7); pave(5.2, 4.2, 9.4, 3);
  flat(g, 10, 10, 0, g => { // the open square: broad rings and a compass star, with the fountain on top
    ell(g, 0, 0, 6.3, 6.3, edge);
    for (let r = 0; r < 5; r++) { const a = 1.7 + r * .9, n = Math.round(a * 4.6); for (let i = 0; i < n; i++) { const s = i / n * TAU + r, e = s + TAU / n - .045 / a; g.beginPath(); g.arc(0, 0, a + .86, s, e); g.arc(0, 0, a, e, s, true); g.closePath(); g.fillStyle = r === 3 ? ['#8fd6d2', '#a5dfd9'][i % 2] : stones[R() * 3 | 0]; g.fill(); } }
    ell(g, 0, 0, 1.64, 1.64, '#8fd6d2'); for (let i = 0; i < 8; i += 1) { g.save(); g.rotate(i * Math.PI / 4); const l = i % 2 ? 1.75 : 2.4; poly(g, [[.3, -.22], [l, 0], [.3, 0]], '#31708f'); poly(g, [[.3, .22], [l, 0], [.3, 0]], '#ffcf4a'); g.restore(); } ell(g, 0, 0, .34, .34, '#fff3dc');
  });
  g.restore();
}
function pier(g) {
  for (const [x, y] of [[5.1, 19.8], [7.1, 19.8], [5.1, 22], [7.1, 22]]) cyl(g, x, y, -1.5, .14, 1.9, '#8a5a52', { top: '#d9a97c' });
  box(g, 5, 18.3, -.16, 2.2, 4, .16, '#b87a52'); flat(g, 5, 18.3, 0, g => { for (let i = 0; i < 13; i++) rr(g, .02, i * .308 + .02, 2.16, .27, .03, ['#dfa570', '#d5965f', '#e6b27f'][i % 3]); });
}
function makePlaza(inland) {
  PLAZA.pts = blob(9, 9, 9.6, 9.6, 11, .012, 5, 96);
  const o = [
    big(greatLamp, 2.5, 2.5, .66, 'lamp'), big(cafe, .5, 5, 1.35, 'grind'), big(boutique, 4.9, .5, 1.25, 'style'), big(arcade, 9.3, .5, 1.15, 'pixel'),
    big(tideClock, 10, 10, .62),
    gate('woods', .2, 13.4, 'y', 2, -1, '#4fa585', '#a86b45'), gate('star', 15.2, .2, 'x', 2, -1, '#9a78cf', '#8f9bd0'), gate('cove', 17.9, 5, 'y', 2, 1, '#f2a65a', '#fff3dc'), gate('mine', 5, 17.9, 'x', 2.2, 1, '#e9675a', '#fff3dc'),
    tree(1.5, 11.9, .95), tree(17, 9.4, 1, '#4fa563'), tree(16.9, 13.6, 1.1, '#f29ab2', { bloom: '#ffe3ea' }), bush(3.3, 17.3, .9, '#4f9f57', '#fff'), bush(9.4, 17.6, .9, '#4f9f57', '#ffd25e'), bush(17.6, 11.6, .9, '#4f9f57', '#fff'),
    lamp(4.4, 12.7), lamp(8, 16.4), lamp(14.6, 7.6), lamp(16.4, 11.2),
    pine(-3, 12.9, 1), pine(-6, 13, 1.15), pine(-5, 16.2, 1), tree(14.9, -3, .8, '#4fb9b0'), crystal(17.7, -2.6, 1, '#b07be0'), crystal(14.7, -6, 1.1, '#3fb6c8'), palm(21.2, 4.4, .95), palm(24.6, 4.6, 1.1), palm(22.6, 7.8, .9),
  ];
  // a + b stops short of the front corner, which the game bar covers
  const walk = []; for (let y = 0; y < 42; y++) for (let x = 0; x < 42; x++) { const a = (x + .5) / 2, b = (y + .5) / 2; walk[y * 42 + x] = a > .9 && b > .9 && a < 17.3 && b < 17.3 && a + b < 27.5 && !o.some(q => q.block && a > q.block[0] - .2 && b > q.block[1] - .2 && a < q.block[0] + q.block[2] + .2 && b < q.block[1] + q.block[3] + .2); }
  if (inland) return new Scene({ objs: o, under: harbour, ground: inlandGround, bounds: [-1150, -240, 2300, 830], walk });
  return new Scene({ objs: o, outlines: [PLAZA.pts, ...NECKS.map(n => n.pts)], ground: plazaGround, bounds: [-900, -40, 1900, 980], walk });
}
// Mock movement for the review only. shortcut: breadth-first on a 42x42 grid, replace with the real navigation system after approval.
function route(walk, from, to) {
  const N = 42, cell = p => clamp(Math.floor(p[1] * 2), 0, N - 1) * N + clamp(Math.floor(p[0] * 2), 0, N - 1); let goal = cell(to); const s = cell(from);
  if (!walk[goal]) { let best = 1e9, g2 = s; for (let i = 0; i < N * N; i++) if (walk[i]) { const d = Math.hypot(i % N - goal % N, (i / N | 0) - (goal / N | 0)); if (d < best) { best = d; g2 = i; } } goal = g2; }
  const prev = new Map([[s, -1]]), q = [s];
  for (let h = 0; h < q.length && q[h] !== goal; h++) { const c = q[h], x = c % N, y = c / N | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) { const X = x + a, Y = y + b, n = Y * N + X; if (X < 0 || Y < 0 || X >= N || Y >= N || prev.has(n) || !walk[n] || a && b && (!walk[y * N + X] || !walk[Y * N + x])) continue; prev.set(n, c); q.push(n); } }
  if (!prev.has(goal)) return []; const r = []; for (let c = goal; c !== s; c = prev.get(c)) r.unshift([(c % N + .5) / 2, ((c / N | 0) + .5) / 2]); return r;
}
