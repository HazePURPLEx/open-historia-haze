# Domestic politics in single-player life

**Three-agent development brief · 20 December 2026**  
Start with [Astra’s lessons](../../Astra-Learning.md) and [repository instructions](../../../AGENTS.md). This is a development plan. The screenshots show existing screens. The political careers and acceptance scenarios below are targets.

**The player can pursue office or support a follower entirely through the main Advisor.** The simulation decides what happens. The personal screen explains what changed, what power the character actually has and what decision comes next. Never require the player to compile parties, open a panel or repeat an instruction to advance a career.

## 1. First playable milestone

Start a London life in 2016 with a private citizen and an existing follower. Use the campaign’s date and political facts. Names and dates in the examples are test fixtures.

> Ask Sarah if she’d stand for the local council. If she agrees, help her pursue it. Don’t spend any money.

1. Resolve Sarah to an existing person. If there are two plausible Sarahs, ask which. Record the request and spending restriction. Let her accept, decline or defer according to her circumstances.
2. On acceptance, identify the appropriate local office using her residence and the scenario’s eligibility rules. A missing district needs one focused question if it cannot be resolved. Never assume residence alone proves eligibility.
3. Track selection, nomination and the contest as separate milestones. Put meaningful deadlines in the existing schedule. During skips, advance routine work and report exceptions. A candidacy creates no powers.
4. Resolve the contest once on its due date. A win creates a term with a jurisdiction and permitted actions. A loss preserves the relationship, result and any authorised costs. Either way, the player’s personal account stays unchanged here.
5. Ask “What happened to Sarah, and what can she do now?” Verify the answer, her network card, the local office and the reopened save agree. A follower’s office never grants the player that office.
6. Repeat for the player with “I’d like to stand locally myself. Start the application.” Demonstrate one permitted local decision and one blocked national decision. End the term and verify authority expires.

**First review** requires both paths, a win and a loss using controlled fixtures, an Advisor-only recording and a working desktop and phone layout. Broader national careers follow once this works.

## 2. Who owns what

| Agent | Deliverable | Completion evidence |
| --- | --- | --- |
| **Astra 1 · Lead and integration** | Connect main Advisor, time skips, persistence, undo, permissions and shared navigation. Review both other branches. | Complete the milestone from ordinary chat in a combined build. Supply before/after saves, observed outcomes and regression results. |
| **Astra 2 · Simulation** | Domestic rules, career progression, elections, institutions, authority and political read models. | Deterministic fixtures for local and national routes, an appointment route, missing data, win, loss and removal. Prove no duplicate terms or votes. |
| **Astra 3 · Interface** | Personal Politics pages, responsive controls, charts and character cards. | Working pages on the shared interface, desktop and phone screenshots, keyboard checks, populated and empty states. Show a chat action reflected without refresh. |

### Working order

1. **Lead** records the current integration commit and any concurrent work before branching. The code reviewed for this brief was [42038f6](https://github.com/HazePURPLEx/open-historia-haze/commit/42038f6b508fc2e2365f66b5249285e73e6c7d83). Check the live head. Suggested branches are `politics-integration`, `politics-simulation` and `politics-ui` from one agreed base.
2. **All three** agree on a sample world, a shared read model and action results before parallel implementation. Use an existing person, party and polity ID. Test missing data as well as a filled campaign.
3. **Simulation** builds pure operations and fixtures. **Interface** builds isolated components against those fixtures. **Lead** connects real routes and owns shared edits to character navigation, Advisor, save and skip entry points, translations and update notices. Coordinate any overlap with Claude. Leave the Mirrors pages and content alone.
4. Merge simulation first, connect chat and skips, then mount the interface. Remove fixture fallbacks from production. Test the combined revision. Each handover gives commit, files, commands, observed results, known gaps and any decision needed.
5. Follow the repository’s notice and screenshot rules for player-facing changes. Do not call fixture-only screens or mocked replies complete gameplay.

## 3. Read the existing engine before extending it

| Inspect | Reuse and verify |
| --- | --- |
| [Character navigation](../../../src/Game/GameUI/characterTabs.js), [character shell](../../../src/Game/GameUI/character.jsx), [toolbar](../../../src/Game/GameUI/chat.jsx) | Keep the existing header, grouped pages, phone navigation and dock entry points. Both the new pages and old panels must see the same save. |
| [Political actors](../../../src/runtime/politicalActors.js), [actor operations](../../../src/runtime/politicalActorOps.js), [legislature](../../../src/runtime/politicalLegislature.js), [clock](../../../src/runtime/politicalClock.js) | Trace what the current life scenario actually loads and advances. Reuse polity profiles, party identities, legislative checks and dates where applicable. Map unsupported fields before adding any. |
| [Government panel](../../../src/Game/GameUI/government.jsx), [institution rules](../../../src/runtime/government.js), [Advisor filing](../../../src/Game/AI/householdFiling.js) | Existing institutions have a lifecycle, remit and activity history. Trace `withInstitution`, `applyGovernmentOps` and `fileGovernmentReply`. Keep government changes visible in history. An empty list of custom institutions does not prove the country has no government. |
| [Laws panel](../../../src/Game/GameUI/laws.jsx), [law rules](../../../src/runtime/laws.js) | The dock can write laws directly. Trace `withProclaimedLaw`, `withAmendedLaw`, `withRepealedLaw` and skip reconciliation via `readLawUpdates`. Keep proposed bills separate from laws in force. Verify history and undo explicitly for direct law writes. |
| [World state](../../../src/runtime/gameState.js), [change history](../../../src/runtime/recordChanges.js), [Advisor](../../../src/Game/AI/main.jsx) | Check `politicalActors.byPolity`, `world.government` and `world.laws` across normalisation, reload and skip. Test ordinary filing and time skips with **no pending player order**. Do not turn on unrelated national simulation just to run a local election. |

**Critical permission test.** Both older panels use a shared-game lock. A solo citizen still needs an office check. Enforce it at the common write boundary, including direct actions, chat and replay. Offer a petition or draft where appropriate. Distinguish a valid independent government event from a player's attempted decree. Preserve existing national-play and shared-game behaviour outside this mode.

## 4. Simulation contract

- **Country scope.** Simulate the active domestic polity. Resolve physical residence separately from the player identity, particularly in one-person saves. Never file a national law under the character’s display name. If the link is uncertain, explain the gap and hold the write. Preserve old campaigns and inactive countries. After a move, recheck eligibility and keep past terms.
- **Country rules.** Derive available offices from scenario institutions, date, jurisdiction, selection method, eligibility, term and powers. Support elected, appointed and parliamentary leadership routes. Unsupported rules stay unknown. Never invent elections or apply UK rules worldwide.
- **Shared inputs.** Use stable campaign, polity, person, office, contest and action IDs. Include actor, target, date, requested action and spending limit. Resolve follow-up references from current context. A retry uses the original action ID. A genuinely repeated request receives a new one.
- **Shared outputs.** Return outcome, reason, affected IDs, saved changes, next decision and due date. The UI and Advisor read the same career, party, office, results and permission data. Keep unverified estimates distinguishable from confirmed facts.
- **Progression.** Model interest, consent, eligibility, selection, candidacy, result, term and departure. Allow rejection, withdrawal, resignation and defeat. Do not convert loyalty into automatic consent. Keep personal life, employment, relationships and finances intact.
- **Elections.** Use existing rules where available. Store contest inputs and a reproducible result. Account for local support, reputation, campaign work and events. Resolve background seats in aggregate and persist named participants. Never equate polling percentages with seats. One skip over an election and equivalent shorter skips must settle it once.
- **Costs and history.** Use the existing financial ledger and explicit funding source. No automatic personal donations. Validate spending before committing linked actions. A failed application must not silently charge the player. Retry, missed-record checks, reload and undo must not duplicate a payment or resurrect a withdrawn candidacy.
- **Authority.** Check current office, jurisdiction, mandate and required vote or approval at execution. Local office cannot enact national legislation. Party leadership alone does not confer executive office. Revoke powers on departure. Keep distinct records for proposed, passed, amended and repealed measures.

## 5. Visual direction for Astra 3

**Use the recent personal Overview and Mirrors as the design standard.** The older three screens below document functionality to preserve. Avoid copying their standalone windows into the personal view.

### Personal Overview and Mirrors

Match the supplied Overview through the existing [character screen](../../../src/Game/GameUI/characterScreen.jsx). Keep the initials badge, name, age, residence, relationship chips, Fortune and close control. Keep the near-black shell, gold active section and inset selected row, white headings, charcoal cards, fine borders, compact labelled bars and right-aligned values. Use the existing Political influence value. Public approval needs its own evidence and should show “No polling yet” when unknown.

![Recent Mirrors layout with summary and three aligned cards](mirrors.webp)

- Insert **Politics** after Business. Expand only the selected sidebar group. Begin with Overview, My Career and My Network. Add Parties, Elections, Parliament, Government and Legislation as their functions become available. Use local institutional names. Keep unfinished destinations out of the live menu.
- Lead with a wide summary like The three Mirrors. Show country, government, player status and the next meaningful deadline. Use a progress ring only for a real quantity with a known denominator. A date or short sentence is better for uncertain progress.
- Under it, align three cards for My Career, Government and My Network. Give each a clear title, current position, one recent development and one useful bottom action. A new citizen can explore eligible roles. An empty network can invite an existing contact. Avoid duplicate panels of statistics.
- Use the same card rhythm for followers. Show affiliation, office or goal, jurisdiction, next milestone and last activity. A party accent supplements a text label. Keep long biographies and full history in details.
- Use existing spacing and font styles. Start with the reference’s roughly 200 px sidebar and 12–16 px card gaps on desktop. Move to two columns where necessary and one on narrow phones. Preserve the existing phone page selector. Test 1280×800 and 390×844, long names, text zoom, visible focus, keyboard exit, touch targets and reduced motion. No clipped controls, colour-only meanings or horizontal page scroll.

### Legacy political landscape

![Existing government and approximate political support display](landscape.webp)

Retain head of state, head of government, ruling party, support, seats and priorities where available. Keep the estimate label. Offer a compact labelled support bar with accessible numbers and party details. Draw a semicircular chamber only for a known seat allocation. Include vacancies, verify totals and provide a text equivalent. The reference has missing seat data. Never generate a chamber from its approximate support figures.

### Government and institutions

![Government dock showing Institutions and Changes](government.webp)

Keep Institutions and Changes reachable from Government. Separate officeholders from the institutions they serve. Show remit, status, recent actions and who can act. Preserve existing setup and management controls for authorised roles. A citizen can inspect public information or ask the Advisor about a proposed change. Verify a suspended institution stays inactive on a skip.

### Laws and legislation

![Laws dock showing its current title, proclamation control and empty list](laws.webp)

Use separate views for proposals, laws in force and history. Show scope, sponsor when known, current stage and most recent change. Replace an unavailable proclamation action with a relevant permitted action and explain why. The reference shows a character name under Laws. Verify the stored country independently before choosing the display label or target. An empty in-play list means no laws recorded in play.

## 6. Acceptance and later milestones

| Test | Pass condition |
| --- | --- |
| “Could I stand?” versus “Submit my application” | The question changes nothing. The instruction makes one valid application or explains what is missing. |
| “I tell Sarah about my plans over dinner” | Preserve ordinary contact records. No candidacy, payment or invented commitment. |
| Follower refuses or lives elsewhere | Respect refusal and jurisdiction. Never silently move someone into the player’s district. |
| Election during a long skip with no orders | One outcome, consistent calendar, news, seats and tenure. Reopening never rerolls it. |
| Citizen tries to proclaim a law through both routes | Neither route bypasses authority. A legitimate government event can still enact a law. |
| Authorised amendment and repeal | Dock, personal view, history, chat and next skip agree on the same law. No duplicate enactment. |
| Campaign switch while an answer is pending | No write leaks into the other save. Retry, undo and reopen preserve the correct records. |
| Existing save, missing parties, no political ambitions | The life remains playable without setup or a paid AI request. Existing government and law records survive. |
| Regression check | Existing purchases, contact filing, Mirrors navigation, shared-game locks and national play still work. |

**Next milestone** adds party selection, parliamentary seats, appointments and government formation. Demonstrate a second political system using an appointment route before claiming country coverage.

**Following milestone** connects votes, law changes, institution actions and consequences in daily life. Show one law producing a concrete effect through an existing system, then demonstrate amendment, repeal and loss of office. Identify unsupported effects honestly.

**Final handover** includes a short Advisor-only playthrough, labelled desktop and phone images, the actual branch and commit tested, test commands and outcomes, remaining limitations and a list of affected systems. Always separate verified behaviour from planned work.
