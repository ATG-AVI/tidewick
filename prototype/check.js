// Run: node prototype/check.js
const fs = require('fs'), vm = require('vm'), assert = require('assert');
const src = ['art', 'character', 'props', 'scene', 'world'].map(f => fs.readFileSync(`${__dirname}/js/${f}.js`, 'utf8')).join('\n').replace(/'use strict';/g, '');
const { PLACES, REGIONS, ROADS, HOW, ITEMS, SLOTS, HERO, trip, makePlaza, route } = vm.runInNewContext(src + '\n;({ PLACES, REGIONS, ROADS, HOW, ITEMS, SLOTS, HERO, trip, makePlaza, route })', { Math });
const main = fs.readFileSync(`${__dirname}/js/main.js`, 'utf8'), walk = makePlaza().walk, start = [9.6, 14.6];
const spots = [...main.matchAll(/go: \[([\d.]+), ([\d.]+)\]|(?:soon|way)\('\w+', '[^']+', \[[^\]]+\], \[([\d.]+), ([\d.]+)\]\)/g)].map(m => [+(m[1] || m[3]), +(m[2] || m[4])]);
const folk = [...main.matchAll(/verb: '[^']+', at: \[([\d.]+), ([\d.]+)\], look/g)].map(m => [+m[1] - .9, +m[2] + .7]);
assert(spots.length === 10 && folk.length === 4, 'found every interaction point');
for (const p of [...spots, ...folk]) { const r = route(walk, start, p), e = r.at(-1); assert(e && Math.hypot(e[0] - p[0], e[1] - p[1]) < 1, `player can reach ${p}`); }
assert(route(walk, start, [10.3, 10.3]).every(([x, y]) => walk[Math.floor(y * 2) * 42 + Math.floor(x * 2)]), 'paths never cross the fountain');
assert(PLACES.filter(p => p.sample).length === 1 && PLACES.every(p => !p.region || REGIONS[p.region]), 'one sample place, valid regions');
assert(ROADS.flatMap(r => r.slice(0, 2)).every(id => PLACES.some(p => p.id === id)), 'roads join real places');
for (const p of PLACES) { const t = trip(p.id); assert(t[0] === 'plaza' && (p.sample || HOW[t[1]]), `${p.name} can be walked to from the plaza, with directions`); }
for (const [k, v] of [...main.matchAll(/look: \{([^}]+)\}/g)].flatMap(m => [...m[1].matchAll(/(\w+): '([^'#]+)'/g)].map(x => [x[1], x[2]])).concat(Object.entries(HERO).filter(([k, v]) => SLOTS[k] && v && v[0] !== '#'))) assert(ITEMS[v]?.slot === k || k === 'hair' && ITEMS[v], `${v} is a real ${k} item`);
const doc = fs.readFileSync(`${__dirname}/../docs/LOCATION_CATALOGUE.md`, 'utf8'); for (const p of PLACES) assert(doc.includes(p.name), `${p.name} is in the catalogue`);
console.log('ok');
