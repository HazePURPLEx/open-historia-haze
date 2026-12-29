# B-594 · Faster year

29 December 2026 · Codex Year · codex/faster-year · base try/editor f8165293a.
For the latest checkpoint use the branch tip on GitHub.

## For the owner

The long test game now runs a whole year without an early election stop.
Repeated passes now share identical country calculations for this press. No visual change.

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
- Country figures (this checkpoint). Gameplay passes a temporary map through
  countryDays to countrySums. Reuse requires the same date, full healed entry
  and no pushes. Retry paths work without the map. The original staff,
  contracts, events and ordering still apply. No cache goes into the save.
  node --test src/runtime/{countrySums,businessDays,votes}.test.js passed 55/55.
  Both OUT files matched and Undo was exact in the trial. Repeat after commit.

## Open

Next isolate province movement and rounding. Keep the first day, monthly lines,
vote outcomes, war damage, staff and orders exact. No partial code pending.
Draft PR [5](https://github.com/HazePURPLEx/open-historia-haze/pull/5).

Full suite, Chromium and Windows untested. Owner handles the player notice.
