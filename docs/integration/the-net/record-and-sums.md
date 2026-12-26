# The Net: the record and the sums (N1)

**26 December 2026 · the thread "Build the Net's records and sums", under Claude G · `net/records`.** Built on `try/editor` `ffbb3370e`. The design is `plan.md` beside this page, on `plan/the-net`.

## For the owner

Nothing to see yet. The game can now keep what you have on the Net and work out its days: how long a break-in takes, how much each country notices, and when one catches you. No button reaches it until the next steps.

The plan left some rules open. The ones we chose are below, and you can change any of them.

## Rules we chose, not the plan's

Claude G agreed to all of these. **12 and 13 are now the owner's word** (26 December, 17:06). The others aren't yet. Where one is a number, it is in `src/runtime/net/numbers.js` with the rest.

1. **Strength between two steps** counts as the lower one: 50 works as 10 does. With no AI on the Net he can't begin.
2. **The day a break-in is done is fixed when he presses.** AIs added or taken off later don't move it.
3. **A press needs a free server.** If he later has too few, nothing stops.
4. **Notice:** a break-in, control and chaos add theirs the day he presses. A siphon's 10 a month and the fall of 30 a month go by the day, both at once. Defence and the network change what is added, never the fall. A month is 365 ÷ 12 days, as in Space.
5. **What they take back:** after chaos, siphon and control, one he holds and isn't using. Between two alike, the first in this order: cameras, phones, banks, power, news, military. It is chosen when they catch him and stays that one.
6. **JAX's ten spare servers** are counted on the fourteenth day, not before.
7. **Once they have had their system,** taken or let go, they stop looking and Notice there is 49 at most. Otherwise a siphon could have him caught again the next day.
8. **Going quiet** also calls off break-ins on their way there.
9. **A country that is no more** is kept but not shown, and keeps no server busy. If it comes back, so does what he held.
10. **Only data centres built on the Net count,** not ones the story built. *With Claude B.*
11. **Which countries border which** is known only to the map, so the button passes them in.
12. **THE OWNER'S WORD: a long skip stops on the day a country catches him,** so that he can answer. **N7 builds it; it isn't built yet,** and until then a skip runs straight through. The sums are ready for it: a skip cut on that day comes to the same, and `settleNet` returns the day in `happened`.
13. **THE OWNER'S WORD: chaos in all six is softer,** and doesn't have him caught at once. The size is ours. The first system in chaos adds 40, and each more in that country adds 4: 60 for all six, not 240, whether in one press or six. Straight after breaking into all six of an ordinary country with a strong network (1,000 or more), Notice comes to about 87, and it falls from there. A weaker network or a better guarded country can still have him caught at once. One number changes it (`chaosMore`). Break-ins and control still count in full for each system: 30 and 60 for all six.
14. **Caught while he holds nothing there:** they stop the break-in that would be done first.
15. **Starting something again after going quiet,** while they are still looking: they are after him again, with a new fourteen days.

## What changed

- `src/runtime/net/numbers.js`: every number.
- `src/runtime/net/kept.js`: `world.net`, what each part means, and what the history of changes says of it.
- `src/runtime/net/program.js`: the sums (`daysFor`, `noticeFor`, `serversOf`, `strengthOf`, `defenceOf`), the presses (`withSite`, `withAisOnNet`, `withBreakIn`, `withUse`, `withAnswer`) and the days (`netOn`, `settleNet`).
- `src/runtime/net/view.js`: `netView(world, date)`, what the map reads.
- `Game/AI/gameplay.js` calls `settleNet` once in a skip, after `settleSpace`.
- Undo, going back and what other players are sent (`recordChanges.js`, `rewind.js`, `multiplayer/host/projection.js`) know `net` as they know `hisSpace`.

A country's defence is its intelligence service (`intelligenceOf`): 0 to 100, and 40 where nobody has rated it.

## For the next jobs

- **N3:** every press is `(world, { … }, { date })` and gives `{ world }` or `{ world, problem }`. `daysFor` and `noticeFor` are what the record then does, so show those. Pass `neighbours` to both `daysFor` and `withBreakIn`.
- **N4:** done, see [servers.md](servers.md). `withSite` itself takes no money: `withDataCentre` (`network.js`) pays and builds in one step.
- **N5, N6:** no use does anything yet. `netOn(world, date)` gives the record on any day, for what pays by the day.
- **N7:** `settleNet` also returns `happened`, a dated list: "in", "caught", "held", "taken", "lost him". The skip doesn't use it yet.
- **N8:** an Action happens whatever the days and servers say. The presses here refuse without a free server, so it needs a way past that.

## Tests

- `src/runtime/net/program.test.js`, 19 tests, all pass. Ninety days at once, ninety single days, and the ninety cut in two on every day come to the same record and tell of the same things, the day he is caught and the day something is taken back among them.
- The full suite, 15,446 tests: 24 failed. 23 are the known ones (language packs). The other was a missing entry in the English list of words, "The Net", since added and passing. The full suite wasn't run again after that.
- **What the AI is sent is unchanged.** Two skips of seven days on the mock AI, one game with things held, siphoned, in chaos and caught, and the same game with nothing on the Net: every request was identical, by size and SHA-256. In the first, the break-ins were done and JAX held the country off on the right days.

## Players see

No visual change, and no update notice: nothing a player can press leads here yet. The notice is N9's.

## Open

- **Weak:** strength and defence are read as they stand when a skip is worked out. If the story changes his AIs or a country's rating within a skip, the whole skip goes by the new figure, so there where he cuts it can matter.
- **Not checked:** a real save of his, and the record in a game being played in the app.
- His home, where there is no data centre: the spot he gave it, else its town, else the biggest city of its province.
