# Game design

Status: proposal, waiting for approval. Nothing here is built except the visual prototype.

## Concept

Tidewick is a social world on one island, in the spirit of the classic browser worlds where you waddle about, dress up, play small games and hang around with friends. The characters, places, art and stories are its own.

Everyone is an otter. You arrive on the morning ferry, step into the town square and every path leads somewhere.

Three things carry the game:

**Expressing yourself.** Eight faces, four actions, a speech bubble, something to throw, and a card full of clothes.

**Places joined on foot.** The island is one piece of land. You walk off the edge of one place and into the next.

**The tide.** Everything here washed in on it. When the sea goes out, a sandbank called Lowtide Flats appears past the pier for a short while.

## Target experience

- A session can be five minutes or an hour and always shows something new.
- It is calm. Nothing punishes the player for leaving, and nothing is lost by missing a day.
- It suits all ages. Text is short, and every action works with one click or the keyboard.
- The first ten minutes: arrive, dress, meet Marrow, try an emote, walk one path to its end, earn a first stamp.

## Visual identity

A painted miniature seen from above, with warm lamplight and violet shadows. See [VISUAL_DESIGN.md](VISUAL_DESIGN.md).

## Gameplay loop

1. **Notice.** The tide turns, a neighbour mentions something, or your glowsnail's shell brightens.
2. **Explore.** Walk, search, talk, or play a mini-game.
3. **Find.** Gain coins, a collectible, a clue, or a new route.
4. **Express.** Spend on clothes, home and pets.
5. **Change the world.** Finished stories leave a visible mark, such as a repaired clock or a relit lamp.

Coins come from many sources with falling returns per activity per tide, so wandering always pays better than repeating one game.

## Player progression

| Track | How it grows | What it gives |
|---|---|---|
| Stamps | First-time actions, mini-game goals and secrets, never repetition | Shown on your player card, unlock card scenes |
| Beacons (one per region) | Finishing a region's main story | The region's lamp is relit for good, a shortcut opens |
| Journal | Quests, neighbours met, secrets | Home decorations |
| Friendship | Talking and favours | Personal quests and gifts |

No stat makes one player stronger than another.

## Core systems

**Characters.** Otters with solid bodies, real arms and big faces, so every emote and outfit reads at game size. Twelve fur colours, six hairstyles in eight colours, and one item each for head, face, neck, body and hand. The look is a small data record, so it can be saved locally now and sent over a network later.

**Emotes and actions.** Faces: happy, laughing, in love, surprised, sad, grumpy, sleepy, wink. Actions: wave, dance, sit, cheer, throw a water balloon. A face shows on the character and, larger, in a bubble above.

**Movement.** Click the ground to walk there. Gates at the edge of a place lead to the next one, and a round picture on each gate shows where. Point at a door or gate and it swings open. Click it to walk over and use it. Tab and Enter do the same.

**Player card.** Click your own character, or the portrait in the game bar, to open it. Your otter stands on the left in front of a scene you choose, with coins, stamps and days on the island. Everything you own is on the right, sorted by body part. Click an item and you are wearing it. There is no separate bag.

**Economy.** One currency, coins. Sources: mini-games, quests, finds, selling duplicates. Uses: clothes, furniture, pet items, ferry souvenirs. No real money, no random paid boxes, no second currency.

**Quests.** Set aside for now, along with neighbours, and not in the prototype. Neighbour stories, daily notices (three small ones, which never expire with a penalty), cross-place stories and achievements. Dialogue is two or three lines at a time.

**Mini-games.** One signature game per place, each under three minutes, with practice mode and no fail screen that blocks the story. Types across the world: arcade, racing, fishing, puzzles, sport, timing.

**Collections.** Stamps on the card, and journal pages for shells, fish, creatures, recipes and hidden objects. Some finds depend on tide or time of day.

**Pets.** Set aside for now, and not in the prototype. The first is the glowsnail, whose shell is a lantern. Pets follow and react, and the glowsnail shines brighter near something hidden. They never get sick or sad from absence.

**Homes.** A personal islet with a house. Furniture snaps to the same grid used everywhere else.

**Social, later.** Seeing other players, emotes, friends, visiting homes, then chat with safety tools. The single-player game never pretends that other players are present.

## Not planned

Combat, real-money purchases, energy timers, streaks, and ranking by time played.
