// Run: node prototype/check.js
const fs = require('fs'), vm = require('vm'), assert = require('assert');
const src = ['art', 'character', 'props', 'scene', 'world', 'map', 'cafe'].map(f => fs.readFileSync(`${__dirname}/js/${f}.js`, 'utf8')).join('\n').replace(/'use strict';/g, '');
const { PLACES, REGIONS, ROADS, HOW, ITEMS, SLOTS, HERO, trip, WALKS, SITES, DOORS, makePlaza, route, makeCafe, CAFE_SPOTS, DRINKS, TAPS, newPour, pourStart, pourDrop, swingAt, pourStep, pourStop, pourScore } = vm.runInNewContext(src + '\n;({ PLACES, REGIONS, ROADS, HOW, ITEMS, SLOTS, HERO, trip, WALKS, SITES, DOORS, makePlaza, route, makeCafe, CAFE_SPOTS, DRINKS, TAPS, newPour, pourStart, pourDrop, swingAt, pourStep, pourStop, pourScore })', { Math });
const plaza = makePlaza(), walk = plaza.walk, start = [11.2, 12.6];
for (const [id, name, go] of DOORS) { const e = route(walk, start, go).at(-1); assert(e && Math.hypot(e[0] - go[0], e[1] - go[1]) < .5, `player can reach ${name}`); assert(plaza.objs.find(o => o.id === id)?.hull, `${name} can be hovered`); }
const room = makeCafe(); for (const [, name, go] of CAFE_SPOTS) { const e = route(room.walk, [1.9, 12.1], go).at(-1) || [1.9, 12.1]; assert(Math.hypot(e[0] - go[0], e[1] - go[1]) < .6, `player can reach ${name}`); }
// play a whole round of Perfect Pour, letting go `late` glasses past each line
const play = (late, tap = t => t) => { const G = newPour(); for (let i = 0; i < 1e5 && G.phase !== 'end'; i++) { if (G.phase === 'pour' && G.tap == null) pourStart(G, tap(DRINKS[G.cup].layers[G.layer][0])); if (G.phase === 'top' && G.at > .3 && Math.abs(swingAt(G) - late) < .02) pourDrop(G); pourStep(G, .004); if (G.tap != null && G.level >= DRINKS[G.cup].layers[G.layer][1] + late) pourStop(G); } assert(G.phase === 'end', 'a round always ends'); return pourScore(G); };
assert(play(0).got === play(0).max, 'letting go at the line is perfect'); assert(play(.06).beans === 2, 'a little late is good'); assert(play(.3).beans === 1 && play(0, t => (t + 1) % 3).beans === 1, 'overfilling or the wrong tap earns least');
assert(PLACES.filter(p => p.sample).length === 1 && PLACES.every(p => !p.region || REGIONS[p.region]), 'one sample place, valid regions');
assert(ROADS.flatMap(r => r.slice(0, 2)).every(id => PLACES.some(p => p.id === id)), 'roads join real places');
for (const [a, b] of ROADS) assert(WALKS[`${a}-${b}`] || HOW[b]?.startsWith('Its door'), `${a} to ${b} has a path on the map`);
const indoors = id => HOW[id]?.startsWith('Its door'); // plaza buildings are part of the plaza on the map
for (const p of PLACES) assert(indoors(p.id) ? !SITES[p.id] : SITES[p.id]?.hit.length > 2, `${p.name} is ${indoors(p.id) ? 'inside the plaza' : 'its own place'} on the map`);
for (const p of PLACES) { const t = trip(p.id); assert(t[0] === 'plaza' && (p.sample || HOW[t[1]]), `${p.name} can be walked to from the plaza, with directions`); }
for (const [k, v] of Object.entries(HERO)) if (SLOTS[k] && v && v[0] !== '#' && k !== 'hair') assert(ITEMS[v]?.slot === k, `${v} is a real ${k} item`);
const doc = fs.readFileSync(`${__dirname}/../docs/LOCATION_CATALOGUE.md`, 'utf8'); for (const p of PLACES) assert(doc.includes(p.name), `${p.name} is in the catalogue`);
console.log('ok');
