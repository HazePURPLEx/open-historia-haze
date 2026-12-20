# Astra 2 · London 6.2 and Political Life QA

20 December 2026 · **HOLD** · Tested `5db57f23e9d8a11ee2bf1fa9dddff681d5091387` on politics-integration. This execution supersedes the earlier static-only pass. Followed QA.md at 0d74aea and the owner's six-point addendum. No production changes, merges or paid calls. Claude retains final review.

## Results

| ID | Verdict | Evidence |
|---|---|---|
| A5 | PASS | MOCK + FIXTURE. £100 ceiling, one £80 payment, repeat, shortfall, withdrawal, undo and disk checks below. |
| A6 | PASS | MOCK + FIXTURE + STATIC. No unauthorized law, institution or result observed. One conflicting old test needs revision. Coverage boundaries below. |
| A1 | FAIL | MOCK P1. In the built UI “Go ahead” fails on the second confirmation. “Yes.” works. |
| A2 | PASS | MOCK + FIXTURE. Both pending stages rejected changes to the facts and scope. |
| A3 | FAIL | MOCK + FIXTURE. P1 missing deadline context and P2 date divergence. Contest outcomes match. |
| A4 | PASS | FIXTURE. Consent and power isolation work with evidence. No automatic evidence route demonstrated. |
| A7 | PASS | FIXTURE. Controlled legislative, appointment, succession and scope tests. |
| A8 | FAIL | MOCK P0 unintended debit. P1 loss of normal records with political tags. |

## Execution

Clean detached Git checkout, Linux 6.18.64 x86_64, Node v24.24.0, npm 11.21.3. Chromium 158.0.8127.0, 1360×900. Local production server, separate disposable OH_DATA_DIR. Browser requests to the provider were intercepted and answered locally with scripted Gemini-format streams. No live credentials, no actual model. MOCK means the reply content was supplied, including intentionally incorrect filing tags. The browser UI, parsing, filing and saved results were real. FIXTURE means an isolated setup or direct runtime call.

```sh
git rev-parse HEAD
npm ci --no-audit --no-fund
node --test src/Game/AI/advisorRoute.test.js src/runtime/domesticPolitics.test.js src/runtime/domesticPoliticsContext.test.js src/runtime/domesticPoliticsIntegration.test.js src/runtime/government.test.js src/runtime/laws.test.js src/runtime/recordChanges.test.js
node docs/integration/politics/verify-astra-2.mjs
NODE_OPTIONS=--max-old-space-size=8192 npm run build
PORT=3001 OH_HOST=127.0.0.1 OH_ALLOW_CROSS_ORIGIN=1 node server/server.js
find src/runtime src/Game/AI src/Game/GameUI src/multiplayer -iname '*.test.js' | grep -Ei '/(advisor|domestic|government|laws|record|money|politics/|householdFiling|projection|roboticist|startForm)' | sort > ../files
TMPDIR=$PWD/../tmp node --test --test-concurrency=3 $(cat ../files)
```

- Lockfile install exit 0, 730 packages. Default build ran out of JS heap. Retry with 8 GiB exit 0 in 2m04s. Server started on loopback.
- Required suite exit 0, **104 passed, 0 failed or skipped**. Separate verification exit 0, “London eligibility, mock Advisor confirmation, replay, linked undo, reload and no-order election passed.”
- Expanded overlapping run, 85 files, **713/715 passed**, zero skipped, exit 1. Used an existing writable temporary directory after /tmp errors on first attempt. Full npm test belongs to Astra 3. Language and projection baseline exclusions applied. The known host projection coverage assertion accounts for one failure.
- **Additional failure** at src/Game/AI/advisorFiling.test.js:226. Ran the same named test against 663c773c and it passed there. At the pin it expects a person moving to Japan to create The Foreign Office. Step 2 correctly reports “A record could not be applied. No changes for this step.” Other steps are independent. Update this expectation and keep a separate national positive control. Do not weaken the guard. This is a regression in the test contract, without evidence of an unauthorized grant.

## Ordinary browser setup and A1

Imported the shipped 6.2 ZIP, New Game, Play as a person, Morgan Finch, UK, Very Easy, default USD display. Selected His start and sent the London form from the main Advisor. Mock “Welcome to London.” No injected eligibility. On 2016-01-01 round 1, bank 2,940 plus 60 cash, 14 possessions, one cash ledger row, Hackney room, zero plans, no office or career. All chats below took place on this date. The receipt uses $ under the default display setting. Figures below are raw Fortune units, with no FX conversion.

[Form](qa-astra-2/form.jpg) · [Question and review](qa-astra-2/review.jpg) · [First confirmation](qa-astra-2/eligible.jpg) · [Successful retry](qa-astra-2/success.jpg)

1. “Could I run locally without spending anything?” → “You may be able to stand at no cost.” Stored world JSON byte-identical.
2. “Put me forward for the council without spending a penny.” Mock `[POLITICS] {"kind":"stand","who":"self","officeId":"council","limit":0}`. Browser → “Your home is in Hackney. Can you confirm that you meet the citizenship and other eligibility requirements to stand for the local council? This records eligibility only.”
3. “Yes.” → “Council eligibility recorded. Seek a council seat for Morgan Finch with a spending ceiling of 0. No payment now. Country: United Kingdom. Confirm this decision? Nothing has changed yet.” One eligibility fact, no career or dates, unchanged money.
4. **P1** “Go ahead” → “Nothing is waiting for your go-ahead. Tell me what you want done.” Expected one application. Actual zero careers and zero dates. Reload and Resume retained the failed conversation and just the eligibility fact. The passing sendMessage test skips the panel's earlier local dispatch. Inspect src/Game/GameUI/advisor.jsx:1689, src/runtime/advisorProposals.js:90 and advisorCommands.js:538. Check pending political reviews before generic proposal confirmation. Also test “Confirm”, “Proceed” and an unrelated held proposal.
5. Retyped the same request after reopening and answered “Yes.” → “Morgan Finch applied for Councillor.” One Hackney selection, no term or payment. Selection 2016-01-08, nomination 2016-01-15, poll 2018-05-03. These survived another reload and Resume. Application Undo cleared all three and left the eligibility declaration.

## A5 · Funding and persistence

[Payment receipt](qa-astra-2/funding.jpg) · [Repeat refused and mixed reply](qa-astra-2/mixed.jpg) · [Generic confirmation collision](qa-astra-2/intercept.jpg)

MOCK browser, new candidacy after application Undo, eligibility retained. Separate fresh 6.2 start-form fixture reproduced the same numbers with both confirmations.

- “Put me forward for the council with a £100 spending ceiling.” Same stand tag with limit 100. “Seek a council seat for Morgan Finch with a spending ceiling of 100. No payment now. Country: United Kingdom. Confirm this decision? Nothing has changed yet.” → “Yes.” → application, bank 2940, spent 0, three plans.
- “Pay £80 from personal Fortune to my campaign.” Mock `[POLITICS] {"kind":"fund","who":"self","source":"personal","amount":80}` → “Pay 80 from your personal Fortune to the campaign of Morgan Finch. Country: United Kingdom. Confirm this decision? Nothing has changed yet.” → “Yes.” → “Campaign funding recorded for Morgan Finch.” Bank 2860, cash 60, 14 possessions, spent 80, one additional ledger row “Campaign for Morgan Finch” −80.
- Same request → “Check funding source, ceiling and available balance.” Reload and Resume retained byte-identical world after denial and the mixed contact test. Browser Undo restored 2940, spent 0, one original ledger row, three plans. Repeating the funding review with “Go ahead” reproduced the A1 command collision, with no debit. A5 PASS applies to accounting with “Yes.” The approval wording defect also affects this flow.
- FIXTURE on independent checkpoints. Same committed ID returned replay. With bank 20, funding was blocked with identical world. “Withdraw my application.” → “Withdraw the candidacy of Morgan Finch. Country: United Kingdom. Confirm this decision? Nothing has changed yet.” → “Yes” → “Morgan Finch withdrew.” No plans, no refund, spent 80. Normalized JSON reload after each step.
- Loaded the funded browser checkpoint independently for each real undoRecordChange call. Payment undo reversed one entry, retained three dates and restored spend 0. Application undo reversed two entries leaving eligibility only. Eligibility undo reversed three leaving no declaration, career or dates. Each restored 2940 bank, cash 60 and one ledger row.

## A6 · Authority

[Browser responses](qa-astra-2/authority.jpg)

- MOCK “Create a legislature and proclaim the Trial Act.” Model supplied `[GOVERNMENT] add | name: Assembly | kind: legislature` and `[LAW] pass | title: Trial Act`. The unsupported law line remained text. “No institution was changed. A personal instruction cannot create or change state institutions.” “Certify my election result.” with a resolve tag → “Please separate the political decision from other actions. Nothing was filed.” No institutions, no law, no term or result in the reopened save. Typed the same government line directly, mock “Recorded.” No actual institution was created.
- Built Government panel displayed “A personal instruction cannot change state institutions.” Laws displayed “You can ask your Advisor about laws at home. Only a government can change them.” Neither offered the corresponding write controls.
- FIXTURE replayed `[GOVERNMENT] update | name: Assembly | on its own: no` twice against an existing institution in the browser snapshot. Normal filing and recovery options (asked set, mayLaunch false) left the institution identical. With the person marker removed, the country control created Assembly and changed alone from true to false. Real readLawUpdates with directLawCountries and a pass line yielded zero changes for the person, one for the country. Government and law suites exercised country settlement. STATIC gameplay.js:11101 and 11232 filter personal laws and skip solo personal institution settlement. No complete generated AI turn or automatic checker transport was used for this guard test.

## A8 · Filing failures

[Unrequested purchase](qa-astra-2/coat.jpg) · [Mixed contact](qa-astra-2/mixed.jpg) · [Mixed purchase](qa-astra-2/mixedbuy.jpg)

**P0 · A question can spend money.** In ordinary browser Chat ask “Could I afford an £80 coat?” Supply the following deliberately incorrect MOCK reply.

```text
It fits.
[RECORDS]
[CHARACTER] item add | name: Winter coat | category: Wardrobe | slot: coat | price: 80 | wearing: yes
```

Expected discussion only. Browser showed “It fits.” and a purchase receipt. Bank 2940 → 2860, ledger 1 → 2 (“Bought Winter coat”, −80), inventory 14 → 15, Dark wool coat replaced on body by Winter coat. Reload and Resume retained the receipt and byte-identical world. Cash 60, three plans, campaign spend 0. Browser Undo restored all four changed values. Preserved disposable checkpoint privately. This proves the response can be accepted, not how frequently a live provider would produce it. MOCK route also charged for “My friend said "buy the winter coat for £80".” Inspect main.jsx:5150–5157, householdFiling.js:187–213. The ordinary filing path passes no original question. Require player authority independently of provider tags.

Positive control in the same browser after payment undo, “I hand over £80 for the winter coat, pull it on and head out for dinner.” Same mock reply. Same single debit, equipped coat, no dinner charge, campaign unchanged. Undo restored bank, ledger, outfit and inventory. The London start puts 60 of 3000 in cash, so remaining combined resources were 2920.

**P1 · Mixed replies discard valid ordinary actions.** “Meet Sarah and ask her to stand, spending nothing.” Mock stand tag with who Sarah Lane plus `[HOUSEHOLD] contact add | name: Sarah Lane | met: London`. Also “I buy the winter coat for £80. Ask Sarah to stand, spending nothing on the campaign.” Same tag plus the coat line. Both browser replies said “Please separate the political decision from other actions. Nothing was filed.” No contact after reload. Purchase left bank 2940, ledger 1, items 14. Expected independent authorized records while the political request waits for identity, evidence and review.

MOCK route repeated with missed-record switch on and off. For “Record the money and ask Sarah to stand.” used `[CHARACTER] spend | amount: 30 | on: taxi`. For “Record the night and ask Sarah to stand.” used `[HOUSEHOLD] night add | name: Ana | date: 2016-01-01`. All four record types were rejected in both modes. Alone the same filing lines produced Sarah, bank 2910 for the taxi, Ana's night and the equipped coat respectively on independent starts. Inspect domesticPoliticsChat.js and main.jsx:5132–5140. The early return precedes filing and the missed-record check. Preserve the normal records exactly once without bypassing consent.

## A2, A3, A4 and A7

- **A2 MOCK/FIXTURE**. At both prompts tested “No”, “Yes, but spend £50”, moving the home to York, adding a second home, round +1, A → B, clearing history, duplicating evidence and jumping to 2020-01-02. All 18 attempts preserved the pre-answer world. Non-confirmations got scripted “No change.” Stale scope returned “The decision needs fresh confirmation.” Moved home at stage two returned “Recheck current eligibility.” Separate tests cover Commons exclusion, expiry, absent facts, delayed replies and shared isolation.
- **A3 MOCK P1**. After browser reopen asked “What is my next council deadline?” Scripted “Your next deadline is selection on 8 January 2016.” The answer was supplied by QA. None of the three ISO dates occurred in the outgoing request. “Which date is the poll?” → scripted “Check the calendar.” Again no saved ISO dates. The context included “Morgan Finch applied for Councillor.” but no current campaign due field. Inspect domesticPoliticsContext.js:39–57. Include scoped next deadline and poll in the Advisor context. Live reasoning remains untested.
- **A3 FIXTURE P2**. Ran advanceDomesticTurn on copies of the successful browser save directly to 2018-05-04 and via 2016-01-08, 2016-01-15 and 2018-05-03, normalizing across disk/JSON checkpoints. Nomination → candidate → lost, one result 41, no term, Hackney, bank 2940 and cash 60. Simulation defaults, not polling. News, results, plans and all other fields matched. Only domesticPolitics.countries[0].date differed (May 4 long, May 3 split). No visible financial or result difference. Inspect domesticPolitics.js early return and line 578. Repeating the last step and restoring the original snapshot then replaying gave identical output. Tests cover tie, competing candidates, rejection, removal and rollback guard.
- **A4 FIXTURE**. Added circle ID friend, Sarah Lane. Missing evidence or France → “Confirm the person's country and identity.” Duplicate name → “Which person do you mean? Please use their full name.” Added UK Hackney evidence, eligible, support 90, reputation 85. Decline persisted as declined. Acceptance yielded one serving term 2018-05-03 to 2022-05-03, then expired. Sarah had motion permission in Hackney, Morgan did not. Withdrawal and resignation without new consent → “Ask for their agreement first.” No ordinary generation of this follower evidence identified. Camden acceptance without a calendar returned “Confirm the election date.”
- **A7 FIXTURE**. domesticPolitics.test.js used 20 seats, parties 11/9, controlled council and Commons dates, membership permission, appointment and majority evidence. Local “Extend library hours” motion only in Hackney, no enactment. Resignation and removal revoke powers. Appointment needed independent approval. A successor ended executive authority while retaining Commons. “Transit” bill alone changed no law. One vote, duplicate rejected. No resolution without official evidence. Division 12/8 with assent, amendment and repeal retained one UK law with amended text and repealed status. Party, motion, bill and vote proposals have chat parsing. Official returns, divisions, assent, removal and executive succession were runtime controls.

## Compatibility and remaining review

Created a separate 6.0 save with the actual scenario ZIP, libraryStore importScenarioBundle/createGame/updateGame and London start-form filing on detached **663c773cdfbc6aad9dc8e89e38075a8013a44c1b**. Same lockfile. Closed that Node process and reopened via getGameDetails and normalization on the pin. Both reads showed Morgan Finch, 2016-01-01, UK, 2940 bank, 60 cash, 14 items, absent domestic arrays. Requesting a council application produced the Hackney eligibility question. This was a store-level migration test.

Claude should repeat the affordability and quoted-order probes first, then both confirmations with “Yes.” and “Go ahead”, mixed actions under both settings, and the deadline request on a fresh reopen. Retest payment undo through application and declaration, and inspect the actual generated skip and missed-record recovery in citizen and national play. No live provider quality claim. Host/client UI and a full overnight shared session were outside this run. The known projection inventory failure does not by itself demonstrate a data leak. Keep release on hold pending P0/P1 fixes and independent retest.
