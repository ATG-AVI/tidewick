# Game design

Status: proposal, waiting for approval. Nothing here is built except the visual prototype.

## Concept

Tidewick is a small group of isles where everything washed in on a tide: the lighthouse, the arcade, a pirate crew, a whole carnival. You arrive on the morning ferry and become one more thing the sea brought.

Two ideas make it its own game.

**The tide changes the map.** The sea goes out and comes back on a short cycle. At high tide you travel by ferry. At low tide sand paths rise between the isles, rock pools open, and one place exists that is otherwise under water. The same world has two states, so returning to a known place is interesting.

**Your wick finds secrets.** Players are wicklings, small lamp-folk with fin ears and a wick of hair. The wick brightens near something hidden. There is no quest arrow for secrets, only your own character telling you that you are warm.

## Target experience

- A session can be five minutes or an hour and always shows something new.
- It is calm. Nothing punishes the player for leaving, and nothing is lost by missing a day.
- It suits all ages. Text is short, and every action works with one click or the keyboard.
- The first ten minutes: arrive, dress, meet Marrow, notice the wick glow, find the first secret.

## Visual identity

A painted miniature seen from above, with warm lamplight and violet shadows. See [VISUAL_DESIGN.md](VISUAL_DESIGN.md).

## Gameplay loop

1. **Notice.** The tide turns, a neighbour mentions something, or the wick flickers.
2. **Explore.** Walk, search, talk, or play a mini-game.
3. **Find.** Gain coins, a collectible, a clue, or a new route.
4. **Express.** Spend on clothes, home and pets.
5. **Change the world.** Finished stories leave a visible mark, such as a repaired clock or a relit lamp.

Coins come from many sources with falling returns per activity per tide, so wandering always pays better than repeating one game.

## Player progression

| Track | How it grows | What it gives |
|---|---|---|
| Wick glow (levels 1 to 20) | Discoveries, stories and first-time actions, never repetition | Wider secret sense, new wick colours |
| Beacons (one per region) | Finishing a region's main story | The region's lamp is relit for good, a ferry stop opens |
| Journal | Finds, neighbours met, secrets | Badges and home decorations |
| Friendship | Talking and favours | Personal quests and gifts |

No stat makes one player stronger than another.

## Core systems

**Characters.** Body colour, wick style and colour, outfit, hat, extra. Every hat has a hole for the wick. Animations: idle, walk, interact, wave, dance, sit. The look is a small data record, so it can be saved locally now and sent over a network later.

**Movement.** Click the ground to walk there. Click a neighbour, object or door to walk over and use it. Arrow keys and Tab are equal alternatives.

**Inventory.** Five kinds: clothing, accessories, collectibles, consumables, equipment. Clothing and collectibles do not use up space.

**Economy.** One currency, coins. Sources: mini-games, quests, finds, selling duplicates. Uses: clothes, furniture, pet items, ferry souvenirs. No real money, no random paid boxes, no second currency.

**Quests.** Neighbour stories, daily notices (three small ones, which never expire with a penalty), cross-place stories and achievements. Dialogue is two or three lines at a time.

**Mini-games.** One signature game per place, each under three minutes, with practice mode and no fail screen that blocks the story. Types across the world: arcade, racing, fishing, puzzles, sport, timing.

**Collections.** Journal pages for shells, fish, creatures, recipes, badges, souvenirs and hidden objects. Some finds depend on tide or time of day.

**Pets.** The first is the glowsnail, whose shell is a lantern. Pets follow, react and point towards hidden things. They never get sick or sad from absence.

**Homes.** A personal islet with a house. Furniture snaps to the same grid used everywhere else.

**Social, later.** Seeing other players, emotes, friends, visiting homes, then chat with safety tools. The single-player game never pretends that other players are present.

## Not planned

Combat, real-money purchases, energy timers, streaks, and ranking by time played.
