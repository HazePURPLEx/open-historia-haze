# Phase 1A — Time skip request audit

**21 December 2026 · Codex · `experiment/skip-prompt-1a` · experiment [7d2e9e4f](https://github.com/HazePURPLEx/open-historia-haze/commit/7d2e9e4f049e40beb41f1bef872e0c9b849036f7)**

Built on [fix-advisor-integration at f92f3316](https://github.com/HazePURPLEx/open-historia-haze/commit/f92f3316e32e51036716eaadd8655b3c70c2dced), checked directly on GitHub. Single player, Fate London Roboticist 6.5.

## For the owner

A quiet week dropped from **125,833 to 113,985 input characters**. All eight pairs of saves agreed after reopening with fixed mock answers. This falls short of the experimental target of 60,000–80,000 characters. The game you play is unchanged. To explain a four to five minute wait, the next useful evidence is the timing log from a slow skip.

## Results

The [section audit](sections.csv) records the size of every system section, message section and top-level answer field for each call. The [totals](totals.json) add up all calls in one player turn. Counts are JavaScript string lengths of the system prompt plus JSON-serialised history and tool definition at the mock boundary. They exclude provider formatting, responses and caching. They do not measure tokens, billing or time saved.

| Fresh start unless stated | Calls per arm | Original | Compact | Reduction |
|---|---:|---:|---:|---:|
| 1 day | 1 | 124,525 | 112,677 | 9.5% |
| 7 days | 1 | 125,833 | 113,985 | 9.4% |
| 28 days | 1 | 127,781 | 115,933 | 9.3% |
| 365 days | 1 | 133,265 | 121,417 | 8.9% |
| 365 days in four segments | 4 | 523,919 | 476,527 | 9.0% |
| 28 days with Paris trip, dinner and household schedule | 1 | 129,689 | 125,500 | 3.2% |
| 7 days with an item supplied by the mock | 1 | 125,833 | 113,985 | 9.4% |
| 28 days starting 1 July after a 182-day mock skip | 1 | 134,171 | 122,323 | 8.8% |

The January gift test reuses the weekly input with a different fixed answer. July is a synthetic six-month history, with no player-built empire. The split year and the single year each took one player turn. Splitting repeated a 40,608-character system prefix on all four calls. Whether a provider caches it is unknown. Segmentation protects long answers against timeouts. Keep it available.

### Where the weekly request goes

| Section and purpose | Original | Compact |
|---|---:|---:|
| Role, authority, actions, record formats and event writing | 14,522 | 14,522 |
| Starting world, sources of truth, scenario rules and boundaries | 22,659 | 22,659 |
| Simulation task, output instructions, cities, history and turn dates | 3,691 | 3,691 |
| Map vocabulary for exact place and owner names | 10,630 | 2,971 |
| Diplomacy, military, structures, history and player role | 2,461 | 2,461 |
| Holdings and health | 2,533 | 2,533 |
| Powers, secrecy, recognition and reactions | 12,990 | 12,990 |
| Home, personal stats and filing rules | 9,634 | 5,445 |
| People, life event mix, identities, schedule and science | 13,789 | 13,789 |
| Ongoing stories, relations, social media, phone, priorities and date | 10,337 | 10,337 |
| Messages including political context, scripted events and player actions | 7,108 | 7,108 |
| Answer schema and tool metadata | 15,479 | 15,479 |
| **Total** | **125,833** | **113,985** |

No individual system prompt repeated an identical line longer than 100 characters. That check does not detect paraphrases. The engine already collapses repeated world context and folded history. The three voice descriptions repeat a scale with different names, and several stats repeat who updates the value. The candidate states the voice scale once and uses the game's own per-stat ownership instructions.

## What changed

- [compact.mjs](compact.mjs) tests a shorter map and shorter descriptions for the stock personal stats. Both changes are confined to the offline mock boundary.
- [probe.mjs](probe.mjs) observes the real life-sim gate and wraps the existing mock in memory. It checks that restoring the two edits reproduces the complete original request text. The hooks fail if their source markers move.
- [run.py](run.py) creates fresh temporary stores and copies each starting save for both arms. It starts a new Node process to reopen every result.
- [audit.mjs](audit.mjs) and [guards.mjs](guards.mjs) compare inputs, replies and saved records. The published CSV contains headings and counts. Raw prompts, saves and logs stay in temporary folders.

### Why these two changes

**Map.** The existing [life skip formatter](../../../src/Game/AI/lifeSkipText.js) handles an older roster layout. The captured map still lists individual regions for China, Taiwan, the Philippines, Vietnam and Russia during a quiet week in London. The experiment keeps the complete UK line, other in-scope region lists, dependencies, countries and counts. It drops out-of-scope region names and shortens the transfer instructions, saving 7,659 characters.

The headless place index reported only the UK even with a Paris appointment. Any travel on file therefore keeps the full map. The July roster has a separate heading for unchanged countries. Both exact generated layouts are covered. Unknown layouts retain the original map. For any production work use the structured country groups in [regionVocab.js](../../../src/Game/AI/regionVocab.js) before rendering. Geographic detail can still matter for event placement and group operations even without a transfer field.

**Stats.** The candidate saves 4,189 characters using shorter, hand-written explanations tied to the exact stock 6.5 stat definitions. It reuses [personStatsText](../../../src/runtime/person.js) to render current values, units and instructions for game-managed fields. Custom definitions keep their existing explanations. Shorter wording can change how a model interprets a situation. The original rules, power block, identity, contacts, elections, actions, history and output contract remain intact.

## Tests

From the repository root, using Python 3, Node 24.24.0 and the project's JSZip dependency, run

```sh
python docs/integration/skip-prompt-1a/run.py --jobs 4
node --import ./docs/integration/phase-1b/env.mjs --test src/runtime/roboticist65.test.js src/runtime/skipConsistency.test.js src/Game/AI/skipRecords.test.js
```

Use `--jobs 1` for a sequential run. Use `--audit <temporary-directory>` to recheck captures without resimulating.

- Eight paired cases, 16 measured turns, 11 requests in each arm, unchanged call counts. The preparatory 182-day jump is separate. Every measured turn was reopened. The extra gift was saved once with no charge. The Paris dinner remained missed with the correct location.
- Matched the original requests across arms, identical mock answers, history and schemas, and compared saved world, game, events, actions, chat, Advisor and colours. Excluded record-change IDs and timestamps and event creation timestamps. The desktop store and actual skip engine ran. The harness substitutes local routes, fixed answers and the scenario map fallback. No personal saves, paid providers, browser or build were used.
- Guards cover country play, war, queued orders, amendments, missing or transfer-capable schemas, duplicate or unknown map layouts, multiple countries, travel, customised stats and changed values. These are function checks. Only the cases in the table ran end to end.
- Two completed audits on `d1735f67` produced identical section and total files. After the trunk advanced, the same matrix passed on `f92f3316`. The character description change removed another 319 characters per call from both arms. All published counts use the later revision.
- Separately ran `NE_VARIANT=control bash scripts/demo/nativeEvents.sh control.jsonl` and `NE_VARIANT=on bash scripts/demo/nativeEvents.sh on.jsonl`. Both weeks matched on task, prompt, history and format hashes with a native card pending in the enabled game. This check used trunk prompts and the demo's funded robotics research. It did not use the compact variant.
- 25 focused Node tests passed. The full suite was not run. The project's documented 24 baseline failures were not rechecked.
- During development the six-month case revealed the second roster heading and travel revealed the limited country scope. Both are addressed above. The final report checks passed. The revised weekly input still exceeds the upper target by 33,985 characters. Do not cut further solely to reach a size target.

## Players see

No visual change. No production source files, settings or scenario changes. No update notice is needed. Keep this branch experimental.

## Open

1. Inspect the existing `Time skip phases` and verbose `Time skip AI attempt timing` diagnostics from an ordinary slow turn. Compare first byte, time after first byte, generation and reasoning tokens where reported, retries, request count and local phases. Timing metadata is sufficient. Raw roleplay and API credentials are unnecessary.
2. If the wait is mainly after the first byte, test a shorter event-writing brief and the volume of required output before sacrificing more campaign facts. If the wait is mainly before the first byte, investigate queueing, thinking, prefix reuse and input size. Neither timing alone proves a cause.
3. Before any promotion, compare model-written outcomes, foreign locations, political developments, active ventures, research and relationship continuity on a busy save. Fixed replies cannot establish narrative quality or live latency. Repeat after JAX autonomy lands. Only the integrator merges.
