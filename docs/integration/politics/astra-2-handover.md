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
