# First person: one display and one pair of hands for everywhere one walks

State, 2 January 2027: a trial page on the storm planet. Nothing is in the game. It waits for the owner's yes.

**Tells the AI:** none. **Blocks or limits:** none.

## Added without being asked

- The wheel on Q (held), and the keys 1 to 9 straight to one's things.
- What the trial lets one carry: scanner, rifle, long rifle, pistol, laser sword, Lightning. Lightning only strikes and lights up; it does no harm and has no cost.
- The scanner as a thing in the hand with a working screen; names float over the finds only while it is held.
- The display hides what isn't needed: the goal shows for nine seconds when it changes, a gauge only when it isn't full, the keys for the first fourteen seconds.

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

## Sound and sights

- Lightning: `strike-1..3` when it leaves the hand, `arc-hum` while it waits between the fingers (`public/audio/arms`, made by `scripts/space-age/sound/arms.py`, no recordings; `sounds.readies("lightning")`, `strikes()`, `arcs(much)` in `arms/sounds.js`).
- Every weapon with `scope: true` shows the scope (`first/scope.js`): the tube's dark edge slides when one turns or fires, the cross stays where the shot goes.

## Trap

`requestAnimationFrame` can give a time from before a long load ended. Time then ran backwards by as long as the load took; from about 17 seconds on, the brightness of the flash's lamp became no number, and everything near was black (the owner's first try, 2 January). Every page hands on `Math.max(0, ...)`, and `arms/hold.js` guards itself as well.
