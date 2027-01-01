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
    for (const p of this.outlines || []) foam(g, p, t); put(this.base);
    const all = actors.length ? [...this.objs, ...actors].sort((a, b) => a.d - b.d) : this.objs;
    for (const o of all) {
      if (o.spr) { if (o.sway && !REDUCED()) { const p = P(o.x, o.y); g.save(); g.translate(p[0], p[1]); g.transform(1, 0, Math.sin(t * 1.3 + o.x * .6 + o.y * .3) * o.sway, 1, 0, 0); g.translate(-p[0], -p[1]); put(o.spr); g.restore(); } else put(o.spr); }
      o.live && o.live(g, t, E);
    }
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
const PLAZA = { clock: [10.3, 10.3] };
// The land does not stop at the plaza: three necks of ground lead on, each already wearing the next region's colours.
const NECKS = [
  { pts: blob(-4, 15.6, 6.6, 2.7, 31, .05, 2.6), top: '#6fb877', lip: '#478f5e', path: [-9.5, 14.8, 12, 1.7], stone: ['#c9a27c', '#bd946f'] },
  { pts: blob(19, -4, 2.7, 6.6, 32, .05, 2.6), top: '#b9dcd6', lip: '#8f7cc4', path: [18.1, -9.5, 1.8, 12], stone: ['#d9d0f0', '#c6bbe6'] },
  { pts: blob(25, 10.4, 6.6, 2.9, 33, .05, 2.6), top: '#f8dfa6', lip: '#eec381', path: [18.6, 9.5, 12, 1.8], stone: ['#fff1cd', '#f1cf97'], front: 1 },
];
function neck(g, n) {
  island(g, n.pts, n); g.save(); g.beginPath(); n.pts.forEach((p, i) => { const q = P(...p); i ? g.lineTo(...q) : g.moveTo(...q); }); g.closePath(); g.clip();
  const R = rng(9), [x, y, w, d] = n.path; flat(g, 0, 0, 0, g => { rr(g, x, y, w, d, .6, n.stone[1]); for (let i = 0; i < 90; i++) { const a = x + .2 + R() * (w - .5), b = y + .2 + R() * (d - .4); ell(g, a, b, .16 + R() * .14, .12 + R() * .1, n.stone[0]); } }); g.restore();
}
function plazaGround(g) {
  const pts = PLAZA.pts; NECKS.filter(n => !n.front).forEach(n => neck(g, n)); island(g, pts); NECKS.filter(n => n.front).forEach(n => neck(g, n));
  const top = pts.map(p => P(...p)); g.save(); g.beginPath(); top.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.clip();
  const R = rng(5); for (let i = 0; i < 700; i++) { const p = P(R() * 21, R() * 21), c = R() > .5 ? '#a9dd8c' : '#72bd6b'; line(g, [[p[0], p[1]], [p[0] + 2, p[1] - 5]], c, 1.6); line(g, [[p[0] + 4, p[1]], [p[0] + 4, p[1] - 4]], c, 1.6); }
  for (let i = 0; i < 90; i++) { const p = P(R() * 21, R() * 21); ell(g, p[0], p[1], 2.3, 1.9, ['#fff', '#ffd25e', '#ff9fb4'][i % 3]); }
  const stones = ['#eedfd2', '#e4d2cc', '#f4e7d6', '#d9c8cb', '#e9d4c4'];
  const pave = (x, y, w, d) => flat(g, 0, 0, 0, g => { rr(g, x - .12, y - .12, w + .24, d + .24, .3, '#b6a3ba'); const q = .62; for (let j = 0; j * q < d; j++) for (let i = -1; i * q * 1.5 < w; i++) { const a = Math.max(x, x + i * q * 1.5 + (j % 2) * q * .75), b = Math.min(x + w, x + (i + 1) * q * 1.5 + (j % 2) * q * .75), e = Math.min(y + d, y + (j + 1) * q); if (b - a > .1 && e - y - j * q > .1) rr(g, a + .03, y + j * q + .03, b - a - .06, e - y - j * q - .06, .09, stones[R() * 5 | 0]); } });
  pave(9.1, 14, 2.6, 7.4); pave(14, 9.1, 7.2, 2.6); pave(17.8, .2, 2.4, 9); pave(.2, 14.5, 6, 2.3); pave(4.2, 4.2, 3, 3); pave(4.4, 9.3, 3, 3.4); pave(9.6, 4.4, 3.6, 3); pave(5.4, 4.3, 3.2, 1.6);
  flat(g, ...PLAZA.clock, 0, g => {
    ell(g, 0, 0, 6.15, 6.15, '#b6a3ba');
    for (let r = 0; r < 7; r++) { const a = 2 + r * .6, n = Math.round(a * 6.6 / (r % 2 ? .95 : .75)); for (let i = 0; i < n; i++) { const s = i / n * TAU + r, e = s + TAU / n - .05 / a; g.beginPath(); g.arc(0, 0, a + .55, s, e); g.arc(0, 0, a, e, s, true); g.closePath(); g.fillStyle = r === 2 ? ['#58b9bf', '#7fd0cd'][i % 2] : r === 5 ? ['#f3a08a', '#f7bd9c'][i % 2] : stones[R() * 5 | 0]; g.fill(); } }
    for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * Math.PI / 4); const l = i % 2 ? 4.1 : 5.15; poly(g, [[2.2, -.34], [l, 0], [2.2, 0]], '#31708f'); poly(g, [[2.2, .34], [l, 0], [2.2, 0]], '#ffcf4a'); g.restore(); }
  });
  g.restore();
  // pier
  for (const [x, y] of [[9.2, 22.4], [11.6, 22.4], [9.2, 24.6], [11.6, 24.6]]) cyl(g, x, y, -1.5, .14, 1.9, '#8a5a52', { top: '#d9a97c' });
  box(g, 9.1, 20.9, -.16, 2.6, 4, .16, '#b87a52'); flat(g, 9.1, 20.9, 0, g => { for (let i = 0; i < 13; i++) rr(g, .02, i * .308 + .02, 2.56, .27, .03, ['#dfa570', '#d5965f', '#e6b27f'][i % 3]); });
  for (const [x, y] of [[11.55, 22.4], [11.55, 24.7]]) { cyl(g, x, y, 0, .13, .42, '#31486b', { top: '#5f7aa6' }); }
}
function makePlaza() {
  PLAZA.pts = blob(10.5, 10.5, 11, 11, 11, .014, 4.2, 96);
  const o = [
    greatLamp(2.9, 2.9), cafe(1, 9), cottage(1, 5.5, 2.5, 2.7, 2.5, '#f7d79b', '#e9675a', 'y', 'Ferry office'), boutique(5.3, 1), arcade(9.4, .9), cottage(14.9, 1.2, 2.5, 2.3, 2.5, '#a9c8ef', '#7c5fb5', 'x'),
    tideClock(...PLAZA.clock), stall(15.9, 7.6, '#3fb6c8', '#fff3dc', ['#ff8a3d', '#e9574f', '#ffcf4a', '#8fd07b']), stall(7.2, 16.2, '#f6b93b', '#fff3dc', ['#f7b9c8', '#fff3dc', '#b39ae6', '#ff8fa8']),
    board(14.2, 5.4),
    tree(3.6, 18.7, 1, '#f29ab2', { bloom: '#ffe3ea' }), tree(1.5, 18.2, 1.05, '#4fa563'), tree(20.4, 7.6, .8, '#f2a34f'), tree(18.4, 14.2, 1.1), pine(-2.6, 13.9, .95), pine(-5.4, 14, 1.1), pine(-4, 17.7, .9), pine(-7.6, 17.2, 1.05), bush(-1.2, 17.6, .8), tree(17.2, -2.6, .8, '#4fb9b0'), tree(20.7, -4.6, .85, '#9a7bd6'), lamp(17.6, -.6), crystal(20.8, -1.6, .8, '#3fb6c8'), crystal(17.1, -6.4, 1, '#b07be0'), palm(24.2, 8.1, .9), palm(28.6, 8.7, 1), palm(26.4, 12.8, .85), rock(23, 12.6, .7, '#e8a08c'), tree(15.6, 18.6, 1.05, '#f29ab2', { bloom: '#ffe3ea' }), tree(18.8, 17.6, 1.2, '#4fa563'), tree(14.3, 1.4, .8, '#4fa563'),
    bush(5.2, 19, 1, '#4f9f57', '#ff8fa8'), bush(13.6, 19.6, 1, '#4f9f57', '#ffd25e'), bush(19.4, 12.6, .9), bush(16.9, 15.9, 1, '#5aa860', '#fff'), bush(4.9, 13.7, .8, '#5aa860', '#ffd25e'), bush(8.8, 3.4, .7), rock(6.8, 19.6, .8), rock(19.5, 15.3, .9),
    planter(6.2, 7.2), planter(14.8, 13.6, '#b39ae6'), planter(13.6, 6.9, '#ffb347'), lamp(6.5, 13.8), lamp(13.9, 12.6), lamp(8.2, 5.1), lamp(8.5, 19), lamp(12.3, 19), lamp(17.5, 8.9),
    bench(10.4, 16.2), bench(5.6, 11.9 + 2.9, 'R'), bench(16.3, 12.4), barrel(12.6, 20.1), crate(13.3, 20.3), crate(13.3, 20.3, .45, '#c98752', .6), crate(17.6, 7.1, .5),
    bunting([3, 9.2, 5.2], [6.2, 1.4, 5.6], 42, 15.5), bush(16.8, 19.6, .8, '#4f9f57', '#ff8fa8'), bush(19.2, 16.2, .8, '#5aa860', '#ffd25e'), rock(14.6, 20, .6),
  ];
  const walk = []; for (let y = 0; y < 42; y++) for (let x = 0; x < 42; x++) { const a = (x + .5) / 2, b = (y + .5) / 2; walk[y * 42 + x] = a > .8 && b > .8 && a < 20.4 && b < 20.4 && !o.some(q => q.block && a > q.block[0] - .2 && b > q.block[1] - .2 && a < q.block[0] + q.block[2] + .2 && b < q.block[1] + q.block[3] + .2); }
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
