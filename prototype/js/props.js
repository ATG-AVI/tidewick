'use strict';
// Scene objects. draw() is baked to a sprite once; live() runs every frame on top of it.
// r and h are the sprite's half width and height in px; depth defaults to x + y.
const ob = (x, y, draw, o = {}) => ({ x, y, draw, r: 60, h: 120, below: 40, d: x + y, ...o });

function tree(x, y, s = 1, c = '#58ad5b', o = {}) {
  return ob(x, y, g => at(g, x, y, 0, g => {
    g.scale(s, s); const b = '#8a5a44';
    g.beginPath(); g.moveTo(-9, 2); g.quadraticCurveTo(-4, -18, -6, -44); g.lineTo(6, -44); g.quadraticCurveTo(4, -18, 11, 3); g.quadraticCurveTo(0, 6, -9, 2); g.fillStyle = hg(g, -9, 10, lite(b, .25), b, dark(b, .35)); g.fill();
    const R = rng(x * 91 + y * 17 | 0), P0 = [[14, -50, 21, .22], [-15, -49, 21, .1], [0, -58, 25, .08], [18, -68, 20, .12], [-18, -70, 21, 0], [1, -84, 23, 0]];
    for (const [a, q, r, k] of P0) ball(g, a, q, r, dark(c, k));
    for (let i = 0; i < 46; i++) { const a = R() * TAU, q = Math.sqrt(R()) * 33, X = Math.cos(a) * q, Y = -68 + Math.sin(a) * q * .95; g.save(); g.translate(X, Y); g.rotate(R() * 3); ell(g, 0, 0, 3.6, 1.9, rgba(X + Y + 68 < 4 ? lite(c, .55) : dark(c, .4), .5)); g.restore(); }
    if (o.bloom) for (let i = 0; i < 22; i++) { const a = R() * TAU, q = Math.sqrt(R()) * 33; ell(g, Math.cos(a) * q, -68 + Math.sin(a) * q, 2.4, 2.4, o.bloom); }
  }), { r: 52 * s, h: 118 * s, sway: .018, shadow: shOval(x, y, .55 * s), block: [x - .3, y - .3, .6, .6], ...o });
}
function pine(x, y, s = 1, c = '#3d8a72', snow) {
  return ob(x, y, g => at(g, x, y, 0, g => {
    g.scale(s, s); rr(g, -5, -16, 10, 18, 3, '#7a4f44');
    for (let i = 0; i < 4; i++) {
      const w = 33 - i * 6.5, y0 = -12 - i * 19, y1 = y0 - 34; g.beginPath(); g.moveTo(0, y1); g.quadraticCurveTo(-w * .35, y0 - 12, -w, y0);
      for (let j = 0; j < 5; j++) g.quadraticCurveTo(-w + (j + .5) * w * .4, y0 + 9, -w + (j + 1) * w * .4, y0 + (j < 4 ? 2 : 0)); g.quadraticCurveTo(w * .35, y0 - 12, 0, y1); g.closePath();
      g.fillStyle = hg(g, -w, w, lite(c, .22), c, dark(c, .38)); g.fill();
      if (snow) { g.beginPath(); g.moveTo(0, y1); g.quadraticCurveTo(-w * .35, y0 - 12, -w * .82, y0 - 3); g.quadraticCurveTo(-w * .3, y0 - 12, 0, y0 - 6); g.quadraticCurveTo(w * .3, y0 - 14, w * .5, y0 - 9); g.quadraticCurveTo(w * .2, y0 - 18, 0, y1); g.fillStyle = '#f5fbff'; g.fill(); }
    }
  }), { r: 40 * s, h: 112 * s, sway: .012, shadow: shOval(x, y, .5 * s), block: [x - .3, y - .3, .6, .6] });
}
function palm(x, y, s = 1) {
  return ob(x, y, g => at(g, x, y, 0, g => {
    g.scale(s, s); g.beginPath(); g.moveTo(-6, 1); g.quadraticCurveTo(-3, -44, 13, -82); g.lineTo(20, -79); g.quadraticCurveTo(7, -42, 7, 2); g.closePath(); g.fillStyle = hg(g, -6, 16, '#d6a878', '#a8724f', '#704a52'); g.fill();
    for (let i = 1; i < 8; i++) line(g, [[-5 + i * i * .28, -i * 10], [6 + i * i * .2, -i * 10 + 2]], 'rgba(80,45,60,.35)', 1.5);
    for (const [a, l, k] of [[-2.7, 44, .3], [-.5, 44, .32], [.15, 44, .2], [3.05, 46, .08], [-1.1, 36, .15], [-2.1, 38, 0], [.8, 34, .1], [2.35, 36, 0]]) {
      g.save(); g.translate(16, -81); const ex = Math.cos(a) * l, ey = Math.sin(a) * l * .55; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(ex * .55, ey - 17, ex, ey + 13); g.quadraticCurveTo(ex * .5, ey + 2, 0, 5); g.closePath(); g.fillStyle = dark('#5dbb72', k); g.fill(); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(ex * .55, ey - 12, ex, ey + 13); g.strokeStyle = 'rgba(255,255,210,.45)'; g.lineWidth = 1.2; g.stroke(); g.restore();
    } ball(g, 12, -77, 5, '#8a5a3c'); ball(g, 20, -76, 5, '#9c6a45');
  }), { r: 66 * s, h: 125 * s, sway: .02, shadow: shOval(x, y, .6 * s) });
}
const bush = (x, y, s = 1, c = '#4f9f57', f) => ob(x, y, g => at(g, x, y, 0, g => { g.scale(s, s); ball(g, 11, -8, 11, dark(c, .14)); ball(g, -11, -8, 11, c); ball(g, 0, -14, 14, c); if (f) for (const [a, b] of [[-13, -12], [-4, -20], [5, -13], [13, -12], [-3, -8], [9, -20]]) { ell(g, a, b, 3.2, 3.2, f); ell(g, a, b, 1.2, 1.2, '#fff2b0'); } }), { r: 28 * s, h: 34 * s, below: 12, shadow: shOval(x, y, .4 * s), block: [x - .3, y - .3, .6, .6] });
const rock = (x, y, s = 1, c = '#9a93b5') => ob(x, y, g => at(g, x, y, 0, g => { g.scale(s, s); poly(g, [[-18, 2], [-15, -14], [-3, -23], [5, -10], [3, 7]], lite(c, .25)); poly(g, [[-3, -23], [11, -17], [19, 0], [3, 7], [5, -10]], dark(c, .2)); poly(g, [[-15, -14], [-3, -23], [11, -17], [5, -10]], lite(c, .5)); }), { r: 24 * s, h: 28 * s, below: 12, shadow: shOval(x, y, .4 * s) });

function lamp(x, y) {
  return ob(x, y, (g, E) => at(g, x, y, 0, g => {
    ell(g, 0, 0, 9, 5, '#2b3f63'); rr(g, -2.5, -70, 5, 70, 2, hg(g, -3, 3, '#6d87ad', '#31486b')); rr(g, -5, -10, 10, 9, 3, '#3c5680');
    g.beginPath(); g.moveTo(0, -70); g.bezierCurveTo(0, -84, 16, -84, 16, -72); g.strokeStyle = '#3c5680'; g.lineWidth = 3.5; g.lineCap = 'round'; g.stroke();
    g.beginPath(); g.moveTo(9, -64); g.quadraticCurveTo(16, -78, 23, -64); g.closePath(); g.fillStyle = '#e9574f'; g.fill(); rr(g, 10, -64, 12, 14, [1, 1, 6, 6], E.night > .3 ? '#ffe28a' : '#fff6d8'); g.strokeStyle = '#31486b'; g.lineWidth = 1.4; g.stroke();
  }), { r: 30, h: 90, below: 10, shadow: shOval(x, y, .18, 3), light: [16, -57, 105, '#ffbf52'], block: [x - .2, y - .2, .4, .4] });
}
const crate = (x, y, s = .6, c = '#d49a5b', z = 0) => ob(x, y, g => { box(g, x - s / 2, y - s / 2, z, s, s, s, c); faceL(g, x - s / 2, y + s / 2, z + s, g => { g.strokeStyle = dark(c, .35); g.lineWidth = .05; g.strokeRect(.05, .05, s - .1, s - .1); g.beginPath(); g.moveTo(.05, .05); g.lineTo(s - .05, s - .05); g.stroke(); }); }, { r: 34, h: 70, d: x + y + z * .1, shadow: z ? null : shBox(x - s / 2, y - s / 2, s, s, .25), block: [x - s / 2, y - s / 2, s, s] });

// ---------- Everhaven Plaza buildings ----------
// How far each door or gate is open, 0 to 1, by id. main.js eases these on hover; live() reads them.
const OPEN = {};
const hullBox = (x, y, w, d, h, r) => [[x, y + d, 0], [x + w, y + d, 0], [x + w, y, 0], [x + w, y, h], [x + w / 2, y + d / 2, h + r], [x, y + d, h]];
// Draws an object made at the origin larger or smaller, standing at x, y.
function big(fn, x, y, k, id) {
  const o = fn(0, 0), p = P(x, y), m = f => f && ((g, ...a) => { g.save(); g.translate(p[0], p[1]); g.scale(k, k); f(g, ...a); g.restore(); }), q = ([a, b, z, ...rest]) => [x + a * k, y + b * k, z * k, ...rest];
  return { ...o, id, x: x + o.x * k, y: y + o.y * k, d: x + y + o.d * k, r: o.r * k, h: o.h * k, below: o.below * k, draw: m(o.draw), live: m(o.live), shadow: m(o.shadow), block: [x + o.block[0] * k, y + o.block[1] * k, o.block[2] * k, o.block[3] * k], hull: o.hull?.map(q), lights: o.lights?.map(l => { const n = q(l); n[3] *= k; return n; }), beam: o.beam && q(o.beam) };
}
// A door swung outwards by k, with warm light behind it
function swing(g, u, v, w, h, c, k) {
  const arch = [w / 2, w / 2, 0, 0], e = u + w * (1 - .74 * k), s = h * .13 * k; rr(g, u, v, w, h, arch, vg(g, v, v + h, '#fff3b8', '#ffb347')); g.fillStyle = 'rgba(160,80,50,.35)'; g.fillRect(u, v + h * .86, w, h * .14);
  const leaf = () => { g.beginPath(); g.moveTo(u, v + h); g.lineTo(u, v + w * .45); g.quadraticCurveTo(u + (e - u) * .1, v + s * .4, u + (e - u) * .5, v + s * .5); g.quadraticCurveTo(u + (e - u) * .92, v + s * .7, e, v + w * .45 + s); g.lineTo(e, v + h + s); g.closePath(); };
  leaf(); g.fillStyle = dark(c, .22 * k); g.fill(); ell(g, (u + e) / 2, v + h * .34 + s * .5, (e - u) * .2, w * .2, '#a9e0e4'); ell(g, e - (e - u) * .18, v + h * .6 + s, w * .045, w * .055, '#ffd25e');
}
function shell(g, x, y, w, d, h, wall, front, side) {
  box(g, x - .1, y - .1, 0, w + .2, d + .2, .28, '#8f86b8'); box(g, x, y, .28, w, d, h - .28, wall);
  for (const [fn, a, b, len, f] of [[faceL, x, y + d, w, front], [faceR, x + w, y + d, d, side]]) fn(g, a, b, h, g => {
    g.fillStyle = 'rgba(43,36,102,.10)'; const R = rng(len * 77 | 0); for (let i = 0; i < len * h * 2; i++) rr(g, R() * (len - .3), R() * (h - .5), .26, .11, .03, 'rgba(255,255,255,.14)');
    g.fillStyle = lite(wall, .55); g.fillRect(0, 0, .11, h - .28); g.fillRect(len - .11, 0, .11, h - .28); f && f(g);
  });
}
function cafe(x, y) {
  const w = 3.2, d = 4.4, h = 3.1;
  return ob(x + w / 2, y + d / 2, (g, E) => {
    const lit = E.night > .3, wall = '#4fb0a8';
    shell(g, x, y, w, d, h, wall, g => { win(g, .55, .9, .8, 1, { lit, box: '#ff6f91' }); win(g, 1.85, .9, .8, 1, { lit, box: '#ffb347' }); },
      g => { win(g, .45, 1.15, 1.15, 1.1, { lit, box: '#ff6f91' }); door(g, 1.95, 1.02, .85, 1.8, '#e9574f', { lit }); win(g, 3.05, 1.15, .95, 1.1, { lit, box: '#ffb347' }); });
    awning(g, 'R', x + w, y + d - .25, h - .68, d - .5, .55, .24, '#e9574f', '#fff3dc', 9);
    gable(g, x, y, h, w, d, 1.75, '#f0a03c', wall, { axis: 'y', gable: g => win(g, -.3, .75, .6, .7, { lit, arch: 1 }) });
  }, { r: 190, h: 350, below: 100, d: x + y + w / 2 + d / 2, shadow: shBox(x, y, w, d, 1.3), block: [x, y, w + .3, d],
    hull: hullBox(x, y, w, d, h, 2.7), live: (g, t) => {
      const o = OPEN.grind || 0; if (o > .01) { faceR(g, x + w, y + d, h, g => swing(g, 1.95, 1.02, .85, 1.8, '#e9574f', o)); awning(g, 'R', x + w, y + d - .25, h - .68, d - .5, .55, .24, '#e9574f', '#fff3dc', 9); }
      at(g, x + w * .5, y + 1.1, h + 1.62, g => { g.rotate(Math.sin(t * 7) * .13 * o); g.translate(0, -Math.abs(Math.sin(t * 7)) * 5 * o); g.beginPath(); g.ellipse(21, -18, 11, 11, 0, 0, TAU); g.strokeStyle = '#d9dcef'; g.lineWidth = 6; g.stroke(); g.beginPath(); g.moveTo(-23, -36); g.quadraticCurveTo(-21, 0, -9, 4); g.quadraticCurveTo(0, 7, 9, 4); g.quadraticCurveTo(21, 0, 23, -36); g.closePath(); g.fillStyle = hg(g, -23, 23, '#fff', '#f8f4ee', '#b9b4d6'); g.fill(); ell(g, 0, -36, 23, 8, '#fff'); ell(g, 0, -35.5, 19, 6, '#7a4636'); ell(g, -3, -36, 8, 2.4, '#d9a26e'); label(g, '~', 0, -15, 34, '#e9574f'); });
      at(g, x + w * .5, y + 1.1, h + 2.7, g => { for (let i = 0; i < 4; i++) { const k = (t * .28 + i / 4) % 1; ell(g, Math.sin(k * 6 + i) * 7, -k * (52 + 26 * o), (5 + k * 10) * (1 + o * .5), (5 + k * 8) * (1 + o * .5), `rgba(255,255,255,${(.42 + .3 * o) * (1 - k) * Math.min(1, k * 5)})`); } });
    },
    lights: [[x + w + .6, y + 2.2, 1.4, 120, '#ffb347']] });
}
function arcade(x, y) {
  const w = 4.6, d = 3.2, h = 3.7, bulbs = [];
  for (let i = 0; i <= 16; i++) { bulbs.push([.45 + i * 3.7 / 16, .28], [.45 + i * 3.7 / 16, 1.24]); } for (let i = 1; i < 5; i++) bulbs.push([.45, .28 + i * .192], [4.15, .28 + i * .192]);
  return ob(x + w / 2, y + d / 2, (g, E) => {
    const lit = E.night > .3, wall = '#7a5cc4';
    shell(g, x, y, w, d, h, wall, g => {
      win(g, .4, 1.95, 1.05, 1.1, { lit, frame: '#3fd0c9', plain: 1 }); win(g, 3.15, 1.95, 1.05, 1.1, { lit, frame: '#3fd0c9', plain: 1 }); rr(g, 1.68, 1.68, 1.24, 1.74, .1, '#ffcf4a'); rr(g, 1.78, 1.78, 1.04, 1.64, .06, '#3b2a6e'); rr(g, 1.84, 1.84, .44, 1.52, .04, lit ? '#ffd873' : '#83d8e0'); rr(g, 2.33, 1.84, .44, 1.52, .04, lit ? '#ffc04d' : '#6fc6d4');
      for (const [a, c] of [[.55, '#ff6f91'], [1, '#3fd0c9'], [3.3, '#ffcf4a'], [3.75, '#ff6f91']]) { rr(g, a, 2.35, .32, .7, .05, c); rr(g, a + .05, 2.43, .22, .2, .03, '#2b2466'); }
    }, g => { for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) win(g, .4 + i * .95, .7 + j * 1.3, .6, .75, { lit, frame: '#b9a3ee' }); });
    box(g, x - .12, y - .12, h, w + .24, d + .24, .3, '#ff6f91', { top: '#54408f' }); box(g, x + .25, y + .25, h + .18, w - .5, d - .5, .02, '#54408f', { top: '#6b53b0' });
    faceL(g, x, y + d + .14, h + .05, g => { rr(g, .3, .12, 4, 1.28, .2, '#2b2466'); rr(g, .36, .18, 3.88, 1.16, .16, '#ffcf4a'); rr(g, .56, .38, 3.48, .76, .1, '#3b2a6e'); ell(g, 1.1, .76, .2, .2, '#ff6f91'); poly(g, [[1.68, .95], [1.9, .55], [2.12, .95]], '#3fd0c9'); rr(g, 2.5, .57, .38, .38, .05, '#ffcf4a'); line(g, [[3.3, .6], [3.64, .92]], '#fff3dc', .1); line(g, [[3.64, .6], [3.3, .92]], '#fff3dc', .1); });
  }, { r: 200, h: 340, below: 100, d: x + y + w / 2 + d / 2, shadow: shBox(x, y, w, d, 1.5), block: [x, y, w, d + .3],
    hull: hullBox(x, y, w, d, h, 2.5), live: (g, t) => {
      const o = OPEN.pixel || 0; faceL(g, x, y + d + .14, h + .05, g => bulbs.forEach(([a, b], i) => ell(g, a, b, .05 + .025 * o, .05 + .025 * o, (i + Math.floor(t * (o > .1 ? 11 : 4))) % 3 ? '#fff6d0' : '#ff8a3d')));
      if (o > .01) faceL(g, x, y + d, h, g => { rr(g, 1.84, 1.84, .93, 1.52, .04, vg(g, 1.84, 3.36, '#fff3b8', '#ff9ad0')); const e = .44 * (1 - .86 * o); rr(g, 1.84, 1.84, e, 1.52, .03, '#83d8e0'); rr(g, 2.77 - e, 1.84, e, 1.52, .03, '#6fc6d4'); });
      at(g, x + 2.3, y + 1.4, h + .2, g => { rr(g, -34, -18, 68, 24, 9, dark('#3fb6c8', .3)); rr(g, -34, -26, 68, 24, 9, '#4fc6d4'); ell(g, 21, -15, 7, 4, '#ffcf4a'); ell(g, -21, -15, 7, 4, '#ff6f91'); g.translate(0, -22); g.rotate(Math.sin(t * 8) * .42 * o); rr(g, -5, -52, 10, 54, 4, hg(g, -5, 5, '#fff', '#8d8fbb')); ball(g, 0, -56, 17, '#ff5d6e'); });
    },
    lights: [[x + 2.3, y + d + .3, 3, 150, '#ff9ad0'], [x + 2.3, y + d + .6, 1, 110, '#ffc94a']] });
}
function boutique(x, y) {
  const w = 3.1, d = 2.8, h = 3.3;
  return ob(x + w / 2, y + d / 2, (g, E) => {
    const lit = E.night > .3, wall = '#f59bb0';
    shell(g, x, y, w, d, h, wall, g => {
      win(g, .28, 1.3, 1.15, 1.45, { lit, plain: 1, arch: 1 }); door(g, 1.82, 1.25, .84, 1.77, '#31708f', { lit });
      poly(g, [[.72, 1.75], [1, 1.75], [1.18, 2.72], [.54, 2.72]], '#f6b93b'); ell(g, .86, 1.64, .1, .1, '#fff3dc');
    }, g => { win(g, .45, 1, .7, 1.2, { lit, arch: 1, box: '#fff' }); win(g, 1.65, 1, .7, 1.2, { lit, arch: 1, box: '#ff6f91' }); });
    awning(g, 'L', x + .15, y + d, h - .68, w - .3, .5, .24, '#31708f', '#fff3dc', 7);
    pyramid(g, x, y, h, w, d, 1.9, '#4a86b8', .2, 6);
  }, { r: 160, h: 290, below: 90, d: x + y + w / 2 + d / 2, shadow: shBox(x, y, w, d, 1.3), block: [x, y, w, d + .3], hull: hullBox(x, y, w, d, h, 2.8), live: (g, t) => {
      const o = OPEN.style || 0; if (o > .01) { faceL(g, x, y + d, h, g => swing(g, 1.82, 1.25, .84, 1.77, '#31708f', o)); awning(g, 'L', x + .15, y + d, h - .68, w - .3, .5, .24, '#31708f', '#fff3dc', 7); }
      at(g, x + w / 2, y + d / 2, h + 1.72, g => { line(g, [[0, 8], [0, -12]], '#ffd25e', 4); g.translate(0, -20); g.scale(lerp(1, Math.cos(t * 5), o), 1); ell(g, 0, 0, 17, 17, '#ffd25e'); ell(g, 0, 0, 13, 13, '#f0a93a'); for (const [a, b] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) ell(g, a, b, 2.6, 2.6, '#8a4c3a'); });
    }, lights: [[x + 1.4, y + d + .5, 1.2, 110, '#ffcf7a']] });
}
function cottage(x, y, w, d, h, wall, roof, axis, name) {
  return ob(x + w / 2, y + d / 2, (g, E) => {
    const lit = E.night > .3; shell(g, x, y, w, d, h, wall, g => { win(g, w / 2 - .35, .7, .7, .9, { lit, box: '#ffb347' }); }, g => { door(g, d * .18, h - 1.95, .8, 1.67, '#31708f', { lit }); win(g, d * .6, h - 1.9, .75, .9, { lit, box: '#ff6f91' }); });
    gable(g, x, y, h, w, d, 1.45, roof, wall, { axis, gable: axis === 'y' ? g => win(g, -.24, .62, .48, .5, { lit, arch: 1 }) : null });
    if (name) faceR(g, x + w + .1, y + d - .25, h - .05, g => { plank(g, 0, 0, d - .5, .5, '#fff3dc'); label(g, name, (d - .5) / 2, .27, .31, '#31486b'); });
    box(g, x + .4, y + .4, h + .6, .45, .45, 1.1, '#c0705a');
  }, { r: 150, h: 270, below: 90, d: x + y + w / 2 + d / 2, shadow: shBox(x, y, w, d, 1.1), block: [x, y, w + .2, d + .2], lights: [[x + w + .3, y + d * .7, 1, 80, '#ffbf52']] });
}
function greatLamp(x, y) {
  const top = 9.1;
  return ob(x, y, (g, E) => {
    cyl(g, x, y, 0, 1.75, .5, '#8f86b8'); cyl(g, x, y, .5, 1.5, .25, '#a79fca');
    const cs = ['#fff3dc', '#f0685c']; for (let i = 0; i < 7; i++) { const r = 1.25 - i * .085; cyl(g, x, y, .75 + i, r, 1, cs[i % 2], { r2: r - .085, open: 1 }); }
    at(g, x, y, 0, g => { for (const [a, b] of [[-14, -125], [13, -205], [-9, -268]]) { rr(g, a - 9, b - 12, 18, 27, [9, 9, 2, 2], '#8f86b8'); rr(g, a - 6, b - 9, 12, 21, [6, 6, 1, 1], E.night > .3 ? '#ffd873' : '#4b9fb8'); } rr(g, 4, -66, 31, 48, [16, 16, 2, 2], '#a79fca'); rr(g, 8, -61, 23, 44, [12, 12, 1, 1], '#2f6f86'); ell(g, 26, -38, 2, 2, '#ffd25e'); });
    cyl(g, x, y, 7.75, .98, .22, '#4a6a94'); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, q = P(x + Math.cos(a) * .9, y + Math.sin(a) * .9, 7.97); line(g, [q, [q[0], q[1] - 15]], '#31486b', 2); }
    cyl(g, x, y, 7.97, .56, 1.15, '#ffe28a', { open: 1 }); for (const a of [-20, -7, 7, 20]) at(g, x, y, 7.97, g => line(g, [[a, 9], [a, -36]], '#4a6a94', 2.4));
    at(g, x, y, 8.36, g => { g.beginPath(); g.ellipse(0, 0, 40, 20, 0, 0, Math.PI); g.strokeStyle = '#31486b'; g.lineWidth = 2; g.stroke(); });
    cone(g, x, y, top, .82, 1.25, '#2f8f9d', 4); at(g, x, y, top + 1.2, g => { line(g, [[0, 0], [0, -16]], '#ffd25e', 3); ball(g, 0, -18, 6, '#ffcf4a'); });
  }, { r: 90, h: 440, below: 50, shadow: shBox(x - 1, y - 1, 2, 2, 3.4), block: [x - 1.8, y - 1.8, 3.6, 3.6],
    hull: [[x - 1.3, y + 1.3, 0], [x + 1.3, y + 1.3, 0], [x + 1.3, y - 1.3, 0], [x + .9, y - .9, 8.5], [x, y, 10.6], [x - .9, y + .9, 8.5]], live: (g, t, E) => {
      const o = OPEN.lamp || 0, q = P(x, y, 8.5); if (o > .01) at(g, x, y, 0, g => swing(g, 8, -61, 23, 44, '#2f6f86', o));
      if (o > .01) for (const s of [0, Math.PI]) { const a = t * 1.1 + s, f = (d, l) => [q[0] + Math.cos(a + d) * l, q[1] + Math.sin(a + d) * l * .5], e = f(0, 420), k = g.createLinearGradient(q[0], q[1], e[0], e[1]); k.addColorStop(0, `rgba(255,236,160,${.75 * o})`); k.addColorStop(1, 'rgba(255,236,160,0)'); poly(g, [q, f(-.16, 420), f(.16, 420)], k); }
      glow(g, q[0], q[1], 90 + 60 * E.night + 50 * o, '#ffe28a', Math.min(1, .55 + .3 * E.night + .4 * o));
    }, beam: [x, y, 8.5] });
}
// The Tide Clock: the basin level follows the real tide state.
function tideClock(x, y) {
  return ob(x, y, g => { cyl(g, x, y, 0, 2.05, .2, '#a79fca', { top: '#c9c1e4' }); cyl(g, x, y, .2, 1.8, .42, '#f3e3cf', { top: '#fff3dc' }); const q = P(x, y, .6); for (let i = 0; i < 9; i++) { const a = .25 + i * .33; ell(g, q[0] + Math.cos(a) * 81, q[1] + 15 + Math.sin(a) * 41, 4.5, 6, i % 2 ? '#3fb6c8' : '#ff8a7a'); } }, { r: 130, h: 200, below: 70, d: x + y, shadow: shOval(x, y, 1.9, 1.55), block: [x - 1.9, y - 1.9, 3.8, 3.8],
    live: (g, t, E) => {
      const q = P(x, y, .6), lv = 2 + (1 - (E.tide ?? 1)) * 8; g.save(); ell(g, q[0], q[1], 72, 36, '#2a6f8a'); g.clip(); ell(g, q[0], q[1] + lv, 72, 36, vg(g, q[1] - 36, q[1] + 40, '#79e0dc', '#2a9db8'));
      for (let i = 0; i < 3; i++) { const k = (t * .35 + i / 3) % 1; g.beginPath(); g.ellipse(q[0], q[1] + lv, 22 + k * 50, 11 + k * 25, 0, 0, TAU); g.strokeStyle = `rgba(255,255,255,${.6 * (1 - k)})`; g.lineWidth = 2; g.stroke(); } g.restore();
      cyl(g, x, y, .5, .36, 1.05, '#f3e3cf', { r2: .24 }); cyl(g, x, y, 1.5, .3, .24, '#fff3dc', { r2: .78, top: '#6fd6d8' });
      const p = P(x, y, 1.8); g.strokeStyle = 'rgba(222,252,255,.85)'; g.lineWidth = 2.6; g.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, ex = Math.cos(a) * 56, ey = Math.sin(a) * 28 + 42; for (let j = 0; j < 4; j++) { const k = (t * .9 + j / 4 + i * .13) % 1, k2 = Math.min(1, k + .1), f = k => [p[0] + ex * k, p[1] + ey * k - 74 * k * (1 - k)]; line(g, [f(k), f(k2)], 'rgba(226,252,255,.8)', 2.4); } }
      line(g, [[p[0], p[1]], [p[0], p[1] - 26]], '#d79a2e', 5); ball(g, p[0], p[1] - 42, 19, '#ffcf4a'); g.save(); g.beginPath(); g.arc(p[0], p[1] - 42, 19, 0, TAU); g.clip(); g.beginPath(); g.arc(p[0] + 10, p[1] - 47, 17, 0, TAU); g.fillStyle = 'rgba(176,98,38,.5)'; g.fill(); g.restore();
    } });
}
// Boats are lofted from a deck outline; n points the bow along +y.
function ferry(g, t, s = 1, E = {}) {
  const lit = E.night > .3, O = (k, z) => [[-.9, -2.2], [.9, -2.2], [1.05, -.5], [.95, 1.1], [.55, 2.2], [0, 2.9], [-.55, 2.2], [-.95, 1.1], [-1.05, -.5]].map(p => [p[0] * k, p[1] * k]);
  g.save(); g.scale(s, s); g.translate(0, Math.sin(t * 1.3) * 3); g.rotate(Math.sin(t * .9) * .012);
  prism(g, O(1), -.15, .45, '#31486b', { inset: .14 }); prism(g, O(1.04), .3, .32, '#e9574f', { top: '#e2aa72' }); prism(g, O(1.06), .62, .1, '#fff3dc', { top: '#fff3dc' }); poly(g, O(.94).map(p => P(p[0], p[1], .7)), '#d99c66');
  for (let i = -8; i < 11; i++) { const y = i * .24, b = y > 1 ? .85 * (1 - (y - 1) / 1.75) : .85; line(g, [P(-b, y, .7), P(b, y, .7)], 'rgba(110,60,60,.2)', 1); }
  box(g, -.62, -1.7, .7, 1.24, 2, .95, '#fff3dc'); faceL(g, -.62, .3, 1.65, g => { win(g, .16, .22, .36, .42, { lit, plain: 1, frame: '#2f8f9d' }); win(g, .72, .22, .36, .42, { lit, plain: 1, frame: '#2f8f9d' }); }); faceR(g, .62, .3, 1.65, g => { for (let i = 0; i < 3; i++) win(g, .2 + i * .62, .22, .38, .42, { lit, plain: 1, frame: '#2f8f9d' }); });
  box(g, -.74, -1.82, 1.65, 1.48, 2.24, .12, '#2f8f9d'); cyl(g, 0, -1, 1.77, .3, .85, '#ffcf4a', { top: '#4a3b55' }); cyl(g, 0, -1, 2.35, .31, .2, '#e9574f', { open: 1 });
  for (let i = 0; i < 3; i++) { const k = (t * .25 + i / 3) % 1, q = P(0, -1, 2.7); ell(g, q[0] + k * 26, q[1] - k * 44, 5 + k * 12, 5 + k * 10, `rgba(255,255,255,${.5 * (1 - k)})`); }
  for (const y of [-.9, .2, 1.2]) at(g, 1.02 - Math.max(0, y) * .1, y, .42, g => { ell(g, 0, 0, 7, 8, '#2b3350'); ell(g, 0, 0, 3.4, 4, '#a98f8f'); });
  g.restore();
}
function sailboat(g, t, c = '#ff8a7a', s = 1) { g.save(); g.scale(s, s); g.translate(0, Math.sin(t * 1.7) * 2); g.rotate(Math.sin(t) * .03); ell(g, 2, 2, 27, 7, 'rgba(20,60,100,.25)'); g.beginPath(); g.moveTo(-25, -9); g.quadraticCurveTo(0, -4, 27, -11); g.quadraticCurveTo(20, 5, 2, 5); g.quadraticCurveTo(-18, 5, -25, -9); g.fillStyle = vg(g, -10, 5, '#d99358', '#7a4452'); g.fill(); line(g, [[0, -6], [0, -56]], '#7a4b52', 2.5); g.beginPath(); g.moveTo(3, -55); g.quadraticCurveTo(31, -32, 25, -13); g.lineTo(3, -11); g.fillStyle = hg(g, 3, 28, '#fff8ea', '#e6d6e8'); g.fill(); g.beginPath(); g.moveTo(-3, -48); g.quadraticCurveTo(-21, -28, -18, -12); g.lineTo(-3, -11); g.fillStyle = c; g.fill(); g.restore(); }
function gull(g, x, y, t, s = 1) { const f = Math.sin(t * 6) * 6; g.beginPath(); g.moveTo(x - 13 * s, y - f * s); g.quadraticCurveTo(x - 5 * s, y - 7 * s, x, y); g.quadraticCurveTo(x + 5 * s, y - 7 * s, x + 13 * s, y - f * s); g.strokeStyle = '#fff'; g.lineWidth = 2.6 * s; g.lineCap = 'round'; g.stroke(); }
const crystal = (x, y, s, c) => ob(x, y, g => at(g, x, y, 0, g => { g.scale(s, s); for (const [a, h, w] of [[-10, 26, 7], [9, 32, 8], [0, 48, 10]]) { poly(g, [[a - w, 0], [a - w, -h], [a, -h - 11], [a, 4]], lite(c, .35)); poly(g, [[a + w, 0], [a + w, -h], [a, -h - 11], [a, 4]], dark(c, .2)); } }), { r: 30, h: 70, shadow: shOval(x, y, .4) });

// Small pictures on the gate signs, so a gate says where it leads without words. Drawn about 24px wide around 0,0.
const SIGN = {
  woods: g => { rr(g, -2, 4, 4, 7, 1, '#8a5a44'); poly(g, [[-9, 6], [0, -5], [9, 6]], '#3d8a72'); poly(g, [[-7, -1], [0, -12], [7, -1]], '#4fa585'); },
  star: g => { poly(g, [[-9, 8], [-4, 0], [-4, 8]], '#e9574f'); poly(g, [[9, 8], [4, 0], [4, 8]], '#b8434f'); g.beginPath(); g.moveTo(-5, 8); g.quadraticCurveTo(-8, -6, 0, -13); g.quadraticCurveTo(8, -6, 5, 8); g.closePath(); g.fillStyle = '#8d9ad0'; g.fill(); ell(g, 0, -2, 2.8, 2.8, '#fff'); },
  cove: g => { line(g, [[0, -6], [2, 11]], '#a86b45', 2.4); g.beginPath(); g.arc(0, -1, 11, Math.PI, 0); g.closePath(); g.fillStyle = '#3fb6c8'; g.fill(); g.beginPath(); g.moveTo(-4, -1); g.quadraticCurveTo(-3, -10, 0, -12); g.quadraticCurveTo(3, -10, 4, -1); g.fillStyle = '#fff'; g.fill(); },
  mine: g => { rr(g, -8, -2, 16, 12, 1, '#f7d79b'); poly(g, [[-11, -1], [0, -12], [11, -1]], '#e9574f'); rr(g, -2.5, 3, 5, 7, [2, 2, 0, 0], '#31708f'); },
};
// Two leaves between posts. side 'y' spans along y and is walked through along x; 'x' is the other way. out is the way it swings.
function gate(id, x, y, side, len, out, c, post) {
  const at2 = (s, o) => side === 'y' ? [x + o * out, y + s] : [x + s, y + o * out], q = (s, o, z) => P(...at2(s, o), z), base = [...at2(len / 2, 0)];
  const pillar = (g, s) => { const [a, b] = at2(s, 0); box(g, a - .2, b - .2, 0, .4, .4, .22, dark(post, .1)); box(g, a - .15, b - .15, .22, .3, .3, 1.95, post); at(g, a, b, 2.28, g => ball(g, 0, -3, 8.5, c)); };
  const leaf = (g, s0, dir, k) => {
    const l = len / 2 - .17, a = k * 1.4, f = (r, z) => q(s0 + dir * (.17 + r * l * Math.cos(a)), r * l * Math.sin(a), z), top = r => 1.05 + .38 * Math.sin(r * Math.PI / 2);
    for (const z of [.4, .92]) line(g, [f(0, z), f(1, z)], dark(c, .35), 5); for (let i = 0; i < 5; i++) { const r = (i + .08) / 5, e = (i + .88) / 5; poly(g, [f(r, .1), f(e, .1), f(e, top(e)), f((r + e) / 2, top(e) + .12), f(r, top(r))], i % 2 ? c : lite(c, .16), dark(c, .4), 1); }
    const h = f(.86, .75); ell(g, h[0], h[1], 2.6, 2.6, '#ffd25e');
  };
  const quad = [[0, 0], [len, 0], [len, 2.9], [0, 2.9]].map(([s, z]) => [...at2(s, 0), z]);
  return ob(...base, null, { id, hull: quad, d: base[0] + base[1], shadow: g => { const [a, b] = at2(0, 0), [e, f] = at2(len, 0); shOval(a, b, .25, 1.4)(g); shOval(e, f, .25, 1.4)(g); }, live: (g, t) => {
    const k = OPEN[id] || 0; pillar(g, 0); leaf(g, 0, 1, k); leaf(g, len, -1, k); pillar(g, len);
    const A = q(0, 0, 2.3), B = q(len, 0, 2.3), m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 - 24]; g.beginPath(); g.moveTo(...A); g.quadraticCurveTo(m[0], m[1] - 22, ...B); g.strokeStyle = dark(post, .3); g.lineWidth = 7; g.stroke(); g.strokeStyle = lite(post, .2); g.lineWidth = 3; g.stroke();
    g.save(); g.translate(m[0], m[1] + 9); g.rotate(Math.sin(t * 6) * .14 * k); const z = 1 + .16 * k; g.scale(z, z); ell(g, 0, 2, 21, 21, dark(c, .45)); ell(g, 0, 0, 20, 20, '#fff6e4'); g.strokeStyle = c; g.lineWidth = 3; g.stroke(); g.scale(1.1, 1.1); SIGN[id](g); g.restore();
  } });
}
