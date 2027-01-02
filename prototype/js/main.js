'use strict';
// Walking around the square by day, by night and at a meeting. Design preview: there are no roles or votes yet.
const $ = s => document.querySelector(s), HOLD = new Set(), calmQ = matchMedia('(prefers-reduced-motion: reduce)');
const S = { phase: 'night', title: true, n: 1, ring: 0, hover: null, cam: { yaw: 0, pitch: .22, dist: 9.5 }, drag: null, sound: true };
let R3; try { R3 = new T.WebGLRenderer({ canvas: $('#view'), antialias: true }); } catch { $('#sorry').hidden = false; throw new Error('This browser cannot draw 3D'); }
R3.toneMapping = T.ACESFilmicToneMapping; R3.toneMappingExposure = 1.15; R3.shadowMap.enabled = true; R3.shadowMap.type = T.PCFShadowMap;
const scene = new T.Scene(), cam = new T.PerspectiveCamera(46, 1, .1, 400), town = makeTown(scene), folk = FOLK.map((_, i) => makePerson(i)), me = folk[0], ray = new T.Raycaster();
const mine = new T.PointLight('#ffb35c', 0, 9, 1.8); mine.position.set(.5, .9, .5); me.G.add(mine);
const mark = new T.Mesh(new T.RingGeometry(.32, .44, 28), new T.MeshBasicMaterial({ color: '#ffd68a', transparent: true, depthWrite: false })); mark.rotation.x = -Math.PI / 2; mark.position.y = .05; mark.visible = false; scene.add(mark);
folk.forEach((p, i) => { scene.add(p.G); const a = i * 2.4, r = 6.8 + (i % 4) * 1.7; p.G.position.set(Math.sin(a) * r, 0, Math.cos(a) * r); p.yaw = a + Math.PI; }); me.G.position.set(0, 0, 8.2); me.yaw = Math.PI;

// ---------- sound: made by the page, no files ----------
let ac; function bong() { if (!S.sound) return; ac ||= new AudioContext(); ac.resume(); for (let n = 0; n < 3; n++) for (const [f, v, l] of [[196, .2, 2.6], [392.5, .1, 1.9], [466, .07, 1.4], [588, .05, 1]]) { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + n * 1.2; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + l); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + l); } }

// ---------- day, meeting, night ----------
const SAY = { day: ['Morning in Hollowbell', 'Walk around. Point at a door or a person.'], meet: ['The bell is ringing', 'Everyone to the fire.'], night: ['Night falls', 'Everyone has gone home. You have a lantern.'] };
function phase(k, quiet) {
  S.phase = k; document.body.dataset.phase = k; document.querySelectorAll('[data-phase-to]').forEach(b => b.setAttribute('aria-pressed', b.dataset.phaseTo === k)); history.replaceState(null, '', '#' + k);
  if (!quiet) { const n = $('#news'); n.innerHTML = `<b>${SAY[k][0]}</b>${SAY[k][1]}`; n.classList.remove('go'); void n.offsetWidth; n.classList.add('go'); }
  if (k === 'meet') { S.ring = 1; if (!quiet) bong(); S.talker = 0; S.talkAt = 0; }
  for (const p of folk) { p.talk = 0; if (k === 'meet') { leave(p); p.path = [town.seats[p.i]]; } else if (k === 'night') { if (p !== me && !p.in) p.path = [town.homes[p.home].front, town.homes[p.home].inside]; if (p === me) p.path = null; } else { leave(p); p.path = null; p.wait = p.i * .25; } }
}
function leave(p) { if (!p.in) return; p.in = false; p.G.visible = true; p.G.position.copy(town.homes[p.home].inside); town.homes[p.home].open = 1; p.out = town.homes[p.home].front.clone(); }
function stepPerson(p, dt) {
  if (p.in) return; const P = p.G.position; let to = p.out || p.path?.[0], sp = p === me ? 3.1 : S.phase === 'day' ? 1.25 : 2.6, dx = 0, dz = 0;
  if (p === me && HOLD.size) { const f = (HOLD.has('u') ? 1 : 0) - (HOLD.has('d') ? 1 : 0), r = (HOLD.has('r') ? 1 : 0) - (HOLD.has('l') ? 1 : 0), y = S.cam.yaw; dx = -Math.sin(y) * f + Math.cos(y) * r; dz = -Math.cos(y) * f - Math.sin(y) * r; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; p.path = null; mark.visible = false; if (!dx && !dz) sp = 0; }
  else if (to) { dx = to.x - P.x; dz = to.z - P.z; const l = Math.hypot(dx, dz); if (l < .12 || p.stuck > 1.4) { p.stuck = 0; if (p.out) p.out = null; else { p.path.shift(); if (!p.path.length) { p.path = null; if (p === me) mark.visible = false; if (S.phase === 'night' && p !== me) { p.in = true; p.G.visible = false; } p.wait = 1.5 + Math.random() * 4; } } sp = 0; } else { dx /= l; dz /= l; sp = Math.min(sp, l / dt); } }
  else { sp = 0; if (S.phase === 'meet') { dx = -P.x; dz = -P.z; } else if (p !== me && S.phase === 'day' && (p.wait -= dt) < 0) { const a = Math.random() * TAU, r = 3.5 + Math.random() * 10.5; p.path = [new T.Vector3(Math.sin(a) * r, 0, Math.cos(a) * r)]; } }
  if (dx || dz) { const want = Math.atan2(dx, dz); let d = (want - p.yaw) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; p.yaw += d * (1 - .0005 ** dt); }
  const ox = P.x, oz = P.z; if (sp) { let x = P.x + dx * sp * dt, z = P.z + dz * sp * dt; // slide round whatever is in the way
    const door = p.out || S.phase === 'night' && p !== me; const push = (cx, cz, r) => { const a = x - cx, b = z - cz, l = Math.hypot(a, b); if (l >= r || !l) return; const k = (r - l) / l, side = Math.sign(a * dz - b * dx) || 1; x += a * k + side * dz * sp * dt * .8; z += b * k - side * dx * sp * dt * .8; };
    for (const [a, b, r] of town.blocks) push(a, b, r + .32); for (const q of folk) if (q !== p && !q.in && q.v < .1) push(q.G.position.x, q.G.position.z, .8); const l = Math.hypot(x, z); if (!door && l > SQUARE) { x *= SQUARE / l; z *= SQUARE / l; } P.x = x; P.z = z; }
  const real = dt ? Math.hypot(P.x - ox, P.z - oz) / dt : 0; p.stuck = sp && real < sp * .25 ? (p.stuck || 0) + dt : 0; p.v = lerp(p.v, real, 1 - .0002 ** dt);
}

// ---------- pointing, walking, looking around ----------
const aim = e => { ray.setFromCamera(new T.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), cam); const h = ray.intersectObjects([...folk.filter(p => !p.in && p !== me).map(p => p.hit), ...town.homes.map(h => h.hit)], false)[0]; return h ? h.object.userData : null; }, V = $('#view');
V.addEventListener('pointerdown', e => { S.drag = { x: e.clientX, y: e.clientY, moved: 0 }; V.setPointerCapture(e.pointerId); });
V.addEventListener('pointermove', e => { if (S.title) return; if (S.drag) { const dx = e.clientX - S.drag.x, dy = e.clientY - S.drag.y; S.drag.moved += Math.abs(dx) + Math.abs(dy); S.drag.x = e.clientX; S.drag.y = e.clientY; if (S.drag.moved > 7) { S.cam.yaw -= dx * .006; S.cam.pitch = clamp(S.cam.pitch + dy * .004, .16, 1.15); } } S.hover = e.pointerType === 'mouse' && !(S.drag?.moved > 7) ? aim(e) : null; });
V.addEventListener('pointerup', e => { const d = S.drag; S.drag = null; if (!d || d.moved > 7 || S.title) return; const h = aim(e); S.hover = h; if (h?.home != null) go(town.homes[h.home].front); else if (h) { const p = folk[h.person], q = p.G.position.clone().sub(me.G.position); go(me.G.position.clone().addScaledVector(q.normalize(), Math.max(0, p.G.position.distanceTo(me.G.position) - 1.2))); p.path = null; p.wait = 4; p.talk = 1.6; } else { const g = ray.intersectObject(town.ground)[0]; if (g) go(g.point); } });
V.addEventListener('pointercancel', () => S.drag = null); V.addEventListener('pointerleave', () => S.hover = null); V.addEventListener('wheel', e => { S.cam.dist = clamp(S.cam.dist * (1 + Math.sign(e.deltaY) * .08), 5, 17); }, { passive: true });
function go(p) { if (S.phase === 'meet') phase('day'); const l = Math.hypot(p.x, p.z), k = l > SQUARE ? SQUARE / l : 1; me.path = [new T.Vector3(p.x * k, 0, p.z * k)]; mark.position.set(p.x * k, .05, p.z * k); mark.visible = true; }
const KEY = { KeyW: 'u', ArrowUp: 'u', KeyS: 'd', ArrowDown: 'd', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r' }; addEventListener('keydown', e => { if (S.title || e.metaKey || e.ctrlKey || !KEY[e.code]) return; e.preventDefault(); if (S.phase === 'meet') phase('day'); HOLD.add(KEY[e.code]); }); addEventListener('keyup', e => HOLD.delete(KEY[e.code])); addEventListener('blur', () => HOLD.clear());
function play(k, quiet) { S.title = false; document.body.classList.remove('title'); $('#front').inert = true; $('#tools').inert = false; S.cam.yaw %= TAU; if (S.cam.yaw > Math.PI) S.cam.yaw -= TAU; phase(k, quiet); }
$('#play').onclick = () => { play('day'); $('[data-phase-to=day]').focus({ preventScroll: true }); }; document.querySelectorAll('[data-phase-to]').forEach(b => b.onclick = () => phase(b.dataset.phaseTo)); $('#sound').onclick = e => { S.sound = !S.sound; e.currentTarget.setAttribute('aria-pressed', S.sound); if (!S.sound) ac?.suspend(); };

// ---------- every frame ----------
function resize() { const w = innerWidth, h = innerHeight; R3.setPixelRatio(Math.min(devicePixelRatio, 2)); R3.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 62 : 46; cam.updateProjectionMatrix(); } addEventListener('resize', resize);
let last = 0, clock = 0; const at = new T.Vector3(), tag = $('#tag');
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000 || 0), calm = calmQ.matches; last = now; clock += dt; const t = clock, ease = k => calm ? 1 : 1 - k ** dt; const night = S.phase === 'night' ? 1 : 0; S.n += clamp(night - S.n, -dt / 2.2, dt / 2.2); if (calm) S.n = night; S.ring = Math.max(0, S.ring - dt / 5);
  for (const p of folk) stepPerson(p, dt); for (const p of folk) { p.animate(t, dt, calm); p.G.visible = !p.in && !(S.title && p.G.position.z > 2); } // keep the title clear
  if (S.phase === 'meet' && folk.every(p => !p.path && !p.out) && (S.talkAt -= dt) < 0) { const p = folk[S.talker = (S.talker + 3) % 10]; p.talk = 1.8; S.talkAt = 2.3; } // people take turns to speak
  town.homes.forEach((h, i) => { const near = folk.some(p => !p.in && p !== me && (p.out || S.phase === 'night') && p.home === i && p.G.position.distanceTo(h.inside) < 3.4), on = near || S.hover?.home === i; h.open = lerp(h.open, on ? 1 : 0, ease(.004)); });
  town.update(calm ? 3 : t, S.n, calm ? 0 : S.ring, calm); mine.intensity = S.n * 14; if (mark.visible) mark.scale.setScalar(1 + Math.sin(t * 6) * .12);
  const c = S.cam, meet = S.phase === 'meet' && !S.title; let want = meet ? [0, 1.1, 0, innerWidth < innerHeight ? 20 : 11.5, innerWidth < innerHeight ? .78 : .5] : [me.G.position.x - Math.sin(c.yaw) * 1.6, 2.5, me.G.position.z - Math.cos(c.yaw) * 1.6, c.dist, c.pitch]; // look a little past yourself, so the town is in view if (S.title) { if (!calm) c.yaw = Math.sin(t * .07) * .5; want = [0, 4.6, -3, 15.5, .1]; }
  S.eye ||= [...want]; S.eye = S.eye.map((v, i) => lerp(v, want[i], ease(S.title ? .5 : .03))); const [x, y, z, d, pt] = S.eye; let cx = x + Math.sin(c.yaw) * Math.cos(pt) * d, cz = z + Math.cos(c.yaw) * Math.cos(pt) * d, cy = y + Math.sin(pt) * d; const r = Math.hypot(cx, cz), lim = 16.2; if (r > lim) { cx *= lim / r; cz *= lim / r; cy += Math.min(1.2, (r - lim) * .2); } cam.position.set(cx, cy, cz); cam.lookAt(x, y, z); // the camera never goes inside a house
  const h = S.title ? null : S.hover, who = h?.person != null ? folk[h.person] : null; if (h && !(who?.in)) { if (who) at.copy(who.G.position).setY(2.55); else at.copy(slotPos(town.homes[h.home].a, RING - .4)).setY(3.3); at.project(cam); tag.hidden = at.z > 1; const label = who ? `<b>${who.name}</b>${who.job}` : `<b>${h.home ? folk[h.home].name + '’s house' : 'Your house'}</b>`; if (tag.dataset.for !== label) { tag.dataset.for = label; tag.innerHTML = label; } tag.style.left = clamp((at.x + 1) / 2 * innerWidth, 80, innerWidth - 80) + 'px'; tag.style.top = Math.max(60, (1 - at.y) / 2 * innerHeight) + 'px'; } else tag.hidden = true; V.style.cursor = S.drag?.moved > 7 ? 'grabbing' : h ? 'pointer' : 'default';
  R3.render(scene, cam); requestAnimationFrame(frame);
}
resize(); { const k = location.hash.slice(1); if (SAY[k]) { play(k, true); S.n = k === 'night' ? 1 : 0; if (k === 'night') for (const p of folk) if (p !== me) { p.in = true; p.G.visible = false; p.path = null; } } else $('#tools').inert = true; } requestAnimationFrame(frame);
