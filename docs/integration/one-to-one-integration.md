# One-to-one integration review

Base `567e2d47b618668f9510f946005098fdd6f649bf`. Prepared for intimacy-integration only. No scenario archive changes or event-quality work.

| Input | Revision |
| --- | --- |
| Live scenes | dce5cd726527777825ea69f2f91947260155c337 |
| Relationships | e58434c2a4d65b3be7b7c59123792143fe79fce7 |
| Continuity | 824133fab49400c44928ecf1a103f01d6824dbd4 |
| QA | a676b1c454a43844f5b21a593b8eb0f38313e9f8 |

## What to try

Use a fresh London Roboticist 5.4.1 game. The start form sets 19 March 1997. The raw world lacks that date before setup. Check Character only if the age gate still blocks a scene. Choose a known adult contact and keep the scene one-to-one.

1. Save a preference for slow pace under Personal life. Compare the in-scene preference and action with another contact. The slow check-in sends the slow setting, even when the screen opened on intense.
2. Set a visible personal mark. Retain a beat that notices it. Meet the same person again and compare an uninformed second person. Covering the mark removes it from current observations. Only explain its meaning to one person.
3. Invite an established undisclosed partner to a public restaurant. Compare with a private venue. Accepting a counteroffer books one meeting. Passing books none. Neither is evidence of an encounter.
4. The engine decides the partner's response before the narrative request. A stopped scene stays stopped. Unambiguous accepted moves can settle on ordinary close. With genuine mutual agreement, use the explicit close action for an otherwise unresolved encounter. A refusal overrides the receipt. Invitations, prose recaps and group-wide activity never supply one-to-one agreement.
5. Reopen and check the next meeting, the next-day message where eligible, and Changes. Undo should roll back the encounter, drive projection, personal record and relationship link together.

## Evidence

179 targeted tests passed, including the 12 tests in tests/intimacy-qa. A guest projection test confirms drive history stays on the host. The QA README describes the original failures before integration. The transaction fixture executes the scene functions from gameplay.js against an in-memory store with a mock provider and a stub for free-text household filing. A forced recap failure retains the accepted record and durable outbox. A second close does nothing. The test checks undo after JSON reload. Campaign changes invalidate streaming and final replies even on a return to the same save. The QA harness uses the live subscription logic and a synthetic library.

The integrated engine tests include the real scenario archive, independent initiative, a month versus daily steps, interruption and reload, a quiet year and no automatic disclosure. Both affairs demo choices and the drive demo ran offline. A disposable Node server imported the archive, created a game and returned its matching active game ID. Separately the React component ran in Chromium with mock store hooks. The desktop panel measured 740 + 300 pixels and the phone panel one 372 pixel column. Both received the expected slow action and participant ID. See [desktop](../screenshots/intimacy-integration/1366.png) and [phone](../screenshots/intimacy-integration/390.png).

Reproduce from the repository root in Bash.

```bash
$(sed 's/ >\/tmp\/finalres//g' /tmp/finaltest)
node scripts/demo/sceneDriveDemo.mjs
node scripts/demo/affairs.mjs join
node scripts/demo/affairs.mjs pass
NODE_OPTIONS=--max-old-space-size=8192 npm run build
```

## Scope for owner review

The build uses a reconstructed checkout from GitHub files. No paid requests, full-suite certification, live provider assessment or end-to-end browser campaign. The earlier 44 full-suite failures reported for the scenes branch were not independently classified here. The new controls include English catalogue entries. Dynamic explanations and every locale remain to be checked.

Free-form Advisor lead-in is deliberately omitted from scene prompts because it had no reliable audience metadata. This trades some conversational context for privacy. The existing relationship and encounter records provide scoped context. Automatic links use the existing per-participant receipt and linkConfirmedMeeting shared with manual confirmation. The separate relationshipUpdate command API remains for verified lifecycle changes. Skip prose alone does not establish witness knowledge. There is no new producer of verified skip evidence in this change. Event quality, promotion and scenario revisions remain deferred.
