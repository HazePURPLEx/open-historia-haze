# Relationships and Mirrors | R1–R2
Ready for review. Use London Roboticist 5.4.1, never the original Fate document. [Owner direction](../roboticist-rework.md). Evidence from space-layer 54cfec19. Outcomes below are design fixtures.

## R1 | One crisis, three distinct responses

A supplier loses a robotics shipment intended for a hospital demonstration. The order is late, fault is unknown, and a charity event is tomorrow. Start from identical saves, changing only which Mirror is available. In src/runtime/mirrors.js, fileMirrorsReply records knowledge, return and timing. settleMirrors already handles independent activity. Extend this state. Keep existing Sovereign and route rules.

| Mirror | What she might say | Authorised intervention | Evidence to verify |
| --- | --- | --- | --- |
| Sophie | “Give the hospital the stage. Let them remember who showed up.” | Her public warmth masks fierce private loyalty and calculated self-interest. Arrange a foundation-funded loan unit and a public event through her contacts. | Confirm the foundation, source of funds, available unit, event and loan return obligation. Public trust changes only after an observed outcome. Scrutiny is possible. |
| Valeria | “I need a name, a delivery window and the penalty clause.” | Treats contacts as assignments. Uses a documented supplier relationship to negotiate a replacement and revised terms. Supports the Shadow Architect network. | One amended deadline and written concession if accepted. No cash until received. Record damage to trust if she burns a contact. |
| Seraphina | “Secure the next shipment. Then we can talk about blame.” | A severe, impulsive security specialist. Reassign an available escort and investigate the route. Her Warlord advice may tempt the player into reckless choices. | Deduct service cost, reserve a named team, reduce exposure for that route and show where coverage was lost. No automatic culprit or punishment. |

Before joining, each keeps an independent life and only knows established facts. Advice cannot move resources. After joining, apply only authorised work within scope. When leaving, remove ongoing access, preserve past facts, honour existing obligations and reassign pending work explicitly. Rejoining reuses existing organisations and orders. Two interventions cannot deliver the same missing unit twice.

## R2 | Facts, visibility and consequences

Keep world facts distinct from each character's beliefs. A scene can use a participant's established personality, goals, familiarity, attraction, adult preferences and visible traits. Show differences in dialogue and choices. Exceptional beauty, physique and intimate skill can influence an adult partner's perception and reported satisfaction. Physical compatibility can also lead to hesitation, requests to slow down or refusal. Never infer consent, loyalty, an encounter or a statistic from a trait. Preserve adult eligibility and boundaries, including unknown-age rejection.

**Worked continuity test.** An adult partner has a private affiliation and a name tattoo under a sleeve. At a public meeting, a stranger sees no tattoo. Later the uncovered name prompts a question. The observer knows what they saw, not the meaning, the affair or the group's membership. A familiar confidant can interpret established context. Apply the same observation rule to piercings, clothing, body features and Advisor descriptions. Do not loop through every trait each turn.

- Shadow Architect permits private adult alliances alongside ordinary public lives. Track commitment, secrecy, conflicting priorities and voluntary departure independently. Private parentage, public guardianship and individual beliefs remain distinct. Discovery needs a dated source. Pregnancy, birth and household obligations must settle once, separately from intimate records.
- Warlord supports frequent adult relationships with individual responses, changing availability and consequences. A switch of path preserves history, commitments and personal boundaries. Keep other routes playable.
- Use existing Three Forms, cult, household, Mirror and personal ledgers. Membership does not imply intimacy. A neglected member may leave while remaining a business contact. Track one actual change per authorised source. Private details do not belong in public reports.
- Scene completion, recap delivery and subsequent Advisor discussion are separate operations. A confirmed adult encounter changes supported counters once per trusted scene and participant. Unknown stays unknown. Two real scenes on one date may count twice. A failed recap, repeated reply or hypothetical counts zero additional times.

**Independent test.** Run before return, after return, after departure and after rejoining. Save between scene completion and recap, reload, retry, skip past one scheduled family event and undo. Compare counts, observers' knowledge, money, organisation IDs and household dates. Inspect src/runtime/sceneContinuity.test.js, mirrors.test.js, threeForms.test.js and household.test.js. These validate pieces of current behaviour. The intervention examples are proposals, not live results.
