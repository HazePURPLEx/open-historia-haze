# First person: one display and one pair of hands for everywhere one walks

State, 2 January 2027: a trial page on the storm planet. Nothing is in the game. It waits for the owner's yes.

**Tells the AI:** none. **Blocks or limits:** being out of breath, hungry or hurt, exactly as under "The body" below (the owner's answer on hunger, 2 January: weaker and slower, never dead). Nothing else.

## Added without being asked

- The wheel on Q (held), and the keys 1 to 9 straight to one's things.
- What the trial lets one carry: scanner, rifle, long rifle, pistol, laser sword, Lightning. Lightning only strikes and lights up; it does no harm and has no cost.
- The scanner as a thing in the hand with a working screen; names float over the finds only while it is held.
- The numbers of the body below, the ration packs and nut bars of the trial, that his rover hands out food again when fewer than two kinds are left, and the stones that fly in the trial's storm so that the bars can be felt.
- How many rounds one starts with on the trial page (three full magazines for each gun), and that the three crates beside the wreck hold two more of one kind each.
- Lightning burns into what it strikes and breaks rock for the eye only: nothing that stands there is removed or hurt.
- The display hides what isn't needed: the goal shows for nine seconds when it changes, a gauge only when it isn't full, the keys for the first fourteen seconds.

## All of it is part of the engine

Nothing one sees or plays here lives only on the trial page (the owner, 2 January: what is made goes into the engine so that it can be used again). A place on the Fate Engine takes:

| Piece | Where |
| --- | --- |
| The whole interface | `createFirst`, `first/onMade.js` |
| Health, shield, stamina, food | `createBody`, `first/body.js` |
| Food and rounds as possessions | `createCarried`, `first/carried.js`: gives `items()`, `eats`, `spare`; `gets(row)` for what is found or bought |
| Weapons: models, hands, recoil, loading, aiming, sounds | `arms/` through `createGun`, `made/law/gun.js` |
| What a shot, a blade, a blast or Lightning leaves behind | `createImpact`, `arms/impact.js` |
| Lightning itself | `createLightning`, `made/powers/lightning.js` |
| Storm, finds, suit, stones that fly | `made/finds/` |

The page (`scripts/space-age/made-worlds/firstTry.js`) only says what lies where, how much one starts with, and what the texts are.

## The body (`first/body.js`, `BODY`)

One for everywhere one walks. A place tells it what happens: `first.struck(harm, from)`, `body.eats(portion)`, `body.wakes()`.

- Shield 100. Every hit takes the shield first, then health. Six seconds after the last hit it comes back, 20 a second.
- Health 100. Five seconds after the last hit it comes back, 14 a second. At 0 he wakes at a safe place with everything he had.
- Stamina 100. Running takes 8 a second (about 12 seconds), a jump 8. One second after, it comes back, 20 a second. At 0 he walks until it is at 25 again.
- Food 100. Lasts 30 minutes on foot. One portion gives 45, a nut bar half of that. At 25 and under he is hungry: 15% slower, half the stamina, health comes back half as fast. At 0: 30% slower. Hunger never hurts and never kills.
- Ammunition runs out (the owner's choice, 2 January). The display shows what is in the magazine, how many it holds and how many more one carries. Loading takes only what is missing, so nothing is thrown away. An empty magazine loads by itself while there are rounds; after that the gun clicks and the display says "No rounds left". Swords, beam weapons and powers need none.

Rounds are an ordinary possession with `loads` (which weapon), kept by `first/carried.js`. `createFirst({ spare })` asks for them: `spare(id)` gives `{ left(), takes(n) }`, or null where a weapon never runs out.

Food is an ordinary possession with `takes: "food"` (`runtime/taking.js`), eaten from the bag or the wheel.

## Using it

Everything is in `src/Game/Space/first/`. A place on the Fate Engine builds it once:

```js
const first = createFirst({ made, walker, root, items, world, does, finds, meets, hurts, powers, dust, calm, onBag });
await first.ready(); first.warm(() => made.render()); first.face.begins();
```

| What | Shape |
| --- | --- |
| `root` | an element lying over the picture |
| `items` | `{ id, sort, name, says, how }`, plus `tool: "scanner"` for a tool, `arm` and `look` for a weapon (the names of `arms/models.js`), `power` for a power |
| `world()` | what is there now, asked for every picture (below) |
| `does()` | E was pressed, and his hand has reached the thing |
| `finds()` | `[{ id, name, says }]`, listed in the bag under "Found" |
| `meets`, `hurts`, `near`, `first`, `fired` | as in `made/law/gun.js`: whom a shot can meet, and what happens then |
| `powers` | `{ name: ({ from, to, tip, met, way }) => {} }`: what a power does where he points it |
| `skyward({ from, way, tip })` | a weapon made for what hangs in the sky has shot, and nothing on the ground is in its way ([Destroying worlds](../worlds/destroying-worlds.md)) |
| `onBag(open)` | let the mouse go and hold the clock while the bag is open |

`world()` gives back:

| Field | Shape |
| --- | --- |
| `marks` | `[{ id, name, x, y, z }]`: on the compass, the scanner, and over the thing itself |
| `target` | `{ name, does, can, x, y, z, wide, hand }` or null: the one thing E does now. `wide` in metres; 0 for nothing to point at, as in a seat. `hand`: `"touch"`, `"take"` or `"none"` |
| `meters` | `[{ id, name, part, note, always }]`, `part` from 0 to 1 |
| `goal` | `{ head, more, stays }` or null |
| `crew` | `[{ name, state }]`: who is with him |
| `blind`, `blindSays` | the scanner sees nothing, and what it says then |
| `free` | false while his hands are busy (driving): what he held is put away, and comes back after |
| `turn`, `from` | only if the picture isn't seen from his own eyes |

In each picture: `first.step(dt, held)` before anything that moves the eye (`held`: `{ fire, aim, load }`), then `first.show(dt, { own })` once the camera stands. Hand on `first.key(event, held)`, `first.mouse(dx, dy)` (true: the wheel took it) and `first.wheel(±1)`. `first.dispose()` at the end.

Words on the screen: `first.face.tells(text)` for one line, `first.face.reads(head, body)` for something to read, `first.face.hit(angle)` when something hits him (radians to the right of where he looks; fades by itself).

Keys taken: Q, I, E, R, 1 to 9, both mouse buttons, the mouse wheel. M, Tab and Esc stay with the seat (Esc also closes an open bag).

## The trial

```bash
node scripts/space-age/made-worlds/firstBuild.mjs <folder> [picture for the first page]
GRAPHICS=low SIZE=1280x720 node scripts/space-age/made-worlds/firstPlay.mjs <folder> <pictures> [names]
```

## Checked

- Played start to finish by a script at low graphics, and by mouse and keyboard events in Chromium: no errors. Parts of it at maximum graphics.
- Windows from 900 x 560 to 2560 x 1440.
- Cost of the display: about 0.1 ms a picture in Chromium here, up to 9 more draw calls.

## Not done or not checked

- A real graphics card, and a person playing.
- Talking to people: that still has its own panel.
- Colonies, cities, ships and stations. The display has what they need (crew, hits, goal), but is connected to none of them.
- The update notice and the strings in `public/lang/catalog-en.json`: they come when it goes into the game.

## Hands

`arms/handShape.js` bends one hand (`handCage.js`, made by `scripts/space-age/arms/hand.mjs <right.glb>` from a modelled and rigged hand, the WebXR Input Profiles' generic hand, MIT licence, see `arms/CREDITS.md`) into a hold of `arms/hands.js` (its fingers are straight and even, so 0 degrees at a joint is straight): the grip of a gun, the hand under a rifle, both hands on a pistol, a fist for the sword and the scanner, open, and reaching. `scripts/space-age/arms/holds.mjs right|fist|under|both` works a hold out anew when a handle changes; look at it from his own eyes, not only from the side: under a rifle the wrist hangs below the weapon, or the sleeve stands before the hand. The glove (one cloth, a little darker inside the hand, a knitted cuff) is `KIND.glove` in `arms/kit.js`. While his left hand reaches for something it leaves the weapon, so there are never three.

## Lightning on the ground

`impact.strikes(hit, way, leaps)` in `arms/impact.js`, for anything that strikes like it; `BOLT` there holds the numbers for each material. Forks (`MARK.forks`) glow for a few seconds and stay black, the middle melts, loose ground and stone fly, and the lightning runs on along the ground. `gun.meets(from, way, far)` knows loose ground from rock and gives its colour.

## Sound and sights

- Lightning: `strike-1..3` when it leaves the hand, `arc-hum` while it waits between the fingers (`public/audio/arms`, made by `scripts/space-age/sound/arms.py`, no recordings; `sounds.readies("lightning")`, `strikes()`, `arcs(much)` in `arms/sounds.js`).
- Every weapon with `scope: true` shows the scope (`first/scope.js`): the tube's dark edge slides when one turns or fires, the cross stays where the shot goes.

## Trap

`requestAnimationFrame` can give a time from before a long load ended. Time then ran backwards by as long as the load took; from about 17 seconds on, the brightness of the flash's lamp became no number, and everything near was black (the owner's first try, 2 January). Every page hands on `Math.max(0, ...)`, and `arms/hold.js` guards itself as well.
