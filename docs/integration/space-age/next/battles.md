# Space age: battles in space

**28 December 2026 · the thread "Build space battles" · `claude/project-thread-hyvj8s`.** Built on the joined game, `claude/project-thread-0jqvrg` at `a011da848`. jj said yes to building it on 28 December, 19:54, with the limits of the test page. Nothing of it joins before jj has seen the list below and said yes.

## For the owner
You can fly your own ship into a battle with your fleet beside you, against pirates that shoot back. When pirates are on their way you are asked who goes: a fleet, you, both or nobody. A battle nobody flies is worked out by strength. What it wins or costs is written in the save, and one press takes it back.

![In the fight](battles-1-in-the-fight.jpg)
![From above](battles-2-from-above.jpg)
![Who goes](battles-3-who-goes.jpg)
![The pirates' base](battles-4-their-base.jpg)

## What changed
- `src/runtime/space/battleKinds.js`: what each ship is (hull, shield, guns, worth), for the flown battle and the sums alike.
- `src/runtime/space/age/battles.js`: a battle in the save (`age.battles`), its strength and sums, the ships that drop out, where he wakes.
- `src/runtime/space/age/bands.js`: the pirates as a side to fight: how strong, where, the warning, who goes, what comes of it.
- `pirates.js`, `farPirates.js`, `governors.js`, `waits.js`, `choices.js`, `always.js`: they fight by strength now, and ask.
- `src/Game/Space/fly/battle/`: the battle itself; `BattleScreen.jsx` is its screen, opened by `Flight.jsx` ("Fight them", F).
- `src/runtime/space/age/hunted.js`: a ship somebody pays to have brought down. Found among the rocks (`fly/jobs/play.js` ends "found"), it turns on him: a gunboat with two small ships beside it (`b-hunted`), and his warships over that world help. The row of `age.battles` names it (`downed: [{ …, vessel }]`), and `jobs.js` pays by that. Beaten, he keeps the job until its last day. It no longer runs away, so that rule (`j-gone`) is gone. On a job "Fight them" (F) is away until the job is over.
- `src/Game/Space/fly/battle/lair.js`: the hollow asteroid the pirates live in, drawn behind them in a battle at their base (`fight.kind` "base"): three kilometres wide, with a lit way in and lamps in its craters. It is one more ball for `battle.js`, so ships and shots stop at it; nobody can fly in. It stands higher where a second world is in its way. Its shape and pictures (`public/space-age/pirates/`, 1.7 MB, fetched only then) are made by `scripts/space-age/pirates/rock.py` from jj's Meshy model "Riven Asteroid" (CC0). Without them the battle goes on with nothing there.
- `src/Game/Space/fly/battle/scene.js`: a battle now draws the second of two worlds, the air a star blows off a giant, and each star as it is, as an ordinary flight does. (The second world was solid before, but not drawn.)
- `battle.js`: `you.craft.mend` makes his shield come back so many times as fast: his engineers. `Flight.jsx` has to pass it on from `helpOf` once the crew is joined.
- `src/Game/Space/Battles.jsx`: who goes, the warning, the last battles.
- `src/runtime/rules/numbers.js`: every number, under Rules & AI, "Battles in space".
- `src/Game/GameUI/devMode.jsx`: Dev mode puts pirates at a star.
- `src/Game/AI/liveTime.js`: a flight to another world always ends on its day. Before, it could go on for months when the clock had only just been started.

## How another part starts a battle
Sides are parties, never "the pirates": `BattleScreen` takes a `fight` (`{ key, kind, what, id, star, place, at, sides, fleets }`, as `fightsHere` gives them), and `withFought` writes it. A new kind of enemy adds its own to `fightsHere` and its own outcome to `withFought`. Rows of `age.battles` follow THE-LOOP: `sides`, `for`, `won`, `how`, `flew`, `downed`, `hit`, `money`.

## Tests
- Everything in `src/runtime/space`, `src/Game/Space`, `src/runtime/rules` and `src/Game/Live`: all pass but "no secret rules", which fails because of a commit of jj's own (`34f229488`) and did before. With the file from before that commit the list is out of date for three lines, none of them from here (two of talking in colonies, one of the Liss).
- Notices, no gradients, interface strings: pass. The full suite was not run.
- AI requests: unchanged. Battles and warnings are left out of what the Advisor is told, and a test compares the two.
- Played in Chromium: a battle won and one lost to their ends, the save and Undo looked at after each, leaving one, the view from above, the warning answered by going alone.

## Players see
The notice `2027-01-space-battles`, with a theme of its own.

## Open
- The pirates' rock is now there in ordinary flight too, with a town inside: hideout.md. Turrets and guard drones: turrets.md.
- Every people shoots in its own light (`lightOf` in `src/Game/Space/guns/looks.js`): pirates yellow, ours light blue. The picture's sharpness follows the graphics card (`src/Game/Space/sharpness.js`).
- Not checked: a real graphics card, the sound by ear, Dev mode's new section by eye (its working is tested).
- Checked by simulation: a clumsy pilot alone wins 15 or 16 of 16 hunts, in each of the four ships.
- In Chromium: a hunt lost, begun again and won, paid once; pirates and a bounty at one world at once; a fight straight after coming up from the air of a world.
- Only pirates and hunted ships to fight so far. No special ability for each ship.
