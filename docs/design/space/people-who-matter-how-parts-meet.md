# People who matter in space, and the legend: how the parts meet
28 December 2026, thread "Add people who matter in space". The owner said yes on 28 Dec, 17:14. Part 1 (names, faces, wishes) is built on `claude/project-thread-kiuv6e`: how it works stands in `docs/integration/space-age/next/people.md` there.
Ask me before changing this page, and I change it here.

## One maker of people
- Everybody up there comes from `runtime/space/age/locals.js` (three grown-ups a world, worked out from the world and the date, saved only once they are given something to do). "Bring space colonies to life" adds where they were born to that row.
- Officers of a fleet and leaders of rivals are made the same way, from the fleet's or the rival's id.
- Whoever is met goes into the circle like anybody else. No second list of people he knows.

## Somebody who matters
A row in `age.names`, kept from the day they first do something worth telling:
As built (`src/runtime/space/age/named.js` has every field):
`{ id, name, who, born, from, home, since, good, governs, keen, wants, loyal, came, why, renown, first, deeds: [{ on, key, says, by }], asked, had, circle, left }`
- Their job is not kept: `jobOf(world, id)` reads it off the fleets and the posts. For whoever leads a nation, a band, a faction or a race (part 4) the shared record's `leader` says it.
- `leadsBy(world, fleet, skill)` gives what a fleet's admiral adds, for the sums of a battle. A battle's `told` row with `fleet: <id>` gives them the renown.
- `circle`: their id there, once met. Until then the row is all there is of them.

## Somebody who wants his job (built, 28 December, `docs/integration/space-age/next/stands.md`)
- `age.stands`: `{ id, on, day, chose, saw: [places he came to see] }`, one at a time. `standsNow(world)` and `whoStands(world, now, date)` in `src/runtime/space/age/stands.js`.
- Whoever leaves over it is a faction `{ kind: "person", who: <id>, name, of, left }`: ask `leftWith` as for every other that left. A rival leader of part 4 can start from that row.
- More in `age.names`: `stood`, `second`, `away: { on, back, star }`, `wanted`; `left.how` "own".

## The legend
A row in `age.legend` for every great day:
`{ id, on, what, place, says, home, mine, who: [ids], name, stone: { kind, of, at, on } | null, yearly: { at, since } | null, quiet }` (as built, 28 December; `of` can also be "people"; `yearly.at` "" is all his colonies)
- `stone`: the monument. `kind` statue, column, arch, garden, ship or flame; `of` "you" or somebody's id; `at` the colony it stands in; `on` the day it was put up
- `yearly`: a holiday on that day of the year, in the colonies that keep it; `name` is what it is called
- To draw them: `stonesAt(world, colony)` and `holidaysAt(world, colony)` in `src/runtime/space/age/legendKept.js`, `stoneSaid(world, day)` in `legend.js`, and `createMonuments` in `src/Game/Space/people/monument.js` (three.js, all six kinds). Branch `claude/project-thread-kiuv6e`

## Who does what
| Part | Whose |
|---|---|
| Admirals, governors' ambitions, rival leaders as people, renown, the legend's record, its page and its choices | this thread |
| The city's square, drawing the monument there, the street on a holiday, ordinary people, home and family up there | "Bring space colonies to life". Asks this thread who is at a place on a day |
| Battles, the alarm, what a fleet's leader changes in a fight, being captured | "Create flyable ships that shoot", which gives this thread a row for each battle: who led, where, won or lost, who was saved |
| Rival nations, pirate bands, races: mood, treaties, war | "Design space diplomacy and coalitions" and "Design alien races to meet". Their shared record gets one field more: `leader`, the id of a row in `age.names` (the Thrum have none) |

## Rules
- No AI call for any of it but talking to somebody. The same in one long skip or many short ones.
- Every number in `dials.js` and on the Rules & AI page. Nothing hidden: ambition, loyalty and renown stand on the card, with their reasons.

## Aliens in `age.names` (added 28 Dec, 17:20)

- A row for an alien has `race: <race id>` and no `born`. No age in years is shown or told to the AI.
- The hive has no leader, so no row.

## The page shown to the owner

https://claude.ai/artifact/4jzVPHZkJkyZKDQYkL5J5U . The owner's yes: 28 Dec, 17:14.
