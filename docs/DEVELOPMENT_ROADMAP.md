# Development roadmap

Each stage ends with a review. Nothing in the next stage starts until it is approved. There are no dates here, because scope is decided one place at a time.

| Stage | Kind | State |
|---|---|---|
| 1. Design and visual prototype | Design | Plaza and map approved on 1 January 2027. The café, its loading screen and its mini-game are in review |
| 2. Finalise one place on paper | Design | Plaza look approved. Its game content is still to be agreed |
| 3. Foundation | Production | Not started |
| 4. First place | Production | Not started |
| 5. Further places, one at a time | Production | Not started |
| 6. Multiplayer | Future | Not started |

## 1. Design and visual prototype

Six documents and a browser prototype of the main screens. Every place is designed here first, one at a time, before game coding starts. Everhaven Plaza and The Daily Grind are painted so far. The prototype's walking, doors, gates and mini-game are mock-ups for judging the feel, and none of that code is meant to be kept.

## 2. Finalise one place

Agree every detail of the first place: layout, neighbours, its mini-game, its quest and what is left out. Output: an updated catalogue entry and a revised picture in the prototype.

Recommended first place: **Everhaven Plaza**, because every other place connects to it and it uses each basic system once.

## 3. Foundation

1. Prove the build: Phaser, React, Vite and TypeScript together.
2. Isometric helpers, navigation, depth sorting and camera, in an empty test room.
3. Character with look, idle and walk.
4. Saves.
5. Interface shell: menu, settings, HUD, dialogue.

Done when a character can be created, saved, reloaded and walked around the test room by mouse, touch and keyboard.

## 4. First place

The approved place with its neighbours, tide, one quest, one mini-game and one secret. Done when a new player can enjoy fifteen minutes without help.

## 5. Further places

One at a time, chosen by you. Until a place is chosen and finished, it stays "Coming soon" in the game.

A sensible order if nothing else decides it: The Daily Grind (first interior), Style Street (reuses the character creator), Coral Cove (first new region), Whispering Woods (first secret-heavy place). Places with their own engine work, such as Frostpeak, Starport 9 and the carnival, come later.

For each place: agree the design, paint it, build it, test it, review it.

## 6. Multiplayer

Only after the single-player game stands on its own, and only once there is an answer for a free server and for player safety.
