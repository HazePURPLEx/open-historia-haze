# The next space age: how battles, crew, jobs and stations meet

28 December 2026, kept by "Design the next space age". Ask there before changing a shape. It adds to `/mnt/project-files/connect-systems/one-game/THE-ONE-GAME.md`, which wins where they differ. Build on `claude/project-thread-smw9wf`.

The owner, 19:20: all seven ideas, 1 (battles), 2 (crew), 3 (jobs) first. 19:21: the scenario and the engine are different things; the engine and space should let one play as anything. 19:23, three lives the owner named: fly round and start families in several places; a pirate who becomes a smuggler; rise to lead a faction. Or all of them.

**The loop:** take a job at a station, fly out with your crew, fight, come back richer.

## Four rules
1. **Nobody calls anybody.** Each part writes its own record. The others read it on the next day worked out. A battle doesn't know what a job is; the job looks whether its target was brought down.
2. **Everybody is a party, the player too.** No code says "his pirates" or "his enemy". Only: this party, that party.
3. **No class, no level, no lock.** What somebody is (trader, pirate, leader) is read off what they own and did. Nothing asks "is he a pirate". So one player can go from any life to any other.
4. **Engine has no names.** Bands, stations, companies, laws, first jobs, start money and dates are scenario data. A part with no data simply isn't there. Nothing assumes a leader, wealth, 2016, a launch site, a colony, or the Earth.

## A party: one short text
| Text | Who |
|---|---|
| `you` | the player |
| `other:<id>` | a row of `age.others`: a power, a pirate band (`kind: "band"`), a company (`kind: "firm"`), a young people |
| `faction:<id>` | a row of `age.factions` |
| `country:<name>` | a country |
| `person:<id>` | one person: `age.names`, `local:…`, or the player's own cards |

`partyOf(world, ref, date)` gives `{ ref, kind, name, colour }`; `partyThinks(world, ref, date, player)` gives `{ mood (0 to 100), reasons }` (it asks `moodOf`, a faction's mood, a country's relations; no second mood is kept). File `src/runtime/space/age/parties.js`, made by this thread (built: see the end).

## A place
As in THE-ONE-GAME: `{ world, lng, lat, level, id }`. Below, `at` and `to` are the `id` of a station, colony or base, or a world's key.

## The records, and who keeps each
All are parts of `age` (`record.js`), left out when empty.

### `age.battles`: "Build space battles"
`{ id, on, at, sides: [{ party, fleet, ships, lead, vessels }], for: { what, id }, won, how, flew, downed: [{ party, vessel, ship, many }], lost: { … }, hit: { hard, where: ["bridge" | "guns" | "engines" | "middle"] }, saved: [party], spoils: [{ key, many }], money }`
- `for`: why it was fought: `{ what: "job" | "raid" | "war" | "self", id }`. `won`: a party, or "" for nobody. `how`: "won", "fled", "gave up", "boarded".
- Written ONCE, when the battle ends, as one change with one Undo. A battle left half way never happened.
- Fought without the player flying: the same row, worked out by a pure sum from the same numbers (`flew: false`).
- `hit`: how hard the player's own ship was hit (0 to 100) and where. Battles never says who was hurt: the crew's part works that out from it.
- `ships` by kind for the many, `vessels` for ships with a name of their own. Wrecks left behind become vessels with `state: "wreck"`.

### `age.vessels`: "Build space battles"
One particular ship that isn't in a fleet of the player's: a bounty's ship, a ship in trouble, a trader, a wreck, a prize.
`{ id, name, kind, party, lead, at, state: "flying" | "crippled" | "wreck" | "taken" | "gone", hold: [{ key, many }], since, till }`
- `withVessel(world, row)` makes one (jobs, exploring and trouble all call it). A battle can only change its `state` and `party`.
- Taken by the player: `party` becomes `you`, and it can be flown (`age.pilot.ships`).

### Crew: a field on the row in `age.names`, "Give your ship a crew"
`crew: { ship, job, skill, hurt, since, pay }`. (Agreed 19:24; there is no `age.crew`.) Loyalty with reasons, wishes, renown, deeds, leaving and dying are what that row has already. They don't count in the limit on admirals and governors.
- `ship` names a ship and never says "his": a ship of `age.pilot.ships`, a fleet's id, or a vessel's id. So a pirate's ship has a crew by the same rules, and the player can be somebody else's gunner.
- `crewOf(world, ship)`, and `helpOf(world, ship, date)` gives `{ turn, aim, mend, heal, … }`, factors of 1 and up. That is ALL a battle, the flight or a job asks of the crew. With no crew everything is 1.
- Skill, opinions, wounds and deaths are worked out by the crew's part from the rows of `age.battles` and `age.jobs`.
- `forHire(world, at, date)` from `locals.js`, wherever `doesAt` says "crew". Somebody the player already knows can sign on too. Jobs aboard are a list a scenario may add to.
- The inside of a ship is theirs: `src/Game/Space/aboard/`, with named rooms. Boarding uses it. Walking in it is the one on-foot module.

### `age.jobs`: "Add jobs and bounties"
`{ id, kind, from: party, giver: person, at, why: { what, id }, on, until, state: "open" | "taken" | "done" | "failed", by, goal: { do, target, key, many, to }, pays: { money, thing }, law, marks: [] }`
- Offers are written on the 1st of a month from what is really going on (`why`: a raid, a shortage, a storm, a ban), so one long skip and many short ones agree. Kept only for places the player can reach, and gone once `until` has passed.
- `goal.do`: "down", "catch", "save", "carry", "sneak", "reach", "find", "guard", later "board" and "calm". `target`: a vessel's id or a party.
- Done or not is read off the other records: a battle's `downed`, a vessel's `state`, the hold, where the player is.
- `marks`, once finished: "bounty", "rescue", "cargo", "smuggling", "killed", "for:<party>": what the crew has opinions about.
- `by`: `you`, or a fleet of the player's, for whoever would rather send somebody.
- `from` can be `you`: a leader posts jobs too. A price on the player's own head is a job with `target: "you"` that others take.
- `law`: "" or the party whose law it breaks.
- Standing with the giver: `partyThinks` reads what exists already (a faction's mood, an alien's marks, a country's relations). No new kind of standing.

### `age.pilot.hold`: "Add jobs and bounties" builds `hold.js`, agreed with "Create flyable ships that shoot"
`[{ key, many, paid, from, job, hot }]`: what is in the ship the player flies. `hot`: whose it was, when stolen. Beaten: this is what is lost. Trading (idea 6) uses the same.

### `age.stations`: "Add space stations to the game"
`{ id, name, owner: party, place, since, parts: [{ kind, since }], people }`: one list for everybody's; who owns it is a field.
- `doesAt(world, at, date)` gives what can be done at a place: `["dock", "mend", "jobs", "crew", "market", "black", "bar", "yard", "bed"]`. It answers for a colony and a base as well, so **jobs and hiring work before the first station stands**.
- `lawAt(world, at, date)` gives `{ party, bans: [keys] }`, or null where nobody rules. Made with jobs.

### Not the player's colonies
`age.colonies` is and stays the player's own; every sum goes by it. Places of others stand in their owner's row, `age.others[id].holds: [{ id, name, place, since, people }]`. `placesOf(world, date)` in `parties.js` gives all of them, whoever owns them, stations too, each with `owner` and `at` (the shared place shape): the one list for jobs, trade and the map. Without it a trader or bounty hunter would find space empty.

## THE OWNER'S YES, 28 December, 19:42
To the whole design (https://claude.ai/artifact/Kp2BxXNS1wWzg8aakLt2vJ), its nine limits and our picks: crew can die for good, but are hurt first and it is seen; after battles, crew, jobs and stations come other people in space, then boarding; the first life made is the drifter. Each part still shows its own page and any further limits before it joins.

## Other people in space: the shape (this thread; built after the first four are one loop)
Not built, and its page still goes to the owner. Build with it in mind.
- **Who:** rows of `age.others` with kind `firm` or `band`, each with `name`, `colour`, `holds` (their places), `after` (what they live from: `["ore", "robbing", "carrying", …]`), and `thinks: { <party>: [marks] }`, the same marks as towards the player. So two of them can have a quarrel, and a job can come from it. Countries' and factions' places come through `placesOf` too.
- **Known by name only:** `knows: "heard"`, before "seen" and "met". Today a row can't be there before it is seen; `others.js` gets that one word more.
- **Ships on their way are not kept.** `trafficAt(world, at, date)` works out who flies near a place on that day, from the places, what they live from and the date: the same answer each time, nothing in the save. One becomes a row of `age.vessels` only when something happens to it: a job names it, or somebody shoots at it.
- **They go on without the player,** once a month and by sums: places grow or shrink, quarrels begin and end. The same in one long skip or 365 short ones. No AI.
- **Where they come from:** the scenario's `space.others`. Without any, a game has countries' programmes and the player's own factions, as today.

## A start is data
A scenario may carry `space`: `{ knows: [techs], others, stations, laws, starts: [{ key, name, says, at, money, ship, crew, things, hold, marks, colonies, fleets }] }`. A start only fills in the records above for the first day. So the engine has no "career": trader, pirate, hunter, soldier, colonist and leader are six rows of data.
- Read by one file, `starts.js` (this thread designs it; nobody builds scenarios yet).
- What the world knows (`knows`) is apart from who found it: a bounty hunter flies a warp ship without ever having done research.
- Needing Life Support and an own launch site to have a ship is a rule of a game that begins on today's Earth (`n-own-ship-needs`), never of the engine.

- **The drifter is made first.** The start needs nothing but: a place to stand, money, one old ship, up to two people, and somebody who knows them. If a part of ours fails with only that, it is a fault of the part.
- Landing and walking must work at anybody's place that lets the player in, not only at their own (`landingsOn`, `colonyBy`).
- Chosen at New Game when a scenario has more than one; written on a page of the scenario maker. A scenario without `starts` begins as it does today.
- Homes and families in several places: a home is a row with a place and the people in it, using the family records there are; no limit on how many.

## Test every part against these
| Life | Must work without |
|---|---|
| Drifter: families in several ports, debts, rows, people after you | fleets, colonies, a title |
| Pirate, then smuggler | any friendly government; lawful stations refuse, free ones don't |
| Bounty hunter, trader, soldier, colonist | research, colonies, more than one ship |
| Leader of a faction | flying at all: fleets and governors do it |
And in one game: drifter, then pirate, then leader, with nothing started again.

## Ideas 4 to 7: design only, the shapes are ready
- **Exploring:** a wreck is a vessel, a find is a rare good or a thing. **Boarding:** the walk inside a vessel; ends as a battle with `how: "boarded"`. **Trading:** `priceAt(world, at, key, date)` and the hold. **Trouble:** `age.troubles: [{ id, at, kind, since, till, why }]`, a job can point at one.

## For everybody
- No AI call but talking to somebody, and nothing new told to the AI without the owner's yes to the words.
- Every number in `numbers.js`, on the Rules & AI page. Anything the owner didn't ask for goes on your list, limits first.
- The same in one long skip or 365 short ones. Money by `withMoneyIn` / `withMoneyOut`. Realistic looks. New games only.
- Everybody one can meet, hire or fight as a person is grown (as `locals.js` makes them).
- **Real sizes:** `src/runtime/space/shipSizes.js` has one length in metres for every kind of ship. Ships, vessels, wrecks, a ship one boards and the rooms inside all go by it (the owner, 19:42: a ship must never look the wrong size).
- **Getting there:** "Go there", "Fly there" and "Walk here" stand on every place's card (the owner's yes, 19:41). Hand over the place's `{ world, lng, lat, level, id }` and the row is there; nobody makes a button of their own for it.
- `record.js`, `parts.js`: only add. This thread adds the new keys (`battles`, `vessels`, `jobs`, `stations`, `troubles`) in one commit, so nobody else needs to touch `record.js`.

## Built
`parties.js`, the new keys in `record.js` with `newAgeId` for battle, vessel, job, station and trouble, and the kinds `band` and `firm` in `others.js`. In the joined branch `claude/project-thread-smw9wf` since `1cea742b5`; build on its newest commit, no cherry-picking needed.
