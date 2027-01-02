# Weapons he carries (shooting is a trial; owning them is built, not joined)

28 December 2026. The owner asked at 17:59 for "a weapon system" that links into the inventory system, saw the first test page, and answered at 18:29: "that is amazing", "have no limits placed please you can shoot anyone or anything", and that a dome can be shot and leak, "which should carry major risk". This is that version. There are two parts. **Owning weapons** is built into the game on this branch: shops, garrison, Workshop, inventory. **Shooting** is a test page, and comes into the game when walking does, which isn't in it yet. Nothing new is told to the AI.

## What there is

Built on the walk (`walking.md`, `ce220e820`), and since the evening of 28 December with jumping in its `walker.js` and `solid.js`.

| File | What it does |
| --- | --- |
| `src/runtime/carriedArms.js` | The seven kinds and their numbers (`ARMS`), and which of his things are weapons that are with him. Pure, tested. |
| `src/runtime/character.js` | One line: an item keeps its weapon mark. |
| `src/Game/Space/arms/shooter.js` | One weapon in use: firing, charging, the beam, loading for looks. Pure, tested. |
| `arms/leak.js` | The air under each dome: panes harmed, holes, bursts, passages that shut, choking, the pull of the air (`LEAK`). Pure, tested. |
| `arms/glass.js` | What that looks like: cracks, splinters, mist, the shutters in the passages. |
| `arms/folk.js`, `gait.js` | The townspeople: strolling, hearing a shot, running to a passage, gasping, being shot (`FOLK`), and how a body does each. Pure, `folk.js` tested. |
| `arms/people.js` | Their bodies: the scene maker's people, moved here. |
| `arms/foes.js`, `beast.js` | A hunter of the hive: how it comes, leaps, bites, is hit (`HUNTER`), and its look. |
| `arms/fight.js` | The fight itself: his shots and what they meet, the pack, his health, the air he breathes. |
| `arms/models.js`, `kit.js`, `hands.js`, `grown.js`, `hold.js` | The weapons, his gloved hands, and the weapon in view. All made in code; no real maker's weapon. |
| `arms/made.js`, `public/space-age/arms/` | Ready-made looks the owner found (CC0, makers in `CREDITS.txt`), made light by `scripts/space-age/arm-models/bake.py`. |
| `arms/launcher.js`, `rockets.js` | The rocket launcher and its rocket, and how a rocket flies. Whom it hurts is `burst` in `fight.js`: all of `harm` for whoever it strikes, less the further off within `bursts` metres, nobody behind a wall, never him. Both numbers stand on the Rules & AI page (`n-rocket-harm`, `n-rocket-wide`). `harmAt` and `flownIn` tested. |
| `arms/blast.js` | What blows up on the ground: `createBlasts(scene, { all, stuff, ground }).burst(at, normal, wide)`, for a rocket or anything else, larger or smaller by `wide`. Fire and smoke are the same puffs and cool as they grow. |
| `arms/blades.js`, `swing.js` | The swords, and how one is swung: a curve through three spots, the edge leading, right to left and back. `swept` (shooter.js) says whom a sweep reaches, `cut` in `fight.js` hurts them: everybody within `reach` and `swings` degrees, nobody behind a wall. Only who is within 20 metres of somebody struck runs. Its harm stands on the Rules & AI page (`n-blade-harm`). |
| `arms/edges.js` | Eight more blades, one of each kind, measured from the owner's two collections. Outlines are in hundredths of their length. `honed` grinds an edge round any outline: where a point is narrower than two edges, they meet lower than the flat. |
| Colours | Each people's weapons keep to its row of the colour sheet (`graphics-check/COLOURS.md` in the project files): three colours, one accent, one kind of light. What shines also colours the shot. The two found pistols are recoloured by `scripts/space-age/arm-models/tint.py`. |
| `arms/hewn.js`, `scripts/space-age/arm-models/hew.py` | A found model of few faces, drawn without its picture: `hew.py` keeps its corners, its faces and what each is of; the game gives every kind its stuff and lays a bright strip along each standing edge. What moves on it is cut out by a box (`HEWN` in `made.js`). |
| `arms/stems.js` | What winds, pricks and hangs: `stem`, `thorn`, `chained`, `link`, `cut`. A part called `chain` hangs from `hangs` and swings; one called `aside` leans away from `leans` while he aims. |
| `arms/sights.js`, `rifles/mixed.js` | Four more kinds of sight; weapons put together from pieces of others (`mixed` in `pieces.js`, `join` in `kit.js`). |
| `arms/sparks.js`, `sounds.js`, `range.js` | Sparks, marks, trails, mist; sounds made on the spot; steel targets. |
| `scripts/space-age/arms-test/` | The test page. |

## How a weapon is a thing of his

An ordinary possession with a mark, `arm` (`pistol`, `shotgun`, `rifle`, `long`, `coil`, `beam`, `launcher`, `blade`). The kind is never read from its name. `armsWithHim` gives those he wears or carries, hands first; what is at home can't be used. An old "Pistol with no papers" has no mark, so it isn't a weapon in the walk until it gets one. There are no rounds to buy, carry or count.

## How it looks

A kind can have more than one look (`ARM_LOOKS` in `carriedArms.js`, kept on the thing as `armLook`). Since 1 January 2027 each look has numbers of its own (`OWN`, `armWith`). `plain` is our own make (`models.js`); the two handguns are ready-made files (`made.js`); every other look is built by us of plates, tubes and screws after a shape the owner found (`rifles/`). He chooses in his Things, "How it looks in your hand", between those marked `open`. The armoury sells the pistol in white and blue (`calibrator`, its screens show what is in it), the black market in black and yellow (`hazard`): our pick. Until its files are there, and if they can't be had, he holds our own make.

**Whose they are** is one table, `CARRIED_BY` in `carriedArms.js`; `armsOfThe(who)` gives what somebody of theirs can hold. It follows the list of "Design alien races to meet" (28 Dec 2026, 23:20). Those that people make are `open`, and the first of each kind is what the armoury sells: the owner's finds, not our plain ones. Nobody but him holds a weapon on foot yet.

**Why they are built and not loaded.** They were loaded at first, and the owner found them good from afar and "trash" in the hand (28 Dec, 22:13): a scan has round edges and smeared paint close up. So each is measured from the side and built anew: `rifles/plain.js`, `strange.js`, `iron.js`, `court.js`, `night.js`, `azure.js`, `charged.js`, `mixed.js`. No files, and sharp at any distance.

- `rifle(df, dy, low, work)` in `pieces.js` draws in the measures of the shape and moves it so that the grip lies in the hand; `measured()` does the same for points read off a picture. `pieces.js` also has what many share: sights, screws, joints, lamps, coils. What each stuff looks like is `KIND` in `kit.js`.
- **What glows lights what is beside it.** The builder keeps every piece of a glowing stuff as a line of light (at most 40 a weapon, the biggest), and the material adds what falls on each spot (`shineFrom`, `standsAt`). A weapon is the same on both sides, so only its right side is kept.
- A new one needs its maker in one of those files, its row in `ARM_LOOKS`, its name in `public/lang/catalog-en.json` and a line in `CREDITS.txt`.

To hang one on somebody: `createArm(kind, { stuff, look })`, for the handguns after `await fetchMade(look)`; 0 is the web of the thumb, the muzzle to -z, metres.

The handguns are made in `scripts/space-age/arm-models/` (`bake.py`, `weapons.py`): they keep their own pictures, lettering taken off. It needs numpy, scipy, numba, opencv, Pillow, trimesh, embreex and xatlas, and `meshoptimizer` beside `lighten.mjs`.

## Where he gets them, in the game

| Where | What | Code |
| --- | --- | --- |
| Black market on his phone | Pistol £1,500, shotgun £1,800, rifle £4,500, long rifle £9,000, all "with no papers", for cash and hidden as everything there is | `shop.js` `BLACK_MARKET` |
| A garrison in a colony of his, pressed on the ground: "Its armoury" | All eight, from his bank: £600, £900, £2,000, £6,000, coil £25,000, beam £60,000, launcher £18,000, sword £1,200 | `shop.js` `ARMOURY`, `ColonyCard.jsx` |
| His Workshop | He says which weapon it is; it takes an evening and a gadget's parts, and is among his Things when done | `workshopRecords.js`, `workshopTab.jsx` |
| Anything he already owns | Things, press it, Change, "As a weapon it is" | `bodyScreen.js` `withArm`, `wornPanel.jsx` |

No research is needed for any of them: the owner wants no limits. Bought ones go in a hand, a holster or a bag as anything else does (`slot: "right-hand"`). What the AI is told of a thing he owns is its name, as before; the mark is never told. The update notice is `2026-12-weapons-you-carry`; when shooting joins, its lines go in there too.

## What was struck, on the owner's word

Rounds that run out, reloading that has to be done, no firing while running, losing what he picked up, and townspeople who can't be hit. `R` still loads the weapon, only for its looks, and a shot stops it at once.

## Jumping, and his Things while he walks

- Jumping is in the shared walk (`walk/walker.js`, `held.jump`, Space). The push is the same everywhere: 0.6 m high on the Earth, 1.6 m on Mars, 3.6 m on the Moon. How hard a world pulls: `src/runtime/space/pull.js` `pullAt(place)`, the only list of it.
- `walk/solid.js` keeps heights beside its outline: squares of 0.25 m with one bit for every 0.25 m up to 8. `floor`, `over` and `wet` read them, and `clear(x, z, r, y, true)` is for whoever is off the ground. On the ground nothing has changed.
- `walk/things/ThingsOver.jsx` is the game's own Things page (`GameUI/wornPanel.jsx`) over a walk, on I. `SavedThings.jsx` is the same from the save and into it, by the change his own page makes (`runtime/ownChange.js`). The test page has a record of its own.
- What he takes in his hand changes places with what was in it (`bodyScreen.js` `putAt`): the old one goes in the bag the new one came from, or in his pockets. Before, it went home by itself, and a weapon was gone from the walk. This holds on his page in the game too.

## What a fight changes in the save

`src/runtime/space/age/onFoot.js`, pure and tested. `withFoughtOn(world, { colony, killed, lost }, { date })` writes a whole spree down as one change with one Undo. `arms/tally.js` gathers it from what `createFight` tells and says when it has been quiet for ten seconds.

- Somebody with a card is dead there (`status: "dead"`, `died`), and one fewer lives in the colony. Somebody without one only lowers `people`. A guest from elsewhere never counted among them.
- A dome is lost once nobody can breathe in it, or when he leaves while a pane is gone. As many live under one dome as under the next: `people` over the districts that stand, and half of those die (`n-dome-dead`).
- What stood there gives nothing until it is mended: the plot's row has `lost`, and `on` is the day it is mended, so everything in space takes it for a district being built. It takes as long as building there and costs nothing (`n-dome`). `airlessIn(colony, date)` says which, for the walk and for `createAir`.
- Where the people of a colony speak for themselves (`factions.js`) their mood drops: 5 for each of them he kills, 25 for each dome (`n-shot-mood`, `n-dome-mood`). It comes back a step a month, as any mood does.
- One line a day for the shot and one for each dome in space's news (`age.told`, `what` "shot" and "dome", `id` the colony's). Neither goes to the AI (`OF_FOOT`).
- He loses nothing himself: no fame, no money, nothing he can no longer do. Being beaten is kept nowhere.

The numbers above, and at how much air passages shut (60 %) and breathing ends (35 %), are on the Rules & AI page (`n-dome…`, `n-shot-mood`). The owner hasn't seen them yet.

## Things nobody asked for

The owner is shown these and can strike any; before this joins, those that stay go on the Rules & AI page.

- Glass: a pane takes 100 harm, then it bursts. One burst pane takes a few minutes to empty a dome, more panes less; a bullet hole only whistles.
- At 60 % air the passages of that dome shut, so that the other domes keep theirs. Whoever is still inside stays there.
- Below 35 % nobody there can breathe, he included: 14 health a second at the worst.
- Within 16 m of a burst pane the air drags at him.
- Townspeople have 100 health, hear a shot 90 m away, run at 4.7 m a second to an open passage and calm down after 22 seconds.
- His health is 100, and only the hive and thin air take it. After 5 seconds it comes back, 14 a second. Beaten, he wakes at the nearest base with everything he had.
- A hunter has 100, bites for 8, runs at 5.2 m a second (he runs at 6). A hit on the head counts two and a half times.
- On the test page: ten townspeople, all adults, under the middle dome; packs of `2 + 2 × the pack's number`, 20 at most, 5 seconds between them.

## The test page

```bash
node scripts/space-age/arms-test/build.mjs <folder>
node scripts/space-age/arms-test/try.mjs <folder> [picture folder]
```

The first makes 255 files, 44 MB (most of it the people). The second plays it in Chromium with keys and mouse: 20 checks. Three ways to play: under the dome, steel targets, the hive. W A S D to walk, Shift to run, left button fires, right button aims, R loads, 1 to 6 or the wheel changes weapon, I opens his things, Esc stops.

## Checked

- `arms.test.js`: 9 of 9, with the character tests passing beside it. The tests of belongings, shop and taking, of gradients and of the language catalog: 42 of 42.
- `try.mjs`: 20 of 20, no errors on the page: among them a person shot, a pane burst, the air falling, the passages shutting and him choking.
- Not run: the full suite. Not known: how fast it runs on a real graphics card (here it is drawn without one, about 4 pictures a second).

## Traps

- `solid.js` of the walk marks only the outlines of houses, so their insides count as free ground; `createWays` keeps the largest connected piece.
- For what stands in a shot's way use `taken(x, z)` or a ray, not `solid.line`.
- A pane's marks go when the pane goes (`kept` in `glass.js`), or the cracks hang in the air.
- Mirroring a shape with a negative scale turns it inside out and it isn't drawn: make both sides.
- Above 0.86 of the way to the scope the weapon itself is hidden, or it fills the picture.
- Files published as a page: at most 256.

## Played in the game itself

28 December 2026, in Chromium without a graphics card, on this branch with the joined game (`4d66aa822`) taken in: a colony of 3,026 on the Moon, "Walk here", a rifle and a pistol out of the save. Things on I, the rifle put in the right hand and kept; a jump; somebody shot, who had run; a pane broken, and he left. In the save, as one change: her name, dead; the dome of the homes without air, 109 dead, 2,916 left. Going in again starts him in a dome that has air. One Undo put all of it back. The owner's yes to these consequences: "Keep them all", 19:57.

Not tried: the speed on a real graphics card, hunters in the game (they are only on the test page), and staying till the air is gone.

## Where this stopped (29 December 2026, paused to save usage)

- In the branch, tested, with Claude E to check: the launcher and its explosion, eleven swords, the abyssal pistol, the rose and moon rifles, every look in its people's colours.
- Next, in this order: the gun tower (the owner's "Neon Sentinel Turret": 1.7 million triangles, its foot, ring, fork, neck and gun hanging apart; to be drawn with `kit.js` like the rifles, gaps closed, ring turning, fork tilting, barrels spinning; at the gates and landing fields of the people's colonies, a look only). Then more mixes: rifle 9 without seams for the Ennu; the axe of "Neon Arsenal", worn, for pirates; a red sword for Jiro Ash.
- Before a join the owner sees what wasn't asked for: the launcher's numbers and price (GBP 18,000, never hurts him himself), the sword's (harm 100, 2.5 metres, GBP 1,200, quiet, never loads), white weapons as the armoury's first, the changed colours.
- Pictures out of the game itself: `scripts/space-age/play/`, weapons put into the save's `possessions` with `arm` and `armLook`, then "Walk here" on the Moon's card.
