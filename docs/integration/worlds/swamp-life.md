# Life in the great swamp

Three animals for the great swamp (`p:delta-pavonis:3`), on the Fate Engine. The owner said yes to their looks and to the rules below on 2 January 2027, 17:41. They are in the game where one walks there, and stay switched off with the other made worlds: only a build with `VITE_MADE_WORLDS=1` has them.

- `src/Game/Space/made/beasts/`: `swamp.js` holds every number; `minds.js` how they behave (pure, no drawing); `bodies.js` what each is built like, grown by `made/creatures/grow.js`, with the mushroom caps, the lampkin's lamp and the mirelurk's throat added; `alive.js` how a body moves, swims, bites, falls, and what a shot meets; `growWorker.js` grows them beside the page (2 to 4 seconds a kind, once); `voices.js` their sounds; `suit.js` the suit as agreed with `made/finds/suit.js`, to be replaced by that one when both join; `beasts.js` puts it together (`createBeasts`).
- `src/Game/Space/made/creatures/`, `scripts/space-age/creatures/`, `docs/integration/worlds/creatures.md` and the change in `life/wild/gait.js` are copies from `claude/project-thread-9oxf28`, unchanged: take them from there when joining.
- `scripts/space-age/made-worlds/`: `beasts.mjs` takes pictures in the swamp, `beastSheet.mjs` before plain grey, `beastBuild.mjs <file.html> <picture.jpg>` makes the trial page.

## In the game
- `made/join/beastsIn.js` joins them: `createLife` grows the bodies in workers, puts the animals into the walk's picture, its light and its haze, lets weapons meet them, and keeps the suit. `walk/afoot.js` makes it on that one world, for a landing by ship (`land/scene.js`) and for the walk out of a colony (`walk/Walk.jsx`).
- `walk/FootScreen.jsx` shows "Your suit" once it is hurt; `walk/useFoot.js` says what happened when it gives out.
- Everything is counted from another place when he goes far (`moved`), and night and day change while he is there (`hour`).
- Notice: the section "Life in the great swamp" in `GameUI/updates/notesLiss.js`, shown only with the made worlds.
- To stand among them without the whole game: `scripts/space-age/land-test/build.mjs`, then `stand.mjs` with `mines: true`; `off: [88.3, -13.3, 0]` is a place by the water.
- Measured there without a graphics card: thinking 0.5 ms and moving the bodies 0.9 ms a picture, for 27 animals. They come 6 to 8 seconds after he gets out.

## Rules
- **Where they live** (owner, 2 January 2027, 18:01: nothing may depend on whether the player is there): homes are fixed on the planet, one square of 120 m at a time, other ones in each new game (`beasts/homes.js`; in the game `homesOn` in `beastsIn.js`, with `runtime/space/age/fixedPlaces.js`). Only homes within 210 m are worked out, they are left beyond 290 m. Herds roam by the game's clock. A home whose animals he killed stays empty for ten minutes; nothing of it is saved.
- **Reedwalker**: herds of six, health 120. Runs from whoever comes within 14 m walking or 34 m running (less when he stands still, a quarter more at night), from shots within 140 m and from hunters.
- **Mirelurk**: health 170. By day alone, in the water, after whoever is in it or beside it. By night in pairs, on land too, and they see further. Opens its jaws 0.55 s before it bites. A bite takes 22 of 100 of the suit. 70 harm drives it off for 12 s. Hunts reedwalkers and comes to dead animals.
- **Lampkin**: groups of three, health 40. Follows him, comes close when he stands still. Its light goes out when a hunter is near.
- The suit mends after 4 s without a bite, from empty to whole in 9 s. When it gives out he wakes where he landed and loses nothing.
- Nothing is saved and the AI is told nothing.

## Studying and taming (owner's yes to the nine rules, 2 January 2027, 18:04)
Built on the trial page only (`beasts/bonds.js`, `offer.js`, `minds.js` `owned`, `rides`). In the game it comes after the owner has played it.
1. Each animal has three things to see: resting, eating, and the one thing only it does (the herd fleeing, the mirelurk hunting, the lampkin putting out its light).
2. You see one by watching for 5 seconds from within 15 metres.
3. All three seen: your research moves 10 days ahead, once per animal, and you can give it a name.
4. Only lampkins and reedwalkers. Mirelurks can't be tamed.
5. You study the animal first. Then you stand still until it comes, and feed it a glowing mushroom, three times, a minute apart.
6. Running or shooting near it starts the feeding over.
7. A tame lampkin follows you, and its light goes out when a hunter is near. You can take it home on your ship.
8. A tame reedwalker can be ridden, faster than you run. It stays in the swamp and waits where you land.
9. One of each. They can't die; if bitten, they run back to your ship.

Said to the owner: a flight that began within 15 m counts as long as it is watched. Picked: E held 1.5 s feeds, riding 5 and 11 m/s, a hurt one stays at the ship for 30 s, a bite throws him off.

Missing in the game: the research, the lampkin's home, the save, riding and the panels, strings and notice.

After the owner's first play (18:45: hurt and death sounds should be fuller, resting animals hard to find):
- Hurt and death cries are about three times as loud, each kind has a voice of its own (`cry` in `voices.js`), a body falls, an echo.
- Reedwalkers rest about as long as they eat (`rests`, 10 to 20 s). Somebody walking gets to 8.5 m of them, before it was 14. Running still scares them at 34 m.
- A mirelurk lies still 18 to 36 s at a place. A lampkin that stands still counts as resting. Its light also goes out within 20 m of a hunter that only lies there.
- Measured with a simulated player walking straight up: a reedwalker is studied in 44 to 97 s, a lampkin in 97 to 165 s (one of six places had no lampkin near). A mirelurk eating stays rare, it has to catch something first.

## For any creature on any world (owner, 2 January 2027, 18:50: great things belong in the Fate Engine)
Everything here is in `made/beasts/` and knows four tempers instead of three animals: "flees", "calm", "hunts", "curious". `life.js`:
- `fromCreature(kindOf(world, seed, plan), { water })` makes an animal out of any creature of `made/creatures/kinds.js`: numbers, voice, body, whether it can be ridden, by its temper and size. Anything given in the second argument holds against that.
- `lifeOf({ kinds, shares, many, tames })` is who lives in a world. `createBeasts({ life })`, `createMinds({ life })`, `createBonds` and `createHomes({ shares: life.shares })` take it. Without one they take the great swamp's.
- In the game a world gets its animals by one line in `LIVES` (`made/join/beastsIn.js`). Only the great swamp stands there. Each other world waits for the owner.
- Jellies too: they move only while they leap, and have no head to hold.
- To look at it: `LIVES=red/2/runner,tank,strider,jelly node scripts/space-age/made-worlds/beasts.mjs <folder> <shots.js> p:alpha-centauri:4`.
- All of them call in the throats of the swamp's three, higher or lower by size. A new throat is a row in `voices.js`. All follow "Sound effects" in Settings.

## Picked without being asked
- Names, looks, sounds, all numbers, and the short tips on the trial page.
- They keep 8 m off his towns. Nothing hunts him at the rover's wheel or in a talk.
- Out of a colony he wakes where he came out of it: "You wake in your colony."
- The bar "Your suit". Shooting an animal doesn't count as killing a person.

## Not done
- The swamp's older animals (`life/wild/scene.js`) are still there beside these.
- Selling; the giant. Speed on a real graphics card, and the walk out of a colony on that world, were not tried.
