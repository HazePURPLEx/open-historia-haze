# One-to-one adult gameplay rework

Owner priority for this round. This replaces the nine-system dispatch for this sprint. Use the integrated code at 8d22ad4 and [Fate London Roboticist 5.4.1](../../scenarios/Fate-London-Roboticist-5.4.1-Scenario.zip). Leave that ZIP intact. Ignore original Fate. Keep the player name configurable. No business work or separate dashboards.

## The first playable test

Run the same evening twice with the same adult couple, location, player input and mock provider. Change one fact at a time. Capture the opening, one decision during the scene, the ending, the next morning and a later meeting. The player should be able to tell which save they loaded without opening a ledger.

- At home with an established partner who values time together, the partner can initiate a familiar plan. Change only their current desire or availability and they may choose a different plan, including simply spending time together.
- Replay with a partner in an established undisclosed affair. At a public venue they may propose somewhere private. Move to a private location and that reason for changing plans disappears. Their uninformed partner learns nothing. An agreed open relationship follows its actual terms.
- Let a partner notice a visible personal inscription. Cover it on the next date. That partner remembers it, a new observer does not. Neither knows the private meaning until told.
- Close a mutually agreed encounter. Without visiting Personal Life, the next conversation can recall one specific choice that went well. Stop early instead and the next conversation respects that decision. No fabricated completion.

These are acceptance examples with controlled personalities. No universal script for every partner. A feature passes only if a changed fact affects a real decision, available action, timing, or persistent outcome and the existing scene conveys it. A new tab, prompt paragraph, extra stat or isolated helper alone fails.

## Working agreement

Each worker implements gameplay on their assigned branch. Read AGENTS.md and inspect current call sites. First reproduce the missing behaviour on the baseline. Push one playable change with its test before expanding scope. Preserve all existing features. Commit small checkpoints with exact SHA, an in-game reproduction, observed before/after, tests and remaining gaps. No paid calls, private uploads, resets of other workers or merges to shared branches.

Use consenting adults with known ages. Preserve sceneGate and stop or pause immediately on refusal, withdrawal or an unresolved eligibility check. Desire, relationship status, previous encounters, powers and attraction cannot grant consent. Preserve the protagonist's extraordinary strengths where established. No imposed fatigue, unwanted actions, automatic jealousy, discovery, pregnancy, loyalty loss, scandal or forced dilemma for balance. Keep authored facts and actual player choices authoritative.

## Opus High | Live scenes and sex drive

Branch `intimacy-scenes`. Own `scene.js`, `sceneBars.js`, `sceneOpeners.js`, new drive logic and the existing scene controls in `src/Game/GameUI/scene.jsx`. Own the sceneVariables and sceneBeat portions of `src/Game/AI/gameplay.js` in a separate commit. Leave sceneEnd writes to Integration.

1. **First checkpoint — change the next turn.** In the existing scene, provide contextual choices to let the partner lead, change pace, check in, spend time together or stop. Use an individual preference, the partner's own present motivation and the prior accepted move to choose a response and next action. A partner can initiate, redirect or decline independently. Respect manual player control. Returning to the same choice must not loop the same stock reaction.
2. **Give both adults a sex drive.** Separate long-term libido, current desire, attraction to this person, physical stamina and satisfaction. Read existing heat, stamina, character and power rules first. Define and test how anticipation, the partner's response, satisfaction, stopping and elapsed game time change each person's state. Show the effects through available choices, initiative and the next encounter. Time alone can restore interest without creating an encounter. Give the player control over the baseline if the save is silent. Use the high-drive Roboticist premise in the fixture, without hardcoding a name or giving every scenario the same traits.
3. **Make established strengths matter during play.** Recognise active abilities, appearance, confidence, stamina and mastery before the next response. For a receptive partner, demonstrated skill can improve satisfaction and encourage them to take initiative. Exceptional recovery can preserve readiness. Disabled abilities provide no bonus. Leave physical-detail recognition to Astra 2. Avoid applying the same bonus twice.
4. **Handoff.** Export pure drive projection, accepted-turn update and elapsed-time functions. Include a field map and fixtures. Preview or regenerate without committing. Undoing a move must remove its drive effects. Use the existing sceneBeat request. Do not let a model response overwrite drive or relationship records.

**Show me** a first versus familiar encounter, the same partner with high versus low desire, and the same protagonist with mastery active versus disabled. Report both the visible choice and the engine change. Test repeated input, stop, regenerate, date rollover and resuming mid-scene.

## Astra Medium 1 | Affairs and independent behaviour

Branch `intimacy-affairs`. Own `affairs.js`, `sceneHer.js` for partner context only, `personalLife.js` and new relationship decision logic. Leave withSceneLeft and existing household schema edits to Integration.

1. **First checkpoint — recognise the relationship automatically.** Resolve both adults' current commitments using saved identities and known agreements. Distinguish an existing affair, exclusivity breached by a confirmed encounter, an agreed open relationship, separation and unknown terms. Do not infer exclusivity from marriage alone or treat a missing partner field as proof someone is single. Ambiguous matches stay unresolved. Do not label conversation or an invitation as cheating.
2. **Change behaviour before and during the encounter.** Use discretionOf, herSide, availability, individual motives and recent experience. A discreet partner may choose privacy, change the meeting time or decline a public invitation. A confident partner may initiate. A loyal partner can still have independent aims. Produce different actions and a short reason, without repetitive warnings.
3. **Afterwards and during skips.** Produce a proposed relationship update from accepted facts only. Link an existing affair instead of creating another. Track ongoing, paused, resumed, ended and disclosed separately from who knows. A witnessed event may justify suspicion. Knowledge requires evidence. A partner might send a private follow-up, suggest another meeting or choose space. Suppress duplicate invitations. No invented off-screen encounter. Preserve existing household, parentage and Shadow Ledger links.
4. **Handoff.** Export a per-viewer context reader, a partner decision function and an idempotent relationship update for Integration. Feed the actual herSide path, not a disconnected profile. Provide minimal mock records for the other agents.

**Show me** the same invitation and follow-up for exclusive, open, secret, separated and unknown cases. Test both directions of infidelity, a partner who already knows, two people sharing a name, a changed name, a private versus public venue and 30 quiet days without discovery. Verify the uninformed observer's prompt contains no private fact.

## Astra Medium 2 | Physical recognition, memory and statistics

Branch `intimacy-continuity`. Own `privateContinuity.js`, `personalRecords.js`, `sizeImpact.js`, `sceneLedger.js`, `sexRecords.js` and relevant existing Personal Life controls. Coordinate any scene state fields with Opus through fixtures.

1. **First checkpoint — change what the partner notices.** Use actual clothing, visibility, location, prior knowledge and each adult's own appearance. Support both the protagonist's and partner's marks, tattoos, piercings and inscriptions. Distinguish first sight, later recognition and private meaning. Use privateContext and the existing scene-detail selection. No repeated introduction of a known mark or observation through covered clothing.
2. **Make physical traits individual.** Audit existing sizeImpact, body description and comfort logic, including size and girth where recorded. Let the partner's individual preferences, familiarity, comfort and prior choices influence the next reaction or request to adjust. Avoid invented measurements, universal reactions and duplicate bonuses. Share the resulting cue with Opus.
3. **Eliminate routine manual bookkeeping.** Replace the current dependence on post-scene confirmation for progression when the accepted play already provides clear mutual agreement and a completed encounter. Keep a correction route for genuinely unresolved records. Never treat a model recap, silence, a stat or a previous encounter as evidence of agreement. Record what actually happened once per participant, including a particular preference or choice worth remembering. Separate satisfaction, familiarity, affection and trust. Preserve totals and existing records.
4. **Handoff.** Provide a single idempotent encounter update for the existing closing transaction. No second writer for nights or lifetime totals. Test duplicate close, two scenes on one date, failed recap, restart, refusal, pause, ambiguous identity and undo. Preserve group-scene behaviour without attributing one person's experience to another.

**Show me** two observers with different knowledge of the same mark, a familiar partner remembering an accepted preference, and an automatic outcome that survives reload without a visit to Personal Life. Compare existing counters before and after a retry.

## Integration | Coordinating Astra

Branch `intimacy-integration`. Own shared schemas, save normalisation, sceneEnd, withSceneLeft, Advisor, timeskips, Changes, catalogue, combined notices and tests. Verify each worker's commits independently. Reconcile the narrowly scoped sceneBeat edits from Opus. Preserve the candidate for rollback.

- Use stable campaign, scene, participant and accepted-turn identifiers. Resolve old name-based records only when unique. Persist baseline and dated changes under existing undo coverage or extend it with tests. Never silently reassign a record after a rename or recycled ID.
- Reuse sceneVariables, sceneTonight, herSide, privateContext and barsAhead. Pass only relevant facts and the current decision, with a measured text budget. The existing scene request narrates the result. No new per-turn or per-person model call. Reject stale replies after campaign changes, edits or withdrawal.
- Feed the same accepted outcome to withSceneLeft, the affair update, drive, existing ledgers and next-day memory in one guarded transaction. Respect sceneSnapshotMatches and the durable outbox. A failed recap cannot erase accepted facts. A retry cannot pay a bonus twice. Keep automatic records distinct from player corrections.
- Make the private Advisor recall only authorised facts. Ordinary roleplay cannot file an affair. Respect viewer knowledge in direct chats, group contexts and public recaps. Timeskips advance desire and pending plans only to the actual stop. No automatic encounters without explicit player direction and valid mutual agreement.
- Preserve notices and language strings from all workers. Build, run the real 5.4.1 ZIP on a disposable Node campaign and test desktop and phone. Capture a redacted comparison of the live scene, not a mock ledger screen. No real saves in the repository.

## Release checks and order

1. First working session. Each worker delivers checkpoint one. Push the smallest working commit, then carry on. Integration checks the actual actions in the existing scene before accepting further polish.
2. Second checkpoint. Combine sex drive, relationship decisions and physical recognition. Use the same input and fixed mock responses to prove the engine makes the difference. Test active versus disabled powers and an unrelated scenario.
3. Persistence. Compare continuous 30 days against 30 one-day steps, with an interruption on day three, save and reload, replay and whole-turn undo. Compare records and private knowledge. Test a quiet year, no provider and a failed reply. Measure engine time and prompt size against 8d22ad4.
4. Acceptance. Report a separate result for opening, next choice, partner initiative, automatic closing records, next-day behaviour, affair privacy and later meetings. Mark untested live AI quality explicitly. No promotion to rework-candidate or space-layer until owner review. Only then revise the Roboticist scenario.
