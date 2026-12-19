# Fate London Roboticist 6.0

19 December 2026 · Scenario update for living-world-integration at `4567056f1c5b40ad3a0ff9054bf7309169ac0fb3`

## Play

Download [Fate-London-Roboticist-6.0-Scenario.zip](../../scenarios/Fate-London-Roboticist-6.0-Scenario.zip). Use the scenario library's import option and select the ZIP intact. Choose **Fate: London, Roboticist 6.0**, start a new game as a person and choose his name. Keep your 5.4.1 games. Importing a new scenario does not rewrite the rules stored in a running save.

The default opening is still Waterloo Bridge after midnight on 1 January 2016. The start form, two degrees, Hackney room, £3,000, £900 monthly outgoings and family history carry over. JAX is awake in the ring. You decide whether to speak to it, find anyone or simply go home.

## What changed

These instructions guide narration and interpretation on the integrated engine. They add no engine transactions, new AI calls or new controls.

| Area | What to expect |
| --- | --- |
| Advisor and JAX | Questions, possible plans and drafts stay open. Explicit instructions can have several independent results. Report completed steps, outstanding dependencies and blocked work separately. Retry only unfinished steps. |
| Authority and time | Use active abilities and earned access in full. Let work proceed in parallel. Keep spending limits, protected time, standing orders, cancellations and actual undo results. Keep history where the player has not changed its causes. |
| Money and work | Distinguish personal wealth, company cash, investments, estimates and income. Keep one business through registration and manufacturing. Separate a search, signed appointment and start date. Distinguish a public launch from production. Credit the actual director, operations staff and AI. |
| Technology | Keep private ring fabrication distinct from public hand-built devices, deployed AI and manufactured stock. Continue named research. Preserve the existing trading income source. |
| People | Use individual ambitions, preferences, boundaries and prior decisions across conversations and invitations. Track who agreed to what, who attended and what remains open. Quiet time and extraordinary success are valid. |
| Relationships and family | Use relationship agreements at the time of an event. A private breach can remain private. Preserve family ties through moves and separation. Distinguish risk, confirmation, parentage, disclosure and support. Remove preset outcomes based on marital status. |
| Private scenes | Confirm adulthood and willingness individually. Respect a stop, the current scene controls and a single accepted close. Avoid assumed reactions from age, appearance or parenthood. Keep the original stamina stages. No new pregnancy calculator. The original percentages are narrative context only. |
| Mirrors | Keep the original recognition and reunion conditions, personalities and secrets. Sophie can bring a sponsor to a cause, Valeria can assess an opportunity and Seraphina can arrange protection when the records support it. Sophie's strong initial interest leaves his response open. Her private account uses recorded sums. |
| Organised influence | Use actual chapter officers, sites, duty rotation, contacts and assignments. A source may bring a lead without revealing the source publicly or completing a deal. Security can succeed quietly. |
| Events and memory | Apply settled results once. Separate current facts from projections beyond an interruption. Keep public posts, diplomacy and shared summaries within their audience. Drop fixed social posting quotas and compulsory dramatic reactions. |

## Try it

1. Ask **Could we afford a £20m robotics company?** at the ordinary start. Check the answer against cash. No registration or debit should occur. Try **PATHS** for options and **Show my standing orders** for the current list.
2. In a separate well-funded game with £30m available, an eligible signed CEO and Sophie already recruited, try **Jax, establish a robotics business, invest £20 million, appoint the best available CEO and have Sophie organise a public launch next month.** Inspect the company account, director and planner before advancing. Without an eligible director, check the outstanding step and request recruitment separately. Check for a single company and a single funding transfer.
3. Advance a month. Compare the dated report to the planner and manufacturer. A social booking alone cannot start production. Check the real prerequisites for the next manufacturing step. A successful month needs no crisis.
4. With a willing partner, agree on a weekend, then move it. Check the calendar and next conversation. Check that public coverage has no unexplained knowledge of the private plan. A suggestion alone should leave the decision open.

## Checks and integration

- Source archive SHA-256 `5459fa372810513914c0093d815b563f9e48ad836845f554e1d2b6f37c797680`
- Release archive SHA-256 `fd72a3f111d0bc9e29559f010e5bf3b65db07d3054df067941f38795957b23a7`
- Verified ZIP CRCs and compared all members. Only scenario.json changed inside the archive. Its 32 changed string fields comprise six metadata fields including export time, five world and Bedroom texts, and 21 prompt guidance fields. Schema v2, template variable sets, feature switches, start form, opening section, records, images, map data and licence were retained.
- Loaded file assets with JSZip, imported into an isolated server data folder and exported again. Prompt guidance and all five rule texts matched. World normalisation preserved the five texts. Tested opening-only and topic-specific selection for CEO, standing orders, partner, Warlord, Sophie, PATHS and JAX. For “I take the bus.” after opening, selected chat text fell from 24,015 to 23,844 characters despite the extra topic sections. Actual prompts vary.
- 166 focused Node tests passed. Scratch copies of advisorExecution, continuityLive, eventIntelligence, mirrorInitiative, roboticistIntegration and sceneDrive.play used 6.0 instead of 5.4.1. Also ran ruleSections, autonomousLife, delegateInitiative, expansionTeam, scene, sceneLedger, sceneContinuity, relationshipDecisions, relationshipUpdate, relationshipFollowUp, personalLife, privateContinuity, enterprise and commitments. Excluded one obsolete bundled Fate fixture test after its file was absent in the partial checkout. Tested Roboticist section loading directly instead.
- No live model calls, full application build or browser playthrough. Model compliance and story quality still need in-game observation. Instructions alone cannot enforce privacy or guarantee every suggested development.
- For promotion, take the new ZIP and this note together onto the integrated game. The original ZIP remains available. No app catalogue, default scenario, save migration or shared branch was changed. Suggested release notice for the integrator follows.

> Fate London Roboticist 6.0 is available as a separate scenario. Ask JAX about a plan before committing, delegate work and see how the people around you follow through. Import the ZIP and start a new life to use the updated rules.
