# Owners and rivals in space

jj said yes on 2 January 2027, 16:18 ("yes to rivals in spac"): the nineteen rules, and, as the coordinator read it and told jj, new games that begin with rivals in them.

Branch `claude/project-thread-qkv314`. Asked for by jj on 1 January 2027 (owners 01:34, the peoples as rivals 16:20, Saturday's work 02:04).

**It is live in every new game.** `createGame` (server and web) marks a new game with `world.spaceRivals: true`; with the first days that go by `owners/begin.js` begins the books of the countries on that scenario's map, never before 2016. A game already running, and a copy of one, stays without rivals.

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

- Live, on `try/editor` `bd8bc06bf` with the new map of space (`claude/project-thread-u97pqj`) brought in: 879 tests of `age`, 385 of owners, map, space, live time, Undo, multiplayer, main screen and new games, and the catalogue and notices, all pass.
- A year's skip works out 168 owners' months (14 owners). It takes 0.2 s in 2018 and 2030, 0.46 s in 2040, 0.51 s in 2060; without rivals, in a game without a space programme, under a millisecond.
- Undo and a step back over the month of a fight: exact (`quarrels.test.js`).
- What the AI is sent in two skips: the same with rivals as without, by its checksum, in a new game of 2016 and in 2040 while China is on its way. (Once land is lost, the game itself differs, and so may what is said of it.)
- Played in the built game: one press from the main screen to China's demand; paid, bluffed and fought through a skip of six months (two Cruisers and the land lost, and told among the events); borrowed from the Kessari; Ruzhan on his way.

Not tested: the full suite; the battle flown in the cockpit; the Hurn's tribute on the screen (only by tests and on the trial page); a phone, except for the notice.

Known from `try/editor` itself: two tests of `src/runtime/rules` failed there too at `1465208a8` ("no secret rules", "only the four that are always on are fixed").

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

## The rules
All nineteen stand on the Rules & AI page under "Rivals in space" (`SPACE_RIVALS` in `src/runtime/rules/numbers.js`), word for word and number for number as on the page jj said yes to. Each number can be changed there, and a rule taken out. None of them is told to the AI.

## Where the player meets it
- First among the things to decide at the Earth (`Choices.jsx`), and as a card on the main screen that opens it with one press: pay, bluff, fight, sell or say no. What came of it stands there on that day, and each press has its Undo.
- The Kessari's own page: borrow, and what is owed.
- `Space/rivals/RivalCard.jsx` `RivalCard({ world, date })` is the same card by itself, for the map's card of a fleet (`near/RivalNear.jsx`). The map's thread opens it there and stops time on `due` and `comes` (`dueStops.js`): neither is done yet.
- Its notice: `2027-01-rivals-in-space`, with a look of its own (`themes/RivalFlags.jsx`).

## Files outside this work's own list, a few lines each
`src/runtime/recordChanges.js`, `src/Game/GameUI/recordChanges.jsx`, `src/runtime/rewind.js`, `src/multiplayer/host/projection.js`, `age/parts.js`, `age/economy.js`, `age/money.js`, `age/spread.js`, `age/weapons.js` (one word: `emptied` can be used elsewhere), `public/lang/catalog-en.json`.

## Known
- By about 2038 to 2045 the Moon is full, and after 2061 the countries find no new ground. They save up a lot of money late.
- A land the player has only a base on is priced low (about £130 million).
- Why the Hurn think better of somebody who beat them (`beat`) has no words of its own on any screen yet.
- The battle is worked out by `bySum`, as the Rules & AI page says (the stronger side wins, with up to 10% luck), and that stays. Combat's `settle` gives the same shape, but it would be a changed rule and takes 0.2 to 1.7 seconds a fight: only with jj's yes.

## To go back
Revert the join. Games begun in the meantime keep their rivals in the record, and nothing reads them.

## What the Liss want of you (the owner's yes of 2 January 2027, 18:04: "yes fine for rules for liss")
Only where the Liss are open (`lissOpen()`), and only in a game with rivals. `owners/wants.js` (what they ask, his answer, the vote, a broken word), `owners/seat.js` (his seat, their shut door, their ships beside his), thirteen rules in `SPACE_LISS` (`rules/numbers.js`), cards in `Game/Space/rivals/LissWant.jsx`. It hangs at the end of a month in `owners/months.js`. Their state is `age.others.liss.wants`.

- Nothing new is told to the AI: the chat with the Liss leaves out the three new reasons (`LISS_WISHES`), and still gives how much they like him, as before.
- The trial page is `trial/liss/` (the build line is at the top of its `engine.js`).
- Tests: `owners/wants.test.js`. They call `withLissMonth(…, true)`, for tests run with the Liss closed.

## After a long skip (2 January, found by the playtest)
"What changed" has a first part of its own, "Rivals in space" (`owners/changed.js`): what was fought over first, with its day. Before, such a line stood behind the news of other peoples and was cut off.

Mended with it: the Advisor of the galaxy read the newest lines of the space record, and those of rivals were among them. They are left out now (`OF_RIVALS` in `age/whatHappened.js`), as the owner was told. The comparison of skips had not shown it, for a skip never has them. The timeline's events don't have rivals' battles: the AI reads those, so that needs the owner's yes first.

Each people's page says what it wants (`Game/Space/others/Aim.jsx`), in the words of `owners/rows.js`, which stood on the page the owner said yes to.
