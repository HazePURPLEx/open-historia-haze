> Integration update: the failures below describe the original baseline. The integrated harness adds three cases and all twelve passed in the focused run.

# Offline scene QA

Baseline is rework-candidate at 567e2d47b618668f9510f946005098fdd6f649bf.
From the repository root with Node 24.24.0, run

```sh
node --test tests/intimacy-qa/scene.test.js
```

Six pass and three fail on this baseline. Exit 1 is intentional while the defects persist.
Each failure below has a single-test command. All names, dates, campaigns and messages
are synthetic. All participants are adults. No network, keys or game saves are needed.

## QA1 — Late preview after a campaign switch

`node --test --test-name-pattern="streamed draft" tests/intimacy-qa/scene.test.js`

1. Start a garden conversation in A and hold the mock reply. Send a first progress fragment.
2. Switch the active campaign to B with the same URL, actor, clock and scene ID.
3. Send a second fragment and resolve the reply.

Expected only the first fragment at onText. Both arrive. The final write is rejected
and the separate A to B write test confirms both worlds stay unchanged.
Inspect playSceneBeat in src/Game/AI/gameplay.js at onToolProgress. The callback
feeds setSceneDraft in advisor.jsx. Whether a mounted UI displays it is unverified.

## QA2 — Returning to A accepts an obsolete reply

`node --test --test-name-pattern="and back" tests/intimacy-qa/scene.test.js`

1. Hold A's sceneBeat after the mock receives the request.
2. Select B and then A before releasing it. Leave both worlds unchanged.
3. Release the reply without sending an external abort.

Expected rejection after any switch. Instead playSceneBeat resolves and appends
the delayed beat to A. Its stillHere check sees the original campaign and URL
again. This covers the transaction guard in isolation. A client that aborts on
navigation may prevent this sequence.

## QA3 — Private Advisor text enters another person's scene prompt

`node --test --test-name-pattern="Advisor history" tests/intimacy-qa/scene.test.js`

1. Record a finch tattoo and explain its meaning only to Mira. Open Jo's scene.
2. Compare an empty lead-in with a recent Advisor message stating the private meaning.
3. Pass the message through sceneBuildUp and newScene. Capture the mock request
   and inspect fields referenced by the default sceneBeat template.

The empty lead-in keeps Jo uninformed. With the message, sceneSetting contains
the exact private phrase even though sceneWomen excludes it. The instruction
to omit unrelated material leaves the fact available to the narrator. This
demonstrates prompt exposure only. No dialogue disclosure was inferred.

## Passing controls and limits

- Abort while waiting, reload through JSON, then resume with one fresh reply.
- Abort and cancel without filing or requesting another reply.
- Switch to B and reject the final write to either campaign.
- Take back one accepted move and replay it. Compare the entire resulting world.
- Compare informed and uninformed prompts using only saved records.
- Reload a journalled explanation, undo it, replay it and compare both personal records and prompt knowledge.

The harness executes the scene functions extracted from gameplay.js because
the full module loads the JSX client. Source boundaries may need updating if
those functions move. Runtime guards, scene processing and viewer context run
locally. Storage, generic template variables, scenario rules and provider I/O
are substituted. Coverage excludes browser lifecycle, server persistence,
whole-turn rewind, scene closing and delivery, live AI and scenario-specific
behaviour. Rerun on the integrated candidate after fixes. No visual change.
