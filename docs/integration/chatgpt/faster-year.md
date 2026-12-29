# B-594 · Faster year

29 December 2026 · Codex Year · codex/faster-year · base try/editor f8165293a.
For the latest checkpoint use the branch tip on GitHub.

## For the owner

The long test game now runs a whole year without an early election stop.
A press now shares identical country and province calculations between passes.
The year was faster in Node and Chromium. Neither reached five seconds.
Every capture matched, and Undo restored the game and world. No visual change.

## What changed

- Added the [plan](../speed/faster-year.md). Started the local server with an empty
  OH_DATA_DIR on port 34129 and used its bundled Fate Rise to Power 1.2.
- Built a disposable game as Rowan Marsh in London using the start form and
  household filing from scripts/demo/nativeEvents.mjs. Set £50m, funded Nova Ltd
  and River Ltd with £1m each, gave each a growing app (40 staff, 205,000 users,
  £5 subscription, £36,500 wage, auto on). Ran 12 one-year requests with the
  game-speed pretend provider, respecting early stops, to 30 December 2021.
  Both firms have 4,320 staff. No player data or paid AI.

## Tests

On this runner work in game/ with ../base at f8165293a and ../fixture for the
unchanged data. The scratch scripts ../create.mjs and ../extend.mjs built it
in two stages of six skips. If lost, recreate on the base from the recipe above
and measure both builds anew. The hashes below are specific to this fixture.

```sh
for checkout in ../base .; do
  for days in 30 365; do
    UNDO=1 OUT="/tmp/$(basename "$(realpath "$checkout")")-$days.json" \
      node --import ./tools/game-speed/env.mjs tools/game-speed/skip.mjs "$checkout" ../fixture 1 "$days"
  done
done
```

Compare each pair with cmp. In this workspace bash ../bench LABEL . does this
against ../old-{30,365}.json. Node 24.24.0, Linux, one cold process per length.
The harness disables stock tiles and uses scenario regions. Check actual end dates.

| Days | Base ms | Save | AI | Undo |
| --- | ---: | --- | --- | --- |
| 30 | 11002 | 0748143c7e19aced | 03d8af23921006f4 | same |
| 365 | 18448 | bb3a7062763888ed | 4568b026b93d4786 | same |

## Checkpoints

- Plan e8d17ab. Both complete captures matched base and both Undo checks passed.
  CPU profile measured 8.31 s in daily work, including 3.12 s on provinces
  and 2.51 s on countries. The passes differ in staff, votes, events and world.
- Country figures 1715668. Gameplay passes a temporary map through
  countryDays to countrySums. Reuse requires the same date, full healed entry
  and no pushes. Retry paths work without the map. The original staff,
  contracts, events and ordering still apply. No cache goes into the save.
  node --test src/runtime/{countrySums,businessDays,votes}.test.js passed 55/55.
  Both OUT files matched and Undo was exact after commit (9,213 and 15,470 ms).

- Provinces 4c54cf7. Reuse an ordinary day's result only after
  comparing the full previous province record, updated economies, staff,
  and ordered areas at war. Start days, monthly lines, operations, ownership
  changes and vote results take the original path. The temporary maps live
  for one press. No rules, prompts or Space files changed.
  node --test src/runtime/regions/*.test.js src/runtime/{countrySums,businessDays,votes}.test.js
  passed 102/102, including cached vs fresh with war, staff, strikes, growth,
  a new city and an election. Both trial captures and Undo matched base.
  An isolated five-pass loop ran in 3.94 vs 9.98 s and 6.08 vs 13.03 s
  in two pairs. These are diagnostics, not whole skip times.

  Post-commit checks matched both files and Undo (9,357 and 13,797 ms).
  Three warm 365-day repetitions after a cold one, same game after Undo,
  median 9,671 ms base and 6,261 ms here. Every capture matched base.
- Country lookups 33927c3. On a direct hit politicalActors now
  returns the first candidate before building the alternatives. A warm CPU
  profile showed 162 ms in that search alone. For 4,060 exact lookups in
  the fixture, 182–304 ms fell to 1–3 ms. The original priority still holds.
  node --test src/runtime/politicalActors*.test.js src/runtime/leadersAbroad.test.js
  passed 38/38 including an overlapping alias and a missing direct key.

  Both files and Undo matched after commit (10,345 and 10,076 ms).
- Chromium verification. Headless Linux Chromium 158.0.8127.0 with esbuild,
  the local server and the same mock. No UI, stock tiles or worker bundle.
  The stock region URL returned 404 on both, so both used scenario regions.
  Each fresh browser ran a month, Undo, then the same year three times,
  undoing each. Compared each full capture with cmp. All four matched and
  every Undo restored the pre-skip game and world byte for byte.

| Chromium ms | Base | 33927c3 |
| --- | ---: | ---: |
| 30 days | 8992 | 7842 |
| 365 days, first | 11690 | 9629 |
| 365 days, second | 12797 | 11936 |
| 365 days, third | 12932 | 12180 |

## Open

No half-written changes. The full npm test run is under way. If resuming in
this workspace, check ../suite.log and ../server-recheck.log first. Four
server files hit startup deadlines under load. A serial rerun is queued
with node --test --test-concurrency=1 server/{agentConnection,desktopLog,network,relay}.test.js.
Check every other failure against the 27 on the board. Never change timeouts.
The scratch browser harness ../browser/paired.mjs is queued after that rerun.
It alternates the two builds, warming with 30 days and Undo, then checks four
years per build against the same capture. See ../paired.log. Keep the original
measurements alongside the paired ones. Single timings vary with load.

Next record the full and isolated test results here and on [draft PR 5](https://github.com/HazePURPLEx/open-historia-haze/pull/5).
Push only codex/faster-year. Git reads work on this runner. For writes use
GitHub create_tree against the last published tree, verify the result equals
the local Git tree, create_commit, then update_ref without force. Fetch and
confirm the tree again. Leave the PR unmerged. The owner adds the notice
from the PR. Windows, live AI and the rendered UI have not been tested.
