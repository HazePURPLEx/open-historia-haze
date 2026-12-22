# A leader with the powers of one, and a new leader who starts fresh (piece 2, B-47)

**22 December 2026 · Claude B · `feature/new-leader`.** Built on trunk `ee564d6c5`. The plan is `docs/integration/THE-PLAN.md` on `plan/rise-to-power`.

## For the owner
Become Prime Minister or President, by an Action or any other way, and the game now treats you as one. Your office shows on the Politics pages. The country's laws are yours to make, on the Laws screen, through your Advisor or
as an Action. The AI is told not to make your government's decisions for you. You can resign by telling your Advisor. And whoever takes over a country starts with its support where the game began.
The vote cards in the Timeline are folded, so the skip buttons are back in sight.
It has not been tried with your real AI.

![My Career, in office](my-career.png)

[The Laws screen](laws.png) · [the Timeline](timeline-computer.png), and on [a phone](timeline-phone.png) · [My Career on a phone](my-career-phone.png) · [the update notice](notice.png)

## What changed
**Who leads a country, for everybody's next work**
- `src/runtime/leadersChanged.js`. `leadersChanged(before, after)` compares who leads each country, by the person and not the spelling. `withNewLeaders` adds what follows. **A system joins with a function of its own in `PARTS`:
  `(world, { country, from, to, date, before }) => world`.** Claude C's quiet wars wake there.
- It runs in three places: on every write of the world that is not a skip (`mutateWorldState` in `gameState.js`), on each day of the day-by-day loop, and as a turn is saved. An undo and a rewind pass `{ asItWas: true }`, so taking a
  change back is not a new leader.
- In a skip, a new leader counts from the day of the event that told it (`leadersInEvents`). A result the skip has already told is pinned (`given.settled`), so the news and the save can't disagree.
- Who leads: where the government answers to a parliament, its head; else the leader the record names. So a new King of Britain or a new Prime Minister of Russia changes nothing here.

**An office of his (`src/runtime/hisOffice.js`)**
- `hisOffices(world, player)`: read off the country's own record each time, never stored. By his whole name or an identity's, never a surname alone.
- `directLawCountries` returns the countries he leads, which opens the Laws screen. With two countries it has a button for each.
- `[LAW] op: pass | title: … | area: … | text: …` in the chief Advisor's reply makes the law. Repealing or amending a law from before the game makes a law that does it; it used to be dropped, from an Action too.
- Resigning uses the "Confirm this decision?" step that was there. The office is empty until the next skip, which is told that the country chooses somebody.
- "I become President" of a country whose President held both offices now takes both. It left Obama as head of government.
- What changed, undo and rewind know who holds an office.

**A new leader starts fresh:** Support goes back to the country's first value, and what the last one earned or lost goes. Stability stays, as it was done to the country. A side in a vote moved by the last leader's record is back too.

**The votes:** if Cameron no longer leads when Leave wins, he doesn't resign and May doesn't take over: "The Pound Falls After the Leave Vote" stands in for his resignation. If Remain wins, "Cameron stays Prime Minister" is said only if he is.

**News has a date now:** a skip's `country |` line can say `on: <date>`. Without it, a scandal of Cameron's in May counted on the last day and landed on the new Prime Minister.

## Tests
- `node --test` on every test file of what was touched, with the notice, gradient and catalogue tests: **1,759, 1,758 pass.** The one failure is on the known list and names the same six keys. The full suite was not run.
- **Real skips with a stand-in AI:** he becomes Prime Minister on 20 May after a scandal of Cameron's, then passes a law. Told in one skip or in two, and on to 23 July: the same leader, support, stability, law and votes. A 150-day skip told in one
  part or two: the same.
- May takes over on 13 July and starts at 42, where Cameron had fallen to 37.
- Stepping in before he took office: Cameron is back, with his own numbers and no law. Undoing the turn: as it was.
- The Advisor's whole path with a stand-in reply: a law made, "I resign", "yes", then a skip.

## What the AI is sent
| | Before | After |
|---|---|---|
| A skip while he holds no office | 157,173 | 157,182 (+9) |
| A skip while he is Prime Minister | 140,626 | 140,833 (+207) |
| An Advisor message, no office | 180,867 | 180,867 (0) |
| An Advisor message, Prime Minister | 183,245 | 183,416 (+171) |

No more calls. Still inside politics' 900 and 1,000.

## Money, saves
- No money is touched.
- **Saves:** nothing new is stored. A country's `log` gets "a new leader". An entry in "what changed" can hold who held an office, and so can a rewind point while he holds one. The game he is playing opens as it is; if he is Prime Minister in it already,
  he has the powers at once.

## Open
- **Not tried with a real AI.** Look first at whether it writes `[LAW]` when he decides a law in the chat, and whether it leaves his government's decisions to him.
- An Action that makes him Prime Minister in the same skip as 13 July 2016, after Leave: the calendar's May event is still told, though the record keeps him.
- Ministers and a cabinet are piece 5. Until then "sack the Chancellor" is told, not recorded.
- A law he orders as an Action still says "From the story" on the Laws screen.
