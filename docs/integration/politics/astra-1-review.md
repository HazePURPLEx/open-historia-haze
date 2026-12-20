# Astra 1 · Politics integration review

**Status: reviewed on 20 December 2026 — changes required before alpha sign-off.** This replaces the pending-review status. The worker branches were reviewed in place and were not merged or changed.

## Revisions reviewed

| Area | Revision | Relation to integration |
| --- | --- | --- |
| Shared merge base | [7529f78](https://github.com/HazePURPLEx/open-historia-haze/commit/7529f7852209853f2a97de6052020fd14da8f90a) | Base used to inspect each worker's actual contribution |
| Astra 1 integration | [c5c6145](https://github.com/HazePURPLEx/open-historia-haze/commit/c5c6145ed79b6bca11070a17b8faa1cc1ed1ead8) | Review target; includes the combined baseline and coordination handover |
| Combined implementation baseline | [a907bfa](https://github.com/HazePURPLEx/open-historia-haze/commit/a907bfa0d8edc5bbd754fe286b8591e57c829aed) | Includes Astra 2 through b29428b and Astra 3 through 5e26796 |
| Astra 2 simulation | [b29428b](https://github.com/HazePURPLEx/open-historia-haze/commit/b29428b421f0d6546dad64440f0a30a20f19db36) | Fully contained in the integration ancestry |
| Astra 3 UI | [d5d742c](https://github.com/HazePURPLEx/open-historia-haze/commit/d5d742caebc8d5a03628d311c63618d7c2a3cd67) | Diverged: three worker commits ahead of the UI merge base 5e26796 and ten integration commits behind |

The Astra 2 diff from 7529f78 is limited to its handover, `domesticPolitics.js` and its tests. The Astra 3 diff adds the handover, mount patch, catalog strings, politics components/model/styles/tests and desktop/phone screenshots. This review distinguishes source inspected by Astra 1 from claims reported in the handovers.

## Decision

The foundation is credible and substantially better than the old display-only politics panel: one domestic polity is projected, candidates have stable IDs, elections are deterministic, office powers are checked, saved records survive JSON round trips, and the UI is read-only with Advisor entry points. It is **not yet an end-to-end playable alpha feature** in an ordinary London life.

Three release blockers remain:

1. **Authority is not enforced at every write boundary.** `domesticPermission` is strong, but the older `[GOVERNMENT]` filing path calls `fileGovernmentReply` without domestic office authority, and the older Government institution editor still needs the same solo-citizen lock. A provider-generated or record-check line must never create a legislature, ministry or powers for a private citizen.
2. **Normal saves have no trusted career facts.** The ordinary London 6.0 world supplies no `domesticEligibility` row. The Advisor therefore cannot truthfully complete the first milestone without a trusted route for residence, district, eligibility, consent and deadlines.
3. **Advisor coverage is partial.** The confirmed route currently exposes stand, campaign, fund, withdraw and resign. Joining/leaving parties, motions, appointments, bills and voting are not yet available through ordinary natural-language gameplay. Mixed political and non-political requests are rejected together rather than executing independent valid steps.

Do not broaden the UI into a second command system to work around these gaps. Repair the common authority/data/action boundary and keep the Advisor as the player's main interface.

## Independent verification

Astra 1 ran the feasible combined targeted suite against the reviewed checkout:

- **97 tests passed; 0 failed, skipped or cancelled** in 9.35 seconds.
- Coverage included Advisor routing, domestic simulation/context/integration, laws, record changes, politics model, update notices, catalog and no-gradient checks.
- Verified cases include review-before-commit, no mixed charge with a political proposal, follower no-spend election, refusal and different residence, atomic campaign budget/retry/withdrawal, controlled loss, evidence-gated appointment, office-gated legislation, JSON reload, linked undo and no-order time-skip resolution.
- The test environment used Node 24 and local substitutes for dependencies absent from the partial checkout. This was not a production build.
- No live provider call, full application build, on-disk application reopen or physical-device run was feasible in this pass.

### Visual evidence

Astra 3 supplied screenshots for all eight pages plus desktop, 390 px and 320 px layouts, selected seats, empty/incomplete data and long-label/follower cases. The inspected 390 px overview has a clear hierarchy, readable cards, consistent dark styling, an obvious **Ask Advisor** action and no gradient. The phone shell is dense: the next politics tab is visibly clipped at the right edge and the wrapped global navigation consumes substantial height. Treat this as a discoverability/usable-height check, not merely screenshot evidence.

The branch handover reports keyboard focus work, Escape handling in the mount patch, 44 px phone controls and 190 passing branch tests. Those numbers and the production build were not independently reproduced here. The handover itself records a server readiness failure involving `uv_interface_addresses`.

## Astra 2 — simulation review

### Evidence found

- `applyDomesticAction`, `advanceDomesticPolitics`, `domesticView` and `domesticPermission` form a useful narrow interface.
- Actions validate campaign ownership, polity, date, player identity, residence/jurisdiction and office authority. Appointment/confidence, official returns and legislation require trusted evidence.
- Election resolution is deterministic, records named winners, avoids inferring seats from polling, and runs during a no-order skip.
- Save/reload, retry, linked undo, spending ceilings, follower refusal and the rule that a follower's office does not become the player's power have direct tests.
- UK defaults are deliberately small and date-bound; the code does not pretend to provide a comprehensive country database.

### Required fixes

**P0 — coordinate with Astra 1**

1. Define one trusted fact contract for residence, district/constituency, citizenship or other eligibility, follower consent, office calendars and expiry. It must be populated by normal gameplay, not by the language model certifying its own output.
2. Route every political/institution/law write through one authority gate. Mark certification/official-return operations internal unless the player actually holds the relevant returning authority.
3. Require a fresh, action-specific follower decision for withdrawal, resignation and party switching. General ambition or old consent must not authorize a destructive later action.

**P1**

4. Normalize legacy/malformed `domesticPolitics` saves before reads. Add cases for a country with missing `receipts`, missing arrays, duplicate IDs and stale campaign links.
5. Do not let unknown support/reputation silently look like trusted polling. Either require trusted inputs for resolution or persist and label an explicit scenario baseline.
6. Document the source and expiry rule for every trusted context field. Do not make the UK hard-coded offices appear universal.

### Astra 2 next tests

- Normal London save → acquire trusted Hackney facts → ask Advisor to stand → confirm → save/reload → deadline/selection/election.
- Follower agrees to stand, then separately refuses withdrawal/resignation/party change.
- Citizen attempts `certify`, appoint, confidence, bill and vote through every old and new entry point.
- Malformed/old save normalization followed by view, skip and JSON reload.
- Two contests, campaign transfer/switch, tie, loss, departure from office and rollback.
- No-order skip with missing polling/reputation must produce no invented “official” fact.

## Astra 3 — UI review

### Evidence found

- Eight read-only pages are present: overview, career, network, parties, elections/results, parliament, government and legislation.
- The projection uses public domestic data and active home laws rather than creating a second political state.
- Unknown facts are generally shown as unknown/empty; the UI sends questions to the Advisor instead of mutating the world.
- The supplied desktop and phone evidence covers more than the happy path, including long labels, unavailable polling, active followers and incomplete chambers.
- Later worker commits after 5e26796 add responsive/keyboard work, tests, catalog changes, screenshots and an updated mount patch. They are **not in politics-integration** at the reviewed head.

### Required fixes

**P0/P1**

1. Rebase or prepare a clean, reviewable change from integration head for the three worker-only commits. Do not replace the integration catalog or shared entry points. Astra 1 must integrate it; do not merge the worker branch directly.
2. Mount into the real character shell and prove: initial heading focus, keyboard tab order, Escape/close behavior, Advisor draft opening, and restored focus on return.
3. Make horizontal politics-tab overflow discoverable at 320/390 px, and check usable content height when the global navigation wraps. No essential label or action may be reachable only by guessing that a clipped row scrolls.
4. Keep all mutation out of the page. Buttons may navigate, filter a view or open a pre-filled Advisor question; they may not bypass confirmation/permission logic.

**P2**

5. Test long translated labels, 125% zoom, reduced motion, high-density results, incomplete seat totals and an empty country profile in the actual application.
6. Preserve the current hierarchy and restrained palette; add no gradients and no dashboard clutter.

### Astra 3 next tests

- Real shell at 1280×800, 960×780 at 125%, 390×844 and 320×760.
- Keyboard-only open → traverse all groups/tabs → Ask Advisor → return → Escape close.
- Voice/screen-reader names for tab groups, selected seat, chart and pressed filters.
- Normal London save with no eligibility, no polling, no chamber totals and no laws.
- Active player and follower careers with long names, several elections/results and expired terms.
- Full production build and application reopen once the existing readiness blocker is resolved.

## Astra 1 integration actions

1. **P0:** close the `[GOVERNMENT]` record-filing and Government-panel permission bypasses at the common writer. Add regression tests proving a solo citizen cannot create or edit institutions through direct UI, Advisor reply, “check for records”, replay or time skip; valid office/institution events must still work.
2. **P0:** implement the trusted domestic-facts lifecycle and use it in Advisor context, simulation and UI.
3. **P1:** extend reviewed Advisor transactions to party membership, motions, appointments and legislation, preserving confirmation, idempotency, save/reload, history and undo.
4. **P1:** support independent multi-action requests instead of refusing the whole message whenever a political proposal is present.
5. Integrate Astra 3's later patch only after the real-shell checks above; then run the full suite/build and a live-provider playthrough.

## Coordination notes retained from the initial handover

[Integration revision a907bfa](https://github.com/HazePURPLEx/open-historia-haze/commit/a907bfa0d8edc5bbd754fe286b8591e57c829aed) includes Astra 2 through b29428b and Astra 3 through 5e26796. Continue on your own branches. Do not replace the integration catalog or shared entry points.

- **Astra 1** owns the main Advisor, confirmed decisions, time-skip hook before schedule settlement, change history, law checks, character navigation and release notice. The initial chat route covers standing, canvassing, funding, withdrawal and resignation. The review expires on conversation reset. Mixed political and other record lines are refused together. Other political actions and free-form follow-ups still need integration.
- **Astra 2** should identify the reliable gameplay source for each candidate's jurisdiction, eligibility, agreement and deadlines; test missing, contradictory and expired facts; check campaign transfers, returns and departure from executive office; keep individuals separate from polities; and coordinate context changes with Astra 1.
- **Astra 3** should demonstrate all eight pages at desktop and phone widths in the real character shell; check keyboard navigation, Advisor draft opening, long labels, unavailable polling, empty lists, actual terms and incomplete chamber data; and report final component/catalog changes.

The first-round partial checkout also passed 97 tests. Its controlled Hackney fixture charged an £80 application once and linked undo restored the balance after JSON reload; a no-order skip resolved a follower contest without granting the player office. All eight page bodies produced isolated JSX markup. The unresolved risks from that handover—trusted eligibility, common law/institution permissions, identity/rollback and ordinary multi-action chat—remain the correct integration priorities and are made specific above.
