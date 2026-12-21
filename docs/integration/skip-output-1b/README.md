# Time skip speed, Phase 1B — shorter replies and extra requests

**21 December 2026 · Codex · experiment/skip-output-1b · experiment ab1fc392b587abef572571c1252ca49cb882ae40**

Built on **fix-advisor-integration** at `a1a9e95c256df1b5a2878453530100af59ce36af`. This is the output experiment following the Phase 1A prompt review. The earlier schedule tests supply the save harness.

## For the owner

The game kept the same saved outcomes when routine stories used one paragraph in our examples. The example replies were 17–20% shorter. Actual playing speed and writing quality still depend on the model. I would keep the current stories for now and investigate how often the game waits for an entire second answer because the first one has broken JSON.

## What changed

- [probe.mjs](probe.mjs) changes one sentence in the mock provider's copy of the Roboticist 6.5 writing instructions. It returns hand-written JSON as text through the normal validation path. The mock adapter blocks external AI and network calls.
- [run.py](run.py) clones a temporary campaign, runs paired skips and reopens each in a fresh Node process. It also forces a broken reply with a bogus item before one successful retry.
- [timing.py](timing.py) reads an exported debug log locally and prints numeric totals and medians. [test_timing.py](test_timing.py) checks two synthetic log formats. No player logs or saves are included.

## What the engine asks for

The Roboticist 6.5 scenario normally asks for two or three paragraphs per minor event and five to eight per major event. The experiment substitutes “A routine event runs to one vivid paragraph” for the minor-event clause. It leaves the major-event clause, actions, consequences, roundups, summary and record instructions intact. A real model could interpret “routine” differently, especially for meaningful personal moments.

| Days | Starting event range for a life skip |
| --- | --- |
| 1–7 | 3–6 |
| 8–14 | 5–8 |
| 15–31 | 8–12 |
| 32–92 | 12–18 |
| 93–184 | 16–24 |
| 185+ | 20–30 |

[Jump sizing](../../../src/Game/AI/jumpSegments.js) accounts for pace and orders. [Life mix](../../../src/runtime/lifeEvents.js) reserves world roundups and divides the rest between personal and country events. [The activity cap](../../../src/runtime/hisOwnDoing.js) limits invented personal activity. Scripted events can change the final count. These ranges are a starting point, not a quota for the player to fill.

[The skip and settlement code](../../../src/Game/AI/gameplay.js) already handles time passing, the diary, routines, company policies, venture payments and costs, tax, investors and research progress. Keep that arithmetic in JavaScript. The model can describe a turning point and supply new decisions, links to orders and structured changes. Keep the earlier records that prevent double charging. Removing fields or imposing a hard output limit risks losing a consequence at the end of a reply.

## What can add waiting time

- A writing request can include tool lookups. A rejected answer can trigger another attempt. The engine can also request a bounded correction for missing consequences. Keep these distinct when counting calls. A correction has a different workload from writing a whole turn.
- Optional segmentation starts at 120 days and aims for segments of about 92 days. It does not explain the short skips here.
- [Transport settings](../../../src/Game/AI/transportDiagnostics.js) distinguish leaving reasoning unrequested from explicitly switching it off. On Command Code the explicit off list includes several DeepSeek Flash models. GLM 5.4 is absent at this revision. A false request flag alone cannot establish how many thinking tokens the provider used. Keep provider defaults and model settings unchanged for this experiment.

## Tests

Run from the repository root with dependencies installed, Node 24 and Python 3.10 or later.

```sh
python3 docs/integration/skip-output-1b/run.py
python3 -B docs/integration/skip-output-1b/test_timing.py
node --import ./docs/integration/phase-1b/env.mjs --test src/runtime/roboticist65.test.js src/runtime/skipConsistency.test.js src/Game/AI/skipRecords.test.js
```

All seven mock skips, two log tests and 25 targeted engine tests passed. The full suite and build were not run. The project's 24 documented baseline failures were not rechecked. The existing headless adapter disables stock map tiles, so this check uses scenario regions only.

| Paired skip | Supplied events | Saved events | Full JSON chars | Short JSON chars | Reduction |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1 day | 5 | 5 | 2,640 | 2,100 | 20.5% |
| 7 days | 5 | 6 | 2,640 | 2,100 | 20.5% |
| 28 days with travel | 9 | 12 | 4,853 | 4,043 | 16.7% |

The one-day and seven-day cases use the same story set. The longer case keeps a five-paragraph breakthrough and two world roundups in full. The engine supplies the extra scripted events. The shorter versions omit scene detail while retaining the same core paragraph. This tests compatibility with those examples. It cannot measure model compliance, narrative quality, token savings or time saved.

Every pair took one mock request per skip. The candidate instruction was seven characters shorter and the wrapper passed history and tool options through unchanged. The seventh run deliberately needed two requests. The existing retry path committed once, kept one key and discarded the bogus item. No paid calls.

The comparison checks the saved game, world, events, actions, chat and Advisor data. It excludes record-change IDs and timestamps and event creation times. It verifies each supplied description exactly before comparing the retained core for routine items. Major descriptions, roundups and scripted events remain in the comparison. The travel case retained the missed dinner, the next planned dinner and all four household nights.

## Reading a timing export

```sh
python3 docs/integration/skip-output-1b/timing.py "/path/to/local-debug-log.txt"
```

Use one session and model at a time. The reader expects a diagnostic line followed by single-line JSON metadata. It counts phase reports, requests, rejections, corrections and cancellations separately. Missing counts or zero samples mean evidence may be absent. New attempt timings take precedence over legacy answered-call timings across the file. Do not add the two streams together. Time after the first byte includes streaming and transport. Accepted payload size is measured after parsing and compact JSON serialisation. Minor events include some stories worth keeping in full.

## Players see

No visual change. No production files, scenario archives, provider settings or player saves changed. No update notice required.

## Open

- Prioritise a replay of malformed replies with synthetic examples. Check existing salvage paths first. Reject ambiguous changes to quoted content, rerun every validator and verify saved effects before considering any recovery in production.
- To compare GLM with Flash, use comparable full writing tasks and include retries, time to first byte, output and thinking tokens where available. A timing sample from a four-to-five-minute skip is still missing.
- The integrator can review this branch independently. The experiment depends on the current scenario wording and the earlier save harness. Recheck both if either changes. No merge or production prompt change is proposed here.
