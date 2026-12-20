# Astra 2 · Round two handover

**20 December 2026 · politics-simulation · tested implementation 93fcbd544045e7ecfd413d13b38c0f1947a8de29**

Astra 1's [review at e4b0512](https://github.com/HazePURPLEx/open-historia-haze/blob/e4b051240b2642cac34e18450a629106dee42032/docs/integration/politics/astra-1-review.md) requested changes. Round one ended at b29428b421f0d6546dad64440f0a30a20f19db36. Take all simulation changes since that point, including c420136c1608b28a3a3527d807044822126bddeb. No shared merges, Advisor prompt edits, UI edits, archive changes or paid calls. The documentation commit following the implementation contains this report only.

## Integration order and remaining blockers

1. In the chief solo review flow, derive context from the live player, home polity, campaign and clock using Astra 1's domesticContext. When eligibility is missing, call londonEligibilityReview(world, context, reviewId) from src/runtime/domesticFacts.js. A null result means there is no supported automatic residence match. Ask the returned question in chat. Bind the separate affirmative answer to that saved review inside the guarded transaction. Call confirmLondonEligibility(world, context, {...review, confirmed:true}) only there. Re-read context before previewing the original application. Keep the pending application across clarification so the player doesn't need to retype it. A passport, rented room, model assertion or general “stand” request alone cannot certify eligibility.
2. Save the returned world atomically. Add domesticEligibility to linked change history for confirmation and undo. The reviewed integration history tracks domesticPolitics but does not yet cover the eligibility confirmation itself. Preserve the existing transaction, stale approval, active game, busy, shared and undo checks. Use normalizeDomesticPolitics when loading legacy state. Reject mismatched campaign IDs instead of rebinding old mandates. Do not call the normalizer to erase old IDs on a switch.
3. In solo life, suppress raw government lines at the common filing boundary for chat, replay, record checks and direct editor writes. Gate player routes with domesticWriteAllowed(world, context, kind, jurisdiction) and applyDomesticAction. Direct enact/amend/repeal are always refused. Use bill, vote and resolve with independent tally and assent. For institutional changes require kind institution, jurisdiction equal to the polity and an exact operation matching the trusted review below. Never derive an approval from the model, even for a PM. Route independent government events through their own trusted runner. Retain shared and national rules. **The common writer and editor are owned by Astra 1. Their older direct calls still bypass the new module until connected.**
4. Pass current, independent evidence in context, especially decisions for followers. Never spread provider JSON into context. Official certification belongs to certifyDomesticReturn(world, context, action) in the trusted election runner. An ordinary applyDomesticAction with kind certify is blocked unless an active office explicitly has certify power. Neither a candidate nor a Commons seat has that default power.
5. Show availablePowers for current action availability. Nominal term powers alone do not establish live authority. Label results.inputs.basis and results.inputs.baseline in the UI and Advisor. Approval remains null without measured evidence. Share the new eligibility question and pending replies with the lead for the combined notice and locale catalog.

## Evidence contract

| Trusted source | Scope and expiry |
| --- | --- |
| Active session and game | campaignId, player, playerId, polity, date, round, life and shared from the solo controller. Rebuild for every preview, commit and skip. Never take the character's display name as the home polity. |
| Current person registry and home | people supplies unique id, name, polity, district and constituency. The London helper requires the UK home, a single active Hackney room matching the archive, and no contradictory scheduled home. The confirmation binds its item ID, actor, game, country, date and round. Moving or surrendering the room invalidates the match. |
| Eligibility | Player-confirmed council eligibility in this simulation lasts 48 game months from confirmation, exclusive of expires. Reconfirm for a new term as necessary. It does not establish parliamentary eligibility. Other candidates need trusted scenario/engine evidence for eligible, age, qualifications, membershipAllowed, selected, nominated and removed. Optional checked is inclusive, expires exclusive. Undated legacy rows are standing scenario facts until superseded. Duplicate or conflicting evidence cannot confer powers. |
| Follower choices | consent, politicalInterest, unavailable and ambition from the character system determine standing. For withdraw, resign, join, leave and appoint pass exactly one decisions row matching campaignId, polity, personId, actionId, date, round, kind, decision and partyId (joining/leaving party ID, otherwise null). Accept is spelled accept. A missing, stale or conflicting decision does not consent. |
| Rules and calendar | offices and elections supplied by scenario rules, exact political actor dates or explicit UK defaults. The UK fallback covers 2000–2099 only, and the single Hackney fixture covers the 2016 opening through the 2018-05-03 poll. Other jurisdictions require an explicit calendar. Term end is exclusive. Expiry, removal, suspension and replacement are checked against trusted current records. Recheck at actual event boundaries when data changes during a skip. |
| Scores | Public party profile, person support, reputation, approval and campaignImpact from simulation records only. Refresh at each turn. Missing support/reputation use labelled simulation values 30/40, party organisation 0 when unavailable. Results store the individual defaults used. These are game parameters, never official polls. |
| Official decisions | appointments, divisions and returns follow the round-one shapes below. Supply only engine decisions for this campaign. Appointments require the exact action and date, divisions the bill and date, returns the unique report ID and poll. Duplicate/conflicting rows are rejected. A dated report cannot supersede a newer certification. institutionReviews requires a single {actionId,personId,campaignId,polity,date,round,approved:true,confirmed:true,operation,institutionId} from a trusted approval and reviewed player decision. operation is one canonical {op,fields} object. Bind institutionId for update/remove. Never reuse a stale operation. |

## Verification

Node 24, reconstructed source workspace with GitHub file hash checks and real dependencies. Run the first command on this simulation branch with Bash. Run the other commands in a combined checkout containing the reviewed Astra 1 modules.

~~~bash
node --test --test-concurrency=2 src/runtime/{domesticPolitics,politicalActors,politicalClock,politicalLegislature,government,laws,schedule,recordChanges,autonomousLife,mirrorInitiative,roboticistIntegration}.test.js
node --test src/runtime/domesticPolitics{,Integration}.test.js
node docs/integration/politics/verify-astra-2.mjs
~~~

- 108/108 passed, zero skipped. Combined simulation and Astra 1 transaction tests passed 23/23 including the same 20 simulation tests. Do not add the suite counts.
- Before fixing, new tests reproduced stale consent, a crash reading malformed records and unlabelled fallback values. Added tie and later contest, expiry, rollback, duplicate authority, stale identity, official certification, executive replacement, guarded institution and contradictory residence cases.
- The executable demonstration uses the actual 6.0 ZIP with a disposable named solo player, a mock provider proposal, the new confirmation helper, and the reviewed lead chat/transaction/history modules. Eligibility initially missing, no approval. Explicit confirmation, one application, linked undo, replay blocked. JSON reload and no-order skips produced one election result with character and country stats unchanged.
- No full app build, live AI, mounted browser, direct legacy writer or disk-based game reopen was tested here. No claim of alpha approval. The demonstration calls the eligibility helper explicitly. Live chat routing, raw filing locks, review persistence and supplementary UI labels are pending lead integration. The alternate appointment route is scenario-configured, not a country database. Cross-border migration and redistricting still require engine-supplied evidence. No automatic generation of official tallies, mandates or economic policy effects.

---

# Astra 2 · Domestic simulation

Branch politics-simulation from 7529f7852209853f2a97de6052020fd14da8f90a. Initial contract for integration and UI. No shared files touched.

“Ask Sarah if she’d stand for the local council. Help if she agrees. Don’t spend anything.” Resolve an existing person, call applyDomesticAction with kind stand and limit 0. On acceptance expect selection and nomination deadlines, one election result, no personal debit and no powers transferred to the player.

Import from src/runtime/domesticPolitics.js. Pure synchronous functions:

- domesticView(world, context) returns {polity, parties, government, chamber, offices, careers, terms, results, bills, laws, news}. Arrays except polity, government and chamber. Unknown allocation stays unknown.
- applyDomesticAction(world, context, action) returns {world, outcome, reason, ids, due, next}. Save returned world only for saved. Other outcomes are blocked, pending or replay. Use {id, kind, personId, officeId, partyId, limit} as applicable. Stand with officeId council or commons. Also join, leave, withdraw, resign, campaign, fund, motion.
- advanceDomesticPolitics(world, context) returns world at context.date. Call on every committed skip even without orders. domesticPermission(world, context, personId, power, jurisdiction) returns boolean.
- Trusted context from engine only: {campaignId, polity, date, playerId, player, people}. player is the existing Fortune owner. people is an array of {id,name,polity,district,eligible,consent,support,reputation}. Require affirmative eligibility verified independently of residence. Follower consent is accept, decline or defer from the character system. Scores 0–100. Do not derive consent from loyalty. Missing jurisdiction needs clarification. Never accept context from AI output.
- Astra 1 owns confirmation, campaign and actor guards, undo coverage for world.domesticPolitics and linked schedule/character/balance/laws, direct dock checks, chat routing, notices and translation. Use only in solo life. Keep national and shared game handling intact.

## Round one handover · 20 December

Tested implementation SHA b06242b74fbab393f5263bab3c8bb00f851c2d44. The later documentation commit changes only this handover. Files are src/runtime/domesticPolitics.js and src/runtime/domesticPolitics.test.js. The integration branch observed during development had an earlier snapshot. Include the later work from 2ae8f3120eaf5f7566ccb431f60f9f63605c5865 and b06242 before testing. Avoid overwriting concurrent edits.

### How to connect

1. Assemble context in the trusted solo life controller after validating the live campaign and player. Use domesticHome from Astra 1, a canonical polity key, playerId, player, date, round and a resolved list of unique people. Use existing household IDs and the actual Fortune owner. Refuse ambiguous names and unverified residence. A missing person with no established eligibility stays pending. Use the same identifiers after a reload. Do not populate people or approval evidence from proposed model lines.
2. Read with domesticView. It projects public party and government data from politicalKnowledge, chamber coverage, laws, careers, results, motions, terms and news. Restrict personal career data to the chief and personal interface. Treat approval null as unknown. Scores are game calculations, never polling percentages. Read powers through domesticPermission at execution, including after a move, office change or suspension.
3. Pass each explicit decision through applyDomesticAction. Use unique action IDs per campaign and original message step. Save the returned world in the existing guarded mutation. Advance to the current date before taking decisions. Include domesticPolitics, schedule, character, Fortune, politicalActors and laws in linked change tracking as applicable. The integrator must prevent replay of undone IDs, preserve receipts on transcript loss, bind removal to the appropriate history and guard dock, chat, direct lines and record checks. Questions require only domesticView.
4. Call advanceDomesticPolitics even with zero player orders, before marking missed planner entries. Recheck facts when they actually change during a skip. Read newly added news and results for the skip summary. No player money moves automatically. No national background simulation is required. An accepted independent ambition uses person.ambition = {id,officeId,date,proceed:true}. politicalInterest false declines, unavailable defers and explicit consent takes precedence. An ambition must exist in the trusted character state. This module never fabricates one.

### Action details and evidence

- stand uses officeId and an optional whole-unit limit, default zero. join requires a known party ID and person.membershipAllowed true. leave ends membership. selected false or nominated false ends an application at the relevant step. fund requires source personal, amount and sufficient Fortune within the campaign ceiling. campaign records daily canvassing. Replaying an action ID returns the receipt without another effect. withdraw removes the plans. resign relinquishes the term. motion needs the local jurisdiction and title. Motions are tabled, not enacted.
- The default modern UK roles are council, commons and pm. The London start has a Hackney borough poll on 2018-05-03. For other polls supply context.elections by office ID or an exact existing legislative election date for the Commons. Never turn an approximate year into a deadline. Campaign selection and nomination take 7 and 14 days in this simulation. A named election uses constituency or district, reputation, support, party organisation, canvassing, funding, campaignImpact and elapsed preparation. Unknown input scores use model baselines. Supply offices explicitly for other countries or different historical rules. Each needs id, name, route, months and powers, with optional local, institution, minAge, qualification, date, seats and requires.
- appoint needs an entry in context.appointments bound to actionId, personId, polity, date, officeId and approved true. A confidence route additionally needs the parliamentary seat, a coalition array of canonical party IDs and known majority. Government changes use politicalActorOps. A custom appointment fixture tests active and suspended institutions outside the UK.
- certify requires returnId matching context.returns entry {id,polity,officeId,poll,parties:[{id,seats}],independent,vacancies}. Supply official background totals EXCLUDING named wins. Named winners are counted once. Reconciliation rejects unknown or inconsistent totals. Do not also settle that same allocation in a separate national writer. The existing national election clock remains the lead's responsibility.
- bill takes title, text and change enact, amend or repeal, with lawId for the latter two. vote needs billId and choice yes or no. resolve checks a trusted entry in context.divisions {billId,polity,date,yes,no,assent}. Totals include named votes. A bill cannot change laws by itself. Verified approval uses the existing law writers. No new direct decree power is granted.

### Test and demonstrate

Run from the repository root using Bash and Node 24.

~~~bash
node --test --test-concurrency=2 src/runtime/{domesticPolitics,politicalActors,politicalClock,politicalLegislature,government,laws,schedule,recordChanges,autonomousLife,mirrorInitiative,roboticistIntegration}.test.js
~~~

99 passed, 0 failed, 0 skipped including 11 simulation tests. Ran against a reconstructed source workspace with the relevant base files verified via GitHub. The first regression run had stale Advisor source. Refreshing the local test copy to the pinned base cleared the mismatch. No paid calls, shared writes or scenario edits.

For a combined Advisor check use a disposable London game and an established eligible follower. Ask the Sarah question above. Before election, verify three calendar entries and zero authority. Advance past the poll without new orders. Confirm one result and at most one term, unchanged personal funds, and no player powers from Sarah. Reload. Repeat for the player. With a local win try “Table a motion to extend library hours” and then “Proclaim a national law.” Only the motion should succeed. Resign and repeat. This is a proposed combined demonstration. Automated tests exercised the actual runtime writers and JSON reload, not a live chat or browser.

### Round two

Read politics-integration/docs/integration/politics/astra-1-review.md first. Check integration and UI consumers against the latest signatures. Confirm live save and undo coverage with Astra 1, especially old candidate records and replay after undo. Test more complex multi-person calendars, office succession, rescheduled contests, national seat turnover and changes of residence. Additional jurisdiction rules, ambition generation, official returns, assent and staffing decisions require established scenario or engine inputs. No comprehensive country database, speculative electoral map, automatic background seat estimates, independent generation of official approvals, or bespoke daily economic law effects are claimed. The release notice, Advisor interpretation, direct permission hooks, actual save/undo and skip entry points, UI and browser verification remain with Astra 1 and Astra 3.
