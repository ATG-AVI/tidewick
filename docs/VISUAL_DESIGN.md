# Visual design

Status: proposal. Open `prototype/index.html` to see it.

## Art direction

A hand-painted miniature harbour. Everything looks like a small object you could pick up: rounded, slightly oversized details, clean shapes and no heavy outlines on buildings. Characters do get a thin tinted outline so they read against busy ground.

Rules that hold in every location:

- **Projection:** 2:1 isometric. One world unit is 64 x 32 px on the ground and 38 px tall, before zoom.
- **Light:** from the upper left. Tops are lightest, left faces medium, right faces darkest.
- **Shadows:** violet, never grey or black, and always cast to the right.
- **Highlights:** warm lamplight, never pure white.
- **Scale:** an otter is about 1.6 units tall, plus hair or hat, a door about 1.8, a lamp post about 2, a shop wall 3 to 4.
- **One oversized object per building** says what it is: a cup, a joystick, a button.

## Colour

| Name | Hex | Use |
|---|---|---|
| Ink | `#123047` | Text, sign rims, icon outlines |
| Foam | `#ECF8F5` | Sign faces |
| Tide | `#1D7F99` | Water, secondary interface |
| Lamp | `#FFC73D` | Main buttons, light, things you can use |
| Coral | `#D8433F` | Painted stripe on signs, roofs |
| Dusk violet | `#2B2466` | The colour all shadows lean to |

Each region adds its own pair (see [WORLD_DESIGN.md](WORLD_DESIGN.md)). Ink on Foam, Lamp and white all pass WCAG AA contrast for text.

Time of day is a colour wash over the scene plus added light from lamps and windows, so the same art works in day and evening.

## Typography

- **Bagel Fat One** for the logo, place names and main buttons. It is heavy and soft, like painted harbour lettering.
- **Grandstander** for everything else. It is friendly and still clear at small sizes.

Both use the SIL Open Font License and ship with the project. Sentence case throughout. Body text is 17 px by default, 15 px on phones, with a larger-text setting.

## Characters

Otters with one solid body shape, a pale muzzle and belly, round ears, a thick tail and proper arms. The face takes up most of the head and is turned slightly to one side to match the camera.

- **Built for emotes.** Eyes, brows and mouth change for each of the eight faces. Arms are long enough to wave, cheer, dance and throw.
- **Built for clothes.** Every item has one slot (head, face, neck, body, hand) and is drawn on the same body, so any mix fits.
- The silhouette is the identity: two round ears and a tail. Hats may cover the ears, and nothing covers the tail.
- Neighbours are otters too, told apart by fur, hair and outfit.

Neighbours and pets are set aside for now. Pets keep to one clear shape and one source of light. The glowsnail's shell is a lantern.

## Environments

- Ground has large readable shapes first (mosaic, path, lawn), then small detail.
- Walkable ground is lighter and flatter than things that block the way.
- The place fills the screen and the character is small in it: about a tenth of the screen height, and shorter than a shop door. Buildings take the top half, open ground the bottom half.
- Tall things go at the back and low things at the front, so the player is rarely hidden. In the real game, trees in front of the player should fade.
- Interiors show two back walls and no front walls. Walls and floor run past every edge of the screen, so there is never empty space round a room. The Daily Grind is the sample interior.
- Loading screens show the trip: a boat to the plaza, a walk along the seafront to the café. On the walk you can hop for coffee beans while you wait. The prototype pretends to load for about five seconds; the real game should leave as soon as the place is ready.
- Land always has the same edge: turf, a sand line, then violet rock.

## Interface

The interface is harbour signage, not a web page. Panels are enamel signs with a thick rim, rivets and one painted stripe. Buttons are chunky like buoys and press down. Log in is a ferry ticket.

- **Game bar:** one slim bar along the bottom: emotes, actions, throw, say something, and your card. Icons only. The name appears on hover or keyboard focus.
- **Map:** its own round button at the bottom right, outside the bar.
- **Top of the screen:** coins and settings on the right. Nothing else.
- **Player card:** your otter in a scene on the left, everything you own on the right.
- **Map screen:** the whole island in one picture. The plaza on it is the real plaza drawn small, by the same code, and it is one place: its shops are not picked separately. Every other place is a small model of what the catalogue says will be built there, standing on its own ground: snow, forest, moor, mint rock, sand or sea. Paths leave from the plaza's real gates. No labels: pointing at a place lifts it and shows its name.

- Lamp yellow means "you can do this" and is used for little else.
- The place itself is the menu. Doors and gates have no floating labels. Pointing at one opens it, spills warm light and moves its roof object. Keyboard focus does the same and adds an outline.
- Touch targets are at least 44 px. Focus rings are thick and visible on any background.
- Every state is also said in words: a path that is coming soon, a stamp not yet earned, the way to a place.

States the real game must cover: loading (the sailing screen), empty ("Nothing in here yet. Things wash up after each tide."), error ("The save did not work. Your last save is still safe. Try again."), offline (the single-player game keeps working).

## Animation

- Movement comes from the sea and wind: water, bunting, foliage, gulls, steam.
- Characters breathe and blink when still. Walking has a small waddle.
- Interface motion only answers an action.
- "Reduce motion" stops ambient movement. The system setting is respected by default.

## Assets

All art, icons and sound in the prototype are drawn or generated by code made for this project, so there is nothing to license apart from the two fonts.

If outside assets are considered later, accept only CC0, CC-BY or OGA-BY, and record source, author, licence and date for each one. "Free" on itch.io is not a licence. Kenney assets are CC0, but their style differs from this one, so they suit placeholders and sound effects more than final art.
