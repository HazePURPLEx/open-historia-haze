# Boarding: a trial page for taking an enemy ship

**2 January 2027 · project thread "Board and capture enemy ships" · `claude/project-thread-m6d6qq`.** Built on `try/editor` with `weapons/on-foot` `ae7836a06` merged in. Not joined.

## For the owner
You can shoot out the engines of a large warship, dock, fight through six rooms with the weapons you carry, and take the captain's chair. The other way round, six boarders come aboard your ship and you hold the bridge. Page: https://claude.ai/artifact/AHAbvViqPWZj7CUvzs2MW2

Not asked for, and our pick until you say otherwise:
- You cannot dock while the engines still work. You must be within 100 m of the hull.
- Each of them has 100 health, the captain 220. You have 100, and after 5 seconds without a hit you mend by 14 a second.
- Their shots do 6 (rifle), 9 (pistol) and 4 for each of 7 balls (shotgun).
- "They give up once the captain and everybody on the bridge are down."
- "If you go down, your crew pulls you back to your own ship, and the docking tube is cut."
- Your crew can't be killed in a boarding, only hurt, and your own shots don't hurt them.
- On the page the warship starts with a quarter of its shield and a third of its guns' strength.

## What changed
- `src/Game/Space/made/boarding/`: the plan of the deck, how it is drawn on the Fate Engine in two looks, how those aboard fight (sums only), their bodies, and all of it together.
- `src/Game/Space/arms/sounds.js`: one addition, shots of somebody else, by distance and side.
- `scripts/space-age/boarding-test/`: the page, a script that plays it, and one that takes pictures of the rooms.

## Tests
- Boarding, weapons: 61 pass, 0 fail. eslint: no errors in the new folders. The full suite was not run.
- Played by script in Chromium: engines shot out, docked; the ship taken from airlock to chair; the bridge held. The script flew and aimed by sums, so how hard it is for a person is not known.
- AI requests: unchanged. Nothing here calls the AI.

## Players see
Nothing yet: a trial page, so no update notice.

## Open
- Not checked: pictures a second on a real graphics card, the sound by ear, the page on claude.ai itself (the same files were played from a folder).
- Flying, selling and handing over the ship are only told on the page. They belong to the joining, as does whose ship it was.
- Every ship has the same deck so far, and only people are aboard.
- The battle lies still while one is aboard. "Build space battles" adds `taken(state, id)` once the owner has said yes.
- On joining, the page's small display gives way to the shared first-person one (`src/Game/Space/first/`, `claude/project-thread-w93320`).
- A ship without engines is held still by the page, not by the battle.

## After jj played it, 2 Jan 2027

- **"i destroyed the engine but ship blew up?"** Shots went on wearing the hull down once the engines were out. On the trial page the warship now keeps at least 30% of its hull. In the real game shooting on would still destroy it: that is a rule to settle with jj on joining.
- **"are there gnna be long loading screens"** The fight is made first and the deck behind the menu and the flight; one waits at the dock only if the deck isn't ready by then.
- **"the inside of the ships look terrible"** The bridge is made anew, for both looks; the other rooms wait for jj's word on it.
  - `kitBridge.js`: its shapes and its lamps. `deckSkin.js`: its surfaces, put into the engine's look for things (`surfaced`, as the Ordin's street does). `deckArt.js`: one drawn sheet with screens, keys and stencils, in the engine's own place for a people's art. `deck.js` `dressed(made, look)` puts them in and must be called right after `createMade`.
  - Long lamps light the room by sums, at most 18, and the floor uses the engine's mirror for water (`say.sheets`). For another room: give it lamps of its own, and choose them by where a point lies.
  - Not measured: pictures a second on a real graphics card.

### "overal its ok but there are alot of slowdowns and fps drops all the wy"

Triangles a picture, in medium graphics, before and after: airlock 3.0 to 1.6 million, hold 2.7 to 1.5, corridor 2.3 to 0.8, bridge 1.4 to 0.85. No graphics card was there to measure real pictures a second.

- Everybody aboard was drawn through the walls, and so was every room with its costly surfaces. Now only what can be seen is drawn: `roomsSeen` and `glimpsed` in `plan.js`, tested against `open`.
- People were made while one fought in space, and each stops the page for 0.1 to 0.4 s (slow test computer). `createBoarding({ rests })` waits before each of them; the page lets it go on only from docking.
- Each room is drawn once beforehand, so walking onto the bridge no longer stops to compile.
- Shadows are thrown only when the bridge is seen; its floor mirrors only people within 9 m; 13 lamps instead of 16.
- The page lowers its resolution sooner: under 54 pictures a second, not under 42.
- Docking is flown: the ship glides to the hull in 4.5 s and rests there, still in the running picture, until the deck is ready. While docking its hull can't fall, and no damage is taken: that rule isn't in jj's list yet and is told to jj.
