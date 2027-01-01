// Run: node prototype/check.js
const fs = require('fs'), vm = require('vm'), assert = require('assert');
const src = ['art', 'character', 'props', 'scene', 'world'].map(f => fs.readFileSync(`${__dirname}/js/${f}.js`, 'utf8')).join('\n').replace(/'use strict';/g, '');
const { PLACES, REGIONS, ROUTES, makePlaza, route } = vm.runInNewContext(src + '\n;({ PLACES, REGIONS, ROUTES, makePlaza, route })', { Math });
const main = fs.readFileSync(`${__dirname}/js/main.js`, 'utf8'), walk = makePlaza().walk, start = [9.6, 14.6];
const spots = [...main.matchAll(/go: \[([\d.]+), ([\d.]+)\]|soon\('\w+', '[^']+', \[[^\]]+\], \[([\d.]+), ([\d.]+)\]\)/g)].map(m => [+(m[1] || m[3]), +(m[2] || m[4])]);
const folk = [...main.matchAll(/verb: '[^']+', at: \[([\d.]+), ([\d.]+)\], look/g)].map(m => [+m[1] - .9, +m[2] + .7]);
assert(spots.length === 6 && folk.length === 4, 'found every interaction point');
for (const p of [...spots, ...folk]) { const r = route(walk, start, p), e = r.at(-1); assert(e && Math.hypot(e[0] - p[0], e[1] - p[1]) < 1, `player can reach ${p}`); }
assert(route(walk, start, [10.3, 10.3]).every(([x, y]) => walk[Math.floor(y * 2) * 42 + Math.floor(x * 2)]), 'paths never cross the fountain');
assert(PLACES.filter(p => p.sample).length === 1 && PLACES.every(p => !p.region || REGIONS[p.region]), 'one sample place, valid regions');
assert(ROUTES.every(([a, b]) => REGIONS[a] && REGIONS[b]), 'routes join real regions');
const doc = fs.readFileSync(`${__dirname}/../docs/LOCATION_CATALOGUE.md`, 'utf8'); for (const p of PLACES) assert(doc.includes(p.name), `${p.name} is in the catalogue`);
console.log('ok');
