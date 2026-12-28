# Weapons he carries (a trial, not in the game)

28 December 2026. The owner asked at 17:59 for "a weapon system" that links into the inventory system. Nothing in the game opens this yet: there is a test page to shoot in, and a short design that waits for the owner's yes. Nothing is told to the AI, and nobody has these weapons in a real game.

## What there is

Built on the walk (`walking.md`, `ce220e820`), without changing any of its files.

| File | What it does |
| --- | --- |
| `src/runtime/carriedArms.js` | The six kinds and their numbers (`ARMS`), their rounds (`ROUNDS`), and how they sit among his things. Pure, tested. |
| `src/runtime/character.js` | One line: an item keeps its weapon fields. |
| `src/Game/Space/arms/shooter.js` | One weapon in use: firing, reloading, charging, the beam's store. Pure, tested. |
| `arms/foes.js` | A hunter of the hive: how it comes, leaps, bites, is hit (`HUNTER`). Pure, tested. |
| `arms/fight.js` | The fight itself: his shots, the pack, his health and how it comes back. |
| `arms/models.js`, `kit.js`, `hands.js`, `grown.js`, `beast.js` | What the weapons, his gloved hands and the hunters look like. All made in code; no real maker's weapon. |
| `arms/hold.js` | The weapon in view: hip, aim, kick, reload, flash, red dot, scope. |
| `arms/sparks.js`, `sounds.js`, `range.js` | Sparks, trails and brass; sounds made on the spot; steel targets. |
| `scripts/space-age/arms-test/` | The test page. |

## How a weapon is a thing of his

An ordinary possession with a mark that says its kind. The kind is never read from its name.

- A weapon: `arm` (`pistol`, `shotgun`, `rifle`, `long`, `coil`, `beam`) and `loaded` (how many are in it; missing means full).
- A box of rounds: `fits` (which rounds), `per` (a full box) and `left` (in the open one), counted as bottles are (`taking.js`).
- `armsWithHim` gives those he wears or carries, hands first. What is at home can't be used.
- An old "Pistol with no papers" has no mark, so it isn't a weapon in the walk until it gets one.

## Rules nobody asked for

These are ours. The owner is shown them and can strike any; before this joins, those that stay go on the Rules & AI page.

- Rounds run out; a weapon holds so many; reloading takes time. An empty one reloads by itself, and nobody fires while running.
- His health is 100. After 5 seconds without a bite it comes back, 14 a second.
- A hunter has 100, bites for 8, runs at 6.1 m a second (he runs at 6). A hit on the head counts two and a half times.
- On the test page: packs of `2 + 2 × the pack's number`, 20 at most, 5 seconds between them; at most 24 are drawn.
- Townspeople aren't hit (not built, since there are none on the page).

## The test page

```bash
node scripts/space-age/arms-test/build.mjs <folder>
node scripts/space-age/arms-test/try.mjs <folder> [picture folder]
```

The first makes `index.html` and `page.js` (1.4 MB). The second plays it in Chromium with keys and mouse: 17 checks. W A S D to walk, Shift to run, left button fires, right button aims, R reloads, 1 to 6 or the wheel changes weapon, I opens his things, Esc stops.

## Checked

- `node --test src/Game/Space/arms/arms.test.js`: 8 of 8. The tests of belongings, the body screen, the shop, taking and characters: 101 of 101.
- `try.mjs`: 17 of 17, no errors on the page.
- Not run: the full suite. Not known: how fast it runs on a real graphics card (here it is drawn without one, about 4 pictures a second), and how hard the hive feels to a person. A crude bot got to the fifth pack with the rifle and the first with the beam rifle; after that the hunters' bite went from 12 to 8, their run from 6.6 to 6.1, and the beam's harm from 150 to 240 a second.

## Traps

- `solid.line` of the walk marks ground; for what stands in a shot's way use `taken(x, z)` or a ray.
- Mirroring a shape with a negative scale turns it inside out and it isn't drawn: make both sides.
- Above 0.86 of the way to the scope the weapon itself is hidden, or it fills the picture.
