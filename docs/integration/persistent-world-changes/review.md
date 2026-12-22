# Persistent world changes: review, port to the trunk and fixes

**21 December 2026 · Claude (Opus 5.5), asked by the owner · branch `persistent-world-changes-2` · commit in the push message.** Built on trunk `a1a9e95c` (check it with `git ls-remote origin fix-advisor-integration`). The original branch `persistent-world-changes` (`2ea49974`, 19 December) is left as it was.

## For the owner

Time skips in a life-sim game now remember lasting public changes at home, such as a rail line opening and later closing, or an invention of his that his country adopted, and take them into account long after the headline. The Advisor knows them too, and "World changes" lists them. It is ready to merge, and it adds no extra AI requests. Each life-sim skip does send about 450 more characters (roughly 110 tokens), plus up to 1,200 once changes have been recorded. Two things wait on you: whether that cost is fine, and whether the "World changes > rail" search counts as keywording under your rule (it is a list you search, not a game decision).

**Verdict: ready for integration**, once the owner agrees to the cost above. Nothing in it blocks a merge.

## 22 December: the owner said yes (Claude C, `feature/world-changes`)

The owner agreed to the cost. The branch now has trunk `1b7971c2` in it; only `notes.js` conflicted. The search by word (finding 7) is taken out, as he wants no keywording: "World changes" lists the forty newest. Two mock skips of a 6.6 game: the first saves a rail line's opening with its subject and refuses a subject that is not in its headline, and the second is told of the line. The first skip's prompt is 285 characters longer than the trunk's, besides the 165 of the answer format. Not tried with a real model.

**Checked and right by Claude B on `e703ea23`, 22 December 12:38.** Both his small points are settled. The same thing under two subjects ("London rail" opens, "Orbital line" closes) left both standing, so the block now says the newer date is how things stand (58 characters, inside the 1,200). And the Advisor's own messages carry the block too, up to 1,200 characters each once there are changes: the owner said yes to that as well.

## The owner's four questions

1. **Does it improve the game?** Yes, modestly. Today a skip forgets what happened a few skips ago unless the condensed history happens to keep it, so the world drifts back to how it was. This keeps the last word on each public change, per country, and puts it in front of the next skip and the Advisor. For the Roboticist it also remembers which of his inventions his country adopted. How much it helps depends on the model using the new field: it is optional, and nothing here has been tried with DeepSeek or GLM.
2. **Is it bad for time skips?**
   - **No new requests,** and nation games and non-life skips are unchanged.
   - **A life-sim skip sends 450 characters more every time:** 285 of instructions and 165 of answer format. Once changes are recorded it also sends their block, 373 to 1,200 characters (capped, newest first).
   - **The answer-format limits still hold.** The life-sim skip's format is 12,580 characters with every optional part, against a ceiling of 30,400, so nothing is left out.
   - **The risk is in behaviour, not cost.** The block tells the model these changes "take precedence over unchanged history". A wrongly tagged report could keep steering skips until a later report replaces it. The checks keep tags tight (below), so this should be rare.
3. **What needs resolving?** The findings below. All are fixed or answered, apart from the owner's two decisions and a real-model run.
4. **Is it complete?** The code was complete. On the trunk it needed its conflicts resolved, one small bug fixed, its update notice redone, tests for 6.5, and a trim of its fixed cost. All of that is done.

## Findings

| # | Severity | Where | What goes wrong | Done |
|---|---|---|---|---|
| 1 | P1 | the whole branch | Built on `567e2d47`, 210 trunk commits back. It conflicted in the Advisor prompt, the Advisor commands, the life mix instructions, the update notices and the catalog. | Ported as one commit onto trunk `a1a9e95c`. Each conflict was resolved by keeping the trunk's code and adding this change's lines. |
| 2 | P2 | `gameState.js` `normalizeEventEntry` | The tag was checked against the model's raw `life` value, so "Country" with a capital dropped a valid tag, although the event itself is saved as "country". | It now checks the folded kind. Test added. |
| 3 | P2 | `notes.js`, `catalog-en.json` | The update notice was dated 19 December and sat below newer ones, and half of its catalog lines were lost in the conflict. | Rewritten as `2026-12-world-changes`, dated 21 December, at the top. Three lines, catalog updated (two stale strings removed). |
| 4 | P3 | `gameplaySchemas.js` `changeSubject` | Its answer-format note repeated the instruction line: 269 characters on every life-sim skip. | Cut to 165 characters; the instruction still carries the rules. |
| 5 | P3 | `worldChanges.test.js` | Tested only on the old 5.4.1 save. | Added 6.5 tests: home country, the chief's query, the block, an empty search. |
| 6 | P3 | the old write-up | Pointed at the old base and 5.4.1, and at two test failures that no longer happen. | Updated. |
| 7 | Owner | `worldChanges.js` `worldChangesReport` | "World changes > rail" filters the list by the word he types. It searches records he asked to see and decides nothing in the game, so I kept it. If the owner counts it as keywording, removing the "> word" part is one line. | Waiting on the owner. |
| 8 | P3, noted | `main.jsx` | The Advisor reads changes for his home country only, while a skip reads every country his places are in. If he lives abroad, the Advisor will not see changes there. | Left as it is; it matches "at home" in the notice. |

**Checked and fine:**
- **Privacy:** private events, events with an audience, events naming several countries, world roundups and tags not found in the headline all give nothing.
- **Adoptions:** an adopted invention shows the invention and the country, never the inventor's name.
- **Editing:** editing an event keeps its tag. Rewording the headline so the subject is gone drops it from the list, which is the safe way round.
- **Replay and rewind:** the list is worked out from the saved timeline each time, with no second record that a rewind could leave behind. Replays and duplicates give the same answer, and rewinding brings back the earlier state.
- **Reach:** both the skip and the Advisor read the whole timeline, not a recent window, and nothing on the trunk trims old events.
- **No overlap:** nothing on the trunk duplicates this. The condensed history summarises old events but does not track what is still in force.

## What changed (on top of the original commit)
- `src/runtime/gameState.js`: the tag is checked with the folded kind.
- `src/Game/AI/gameplaySchemas.js`: the shorter answer-format note.
- `src/runtime/worldChanges.test.js`: tests for 6.5 and the capitalised kind.
- `src/Game/GameUI/updates/notes.js`, `public/lang/catalog-en.json`: the notice `2026-12-world-changes`.
- `docs/integration/persistent-world-changes.md`: updated; this report.

The original change: `src/runtime/worldChanges.js` (new), its hooks in the event schema, event saving, the skip prompt, the Advisor prompt and the Advisor command, and the life mix instruction line.

## Tests
- `node --test` on worldChanges, both answer-format budget tests, server gameplaySchemas, custom-stat schemas, jumpAnswerShelves, lifeSimTuneUp, lifeSkipSlim, advisorCommands, lifeEvents, i18nCatalog, noGradients and updateNotices: all pass (129 before the fixes; 32 of the schema and budget tests again after the last one).
- Full suite (`npm test`'s command, on `ecc5372e`): 13,744 tests, 13,717 pass, 24 fail, exactly the known 24 (22 language packs, institution translations, the multiplayer projection test). The last fix, the shorter answer-format note, landed while it ran; the 32 schema and budget tests were run again after it and pass.
- AI requests: no new request. Growth measured locally:
  - life mix instructions: 2,566 to 2,851 characters;
  - life-sim answer format: 29,198 to 29,363 characters (folded, with every optional part: 12,580);
  - the block: empty with no recorded change; 373 characters for one change; capped at 1,200.

  The mock-AI request script (`scripts/demo/nativeEvents.sh`) was not run for this change.

## Players see
The update notice `2026-12-world-changes` ("What changed at home"), a plain minor card. Screenshots: [desktop](screens/notice-desktop.png), [phone](screens/notice-phone.png). These were rendered on their own, outside the app, so the font differs. The Advisor's reply to "World changes" is ordinary chat text.

## Open
- **The owner:** agree to the cost (see "Is it bad for time skips?"), and decide on the search (finding 7).
- **Not checked:**
  - a real model tagging reports (DeepSeek V4.1 Flash or GLM);
  - a browser run with a real save;
  - `npx vite build`;
  - an interrupted long skip, and coming home after travel (both named in the original write-up).
