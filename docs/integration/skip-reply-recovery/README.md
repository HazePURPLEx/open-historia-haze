# Time skip reply recovery

**21 December 2026 · Codex · fix/skip-reply-recovery · code 75daf67f6406a71fdc0dab5c4214155afce0d0cf**

Built on `fix-advisor-integration` at `a1a9e95c256df1b5a2878453530100af59ce36af`.

## For the owner

A complete time skip can finish on its first reply when the AI repeats an empty field across several lines. The game still checks the whole reply before saving. This fix keeps the same stories, model and event counts.

## What changed

- The integration branch already handles a stray closing brace at an event boundary and the compact form of an echoed empty storyline field. Both original examples passed the current parser and schema on private local replay before this change. No player data is included here.
- A reformatted version of the second example failed before the fix. [The parser](../../../src/Game/AI/jsonSalvage.js) now recognises the same single empty echo with JSON whitespace or at the start of the impacts object. It keeps the closing brace and the following scripted-beat field. Strict JSON still takes precedence.
- The repair still requires a unique match, a complete parse with unique decoded keys, a collision-free marker, and the exact position inside an event. All ordinary schema and gameplay checks still run. Truncation, a different field, duplicate keys or a second echo cannot use this repair.
- The parser and jump pipeline tests cover manual and automatic skips. [The offline replay](replay.mjs) exercises a full week through the existing Phase 1B save harness, with a synthetic key and a fresh process for each reopen. It uses mock replies only.

## Tests

Run from the repository root with Node 24 and the project dependencies installed.

```sh
node --import ./docs/integration/phase-1b/env.mjs --test src/Game/AI/{jsonSalvage,jumpAnswerPipeline,skipRecords}.test.js src/runtime/{roboticist65,skipConsistency}.test.js
node docs/integration/skip-reply-recovery/replay.mjs
node --test src/Game/GameUI/updates/updateNotices.test.js src/noGradients.test.js src/runtime/i18nCatalog.test.js
```

- Two regression checks failed against the original code. All 94 focused engine checks passed with the fix.
- Five save and reopen comparisons passed. A clean response, one redundant brace, a compact echo and an indented echo each used one mock request. A truncated response used two, with no discarded item saved. Each run committed once and reopened on round two with exactly one workshop key. The comparison covers game, world, events, actions, chat and Advisor state, excluding change IDs and wall-clock timestamps.
- All 22 notice, gradient and catalogue checks passed. This workspace used Playwright's bundled Babel parser and traversal via a local import adapter for that last command. Engine tests used the repository's headless adapter, which omits stock map tiles.
- No changes to prompts, tools or request settings. No paid calls. The full suite and Vite build were not run. The 24 known baseline failures were not rechecked.

## Players see

Minor notice `2026-12-skip-reply-recovery` and four English catalogue entries. Checked the notice selection and a local layout approximation at 343 and 448 pixels. The Chromium executable was missing, so the actual in-game popup still needs a browser check.

## Open

The integrator owns the merge. Keep any newer notices when integrating the entry at the top of the list. This extends the existing parser repair without changing the Phase 1B experiment or the scenario. It can save a retry only when that formatting error occurs. No live latency reduction has been measured.
