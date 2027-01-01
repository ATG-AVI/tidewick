'use strict';
// Wicklings: small lamp-folk with fin ears and a wick of hair that glows near secrets.
// Drawn about 100px tall with the feet at 0,0, then scaled.
const LOOKS = {
  skin: ['#7fd1c4', '#f7b48a', '#b39ae6', '#f4d06f', '#8fb8ef', '#f194a8', '#a8cf7c', '#c98f6b', '#e8e3f4', '#6f86a8'],
  wick: ['#ff8a3d', '#ffcf4a', '#ff6f91', '#8b6cf0', '#3fb6c8', '#5b3a5e', '#f6f0e4', '#57b36a'],
  cloth: ['#e9574f', '#f6b93b', '#2f8f9d', '#5a6fd6', '#7c4fa3', '#4d9a58', '#f08fb0', '#f3efe2', '#31486b'],
  hair: { flicker: 'Flicker', curl: 'Curl', sprout: 'Sprout', swoop: 'Swoop', fan: 'Fan', bob: 'Bob', braids: 'Braids' },
  outfit: { jumper: 'Deck jumper', raincoat: 'Raincoat', dungarees: 'Dungarees', dress: 'Sundress', waistcoat: 'Waistcoat', suit: 'Star suit' },
  hat: { none: 'No hat', beanie: 'Beanie', souwester: 'Storm hat', captain: 'Captain cap', crown: 'Flower crown', topper: 'Topper', phones: 'Headphones' },
  extra: { none: 'Nothing', scarf: 'Scarf', glasses: 'Round glasses', satchel: 'Satchel', pack: 'Backpack', lantern: 'Hand lantern' },
};
const HERO = { skin: '#7fd1c4', wick: '#ff8a3d', hair: 'flicker', outfit: 'raincoat', cloth: '#f6b93b', hat: 'none', extra: 'satchel' };
const HAT_H = { none: 0, beanie: 9, souwester: 10, captain: 11, crown: 3, topper: 25, phones: 3 };

function wickling(g, k, o = {}) {
  const t = o.t || 0, pose = o.pose || 'idle', back = !!o.back, s = o.s || 1;
  const walk = pose === 'walk', dance = pose === 'dance', ph = t * (dance ? 7 : 10);
  const bob = walk ? Math.abs(Math.sin(ph)) * 3.5 : dance ? Math.abs(Math.sin(ph)) * 6 : Math.sin(t * 2.2) * .9;
  const out = (c, w = 1.7) => { g.strokeStyle = dark(c, .58); g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); };
  const fill = (c, x0 = -20, y0 = -60, x1 = 22, y1 = 0) => { const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, lite(c, .34)); q.addColorStop(.5, c); q.addColorStop(1, dark(c, .24)); g.fillStyle = q; g.fill(); };
  const path = d => g.beginPath() || d();
  g.save(); g.scale(s * (o.flip ? -1 : 1), s);
  if (!o.noShadow) ell(g, 3, 0, 25, 9, 'rgba(43,36,102,.28)');
  const C = k.cloth, leg = { jumper: '#40557c', raincoat: '#e9574f', dungarees: C, dress: k.skin, waistcoat: '#4b3a5f', suit: '#e9eef5' }[k.outfit];
  // tail
  path(() => { g.moveTo(-8, -14); g.bezierCurveTo(-34, -10 + bob, -36, -26, -27 + Math.sin(t * 3) * 3, -32); g.bezierCurveTo(-28, -18, -16, -20, -6, -24); g.closePath(); }); fill(k.skin); out(k.skin);
  // legs
  for (const i of [-1, 1]) {
    const a = walk || dance ? Math.sin(ph + (i > 0 ? Math.PI : 0)) : 0, lx = i * 8 + (walk ? a * 6 : 0), ly = walk || dance ? Math.min(0, -a * 5) : 0;
    rr(g, lx - 5, -17, 10, 15 + ly, 4); fill(leg); out(leg, 1.4);
    path(() => { g.ellipse(lx + 2, -3 + ly, 8.2, 5, 0, 0, TAU); }); fill(k.outfit === 'suit' ? '#8fa2c0' : '#6a4a4f', -10, -9, 12, 3); out('#6a4a4f', 1.4);
  }
  g.translate(0, -bob); if (dance) g.rotate(Math.sin(ph) * .09);
  const arm = (x, a) => {
    g.save(); g.translate(x, -35); g.rotate(a); rr(g, -5, -3, 10, 19, 5); const c = k.outfit === 'dress' || k.outfit === 'dungarees' ? k.outfit === 'dress' ? k.skin : '#f3efe2' : k.outfit === 'waistcoat' ? '#f3efe2' : k.outfit === 'suit' ? '#e9eef5' : C; fill(c, -6, -3, 6, 16); out(c, 1.5);
    ell(g, 0, 17, 5, 5); fill(k.skin, -5, 12, 5, 22); out(k.skin, 1.4);
    if (k.extra === 'lantern' && x > 0) { line(g, [[0, 19], [0, 25]], '#4a3b55', 1.6); rr(g, -6, 25, 12, 14, 3, '#ffd873'); glow(g, 0, 32, 30, '#ffc94a', .6); out('#8a5a2c', 2); }
    g.restore();
  };
  const sw = walk ? Math.sin(ph) * .7 : 0;
  arm(-15, .35 + sw);
  if (k.extra === 'pack' && !back) { rr(g, -23, -42, 16, 25, 6); fill('#c0553f'); out('#c0553f'); }
  // body
  path(() => { const w = k.outfit === 'dress' ? 24 : k.outfit === 'raincoat' ? 21 : 17.5; g.moveTo(-12, -42); g.bezierCurveTo(-18, -30, -w, -20, -w, -11); g.quadraticCurveTo(0, -5, w, -11); g.bezierCurveTo(w, -20, 18, -30, 12, -42); g.closePath(); });
  const body = k.outfit === 'waistcoat' || k.outfit === 'dungarees' ? '#f3efe2' : k.outfit === 'suit' ? '#eef2f8' : C;
  fill(body); g.save(); g.clip();
  const f = back ? 0 : 4;
  if (k.outfit === 'jumper') for (let i = 0; i < 3; i++) { path(() => { g.moveTo(-26, -31 + i * 9); g.quadraticCurveTo(0, -25 + i * 9, 26, -31 + i * 9); }); g.strokeStyle = lite(C, .82); g.lineWidth = 3.6; g.stroke(); }
  if (k.outfit === 'raincoat') { if (!back) { line(g, [[f, -42], [f + 1, -6]], dark(C, .4), 1.5); for (let i = 0; i < 3; i++) ell(g, f + 5, -31 + i * 8, 1.9, 1.9, dark(C, .55)); } path(() => { g.moveTo(-26, -12); g.quadraticCurveTo(0, -6, 26, -12); }); g.strokeStyle = lite(C, .6); g.lineWidth = 3; g.stroke(); }
  if (k.outfit === 'dungarees') { g.fillStyle = C; g.fillRect(-26, -24, 52, 22); rr(g, f - 9, -33, 18, 14, 2, C); line(g, [[f - 8, -32], [f - 11, -44]], C, 3.4); line(g, [[f + 8, -32], [f + 9, -44]], C, 3.4); if (!back) { ell(g, f - 7, -31, 1.7, 1.7, '#ffd25e'); ell(g, f + 7, -31, 1.7, 1.7, '#ffd25e'); rr(g, f - 5, -26, 10, 7, 2, dark(C, .18)); } }
  if (k.outfit === 'dress') for (let i = 0; i < 12; i++) ell(g, -20 + (i * 17) % 42, -36 + i * 2.5, 1.9, 1.9, lite(C, .85));
  if (k.outfit === 'waistcoat') { g.fillStyle = C; if (back) g.fillRect(-26, -44, 52, 42); else { poly(g, [[-26, -46], [-6, -46], [f, -24], [f - 1, -4], [-26, -4]], C); poly(g, [[26, -46], [12, -46], [f, -24], [f + 1, -4], [26, -4]], dark(C, .12)); poly(g, [[f, -35], [f - 6, -39], [f - 6, -32]], '#e9574f'); poly(g, [[f, -35], [f + 6, -39], [f + 6, -32]], '#e9574f'); } }
  if (k.outfit === 'suit') { g.fillStyle = C; g.fillRect(-26, -18, 52, 4); if (!back) { rr(g, f - 7, -33, 14, 10, 3, '#31486b'); ell(g, f - 3, -28, 1.8, 1.8, '#ff6f5e'); ell(g, f + 3, -28, 1.8, 1.8, '#7fe3c4'); } }
  g.restore(); path(() => { const w = k.outfit === 'dress' ? 24 : k.outfit === 'raincoat' ? 21 : 17.5; g.moveTo(-12, -42); g.bezierCurveTo(-18, -30, -w, -20, -w, -11); g.quadraticCurveTo(0, -5, w, -11); g.bezierCurveTo(w, -20, 18, -30, 12, -42); }); out(body);
  if (k.extra === 'satchel') { line(g, [[11, -41], [-14, -17]], '#7a4b32', 2.8); rr(g, -23, -21, 15, 12, 3, '#a5673f'); out('#a5673f', 1.5); ell(g, -15, -14, 1.5, 1.5, '#ffd25e'); }
  arm(15, pose === 'wave' ? -2.5 + Math.sin(t * 9) * .3 : dance ? -2 + Math.sin(ph) * .6 : -.35 - sw);
  if (k.extra === 'pack' && back) { rr(g, -14, -42, 28, 28, 7); fill('#c0553f'); out('#c0553f'); rr(g, -9, -28, 18, 11, 3, '#d97558'); out('#c0553f', 1.2); }
  // fins
  const fl = Math.sin(t * 2.6) * .05 + (walk ? Math.sin(ph) * .08 : 0);
  for (const i of [-1, 1]) { g.save(); g.translate(i * 27, -62); g.scale(i, 1); g.rotate(fl); path(() => { g.moveTo(-3, -9); g.quadraticCurveTo(14, -25, 21, -19); g.quadraticCurveTo(16, -11, 21, -5); g.quadraticCurveTo(14, -3, 15, 6); g.quadraticCurveTo(6, 4, -3, 8); g.closePath(); }); fill(mix(k.skin, '#ff7f8e', .25), 0, -24, 16, 8); out(k.skin); line(g, [[2, -5], [14, -15]], rgba(dark(k.skin, .5), .35), 1.3); line(g, [[3, 0], [14, -3]], rgba(dark(k.skin, .5), .35), 1.3); g.restore(); }
  const H = HAT_H[k.hat];
  const wickUp = () => { g.save(); g.translate(0, -H); tuft(g, k, t, out, H > 5 ? .8 : 1); g.restore(); };
  const cap = k.hair === 'bob' || k.hair === 'braids';
  if (k.hair === 'bob') { path(() => { g.ellipse(0, -62, 35, 30, 0, 0, TAU); }); fill(k.wick, -30, -92, 30, -34); out(k.wick); }
  if (k.hair === 'braids') for (const i of [-1, 1]) for (let j = 0; j < 4; j++) { ell(g, i * (29 + j), -50 + j * 8, 6.5 - j * .7, 5.4); fill(k.wick, -36, -60, 36, -20); out(k.wick, 1.3); }
  wickUp();
  // head
  const head = () => { g.moveTo(-31, -58); g.bezierCurveTo(-31, -40, -16, -35, 0, -35); g.bezierCurveTo(16, -35, 31, -40, 31, -58); g.bezierCurveTo(31, -79, 16, -92, 0, -92); g.bezierCurveTo(-16, -92, -31, -79, -31, -58); };
  path(head); const q = g.createRadialGradient(-11, -76, 4, 0, -60, 40); q.addColorStop(0, lite(k.skin, .55)); q.addColorStop(.5, k.skin); q.addColorStop(1, dark(k.skin, .24)); g.fillStyle = q; g.fill();
  g.save(); g.clip();
  if (cap || k.hair === 'swoop') {
    path(() => {
      if (back) { g.rect(-40, -100, 80, k.hair === 'swoop' ? 42 : 52); }
      else if (k.hair === 'swoop') { g.moveTo(-40, -60); g.quadraticCurveTo(-22, -84, 22, -74); g.quadraticCurveTo(38, -70, 40, -100); g.lineTo(-40, -100); }
      else { g.moveTo(-40, -52); g.quadraticCurveTo(-25, -60, -22, -70); g.quadraticCurveTo(-10, -66, -3, -75); g.quadraticCurveTo(8, -66, 18, -75); g.quadraticCurveTo(24, -62, 40, -54); g.lineTo(40, -100); g.lineTo(-40, -100); }
      g.closePath();
    }); fill(k.wick, -30, -92, 30, -50); out(k.wick, 1.3);
  }
  g.restore(); path(head); out(k.skin, 1.9);
  if (!back) {
    const e = 6, blink = (t + (o.seed || 0)) % 4.3 < .13, joy = pose === 'dance';
    for (const x of [e - 13, e + 11]) {
      if (blink || joy) { path(() => g.arc(x, -58, 4.4, Math.PI * 1.1, Math.PI * 1.9)); g.strokeStyle = INK; g.lineWidth = 2.3; g.lineCap = 'round'; g.stroke(); }
      else { ell(g, x, -60, 4.5, 6.6, INK); ell(g, x - 1.3, -62.8, 1.7, 2.2, '#fff'); ell(g, x + 1.5, -57, 1, 1.2, 'rgba(255,255,255,.7)'); }
      ell(g, x + (x < e ? -6 : 7), -50.5, 4.6, 2.9, 'rgba(255,92,110,.38)');
    }
    path(() => { if (pose === 'wave' || joy || o.talk && Math.sin(t * 14) > 0) { g.moveTo(e - 6, -51.5); g.quadraticCurveTo(e - 1, -41, e + 4, -51.5); g.closePath(); } else { g.moveTo(e - 5, -51); g.quadraticCurveTo(e - 1, -47, e + 3, -51); } });
    if (pose === 'wave' || joy || o.talk) { g.fillStyle = '#8c2f4b'; g.fill(); } g.strokeStyle = INK; g.lineWidth = 1.8; g.lineCap = 'round'; g.stroke();
    if (k.extra === 'glasses') { for (const x of [e - 13, e + 11]) { ell(g, x, -59, 9, 9, 'rgba(255,255,255,.22)'); g.strokeStyle = '#7a3b52'; g.lineWidth = 2; g.stroke(); } line(g, [[e - 4, -60], [e + 2, -60]], '#7a3b52', 2); }
  }
  if (k.extra === 'scarf') { path(() => { g.moveTo(-18, -41); g.quadraticCurveTo(0, -30, 19, -41); g.quadraticCurveTo(21, -34, 15, -32); g.quadraticCurveTo(0, -24, -16, -32); g.closePath(); }); fill('#e9574f', -18, -42, 18, -26); out('#e9574f'); rr(g, 7, -32, 9, 18, 3); fill('#e9574f', 5, -32, 16, -12); out('#e9574f', 1.4); }
  hat(g, k, back, fill, out, path);
  g.restore();
}

function tuft(g, k, t, out, s) {
  const c = k.wick, w = Math.sin(t * 3.1) * 3; g.save(); g.translate(0, -89); g.scale(s, s);
  glow(g, 0, -14, 34, lite(c, .4), .42);
  const q = g.createLinearGradient(0, 4, 0, -32); q.addColorStop(0, dark(c, .1)); q.addColorStop(.45, c); q.addColorStop(1, '#fff2b0');
  const f = d => { g.beginPath(); d(); g.fillStyle = q; g.fill(); out(c, 1.6); };
  const flame = (x, h, b) => f(() => { g.moveTo(x - b, 4); g.bezierCurveTo(x - b - 5, -h * .4, x - 1, -h * .5, x + w, -h); g.bezierCurveTo(x + 4 + w * .5, -h * .6, x + b + 6, -h * .35, x + b, 4); g.closePath(); });
  if (k.hair === 'flicker') { flame(-8, 18, 5); flame(9, 20, 5); flame(0, 33, 9); }
  else if (k.hair === 'curl') { f(() => { g.moveTo(-7, 4); g.bezierCurveTo(-16, -22, 4, -38, 16, -26); g.bezierCurveTo(24, -16, 12, -6, 6, -13); g.bezierCurveTo(13, -12, 13, -21, 7, -20); g.bezierCurveTo(-1, -19, 3, -6, 8, 4); g.closePath(); }); }
  else if (k.hair === 'sprout') { line(g, [[0, 4], [w * .4, -13]], dark(c, .3), 4); for (const i of [-1, 1]) f(() => { g.moveTo(w * .4, -11); g.bezierCurveTo(i * 6, -32, i * 25, -30, i * 25 + w, -21); g.bezierCurveTo(i * 20, -9, i * 9, -8, w * .4, -11); g.closePath(); }); }
  else if (k.hair === 'swoop') f(() => { g.moveTo(-16, 6); g.bezierCurveTo(-22, -20, 4, -29, 28 + w, -19); g.bezierCurveTo(16, -15, 15, -6, 20, 5); g.closePath(); });
  else if (k.hair === 'fan') for (const i of [-2, 2, -1, 1, 0]) { g.save(); g.rotate(i * .36 + w * .01); flame(0, 30 - Math.abs(i) * 3, 5.5); g.restore(); }
  else flame(0, 20, 6);
  g.restore();
}
function hat(g, k, back, fill, out, path) {
  const c = k.cloth, band = d => { path(d); };
  if (k.hat === 'beanie') { band(() => { g.moveTo(-29, -72); g.bezierCurveTo(-28, -104, 28, -104, 29, -72); g.quadraticCurveTo(0, -80, -29, -72); }); fill(c, -25, -104, 25, -70); out(c); band(() => { g.moveTo(-31, -70); g.quadraticCurveTo(0, -82, 31, -70); g.lineTo(31, -79); g.quadraticCurveTo(0, -91, -31, -79); g.closePath(); }); fill(lite(c, .5), -30, -90, 30, -70); out(c); }
  if (k.hat === 'souwester') { const y = '#f6c445'; band(() => { g.ellipse(0, -76, 41, 11, 0, 0, TAU); }); fill(y, -35, -90, 35, -66); out(y); band(() => { g.moveTo(-25, -78); g.bezierCurveTo(-24, -107, 24, -107, 25, -78); g.quadraticCurveTo(0, -69, -25, -78); }); fill(y, -25, -105, 25, -72); out(y); line(g, [[-25, -79], [-12, -75.5], [0, -74.5], [12, -75.5], [25, -79]], '#31486b', 3); }
  if (k.hat === 'captain') { band(() => { g.moveTo(-30, -84); g.bezierCurveTo(-38, -106, 36, -108, 30, -84); g.closePath(); }); fill('#f8f6ee', -30, -106, 30, -80); out('#b9b4cc'); band(() => { g.moveTo(-28, -76); g.quadraticCurveTo(0, -84, 28, -76); g.lineTo(29, -86); g.quadraticCurveTo(0, -93, -29, -86); g.closePath(); }); fill('#31486b', -28, -90, 28, -74); out('#31486b'); if (!back) { band(() => { g.moveTo(-18, -79); g.quadraticCurveTo(6, -70, 30, -77); g.quadraticCurveTo(8, -86, -18, -79); }); fill('#22304d', -18, -84, 28, -70); ell(g, 6, -88, 5, 5, '#ffd25e'); out('#a87a22', 1.2); } }
  if (k.hat === 'crown') for (let i = 0; i < 7; i++) { const a = Math.PI * (1.08 + i * .14), x = Math.cos(a) * 28, y = -73 + Math.sin(a) * 15, f = ['#ff8fa8', '#fff3dc', '#ffd25e'][i % 3]; ell(g, x + 4, y + 3, 5, 3, '#4d9a58'); for (let j = 0; j < 5; j++) ell(g, x + Math.cos(j * 1.257) * 3.5, y + Math.sin(j * 1.257) * 3.5, 3, 3, f); ell(g, x, y, 2.3, 2.3, '#e58a2e'); }
  if (k.hat === 'topper') { band(() => { g.ellipse(0, -81, 33, 8, 0, 0, TAU); }); fill('#4a3468', -30, -90, 30, -72); out('#4a3468'); band(() => { g.moveTo(-18, -81); g.lineTo(-21, -113); g.quadraticCurveTo(0, -120, 21, -113); g.lineTo(18, -81); g.quadraticCurveTo(0, -75, -18, -81); }); fill('#5d4384', -20, -116, 22, -78); out('#4a3468'); band(() => { g.moveTo(-18, -81); g.lineTo(-18.7, -89); g.quadraticCurveTo(0, -83, 18.7, -89); g.lineTo(18, -81); g.quadraticCurveTo(0, -75, -18, -81); }); fill(c, -18, -90, 18, -78); }
  if (k.hat === 'phones') { path(() => g.arc(0, -64, 32, Math.PI * 1.08, Math.PI * 1.92)); g.strokeStyle = '#31486b'; g.lineWidth = 5; g.lineCap = 'round'; g.stroke(); for (const i of [-1, 1]) { rr(g, i * 31 - 6, -73, 12, 20, 6); fill(c, -35, -76, 35, -50); out(c); } }
}

// Glowsnail: the starter pet. The shell is a lantern.
function glowsnail(g, o = {}) {
  const t = o.t || 0, c = o.c || '#ffb347', b = Math.sin(t * (o.walk ? 8 : 2)) * 1.2; g.save(); g.scale((o.flip ? -1 : 1) * (o.s || 1), o.s || 1);
  ell(g, 2, 0, 21, 6, 'rgba(43,36,102,.26)'); g.beginPath(); g.moveTo(-22, -1); g.bezierCurveTo(-12, -10, 2, -8, 10, -12); g.bezierCurveTo(10, -24, 23, -25, 24, -15); g.bezierCurveTo(25, -5, 18, 0, 8, 0); g.closePath(); g.fillStyle = vg(g, -24, 0, '#f6dcc4', '#d99f92'); g.fill(); g.strokeStyle = '#70415f'; g.lineWidth = 1.5; g.stroke();
  for (const x of [15, 22]) { line(g, [[x, -21], [x + 2, -28 + b]], '#70415f', 1.6); ell(g, x + 2, -29 + b, 2.3, 2.3, '#fff2b0'); } ell(g, 15, -14, 1.7, 2.2, INK); ell(g, 21, -14, 1.7, 2.2, INK);
  glow(g, -4, -17, 34, '#ffd873', .45 + Math.sin(t * 2) * .1); ball(g, -4, -17 + b * .4, 14, c); g.beginPath(); for (let a = 0; a < 11; a += .3) { const r = 12 - a * 1.05; g.lineTo(-4 + Math.cos(a) * r, -17 + b * .4 + Math.sin(a) * r); } g.strokeStyle = rgba(dark(c, .6), .7); g.lineWidth = 1.8; g.stroke(); g.restore();
}
