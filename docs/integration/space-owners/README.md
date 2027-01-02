# Owners and rivals in space

The joiner takes `6a2006295` (owners without rivals) first. All that came after it waits for the yes of the owner of the game to the exact words.

Branch `claude/project-thread-qkv314`. Asked for by jj on 1 January 2027 (owners 01:34, the peoples as rivals 16:20, Saturday's work 02:04).

**Nothing of it reaches a player yet.** A game begins as before; only `withOwners(world, { refs, player, date, seed, rivals })` starts one with others in it, and nothing in the game calls it. The only thing that changes for everybody is how the code is arranged.

## What is there
- **Others with a book of their own** (`src/runtime/space/owners/`): twelve countries and two made-up companies, each with its own money, colonies, ships and finds. They settle by the game's own sums, one month at a time, all from one picture of that day. Who was there first has the land.
- **One galaxy for everybody.** Whoever meets a people first, it is the same people with the same wars.
- **Ids** end with their owner (`fleet-3-cn`).
- **Somebody wants the player's land** (`quarrels.js`, only with `rivals: true`): who likes the player asks and offers money, who doesn't sends their own warships. Pay, bluff or fight.
- **A house of the Hurn names a price** a year ahead, to whoever has had a colony among the stars for five years and has met them.
- **The Kessari lend** (`loans.js`, only with `rivals: true`): to whoever has met them, and to the other owners from that day on. A part on top; who is late is called on by Ruzhan, and can pay, ask for more time once, or fight. The rules are `LOAN_NUMBERS`, seven more, waiting for the same yes.
- **One list of all rivals** (`rows.js` `RIVAL_ROWS`), people of the Earth and of the stars, each with an aim and a temper.

## To play
`trial/`: a page with four beginnings. Build `engine.js` as its first line says and open `index.html` beside it: China and the Moon, a house of the Hurn, the Kessari, and all fourteen. Already built: https://claude.ai/artifact/UETHGo9MSBQMJY7MrWwWCW

## Tested
- 34 tests of its own: one skip, months and days agree; nobody shares a land; one Undo; saved and read again; paid, bluffed, won and lost.
- All tests of `src/runtime/space/age` (826, again with everything in it), `src/runtime/space`, `src/runtime/live`, the map, Undo, the record's changes, the multiplayer view, the word catalogue.
- A game without others, twelve years: the same to the penny as `try/editor` `d647f47c4`.
- What the AI is sent in two skips: the same, by its checksum, as on `try/editor` (`scripts/demo/nativeEvents.sh`).
- Fourteen owners from 2016 to 2116: 47 seconds.

Not tested: the full suite; any of it inside the built game; two skips of a game that has others in it (the line for the AI only takes the kinds of news in `spaceLine.js` `TOLD`, and the others' kind, `owner`, isn't one); the battle flown in the cockpit.

## Done without asking, unasked things first
- The two companies, Orrery Works and Castellane Lines, are invented, and so are the days most countries begin, their yearly money, their aims and tempers.
- The player's own governors choose land before the others on the same day.
- Countries never leave the Solar System and send no Arks.
- A gift of the player's to a country with its own book doesn't move its programme.
- France, the United Kingdom, Canada, Italy and Castellane Lines never send warships for land.
- A base that is lost goes to the winner with everybody in it; nobody is harmed.
- The Kessari's sums and years are ours: only the fifth on top, and that Ruzhan comes, are from the design of the peoples. While somebody is late nobody believes their bluffs (the design's "sells your secrets to your rivals").
- The Kessari lend to countries round the Sun as soon as the player has met them, though those countries never met them themselves.
- If a Hurn house wins it takes twice its price, and never a world.
- The player hears of each owner's first base on a world.

## New rules and numbers: none is in the game before jj's yes
Word for word in `QUARREL_NUMBERS` (`owners/quarrels.js`) and on the trial page. With that yes they move to the Rules & AI page (`src/runtime/rules/numbers.js`) and can be changed there. None of them is told to the AI.

## Files outside this work's own list, a few lines each
`src/runtime/recordChanges.js`, `src/Game/GameUI/recordChanges.jsx`, `src/runtime/rewind.js`, `src/multiplayer/host/projection.js`, `age/parts.js`, `age/economy.js`, `age/money.js`, `age/spread.js`, `age/weapons.js` (one word: `emptied` can be used elsewhere), `public/lang/catalog-en.json`.

## Known
- By about 2038 to 2045 the Moon is full, and after 2061 the countries find no new ground. They save up a lot of money late.
- A land the player has only a base on is priced low (about £130 million).
- Why the Hurn think better of somebody who beat them (`beat`) has no words of its own on any screen yet.
- The battle is worked out by `bySum`. Combat's `settle` (`claude/project-thread-1slwja`, `aa983e052`) takes its place once both are joined; it has to be passed in, as it sits under `src/Game`.

## To go back
Revert the join. No save has anything of it unless it was begun with `withOwners`.
