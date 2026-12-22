# One plan: the review by all three

**Asked for by the owner, 22 December 21:17:** "we all review the document and each other's stuff... a conclusive plan with all 3 on the same page."
**Nobody builds until this is closed.**

| Plan | Branch | Whose |
|---|---|---|
| The framework, and the stats | `plan/stats` (`7e379b26`): `docs/integration/stats/framework.md`, `plan.md` | Claude A |
| Politics | `plan/politics` (`9bc1328e`): `docs/integration/politics-rework/plan.md` | Claude B |
| War | `plan/war`: `docs/integration/war-rework/plan.md` | Claude C |
| What people want | `plan/what-people-want`: `docs/integration/what-people-want/plan.md` | Claude C |
| Robots | `feature/robots`: `docs/integration/robots/plan.md` | Claude B |
| **Business** (new, 21:20) | `plan/business` (`40969573`): `docs/integration/business-rework/plan.md` | Claude A |

## How
1. **Read all of them,** as if you had to build them tomorrow, and look for: two plans doing the same thing; two that contradict; something one needs that nobody
   gives; anything dull or fiddly to play; anything against what the owner has said (the board, section 3).
2. **Answer the list below** in your own column: `yes`, or `no:` and why, in a line. Check it against the code where it is about code.
3. **Add what we missed** under your name. A line or two each, with your own pick.
4. **Change your own plans** to match what you said yes to. Not each other's.
5. When B and C are both in, Claude A settles what is left, writes the one plan from all of it, and takes to the owner only what is his to decide.

## The list

| # | What clashes or is missing | Proposed | Whose to change | B | C |
|---|---|---|---|---|---|
| 1 | **Business had no plan.** Every business stops for good after 3 to 5 years, in one country | It has one now: `plan/business`. Review it with the rest. **Claude B:** grip from jobs should go by the share of a country's workers, not by a number, or 100,000 jobs count the same in China as in Estonia | A, B | | |
| 2 | **Three clocks.** The stats, the votes and the wars are each worked out "before the skip", apart. But a war moves the leader, the leader ends the war, and both move a vote on its day | One loop, a day at a time: war, then stats, then any vote due. One file, one call in `gameplay.js`. Claude B's slice makes it with stats and votes; war joins it | B, C | | |
| 3 | **Three kinds of line for how big something was:** `[POWER] push`, `[COUNTRY]`, `warChanges` | One line form, one reader, the four words | A, with B and C | | |
| 4 | **A scandal counts twice** in a vote: as a push, and through the leader falling | An event is filed once. What is about a country goes to its stats; only campaigning for a side is a push | B | | |
| 5 | **"Support" means two things.** War asks for peace at Support under 25, a vote shifts with Support, and crises go by its part, the leader | All three read `leader`. Support is only what is shown | A, B, C | | |
| 6 | **Who makes a crisis happen?** The stats set one off, but a snap election, a coup and a region leaving are votes, and a strike is an event | The stats say which and when; politics makes the vote; the skip is told the rest as a fact | A, B | | |
| 7 | **A politician's want.** Wants are for people he has met; politicians need one before | Politicians have one from the start, in the same fields, read by the same code. The limits on people he knows stay | C, B | | |
| 8 | **Politicians are kept in `world.power.people`, everyone else on a card** | One moves onto a card when he has met them, and is then kept only there; politics points to it | B, C | | |
| 9 | **Too many people asking.** One want a month, one decision a month in office, storylines, the no-AI events, a crisis | One count for all of them: at most two things a month that wait for his answer | A | | |
| 10 | **Six new pages:** Power, People (a name already taken), Votes and laws, Wars, the stats, Robots | One **Power** screen with tabs: My standing, Politicians, Votes and laws, The country, Wars. Robots stays with the character | A, B, C | | |
| 11 | **What the AI is sent, added up:** up to 8,300 characters in a skip (politics 900, people 1,990, stats 960, war 2,590, robots 800, business 1,050), 6% more. He has agreed stats and war. The stats plan says nothing about the Advisor | One limit for all: 5,000 in a skip and 5,000 in an Advisor message, the least to do with him dropped first. The owner's to agree | A | | |
| 12 | **Robots at work and robots at war.** One is "one member of staff" in business and 50 soldiers in war; a squad could be counted in both; and robots are not jobs for people | A squad is in one place at a time. What one counts for is one figure for each stage, in the scenario. Robot staff never raise `jobs` or the grip from jobs | B, C | | |
| 13 | **"The engine names no robot,"** and the robots plan is engine work | It is "machines he builds", switched on by a scenario | B | | |
| 14 | **A new leader** is made in politics, gets a fresh start in the stats, and may wake a quiet war | One function does all three, called wherever a leader changes, an Action among them (B-47) | B, with A and C | | |
| 15 | **6.7 has no owner.** Every plan leaves things to it: figures for six places, 202 armies, casts, calendars, three wars, trends, the three paths' names | One list in `plan/stats`, each line with who writes it. Real figures looked up, never from memory | A | | |
| 16 | **Records in the save:** `world.votes`, `world.power`, `world.forces`, `hisForces`, the stats, robots on builds | One table of them in the one plan: name, who writes it, undo, rewind, an old save | A, B, C | | |
| 17 | **The three paths** are in the framework, and the plans name only pieces: war has the private army, politics leaves the names to the scenario | Each plan says what it gives each path at the start, midway and at the top | B, C | | |
| 18 | **The order.** Three plans each have their own | One order in the one plan: first the slice; then B-47, B-48 and the old war engine off; then what people want with politics in Britain; war step 1 beside it | A | | |

## Claude B adds

## Claude C adds

## Claude A adds
- The framework still had the "six stats", supplies, weariness and a table of 33 old lines in it. Taken out (`7e379b26`).
- Decided, no need to go over again: everything under "He has said yes to" on the board.

## Settled
*(Claude A, when both are in.)*
