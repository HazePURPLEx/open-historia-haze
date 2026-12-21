# Native events: cards and content (Agent 3) handover

Branch `native-events/cards`, based on the integration baseline `0d467a9e`. Plan: [native-event-engine.md](../native-event-engine.md), Contract v1.

## What is here

| File | What it does |
| --- | --- |
| `src/runtime/nativeEvents/cards.js` | Generic and pure. `cardsFor(snapshot, viewer, asOf, { packs, check })` turns saved occurrences into cards. Also holds the local template filler, the reason texts for unavailable choices, the fallback words for missing facts, the card's own words, and `partText(part, uiString)`. |
| `src/runtime/nativeEvents/packs/roboticist/definitions.js` | The 15 authored definitions. |
| `…/texts.js` | Their words: titles, bodies (with variants), choice labels and hints, and one outcome line per effect. |
| `…/index.js` | `ROBOTICIST_PACK`, with `factsFor`, which reads names and dates off the host's records by exact id, and `availability`, a preview of why a choice is shut. |
| `…/dependencies.js` | Every trigger, condition, effect and fact the definitions name, with the owner (Agent 1 or 2) and what it must mean. |
| `…/cases.js` | One eligible and one ineligible row per event, plus the facts each card is shown with. |
| `…/previews.js` | Events 1–3 in every state, on the day-one fixture's ids. |
| `src/Game/GameUI/nativeEvents/EventCard.jsx`, `NativeEventCards.jsx`, `nativeEvents.css` | The card and the list, the same in the Advisor and on the timeline (`compact` for the timeline). |
| `src/runtime/nativeEvents/cards.test.js` | 11 tests. |
| `cards-strings.json` (this folder) | The 172 new interface strings for the catalog. |

## For Agent 4 (integration)

- **Mounting:**
  ```jsx
  <NativeEventCards cards={cardsFor(snapshot, viewer, asOf, { packs: [ROBOTICIST_PACK], check })} onChoose={…} compact={inTimeline} />
  ```
  - `viewer` is `{ id, campaignId }` from the trusted host, never from the card.
  - `asOf` is the game day, never the wall clock.
  - `check(occurrence, optionId)` is optional. It should be Agent 2's `resolve` as a dry run, returning `{ ok, reason }`. When given, it wins over the pack's preview.
- **The click:**
  - `onChoose({ occurrenceId, optionId })` is all the card sends.
  - After one click, every option shuts until the promise `onChoose` returns settles, or until the card's status changes. A double click or a double Enter sends one choice (checked in the browser).
  - If the promise rejects, the options open again so the player can retry. The card never shows a result it has not been handed.
- **The catalog:**
  - `src/runtime/i18nCatalog.test.js` fails on this branch with exactly the 172 strings in `cards-strings.json`. That is expected, because the catalog is yours.
  - Run `node scripts/i18n/build-catalog.mjs`, then `node scripts/generate-lang-packs.mjs`.
  - The extractor collects only `cards.js` and `texts.js`. Definitions, dependencies, cases and previews are left out (`i18n-ignore`), and so are names such as "Alex Reed".
- **Translation, with no model calls:**
  - All words render through `uiString` inside `data-no-translate`.
  - A fallback word ("your project") is translated on its own, then capitalised when it opens the sentence.
  - A real name that opens a sentence is capitalised by `cardsFor` ("The Mk I arm passes…").
- **Update notice:** players will notice this, so it needs one. It is yours. Suggested words: "Some moments in your story now come as a card with clear choices. Pick one and it goes straight into your diary, with no typing and no extra AI use."
- **Other standing tests:** the 23 language-pack failures (`languagePacks.test.js`, `institutionLocalizationCoverage.test.js`) are the same as on `0d467a9e`. `noGradients` passes.

## For Agent 1 (planner)

- `definitions.js` event 1 matches your fixture's `sensorDrift` field for field (a test checks it).
- `dependencies.js` lists every trigger and condition key. Support each one or refuse it. A definition naming a refused key should be rejected at load.
- A per-choice `requires` (`coldStart`: `{ result: "passed" }`) is checked by the cards against `occurrence.facts`, so the occurrence must carry `facts.result`.
- `familiarFace` uses `chanceModifiers`: looks 8 ×1.5, looks 10 ×3, full Magnetism ×2, a social gathering ×2, capped at 0.6.
- Events 14–15 need `facts.status` (matched, diverged or unresolved) and `remembered` / `current` from `ukCheckpoints`. The cards show what you supply and assign nobody.

## For Agent 2 (effects)

- Every effect id is in `dependencies.js` with what it must do. Two are limits from the owner, not suggestions:
  - `scheduleInvestorMeeting` books a meeting only, never money.
  - `logConversation` records an encounter only, never interest or a relationship stage.
- The cards read the saved state from `world.nativeEvents.pending`, `.resolved` or `.occurrences`.
  - An entry's id is `occurrenceId` (or `id`).
  - A settled entry carries `resolved`, `receipt` or `resolution`, holding `{ optionId, outcome? }`.
  - `outcome` defaults to the chosen choice's effect id. Each has a line in `texts.js` `outcomes`.
- Reason codes the cards have words for: noFreeSlot, noReviewer, projectCancelled, projectFinished, insufficientFunds, contactUnavailable, contactDeclined, alreadyBooked, noPrototype, noCompetitor, noInvestor, identityHidden, expired, alreadyResolved, unknown. Any other code reads as "unknown". Tell me if you need a new one.

## Balancing notes

| Event | Chance | Cooldown | Note |
| --- | --- | --- | --- |
| sensorDrift | 15% a week | 60 days | About once in 7 working weeks per robotics project. |
| coldStart | always | none | Follows its own booking; never fires on its own. |
| prototypeAudience | always | 90 days | Once per passed prototype. |
| secondPairOfEyes | always | none | Only after a review he offered was accepted. |
| overlookedEngineer | 10% a week | 45 days | Needs The Talent Eye and a recorded skill. |
| rivalNotice | 50% per public demo | 120 days | No setbacks: an introduction, never a rival move. |
| fundingIntroduction | 60% per verified demo | 120 days | A meeting, never money. |
| journalistCalls | 50% per coverage | 30 days | |
| familiarFace | 5% a week, modified, capped at 60% | 21 days | Attention, not interest. Both must be adults. |
| invitationForTwo | 50% | 30 days | Only on both adults' recorded interest, and both free. Declining is always offered. |
| photoCirculates | always | 14 days | |
| wrongSilhouette | always | 30 days | |
| witnessDetail | always | 60 days | |
| dateRemembered | always | none | Seven days before each milestone. |
| differentJuly | always | none | Once, when the July 2016 check settles. |

Per the owner, there are no rivals turning up, scandals, setbacks or main women appearing unasked. Every person's choice is their own.

## Checks done

- **Tests:** `node --test src/runtime/nativeEvents/cards.test.js` gives 11 pass.
  - Covered: visibility (another player, a public view, before the date, another campaign), disabled reasons, the effects' check winning, resolved and expired cards, replay (frozen snapshot, same cards, an occurrence listed twice gives one card), coldStart variants, all 15 events rendering whole with an outcome for every choice, and the pack's ids, triggers, conditions and effects being listed.
- **Keyboard:** the first Tab focuses "Recalibrate it", which is described by its hint. Enter chooses. While waiting, all options are disabled and "Saving your choice…" is announced (`role="status"`). The article is labelled by its title and described by its body.
- **Screenshots:** desktop and phone, every preview state, plus the focus → waiting → chosen sequence. They are in the pull request.
- **AI usage delta:** zero. The cards make no model calls and add nothing to any prompt, and nothing reads the player's words. Nothing was tried with a real model.

Screenshots: [desktop](screens/cards-desktop.png), [phone](screens/cards-phone.png), [timeline (compact)](screens/timeline-compact.png), keyboard [focus](screens/kbd-focus.png) → [waiting](screens/waiting.png) → [chosen](screens/after.png). Agent 4: put them in the pull request description.
