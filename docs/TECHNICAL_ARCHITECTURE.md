# Technical architecture

Status: recommendation, waiting for approval. None of this is installed yet. The design prototype is plain HTML, CSS and canvas, and is separate from the game.

## Recommended stack

| Part | Choice | Licence | Version seen, Jan 2027 |
|---|---|---|---|
| Game engine | Phaser | MIT | 4.3.0 |
| Interface | React | MIT | 19.3.1 |
| Build | Vite | MIT | 8.4.6 |
| Language | TypeScript | Apache-2.0 | 7.1.2 |
| Shared state | Zustand | MIT | 5.1.1 |
| Saves | IndexedDB through `idb` | ISC | 8.0.4 |
| Multiplayer, later | Colyseus | MIT | 0.18.13 |

Everything is free and runs locally.

### Decision needed: Phaser 3 or Phaser 4

The brief prefers Phaser 3. The recommendation is **Phaser 4, pinned to one exact version**.

- The last Phaser 3 release is 3.90.0 from May 2025, [described by Phaser](https://phaser.io/news/2025/05/phaser-v390-released) as likely the last in that line.
- Phaser [says](https://phaser.io/news/2026/05/phaser-3-vs-phaser-4) there is no reason to start a new project on version 3.
- The main risk is youth. 4.3.0 came out in December 2026, and [minor releases can contain breaking changes](https://raw.githubusercontent.com/phaserjs/phaser/HEAD/changelog/v4/4.3/CHANGELOG-v4.3.0.md).

Phaser 3.90.0 is a reasonable fallback. The structure below works with either, because game rules never import Phaser.

Not yet tested: Phaser 4.3 with Vite 8 and TypeScript 7. The [official React template](https://github.com/phaserjs/template-react-ts) uses older versions. The first foundation task is to prove that the build works, and to step versions back if it does not.

## Layers

```
React interface   menus, HUD, dialogue, panels, accessibility
      |  reads state, sends commands
Game core         rules in plain TypeScript: economy, quests, inventory, tide, look
      |  emits events
Phaser world      scenes, sprites, camera, input, sound
      |
Storage           save and load through one interface
```

Rules:

1. The core imports neither React nor Phaser, so it can be tested in Node and later run on a server.
2. Every change is a command, such as `buyItem` or `moveTo`. The core checks it and returns a result or an error.
3. React and Phaser never talk directly. Both use the store.

## Proposed folders

```
src/
  core/       economy, inventory, quests, tide, character, save format
  world/      Phaser scenes, isometric helpers, navigation, depth, actors
  places/     one folder per location: map data, dialogue, mini-game
  ui/         React components
  storage/    IndexedDB adapter
```

Each location is loaded only when visited.

## Isometric world

**Coordinates.** Rules use flat world units. Only drawing converts to the screen:

```
screenX = (x - y) * 32
screenY = (x + y) * 16 - z * 38
```

**Navigation.** A grid with half-unit cells and A* search, then path smoothing. A grid suits rooms with furniture that players can move. `easystarjs` (MIT) works but was last published in 2020, so a small tested A* of our own is preferred. Navigation meshes are not needed at this scale.

**Collision.** Objects mark the grid cells they cover. No physics engine is needed for walking. Mini-games may use their own.

**Depth sorting.** Sort by the ground point `x + y`. Long buildings are split into pieces, or placed at the back. The prototype uses this method with one point per object.

**Scenes.** One boot scene, one scene per location, and mini-games as scenes on top. A location change saves, fades, loads, then places the player at the matching door.

**Camera.** Follows with a slight delay, stays inside the map, and uses fixed zoom steps per screen size.

## Turning the art into game assets

The prototype draws everything with code. For the game, the same drawings can be exported once into texture atlases at two sizes. Phaser then draws ordinary sprites, which is faster, and individual pieces can be repainted by hand later without touching the code.

## Saves

- One versioned record: profile, look, inventory, coins, quests, journal, home, settings.
- Saved after every command that matters, with the previous good copy kept.
- Old versions are upgraded step by step. A damaged save falls back to the last good copy and tells the player.
- Export and import to a file, because browsers can clear storage.

## Ready for multiplayer

What we do now: player ids, commands instead of direct edits, plain data for looks and positions, and a clock passed in rather than read directly.

What changes later: a Colyseus room runs the same core, the server decides the result of commands, and clients draw other players with smoothed movement. Coins and items are then only trusted from the server. Chat needs filtering, reporting, blocking and a policy for children before it is switched on.

Colyseus itself is free, but it needs an always-on server. No free host has been confirmed, so zero-cost multiplayer is an open question. Running it on a home computer is the fallback.

## Hosting

The single-player game is static files, which [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits), [Cloudflare Pages](https://developers.cloudflare.com/pages/platform/limits/) and [itch.io](https://itch.io/docs/creators/html5) all host for free within limits. Nothing is deployed.

## Testing

- Core rules: unit tests.
- Navigation: tests that every door and neighbour can be reached.
- Saves: tests that load every old save version.
- Screens: a browser test of the main path, plus screenshots at phone and desktop sizes.
- Performance target: 60 frames a second on an ordinary laptop, and 30 on a mid-range phone.
