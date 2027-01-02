// Run: node prototype/check.js   Walks everyone through a day, a meeting and a night without a browser window.
const fs = require('fs'), vm = require('vm'), assert = require('assert');
const src = ['three', 'town', 'people'].map(f => fs.readFileSync(`${__dirname}/js/${f}.js`, 'utf8')).join('\n');
const pen = new Proxy({}, { get: (o, k) => k in o ? o[k] : () => ({ addColorStop() {} }), set: (o, k, v) => (o[k] = v, true) });
const document = { createElement: () => ({ getContext: () => pen, style: {} }), createElementNS: () => ({ style: {} }) };
const main = fs.readFileSync(`${__dirname}/js/main.js`, 'utf8'), step = main.slice(main.indexOf('function leave'), main.indexOf('// ---------- pointing'));
const { town, folk, stepPerson, S, blocks, out } = vm.runInNewContext(`${src}\nconst S = { phase: 'day', cam: { yaw: 0 } }, HOLD = new Set(), mark = {}, scene = new THREE.Scene(), town = makeTown(scene), folk = FOLK.map((_, i) => makePerson(i)), me = folk[0];\n${step}\n({ town, folk, stepPerson, S, blocks: town.blocks, out: leave })`, { document, console, Math, performance, self: {} });
const run = (sec, each) => { for (let i = 0; i < sec * 30; i++) { for (const p of folk) { stepPerson(p, 1 / 30); each && each(p); } } };
folk.forEach((p, i) => p.G.position.set(Math.sin(i * 2.4) * 8, 0, Math.cos(i * 2.4) * 8));
run(60, p => { const { x, z } = p.G.position; assert(Math.hypot(x, z) < 15.5, 'nobody leaves the square by day'); for (const [a, b, r] of blocks) assert(Math.hypot(x - a, z - b) > r - .05, `${p.name} walked into something`); });
S.phase = 'meet'; folk.forEach(p => p.path = [town.seats[p.i].clone()]); run(14); for (const p of folk) assert(p.G.position.distanceTo(town.seats[p.i]) < .5, `${p.name} reaches the meeting`);
S.phase = 'night'; folk.slice(1).forEach(p => p.path = [town.homes[p.home].front.clone(), town.homes[p.home].inside.clone()]); run(20); for (const p of folk.slice(1)) assert(p.in, `${p.name} gets home`);
S.phase = 'day'; folk.forEach(out); run(6); for (const p of folk) assert(!p.in && p.G.visible && p.G.position.length() < 17, `${p.name} comes out again`);
assert(new Set(folk.map(p => p.name)).size === 10 && town.homes.length === 10 && town.seats.length === 10, 'ten people, ten houses, ten seats'); console.log('ok');
