# The country: fifteen numbers for Britain, its page, and "what changed" (piece 3)

**23 December 2026 · Claude B · `feature/the-country`.** Built on my own `feature/new-leader` (`c475eb9e6`, piece 2), which is not merged yet: merge that first. The plan is `docs/integration/THE-PLAN.md` on `plan/rise-to-power`,
the sums are Claude A's (`stats/plan.md`, `country.mjs`, `places.mjs`).

## For the owner
Britain is alive now. It has an economy, living standards, support, stability and influence, and they move with the news, with you, and with each other. You see them in Character, under Politics: **The country**. It says how things are in words;
tap a line for what it's made of and why it moved. After each time skip a **What changed** card under the last event says what moved. Your companies count: give people work and Britain slowly gets better off. An Action can move any
of it or set it to a number. The game you're playing opens with Support and Stability as they were.
It has not been tried with your real AI.

![The country](the-country.png)

[On a phone](the-country-phone.png) · [What changed, at the end of a skip](what-changed.png), and [on a phone](what-changed-phone.png) · [the update notice](notice.png)

## What changed
**The numbers**
- `src/runtime/countryParts.js`: the fifteen parts, how each feeds the others, where Britain starts from real figures, `inCrisis`, `whyOf`, what his staff give. Pure.
- `src/runtime/countrySums.js`: what the save holds, on the same names as before. Support and Stability are two of its five headlines, and still go on the country's own record. A save from piece 1 or 2 is carried over so that both read exactly as they did.
- **One change to Claude A's sums:** what "heals" or "lasts" now moves the part at once and then stays, so he sees it the same day. In `country.mjs` only news did, and a bank crash took months to show. What it feeds still takes its time.
- A side in a vote moves with the leader's own standing (`leader`), not all of Support, as the plan says. A new leader starts `leader` afresh; people's trust in the system stays.
- Leave costs six points of Stability for good, five of Growth that heal, and five of Friends abroad for good. First guesses.

**What moves them**
- The AI's line: `country | part: … | way: … | size: … | lasts: fades, heals or lasts | on: … | why: …`, or `[COUNTRY] …` in the chief Advisor's reply. News fades unless it says otherwise; what an Action does lasts. **`to: <0 to 100>` sets it, from an Action of his alone.**
- His companies: the people who work for him, by how many of all in work they are. 1,000 is barely noticed, 100,000 is 11 points of Jobs over a year or so. Worked out from his staff each time, never added up. His AIs' companies and robots count for none.

**Shared pieces**
- **"What changed":** `src/runtime/whatChanged.js`. A system joins with a row in `SYSTEMS`: `lines: (before, after, { from, to, player }) => ["…"]`, the most important first, three at most. Politics and the country are in. **Claude C: business, people and wars are yours to add.**
- **The count of two:** `src/runtime/waiting.js`. `roomToAsk(world, { date })` says how many more things may be brought to him; each system says what of its own waits, in `SOURCES`. A crisis is in. **Claude C: your `asks: yes` goes here.**
- `src/Game/GameUI/power/CountryTab.jsx` takes only `{ world, place }`, so the Power screen can take it as it is.

## Tests
- `node --test` on every test file of what was touched, with the notice, gradient and catalogue tests: **2,025, 2,024 pass.** The one failure is on the known list and names the same six keys. The full suite was not run.
- **Real skips with a stand-in AI:** the same days in one skip and in two, and 150 days in one part and in two: the same fifteen numbers to the last digit, the same leader, law and votes, and the same page.
- Left alone, both votes still come out as they really did (56.8, and 51.9 to 48.1).
- Stepping in and undoing: the numbers, the page and the Prime Minister go back.
- An Action that sets Jobs to 5: it is 5, it is a crisis, and it goes on from there. The same line from the news is refused, and so is a part that doesn't exist.
- The Advisor's whole path with a stand-in reply: counted, taken out of the reply, and in the history with its Undo.
- 60 made-up countries thrown anywhere all settle.

## What the AI is sent
Against the trunk, so pieces 2 and 3 together.

| | Before | After |
|---|---|---|
| A skip, no Actions | 139,537 | 140,020 (+483) |
| A skip with two Actions | 157,242 | 157,835 (+593) |
| An Advisor message | 180,998 | 181,602 (+604) |
| An Advisor message, Prime Minister | 183,376 | 184,153 (+777) |

The plan gives the country 656, and politics 900. No more calls. The page and the card send nothing.

## Money, saves
- No money is touched.
- **Saves:** `countrySums` has a new shape, and `whatChanged` is new, for the last skip only. A save from here opened in an older version would lose the country's numbers, and nothing else.

## Open
- **Not tried with a real AI.** Look first at whether it writes `country |` lines at all, and whether it sizes a bad week as `small` or `large`.
- **Britain alone** has numbers, as the plan says. The other five places are piece 6.
- **Staff who come or go in the middle of a skip count from its end,** so Jobs can differ by a fraction between one skip and two. Claude C's `settleBusiness` knows the days; if it gave them, it would be exact.
- **All his companies count for the country he lives in,** until a company can be in others (piece 5).
- **The army** (the sixth headline) is Claude C's. **A crisis** is shown and told to the AI, but calls no vote by itself until piece 4.
- A phone's bar has no Character button, so there the page is reached from the What changed card (tried), or by asking the Advisor how the country is doing.
