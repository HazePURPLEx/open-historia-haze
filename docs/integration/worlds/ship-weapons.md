# Your own ship: weapons and armor

**30 December 2026 · Claude Code · `claude/project-thread-1mcyg8`.** Built on `try/editor`, and merged with it again before it was sent.

## For the owner
Seven weapons and five kinds of armor for the ship you fly yourself, each in four grades. In a battle a rack at the right shows the weapons you have fitted; you change between them and fire them with keys, the mouse or buttons on a phone. On the card of your ship you fit them and take them off. The looks, numbers and limits were shown and approved.

## What there is
- **Things and grades:** `src/runtime/space/age/gear.js`. Each is kept as `age.pilot.gear [{ id, item, grade, on, from }]`; `age.pilot.fitted` says what is on. `withGear` gives one, `withoutGear` takes one away, `gearByChance` picks one by the odds, `gearPrice` is in credits.
- **How they fire:** `src/Game/Space/fly/arsenal/fire.js`, sums only. `inBattle.js` is all it knows of a battle.
- **How they look:** `arsenal/look.js`. It is lent the lights, fire and hulls of `battle/scene.js`. Where that has burning pieces and shells of blasts (pull request 319), it uses them too: hand it `burning` and `grit`.
- **The rack and its buttons:** `arsenal/Rack.jsx`, `rack.css`, `signs.jsx`. **The place to fit them:** `src/Game/Space/ShipGear.jsx`.
- **Sounds:** `scripts/space-age/sound/arsenal.py` makes them from sums; `ARMS` in `src/runtime/spaceSound.js` says which is heard when.
- **Two rules** on the Rules & AI page, under battles in space: how many weapons fit (`b-fitted`, 3) and how many mines are out at once (`b-mines`, 5).
- **Notice:** `2027-01-arm-your-ship`, with its own look (`HardPoints.jsx`).

## Where it meets others
- Containers from pirates (`worlds/pirate-loot`) stand on this branch: without them nobody finds a weapon, so the two belong in the same version.
- Markets (`worlds/space-trade`) can sell them.
- `worlds/space-combat` (pull request 320) is merged in here. C and T are its keys; F, X, the right button and the wheel are the weapons'. The guided weapons go for whoever is under the pointer, not for his chosen target.
- `worlds/shots-from-the-guns` (pull request 353) is merged in here. The new weapons use its gun (`gunOfHis` in `battle/battle.js`) and its `trailOf`: their shots, lines and trails begin at the gun he sees, however fast the ship flies and however it leans.
- `worlds/battle-looks` and `worlds/battle-speed` change `battle/scene.js` and `battle/battle.js` too. Of this work only a few lines are in those files.

## Traps
- The speeds in `gear.js` are those from a ship that stands still. What is sent off flies as much quicker as the ship flies forward just then (`sentOff` in `arsenal/fire.js`): a ship at full burn does 270, and overtook its own torpedo.
- `public/space-age/arms` is the skin of guns carried by people. The pictures of this notice are in `public/space-age/ship-weapons`.
- A press can be shorter than one picture on a slow computer: `createTrigger` keeps it until a picture has seen it.

## Tested
- The whole suite, in parts, except three slow tests of heads: over 14,000 pass. What fails is known on `try/editor`: the 22 language packs, the institution translations, two tests of `src/runtime/rules` and one of `skipNights.test.js`.
- Played in the built game in Chromium, at the pirates' base with 24 raiders, 4 gunboats and a warship: fitted, taken off, taken back and swapped on the ship's card (kept in the save), all seven weapons fired, the battle left and begun again, the notice opened. No error in the console.
- Built and played again with `worlds/space-combat` merged in: target, dodge, mines and engine breaker in one battle.
- With `worlds/shots-from-the-guns` merged in: the 977 nearest tests pass, two of them new; each shot and trail looked at while the ship flies at full burn, on a page that draws the battle alone.
- Phone size (844×390 and 390×844, touch): on the battle screen alone, with the thumb buttons of `worlds/space-combat`. A weapon's own button fires it for as long as it is held.

## Not tested
Three slow tests of heads (`SceneMaker/js/people/head-shape-2` to `-4`), a battle fought to its end in the built game, a real graphics card, speed, a real phone, Windows, and the sounds by ear (only that each is asked for when its weapon fires).
