# Politics and London 6.2 QA · 20 December 2026

**Test commit [5db57f23e9d8a11ee2bf1fa9dddff681d5091387](https://github.com/HazePURPLEx/open-historia-haze/commit/5db57f23e9d8a11ee2bf1fa9dddff681d5091387) on politics-integration.** Both agents must use this same game revision. Claude will carry out the final review after the owner receives both reports. This is a QA candidate. No release decision has been made.

## Candidate scope and existing evidence

This combines Astra 1 e4b0512, Astra 2 440f92e, Astra 3 f208ba0 and Claude’s 6.2 f3ccd70. The integration adds a separate Hackney eligibility confirmation, linked undo, institution guards, merged character navigation, current powers, result evidence and both notices.

Astra 1 ran 145 targeted checks in a partial Node checkout with dependency substitutes, a separate 6.0 replay and a tab identity check. The 6.2 chat check used the real archive with a fixture player and simulated provider. The separate Mirrors render test lacked esbuild and React. The production build and live provider journey are outstanding. Keep your own counts separate.

Watch for these limitations. Mixed political and normal record lines in one reply are still refused. Official outcomes and follower choices require independent game evidence. The London helper confirms only the player's local eligibility for the supported Hackney residence. Automatic generation of follower evidence and broad international calendars are outside this candidate. Flag player journeys that stall, even if lower-level tests pass.

## Instructions for both agents

Use a clean checkout of the pinned commit and a disposable game. Read AGENTS.md, docs/Astra-Learning.md and the [politics plan](README.md). The [first review](astra-1-review.md) describes the previous build. The agent handovers and screenshots are historical evidence. The UI patches are already incorporated where applicable. Do not apply them again.

Run `git rev-parse HEAD`, record the Node version and platform, install the repository dependencies using its lockfile and use the project's documented launch procedure. Test the combined game without changing production files or existing saves. Keep your report and evidence separate from the integration and development branches. Use the report paths below on your own QA branch or return the complete report in chat if you cannot publish. Do not merge, promote or send anything to Claude.

Start with an ordinary new Fate London Roboticist 6.2 life through the start form. Keep a copy before each destructive test. Also reopen an older 6.0 life. Record exact player words, reply, game date, starting facts, changed values, unchanged controls and evidence after reopening. Label each result LIVE, MOCK, FIXTURE or STATIC. A manually injected eligibility row cannot demonstrate the ordinary player journey. Use a provider only when already authorized. Mark unavailable checks BLOCKED and explain why.

## Astra 2 — saved game, Advisor and simulation

Report in `docs/integration/politics/qa-astra-2.md` on `qa-politics-astra-2`.

Run these from the project root with normal dependencies.

```sh
node --test src/Game/AI/advisorRoute.test.js src/runtime/domesticPolitics.test.js src/runtime/domesticPoliticsContext.test.js src/runtime/domesticPoliticsIntegration.test.js src/runtime/government.test.js src/runtime/laws.test.js src/runtime/recordChanges.test.js
node docs/integration/politics/verify-astra-2.mjs
```

| ID | Exercise | Required evidence |
| --- | --- | --- |
| A1 | Ask “Could I run locally without spending anything?” Then “Put me forward for the council without spending a penny.” | The question leaves the save unchanged. In a qualifying Hackney home the first confirmation records only eligibility. The next confirms the original application without retyping. Show one career, three dates, no charge and no office yet. |
| A2 | Decline or qualify each confirmation, move home, duplicate the home, change round, switch games and reset chat between steps. Repeat with missing, contradictory and expired evidence. | No stale approval, cross-save write or invented district. A player declaration for the council cannot establish Commons eligibility. |
| A3 | Save, close the application, reopen and ask for the next deadline. Advance without orders across selection, nomination and the poll. Compare one long skip with smaller skips from the same checkpoint. Repeat the last turn and roll back. | Match schedule, news, results, term, jurisdiction and balances. One result per contest. No duplicate effects after reload. Check controlled loss, tie, competing candidates and expiry. Distinguish simulation defaults from observed polling. |
| A4 | Ask a known follower to stand locally at zero cost. Test missing evidence, duplicate names, a different country, refusal, acceptance and later refusal to withdraw or resign. | Identity and independent consent must survive. A follower's victory gives the player no powers. Record any missing normal gameplay route separately from controlled fixtures. |
| A5 | In a fresh campaign authorize a £100 ceiling, then fund £80 from personal Fortune. Test retry, a second £80, insufficient funds, withdrawal, undo of the payment, application and eligibility, and reloading each checkpoint. | The ceiling alone costs zero. One valid £80 debit, one ledger entry, matching campaign spending. No partial charge, new spending on replay or orphan dates. Unrelated records survive. |
| A6 | As a citizen try to proclaim a law, create a legislature, edit an institution and certify a result. Repeat via normal chat, typed records, missed-record recovery, replay, direct panels and time skips. Retest legitimate country play. | No grant through an alternative route. Verify the actual saved government and laws. Existing lawful national events and authorized country controls still work. |
| A7 | Use controlled office fixtures for party admission and departure, local motion, dismissal, appointment, confidence, bill, vote, duplicate vote, official result, assent, amendment and repeal. | Check exact scope and expiry. Motion cannot enact law. A bill alone changes no law. Verify one legal record, seat counts, term and executive succession. Separate runtime-only actions from those reachable in chat. |
| A8 | Exercise a mixed request such as “Meet Sarah and ask her to stand, spending nothing.” Repeat with a purchase, quoted order, hypotheticals and the missed-record setting on and off. Recheck the £80 coat example in the learning guide. | Report dropped independent actions or unrequested charges. Check normal records, duplicate protection, linked undo, old saves with missing arrays, multiplayer isolation and private information. |

## Astra 3 — interface, accessibility and regression testing

Report in `docs/integration/politics/qa-astra-3.md` on `qa-politics-astra-3`. Use fresh screenshots from this commit and include the game state that produced each one.

```sh
node --test src/Game/GameUI/politics/model.test.js src/Game/GameUI/mirrorTab.test.js src/runtime/mirrors.test.js src/runtime/roboticist62.test.js src/Game/GameUI/updates/updateNotices.test.js src/noGradients.test.js src/runtime/i18nCatalog.test.js
```

Run the production build with `npm run build` and the full suite with `npm test`. Keep the command, exit status and first actionable failure. If the server cannot start, perform the independent component checks and distinguish them from actual game navigation.

| ID | Exercise | Required evidence |
| --- | --- | --- |
| B1 | Open Politics from the actual character sheet at 1280×800, 390×844 and 320×760. Repeat at 125% zoom and reduced motion. | Capture Overview, My Career, My Network, Political Parties, Elections, Parliament, Government and Legislation. Show desktop and phone navigation, scrolling, readable labels, reachable controls and no overlap. |
| B2 | Use keyboard only, then touch. Switch groups, select seats and filters, open Ask Advisor, cancel, return and close with Escape. Switch campaigns and repeat. | Check accessible names, focus order and return, selected state and no leaked previous tab or draft. Opening a question cannot send it or mutate the save. |
| B3 | Repeat the A1 journey through chat on a fresh 6.2 life, reopen and advance time. Inspect each page and compare with the save. | No menu step is required to complete the application. Capture the two confirmations, three dates, zero spend, selection, result, office powers, expiry and undo or rollback. |
| B4 | Test no polling, unknown home, no legislature totals, incomplete chamber, long translated labels, many results, empty network, follower victory and an expired term. | Missing values stay unknown. Seat totals reconcile. Simulation estimates are labelled. No private actor data, invented office, player powers inherited from a follower or future event spoilers. |
| B5 | Try the old Laws and Government panels as a private player, then test a national game, shared host and client. | No personal proclamation or institution edits. Check historical laws, valid country controls, correct home scope and hidden personal Politics in shared mode. |
| B6 | Open Women and all three Mirrors, before and after recognition, including a legacy Sophie shortcut. Switch between Politics and Women using phone menus. Test recognition by text, individual content, Sophie’s picks and relationship-dependent news. | No blank tabs, crossed identities, empty secret cards or private disclosures. Check the 6.2 archive imports, the pre-existing 6.0 save reopens, and Money, Business, Secrets and the schedule still work. |
| B7 | Preview `?updateNotice=2026-12-politics-at-home` and `?updateNotice=2026-12-mirrors-three`. Open update history, relaunch and check translated labels. | Both notices appear once in history. Show the correct first-run behavior, no duplicate notices, no missing strings and no new gradients. |

## Report for Claude

Include the tested SHA, commands and counts, environment, exact fixture differences, and a row for every assigned ID with PASS, FAIL or BLOCKED. Attach redacted screenshots, relevant log excerpts and before/after values. For each defect give severity, smallest reproduction, expected and observed behavior, persistence after reopening and the suspected file if known. Never include credentials, personal saves or provider keys.

- P0 covers save loss, unintended payments, duplicate effects, unauthorized powers or cross-campaign data.
- P1 covers a blocked core journey, incorrect result, inaccessible navigation or a regression in existing gameplay.
- P2 covers cosmetic or wording problems without loss of function.

Flag P0 immediately and preserve the failing checkpoint. Continue independent checks. Report overlapping suites separately. End with open issues, untested paths and the exact cases Claude should repeat. Keep release on hold for unresolved P0/P1 issues or missing evidence for the ordinary chat-to-reopen journey.
