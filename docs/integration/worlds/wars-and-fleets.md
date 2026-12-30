# Wars and fleets: faults mended

**2026-12-30 · Worlds team (Claude) · branch `claude/project-thread-wa6wof`.** Has `try/editor` in it as of the morning of 2026-12-30.

## For the owner
Wars, fleets and superweapons were played through and tried with random orders by a script, and what was wrong is mended. Settlers are no longer lost when fleets are joined. The Wars page says that a fleet fights for your army. Three superweapons can be sent into a war from their own card, and closing such a card puts the weapon down. Nothing new was added to the rules.

## What changed
- `runtime/space/age/fleets.js`: people aboard were lost when two fleets were joined, and when an Ark was joined to others at a colony. Splitting takes them along with the last Ark; an order ends when the last ship it needs is taken out.
- `runtime/space/age/weapons.js`: a fleet that waited to leave still flew off after the world of its order was destroyed. A weapon can't be told again what it is at work on already. `endsOn` gives the day a work is done.
- `runtime/warsTold.js`, `runtime/regions/view.js`: `ownSaid`, his army with the fleets that fight above it. His own war is told by who went to war with whom.
- `Game/Space/spaceView.js` and its users: a fleet over a country whose war has ended says so.
- `Game/Space/weapons/Picked.jsx`, `AtWork.jsx`: Falling Legion, Storm Crown and Hush go into a war from the picked card. At work, the card says on what and till when, with "Call it off". The day is named, where "in 4 weeks" was wrong by up to a month (such work always ends on the first of a month).
- `Game/Space/SpaceMap.jsx`: closing the card of a picked weapon lets go of it. Before, it stayed picked unseen, and the next press on a world sent it there.
- `Game/Space/Battles.jsx`: at the pirates' base it is said that ships who are there attack by themselves. There was no button and no word.
- `Game/Space/near/near.css`, `useBeside.js`: cut-off lines on the small cards, and a line drawn through a fleet's name.
- `runtime/space/age/jobs.js`, `aloft.js`: the same results with less work. Nine months in two large games gave the same save, by hash.

## Tells the AI
None. The new words stand on pages only.

## Where it meets other work
- `jobs.js` `daysTo` and `gameDates.js` are the freezes thread's.
- `runtime/rules/catalog.js` was not rebuilt; `ownSaid` is in the list of what is not sent (`scripts/rules/table.mjs`).

## Players see
The update notice `2026-12-wars-from-above`.

## Tests
- All tests outside the Editor (`src/SceneMaker`), on this branch with the newest `try/editor`: over 15,000 pass, 26 fail, all known before this (22 language packs, institution translations, two on the list of rules, one on the skip's line).
- The Editor's tests were stopped for time (four files of heads take several minutes each); nothing of the Editor was touched, and all that ran passed.
- Random orders and random wars by script, about 70 skips over several saves: nobody lost, no faults left.
- Played with the pretend AI in two late saves (2057 and 2069), at computer width.

## Open
- Not tried: a real graphics card, a phone, the Windows application, a game shared with others.
- Not played yet: the Hush in a war, a strong country with friends, losing a world.
