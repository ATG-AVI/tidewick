'use strict';
// Drawing kit. Everything on screen is painted from these primitives, so scale,
// light direction (upper left) and shadow colour stay the same in every location.
const TAU = Math.PI * 2;
const U = 32, V = 16, Z = 38; // 2:1 dimetric projection: px per world unit
const P = (x, y, z = 0) => [(x - y) * U, (x + y) * V - z * Z];

const INK = '#123047';
const rgb = c => { const n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const mix = (a, b, t) => {
  const A = rgb(a), B = rgb(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
};
const lite = (c, t) => mix(c, '#fff4cf', t);   // lights lean to lamplight
const dark = (c, t) => mix(c, '#2b2466', t);   // shadows lean to violet, never black
const rgba = (c, a) => `rgba(${rgb(c).join(',')},${a})`;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
function rng(seed) {
  return () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

function poly(g, pts, fill, stroke, lw = 1) {
  g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
}
function line(g, pts, c, lw = 1) {
  g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]));
  g.strokeStyle = c; g.lineWidth = lw; g.lineCap = g.lineJoin = 'round'; g.stroke();
}
const vg = (g, y0, y1, a, b) => { const k = g.createLinearGradient(0, y0, 0, y1); k.addColorStop(0, a); k.addColorStop(1, b); return k; };
const hg = (g, x0, x1, ...c) => { const k = g.createLinearGradient(x0, 0, x1, 0); c.forEach((v, i) => k.addColorStop(i / (c.length - 1), v)); return k; };
const ell = (g, x, y, rx, ry, c) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); if (c) { g.fillStyle = c; g.fill(); } };
const at = (g, x, y, z, fn) => { const p = P(x, y, z); g.save(); g.translate(p[0], p[1]); fn(g); g.restore(); };
function rr(g, x, y, w, h, r, c) { g.beginPath(); g.roundRect(x, y, w, h, r); if (c) { g.fillStyle = c; g.fill(); } }

// Flat art on a wall. u runs left to right, v runs down; both in world units.
function faceL(g, x, y, zTop, fn) { const o = P(x, y, zTop); g.save(); g.transform(U, V, 0, Z, o[0], o[1]); fn(g); g.restore(); }
function faceR(g, x, y, zTop, fn) { const o = P(x, y, zTop); g.save(); g.transform(U, -V, 0, Z, o[0], o[1]); fn(g); g.restore(); }
function flat(g, x, y, z, fn) { const o = P(x, y, z); g.save(); g.transform(U, V, -U, V, o[0], o[1]); fn(g); g.restore(); }

function box(g, x, y, z, w, d, h, c, o = {}) {
  const A = P(x, y + d, z + h), B = P(x + w, y + d, z + h), C = P(x + w, y, z + h), D = P(x, y, z + h);
  const a = P(x, y + d, z), b = P(x + w, y + d, z), e = P(x + w, y, z);
  poly(g, [A, B, b, a], vg(g, A[1], b[1], lite(c, .14), dark(c, .12)));
  poly(g, [B, C, e, b], vg(g, C[1], b[1], dark(c, .17), dark(c, .36)));
  poly(g, [D, C, B, A], o.top || lite(c, .32));
  line(g, [A, B, C], rgba(lite(c, .75), .55), 1);
  line(g, [B, b], rgba(lite(c, .6), .35), 1);
}

// Extruded convex or gently curved outline (world points, clockwise on screen).
function prism(g, pts, z, h, c, o = {}) {
  const inset = o.inset || 0, n = pts.length;
  const cx = pts.reduce((s, p) => s + p[0], 0) / n, cy = pts.reduce((s, p) => s + p[1], 0) / n;
  const low = p => P(lerp(p[0], cx, inset), lerp(p[1], cy, inset), z), up = p => P(p[0], p[1], z + h);
  const area = pts.reduce((s, p, i) => { const q = pts[(i + 1) % n]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
  for (let i = 0; i < n; i++) {
    const p = pts[i], q = pts[(i + 1) % n], s = Math.sign(area);
    const nx = (q[1] - p[1]) * s, ny = -(q[0] - p[0]) * s;
    if (nx + ny <= 0) continue;
    const t = .5 + .5 * nx / (Math.abs(nx) + Math.abs(ny));
    const A = up(p), B = up(q), C = low(q), D = low(p), f = mix(lite(c, .12), dark(c, .3), t);
    poly(g, [A, B, C, D], vg(g, A[1], D[1] + .1, f, dark(f, .22)), f, .8);
  }
  poly(g, pts.map(up), o.top || lite(c, .3));
}

function cyl(g, x, y, z, r, h, c, o = {}) {
  const r2 = o.r2 ?? r, a = P(x, y, z), b = P(x, y, z + h), rx = r * U * 1.414, ry = r * V * 1.414, qx = r2 * U * 1.414, qy = r2 * V * 1.414;
  g.beginPath(); g.ellipse(a[0], a[1], rx, ry, 0, 0, Math.PI); g.lineTo(b[0] - qx, b[1]); g.ellipse(b[0], b[1], qx, qy, 0, Math.PI, 0, true); g.closePath();
  g.fillStyle = hg(g, a[0] - rx, a[0] + rx, lite(c, .1), lite(c, .28), c, dark(c, .2), dark(c, .4)); g.fill();
  if (!o.open) { ell(g, b[0], b[1], qx, qy, o.top || lite(c, .32)); g.strokeStyle = rgba(lite(c, .8), .5); g.lineWidth = 1; g.stroke(); }
}
function cone(g, x, y, z, r, h, c, rows = 0) {
  const a = P(x, y, z), b = P(x, y, z + h), rx = r * U * 1.414, ry = r * V * 1.414;
  g.beginPath(); g.ellipse(a[0], a[1], rx, ry, 0, 0, Math.PI); g.quadraticCurveTo(a[0] - rx * .4, lerp(a[1], b[1], .55), b[0], b[1]); g.quadraticCurveTo(a[0] + rx * .4, lerp(a[1], b[1], .55), a[0] + rx, a[1]); g.closePath();
  g.fillStyle = hg(g, a[0] - rx, a[0] + rx, lite(c, .12), lite(c, .32), c, dark(c, .24), dark(c, .42)); g.fill();
  g.save(); g.clip();
  for (let i = 1; i < rows; i++) { const t = i / rows; g.beginPath(); g.ellipse(a[0], lerp(a[1], b[1], t), rx * (1 - t) * 1.05, ry * (1 - t), 0, 0, Math.PI); g.strokeStyle = rgba(dark(c, .6), .3); g.lineWidth = 1.6; g.stroke(); }
  g.restore();
}
function dome(g, x, y, z, r, c, k = 1, alpha = 1) {
  const a = P(x, y, z), rx = r * U * 1.414, ry = r * V * 1.414, H = rx * k;
  g.beginPath(); g.ellipse(a[0], a[1], rx, ry, 0, 0, Math.PI); g.ellipse(a[0], a[1], rx, H, 0, Math.PI, TAU); g.closePath();
  const q = g.createRadialGradient(a[0] - rx * .35, a[1] - H * .6, rx * .1, a[0], a[1] - H * .2, rx * 1.25);
  q.addColorStop(0, rgba(lite(c, .6), alpha)); q.addColorStop(.45, rgba(c, alpha)); q.addColorStop(1, rgba(dark(c, .42), alpha)); g.fillStyle = q; g.fill();
}
function ball(g, x, y, r, c) {
  const q = g.createRadialGradient(x - r * .35, y - r * .45, r * .08, x, y, r * 1.05);
  q.addColorStop(0, lite(c, .5)); q.addColorStop(.5, c); q.addColorStop(1, dark(c, .34)); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
}

const L2 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
function slope(g, r0, r1, e1, e0, c, rows) { // ridge r0-r1, eave e0-e1
  poly(g, [r0, r1, e1, e0], vg(g, Math.min(r0[1], r1[1]), Math.max(e0[1], e1[1]), lite(c, .2), dark(c, .12)));
  for (let i = 1; i <= rows; i++) {
    const a = L2(r0, e0, i / rows), b = L2(r1, e1, i / rows), n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 11));
    g.beginPath(); g.moveTo(a[0], a[1]);
    for (let j = 0; j < n; j++) { const q = L2(a, b, (j + 1) / n), m = L2(a, b, (j + .5) / n); g.quadraticCurveTo(m[0], m[1] + 5, q[0], q[1]); }
    g.strokeStyle = rgba(dark(c, .55), .42); g.lineWidth = 1.5; g.stroke();
  }
}
function gable(g, x, y, z, w, d, r, c, wall, o = {}) {
  const e = o.e ?? .18, tr = o.trim || lite(c, .7), dz = r * e / ((o.axis === 'y' ? w : d) / 2), rows = o.rows || Math.max(3, Math.round(r * 3.2));
  if (o.axis === 'y') {
    const m = x + w / 2, R0 = P(m, y - e, z + r), R1 = P(m, y + d + e, z + r), E0 = P(x + w + e, y - e, z - dz), E1 = P(x + w + e, y + d + e, z - dz), B0 = P(x - e, y - e, z - dz), B1 = P(x - e, y + d + e, z - dz);
    poly(g, [R0, R1, B1, B0], dark(c, .1));
    const t = P(m, y + d, z + r); poly(g, [P(x, y + d, z), P(x + w, y + d, z), t], vg(g, t[1], t[1] + r * Z, lite(wall, .18), lite(wall, .08)));
    o.gable && faceL(g, m, y + d, z + r, o.gable);
    slope(g, R0, R1, E1, E0, dark(c, .2), rows);
    line(g, [B1, R1, E1], dark(tr, .3), 6); line(g, [B1, R1, E1], tr, 4);
  } else {
    const m = y + d / 2, R0 = P(x - e, m, z + r), R1 = P(x + w + e, m, z + r), E0 = P(x - e, y + d + e, z - dz), E1 = P(x + w + e, y + d + e, z - dz), B0 = P(x - e, y - e, z - dz), B1 = P(x + w + e, y - e, z - dz);
    poly(g, [R0, R1, B1, B0], dark(c, .3));
    const t = P(x + w, m, z + r); poly(g, [P(x + w, y + d, z), P(x + w, y, z), t], vg(g, t[1], t[1] + r * Z, dark(wall, .14), dark(wall, .2)));
    o.gable && faceR(g, x + w, m, z + r, o.gable);
    slope(g, R0, R1, E1, E0, c, rows);
    line(g, [E1, R1, B1], dark(tr, .34), 6); line(g, [E1, R1, B1], dark(tr, .1), 4);
  }
}
function pyramid(g, x, y, z, w, d, r, c, e = .18, rows = 5) {
  const T = P(x + w / 2, y + d / 2, z + r), A = P(x - e, y + d + e, z), B = P(x + w + e, y + d + e, z), C = P(x + w + e, y - e, z), D = P(x - e, y - e, z);
  poly(g, [T, C, D], dark(c, .3)); poly(g, [T, D, A], dark(c, .05));
  slope(g, T, T, B, A, c, rows); slope(g, T, T, C, B, dark(c, .24), rows);
  line(g, [T, B], rgba(lite(c, .7), .6), 2); line(g, [A, B, C], dark(c, .35), 2.5);
}
function awning(g, side, x, y, z, len, out, drop, c1, c2, n = 7) {
  for (let i = 0; i < n; i++) {
    const a = len * i / n, b = len * (i + 1) / n, c = i % 2 ? c2 : c1, q = side === 'L' ? [P(x + a, y, z), P(x + b, y, z), P(x + b, y + out, z - drop), P(x + a, y + out, z - drop)] : [P(x, y - a, z), P(x, y - b, z), P(x + out, y - b, z - drop), P(x + out, y - a, z - drop)];
    const s = side === 'L' ? c : dark(c, .12);
    poly(g, q, vg(g, q[0][1], q[3][1] + 1, lite(s, .25), s));
    g.beginPath(); g.moveTo(...q[3]); g.lineTo(...q[2]); const m = L2(q[2], q[3], .5); g.lineTo(q[2][0], q[2][1] + 4); g.quadraticCurveTo(m[0], m[1] + 13, q[3][0], q[3][1] + 4); g.closePath(); g.fillStyle = dark(s, .14); g.fill();
  }
}

// --- things that go on walls (u, v units) ---
function win(g, u, v, w, h, o = {}) {
  const f = o.frame || '#fff3dc', b = .07, lit = o.lit, r = o.arch ? [w / 2, w / 2, .04, .04] : .05;
  rr(g, u - b, v - b, w + 2 * b, h + 2 * b, o.arch ? [w / 2 + b, w / 2 + b, .05, .05] : .07, f);
  rr(g, u, v, w, h, r); const k = g.createLinearGradient(u, v, u + w * .5, v + h); const a = lit ? ['#fff0a8', '#ffb84d'] : ['#bdeef0', '#4b9fb8'];
  k.addColorStop(0, a[0]); k.addColorStop(1, a[1]); g.fillStyle = k; g.fill();
  g.save(); g.clip(); g.fillStyle = 'rgba(255,255,255,.32)'; g.beginPath(); g.moveTo(u, v + h * .55); g.lineTo(u + w * .55, v); g.lineTo(u + w * .8, v); g.lineTo(u, v + h * .85); g.fill(); g.restore();
  if (!o.plain) { g.fillStyle = f; g.fillRect(u + w / 2 - .025, v, .05, h); g.fillRect(u, v + h * .5 - .025, w, .05); }
  if (o.box) { rr(g, u - .1, v + h + .05, w + .2, .17, .03, '#9a5a3c'); for (let i = 0; i < 6; i++) { ell(g, u + (i + .5) * w / 6, v + h + .04, .09, .09, i % 2 ? '#5fb85a' : '#4aa05a'); ell(g, u + (i + .5) * w / 6, v + h - .01, .05, .05, [o.box, '#fff', '#ffd25e'][i % 3]); } }
}
function door(g, u, v, w, h, c, o = {}) {
  rr(g, u - .08, v - .08, w + .16, h + .08, [w / 2, w / 2, 0, 0], o.frame || '#fff3dc');
  rr(g, u, v, w, h, [w / 2, w / 2, 0, 0], c); g.save(); g.clip(); g.fillStyle = rgba(dark(c, .5), .35); for (let i = 1; i < 4; i++) g.fillRect(u + w * i / 4, v, .025, h); g.restore();
  ell(g, u + w / 2, v + h * .32, w * .22, w * .22, o.lit ? '#ffd873' : '#a9e0e4'); ell(g, u + w * .82, v + h * .6, .045, .045, '#ffd25e');
}
function label(g, s, u, v, size, c, o = {}) {
  g.save(); g.translate(u, v); g.scale(size / 100, size / 100); g.font = `${o.weight || 400} 100px "${o.font || 'Bagel Fat One'}"`; g.textAlign = o.align || 'center'; g.textBaseline = 'middle';
  if (o.stroke) { g.strokeStyle = o.stroke; g.lineWidth = o.lw || 22; g.lineJoin = 'round'; g.strokeText(s, 0, 0); } g.fillStyle = c; g.fillText(s, 0, 0); g.restore();
}
function plank(g, u, v, w, h, c) { rr(g, u, v + .05, w, h, .1, dark(c, .4)); rr(g, u, v, w, h, .1, c); rr(g, u + .05, v + .05, w - .1, h - .1, .07); g.strokeStyle = rgba(lite(c, .7), .6); g.lineWidth = .025; g.stroke(); }

const SH = 'rgba(43,36,102,.24)';
const shBox = (x, y, w, d, s) => g => poly(g, [P(x, y + d), P(x + w, y + d), P(x + w + s, y + d - s), P(x + w + s, y - s), P(x + s, y - s), P(x, y)], SH);
const shOval = (x, y, r, k = 1.7) => g => { const p = P(x, y); ell(g, p[0] + r * U * .7, p[1], r * U * k, r * V * 1.35, SH); };

function glow(g, x, y, r, c, a) {
  const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, rgba(c, a)); q.addColorStop(.35, rgba(c, a * .4)); q.addColorStop(1, rgba(c, 0));
  g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r);
}
