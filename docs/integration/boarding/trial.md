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
