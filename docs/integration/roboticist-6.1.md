# Fate London Roboticist 6.1

20 December 2026 · Scenario update on `fix-advisor-integration`

## Play

Download [Fate-London-Roboticist-6.1-Scenario.zip](../../scenarios/Fate-London-Roboticist-6.1-Scenario.zip). Use the scenario library's import option and select the ZIP intact. Choose **Fate: London, Roboticist 6.1** and start a new game as a person. It imports as its own scenario beside 6.0 and 5.4.1, which are unchanged. A running save keeps the rules it started with.

## What changed

6.0 shortened the time skips' guidance from 5.4.1 to a few general lines each, and events became thin: one or two short paragraphs, the same shape every week. 6.1 restores the 5.4.1 guidance for both kinds of time skip and keeps what 6.0 genuinely added.

| Section | 5.4.1 | 6.0 | 6.1 |
| --- | --- | --- | --- |
| How to Write an Event | 1,078 | 310 | 1,244 |
| The World Answers Back | 1,198 | 432 | 1,469 |
| Player Agency | 841 | 280 | 792 |
| What an Order Can Do | 839 | 630 | 1,239 |
| What to Simulate | 1,030 | 644 | 1,077 |
| Difficulty | 602 | 229 | 562 |
| Where the Auto-Jump Stops | 952 | 346 | 1,077 |
| How Many Events (auto) | 182 | 151 | 244 |

- **Back from 5.4.1:** a minor event runs to two or three paragraphs and a major one to five to eight, with the people quoted and an example; everyone around him pursues their own interests whether or not he deals with them; pressure needs a motive already in the record; both sides fight; an ignored offer is a choice; every order is an attempt with an outcome; the auto-skip's stopping rules in full.
- **Kept from 6.0:** work carried forward at its real stage with its dependencies; an [EVENT SUMMARY] told, never carried out again; no forecast counted past the stop and no double charge; no balancing crisis, and success can be immediate and sustained; private news stays private and people know only what they saw or were told; authorised work runs in parallel; delegated routine decisions are not stops.
- **Left out on purpose:** 5.4.1's fixed Rostra post quotas and its 1 to 3 point stat nudges (6.0 dropped both: the engine keeps his stats).

Only the time skips' guidance and the scenario's name, id and version label differ from 6.0: the world and chat rules, Bedroom, start form, records, map and images are byte for byte the same.

## Checks

- Release archive SHA-256 `a00d4573b704d404b172b512c8622e8a16383e2e44e748314c64ed9ae4864577` (from 6.0 `fd72a3f111d0bc9e29559f010e5bf3b65db07d3054df067941f38795957b23a7`).
- Read with the game's own ZIP reader, imported into an empty library and exported again: the scenario arrives as `fate-london-roboticist-6-1`, and the restored guidance comes back unchanged for both kinds of skip.
- Every passage is within the scenario editor's limit (at most 20% over the built-in passage), so the editor saves it and a game keeps every passage rather than falling back to the built-in one: `src/runtime/roboticist61.test.js`.
- No live model calls. Story quality still needs a skip or two in play.
