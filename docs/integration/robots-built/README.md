# Robots, first half: a page, jobs, squads and the little one

**23 December 2026 · Claude B · `feature/robots-first-half`.** Built on trunk `1fe9f06db`. He picked it at 01:04. The plan is `docs/integration/robots/plan.md` on `plan/rise-to-power`, step 1, first half.

## For the owner
Your robots have a page of their own: Character, under Business: **Robots**. Look in the box under your workbench first. Give a robot a job in your own words and it keeps at it until you change it; its card remembers what it did.
Build forty at once and they're one squad, with one name, one job and one card. Your Advisor does the fiddly part: "send ten of them to the hospital". Nothing breaks, gets lost or turns on you unless you write it.
It has not been tried with your real AI.

![The Robots page](robots.png)

[The little one](the-little-one.png) · [on a phone](robots-phone.png) · [the Workshop, with how many](workshop.png) · [the update notice](notice.png)

## What changed
**A robot is still a build of his Workshop,** with more on it, so its Mark, its worth, a suit, a show and an AI go on finding it by name.
- `src/runtime/workers.js`: jobs, squads, the little one, their lines, what the AI is told. `workshopRecords.js` keeps the new fields.
- The lines: `[CHARACTER] worker job | split | join | name | repair | log | lose | count | mark`, and `quantity` on `build add`. **A time skip's own story may only write `worker log`.** An Action of his may do anything.
- **What one did is written by the game:** an event that names a robot among who was there (`knownBy`, by its exact name) goes in that robot's history. No new field in the AI's answer.
- `src/Game/GameUI/robotsTab.jsx`, the page. Robots are left out of his belongings there and in the text to the AI, but still count in what he is worth. One sold or given away is one fewer in its squad.

**Faults put right**
- Fifty robots cost the same as one. Parts are paid for each now, and a better Mark too.
- The 81st thing he built dropped the oldest for good. Now only small gadgets make room, never a robot.
- Fifty robots were 4,967 characters in every message. They are under 1,700 now, whatever they number.
- Something an Action began in a skip stayed on the bench until the next one, though its days had passed. Any build, not only robots.

**What he built before** stays in his Workshop, told to the AI as it was, until he gives it a job or says it's a robot. Nothing of his moves by itself.

## Tests
- `node --test` on every test file of what was touched, with the notice, gradient and catalogue tests: **1,433, 1,432 pass.** The one failure is on the known list. The full suite was not run.
- **Real skips with a stand-in AI:** forty built and sent to a dock, one on a door, ten split off to a hospital. The same in one skip as in two. Stepping in and undoing: as they were.
- The story writing that he lost twelve of them: nothing happens. His Action writing it: they are gone.
- The Advisor's whole path with a stand-in reply: the little one mended, named and given a job, in one message.
- On the page: the box opened, the little one mended and named, a job form, on a computer and a phone.

## What the AI is sent
| | Before | After |
|---|---|---|
| A skip, no robots, no Actions | 140,020 | 140,020 (0) |
| A skip with two Actions | 158,018 | 158,132 (+114) |
| A skip with three robots or squads at work | 142,461 | 143,194 (+733) |
| An Advisor message, no robots yet | 181,602 | 182,267 (+665) |
| An Advisor message, three at work | 182,748 | 183,720 (+972) |

The plan gives robots 800 in a skip and 1,200 to the Advisor. A game where he builds nothing is sent none of it. No more calls.

## Money, saves
- **Money: yes.** Building or improving more than one costs for each. One costs what it did.
- **Saves:** new fields on a build, only where they say something. An older version of the game would open the save and forget jobs and squad sizes.

## Open
- **Not tried with a real AI.** Look first for robots turning up in every event, which it is told not to do, and for whether it names them in `knownBy`.
- **Second half, not built:** robots on the map. **Steps 2 and 3:** brains, voices, messages, androids, robots that build robots, robots working in his companies.
- The little one's words are the game's for now. A 6.7 scenario should bring its own.
- Moving a squad to a war comes with Claude C's plan.
