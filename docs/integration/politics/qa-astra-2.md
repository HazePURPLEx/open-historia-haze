# Astra 2 QA — Politics and London 6.2 (pinned candidate)

**Report date:** 20 December 2026  
**Status:** **INCOMPLETE / BLOCKED; NOT A RELEASE SIGN-OFF**  
**Candidate:** `5db57f23e9d8a11ee2bf1fa9dddff681d5091387` (`politics-integration`)  
**Report branch:** `qa-politics-astra-2`, created directly from the pinned candidate.  
**Agent:** Astra 2 — saved game, Advisor and simulation. This report is an independent **STATIC** source audit, not executed QA.

## Environment and execution provenance

- Available local environment: Linux 6.18.64 x86_64; Node `v22.16.0`; npm `10.9.2`.
- Local cwd `/` has **no Git repository**; `git rev-parse --is-inside-work-tree` fails with `fatal: not a git repository`. Accordingly `git rev-parse HEAD` cannot produce a local checkout SHA.
- `git ls-remote https://github.com/HazePURPLEx/open-historia-haze.git refs/heads/politics-integration` failed: `Could not resolve host: github.com`.
- The exact pinned commit's GitHub object and tree were independently read through the connected GitHub API; this validates the inspected source revision, **not a local checkout**.
- No repository lockfile installation, application launch, actual new-life start form, real or mocked gameplay execution, save-file round trip, legacy 6.0 replay, production build, device test or provider call occurred.
- **Required run commands, both BLOCKED (not run):**
  ```sh
  node --test src/Game/AI/advisorRoute.test.js src/runtime/domesticPolitics.test.js src/runtime/domesticPoliticsContext.test.js src/runtime/domesticPoliticsIntegration.test.js src/runtime/government.test.js src/runtime/laws.test.js src/runtime/recordChanges.test.js
  node docs/integration/politics/verify-astra-2.mjs
  ```
- **Executed QA tests:** 0; pass: 0; fail: 0; blocked suites: 2. Do **not** combine these counts with Astra 1's earlier 145 targeted checks. This environment cannot claim a functioning normal dependency installation.
- **Evidence type:** STATIC for source inspection; BLOCKED for ordinary player journey and executable cases. Earlier source tests are *test definitions*, not results from this QA pass.

## Assignment matrix (each ID)

| ID | Status | Evidence and untested acceptance checks |
| --- | --- | --- |
| **A1** | **BLOCKED** | STATIC: `domesticFacts.js` defines `hackneyResidence`, eligibility review and a separate confirmed fact; `domesticPoliticsChat.js` defers application until eligibility; `main.jsx` reopens the saved proposal after the first confirmation. `domesticPolitics.js` creates three calendar plans and starts at selection; `verify-astra-2.mjs` contains a fixture/reload proof *definition*. No actual ordinary 6.2 game, first question, two confirmations, one career, unchanged controls or post-reopen state observed. |
| **A2** | **BLOCKED** | STATIC: confirmation checks campaign, player, game date, round, residence ID, district and fact basis; the writer also checks the live campaign and replay receipts. `withDomesticEvidence` invalidates duplicated/expired/conflicting eligibility. Actual moves, duplicate homes, resets, round changes, repeated replies, council-to-Commons eligibility and switching campaigns not executed. |
| **A3** | **BLOCKED** | STATIC: `advanceDomesticPolitics` and associated tests define no-order advancement, deterministic election, split skip, retry and term checks. No actual reopened campaign, news/schedule inspection, long/short skip comparison, controlled tie/loss or rollback executed. |
| **A4** | **BLOCKED** | STATIC: simulation tests cover follower refusal, separate later consent and follower victory without player power. The context requires a unique identified follower and stored facts. No normal Advisor conversation with a known follower, independent consent journey or persisted decline observed. |
| **A5** | **BLOCKED** | STATIC: `domesticPolitics.js` validates funding source, amount, spending ceiling and Fortune, increments campaign spending only after successful `withMoneyOut`; tests define £80, retry, linked undo and reload. No payment/ledger/undo verified in a real save. |
| **A6** | **BLOCKED** | STATIC: `domesticPoliticsContext.js` restricts direct law countries to non-person players in solo mode; integration and Advisor tests define institution guard behavior. No actual attempts from direct panels, normal chat, typed records, missed-record recovery, replay, time skip or legitimate country-mode UI were executed. |
| **A7** | **BLOCKED** | STATIC: `domesticPolitics.js` has guarded motion, institution action, bill/vote/division/assent and successor logic; tests define controlled fixtures for appointments, law lifecycle and duplicate votes. No controlled fixture executed. No observed chat accessibility of the full action set, term or seat persistence. |
| **A8** | **BLOCKED** | STATIC: `politicalReview` rejects mixed tagged action/record replies, and `main.jsx` returns before ordinary record filing. The dedicated test *expects* the refusal. No executable coat example, quoted/hypothetical test, missed-record toggle, legacy save, cross-campaign replay or privacy replay performed. |

## Findings and candidate risks

### QA2-01 — P1: mixed Advisor actions are dropped together (confirmed STATIC implementation, gameplay impact not executed)

**Smallest simulated repro:** Player: `Meet Sarah and ask her to stand, spending nothing.` If the model returns a single `[POLITICS]` proposal plus an independent `[CONTACT]` or `[CHARACTER]` record, `politicalReview` requires the *entire reply* to be only one `[POLITICS] {…}` line. It returns `Please separate the political decision from other actions. Nothing was filed.`; `main.jsx` returns that review before `fileHouseholdReply`. A pinned source test (`advisorRoute.test.js`, `a mixed political proposal cannot also charge...`) asserts exactly this behavior.

**Expected:** File any independently valid contact record exactly once while separately reviewing the political request, without charging unapproved spending or granting follower consent.  
**Observed:** STATIC control-flow refusal of the combined reply; independent records are not filed. No live/reload observation.  
**Suspected files:** `src/runtime/domesticPoliticsChat.js` (`politicalReview`); `src/Game/AI/main.jsx` (early return on review); `src/Game/AI/advisorRoute.test.js` (test enshrines behavior).  
**Disposition:** The QA brief already identifies this as a known limitation. Recommend P1 unless the product explicitly accepts failure of compound ordinary-player requests. Do not silently mark it fixed.

### QA2-02 — P1 verification gap: ordinary 6.2 chat → reopen has not been proven by this pass

**Smallest reproduction required:** Start new Fate London Roboticist 6.2 life through the real start form, ask the exact A1 question and application, confirm eligibility, confirm retained application, inspect date/ledger/career/schedule, close, relaunch and continue.  
**Expected:** No spending, correct saved eligibility and single candidature with three dates, stable after reopening.  
**Observed:** BLOCKED; no checkout, dependencies, usable app or disposable game accessible. The pinned integration verification script instead manually constructs a player group around a 6.0 archive and simulates affirmative confirmations; this does not establish the ordinary 6.2 launch experience.  
**Suspected area:** End-to-end entry through `src/Game/AI/main.jsx`, player start state, `domesticFacts.js`, persistence/reopen. This is an **evidence gap, not a demonstrated functional defect**.

### QA2-03 — P1 scope gap: follower evidence acquisition is not demonstrated

**Smallest reproduction required:** Ask an existing follower to stand with £0, including a real refusal followed by a fresh independent choice, then withdraw/resign.  
**Expected:** Consent grounded in follower-specific game evidence, no fabricated approval or district; player does not inherit office.  
**Observed:** BLOCKED. `domesticPoliticsIntegration.js` projects followers from `circle.people` and `domesticEligibility`, and neither the provided fixture nor STATIC checks demonstrate automatic normal-play evidence generation. QA.md itself notes automatic follower evidence generation is outside the candidate.  
**Suspected files:** `src/runtime/domesticPoliticsIntegration.js`, `src/runtime/domesticFacts.js`, Advisor route and provider narrative handling. **Risk, not a reproduced bug.**

## Relevant pinned source observations

1. `hackneyResidence` requires exactly one live `home===true` possession at the exact known Hackney address and a matching home polity; duplicate homes fail the helper rather than silently selecting one. The player still independently declares council eligibility, which is a scenario fact, not citizenship validation.
2. `confirmLondonEligibility` insists on a fresh matching campaign, date/round, player, home ID and council-only basis; it creates a dated, expiring fact row. `withDomesticEvidence` rechecks expiry, conflicts and current home.
3. `commitDomesticDecision` checks current campaign, round, preview person, active save and replay journal; the call in `main.jsx` additionally checks pending proposal's original saved politics and eligibility snapshots. Those are *code properties*, not results observed through a running UI.
4. Funding is opt-in; the action requires `source: personal`, safe integer amount, remaining ceiling and sufficient funds.
5. The shipped `verify-astra-2.mjs` loads `Fate-London-Roboticist-6.0-Scenario.zip`, creates a fixture personal player, and simulates the review flow. It is not a 6.2 start-form acceptance test.
6. The seven targeted test files visibly contain numerous regression cases (including 31 advisor-route test declarations and 20 simulation test declarations), but not one was executed in this QA environment.

## Open issues, limitations, evidence required from Claude

**Release HOLD.** Do not promote the candidate on this report: ordinary chat-to-reopen evidence, seven targeted suite execution and the verification script execution remain missing, independently of code quality.

Claude should repeat **in this order**: (1) exact A1 in ordinary new 6.2 game with real mock-provider fixture and screenshots or save deltas, (2) A8 mixed contact + no-cost stand and the £80 coat independent-action replay, (3) A6 law/institution bypass attempts through every writer, (4) A5 payment/retry/undo/reopen, (5) A3 long/short election skip and rollback, (6) A4 follower refusal and new consent, (7) A2 cross-campaign/move/expired evidence, (8) A7 fully authorized legislative lifecycle with seats, term and succession. Run both required commands with normal lockfile dependencies, report exit codes and first failures; verify 6.0 reopening.

No credentials, private games, API keys, provider calls, production file changes or merges were involved. **No P0 reproduced**; P0-class security/data scenarios remain largely untested. No screenshots are supplied because no game rendered.
