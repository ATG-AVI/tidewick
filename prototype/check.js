// Run: node prototype/check.js
const fs = require('fs'), vm = require('vm'), assert = require('assert');
const src = ['art', 'character', 'props', 'scene', 'world', 'map'].map(f => fs.readFileSync(`${__dirname}/js/${f}.js`, 'utf8')).join('\n').replace(/'use strict';/g, '');
const { PLACES, REGIONS, ROADS, HOW, ITEMS, SLOTS, HERO, trip, WALKS, SITES, DOORS, makePlaza, route } = vm.runInNewContext(src + '\n;({ PLACES, REGIONS, ROADS, HOW, ITEMS, SLOTS, HERO, trip, WALKS, SITES, DOORS, makePlaza, route })', { Math });
const plaza = makePlaza(), walk = plaza.walk, start = [11.2, 12.6];
for (const [id, name, go] of DOORS) { const e = route(walk, start, go).at(-1); assert(e && Math.hypot(e[0] - go[0], e[1] - go[1]) < .5, `player can reach ${name}`); assert(plaza.objs.find(o => o.id === id)?.hull, `${name} can be hovered`); }
assert(PLACES.filter(p => p.sample).length === 1 && PLACES.every(p => !p.region || REGIONS[p.region]), 'one sample place, valid regions');
assert(ROADS.flatMap(r => r.slice(0, 2)).every(id => PLACES.some(p => p.id === id)), 'roads join real places');
for (const [a, b] of ROADS) assert(WALKS[`${a}-${b}`] || HOW[b]?.startsWith('Its door'), `${a} to ${b} has a path on the map`);
const indoors = id => HOW[id]?.startsWith('Its door'); // plaza buildings are part of the plaza on the map
for (const p of PLACES) assert(indoors(p.id) ? !SITES[p.id] : SITES[p.id]?.hit.length > 2, `${p.name} is ${indoors(p.id) ? 'inside the plaza' : 'its own place'} on the map`);
for (const p of PLACES) { const t = trip(p.id); assert(t[0] === 'plaza' && (p.sample || HOW[t[1]]), `${p.name} can be walked to from the plaza, with directions`); }
for (const [k, v] of Object.entries(HERO)) if (SLOTS[k] && v && v[0] !== '#' && k !== 'hair') assert(ITEMS[v]?.slot === k, `${v} is a real ${k} item`);
const doc = fs.readFileSync(`${__dirname}/../docs/LOCATION_CATALOGUE.md`, 'utf8'); for (const p of PLACES) assert(doc.includes(p.name), `${p.name} is in the catalogue`);
console.log('ok');
