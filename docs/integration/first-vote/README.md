# Votes: Britain and 23 June, then the Mayor of London (piece 1)

**22 December 2026 · Claude B · `feature/first-vote`.** Built on trunk `d37a545f`. The plan is `docs/integration/THE-PLAN.md` on `plan/rise-to-power`.

## For the owner
Two votes are real now: the Mayor of London on 5 May 2016 and the EU referendum on 23 June. Leave them alone and they go as they really did. Do something for a side, in the chat or as an
Action, and it moves. Time stops on the day and you see the result. If Remain wins, Cameron stays and Theresa May never takes over. It works in the game you're playing, for any vote still to come.
It has not been tried with your real AI.

![The Timeline four weeks before the referendum](timeline-computer.png)

Every skip that would pass the day lands on it: [the skip buttons](skips-land-on-the-day.png). On [a phone](timeline-phone.png). The [update notice](notice.png).

## What changed
**Shared pieces, for everybody's next work**
- **The loop:** `src/runtime/countryDays.js` `runDays(world, { from, to, beats, given })`. A system joins with a step of its own in `STEPS`: `(state, today) => state`. It runs before the story for the facts,
  in the skip's finish for the result's event, and as the turn is saved, all three the same. `given.told` holds results already told as facts; they stay unless a line of his Action names that vote.
- **The line reader:** `src/runtime/powerLines.js` `readPowerLine`, named parts, `[PUSH]` and `[COUNTRY]`, or `push |` and `country |` in a skip. A new kind of line is a row in `FORMS`.
- **A country renamed or taken:** `server/polityChanged.js`, one part a system. Called by `renamePolityInWorld` and `dissolvePolity`. A country founded out of another is not wired: nothing needs it yet.

**The votes**
- `src/runtime/votes.js`: the calendar for 6.6, the sums, the settling, what the AI is told, the card. Each vote is known by the scenario's own event for it, so a scenario without that event has none.
- `src/runtime/countrySums.js`: Britain's Support and Stability, until the stats take them over. Stability counts from where Support **began**, so what lasts reaches it.
- The scenario's events follow the result (`beatsAfterVotes`), and May is put into the record when her event happens (`withVoteOffices`), only from Cameron. Before, the news said she was Prime Minister
  and the record said Cameron.
- `simulateTimelineJump` ends on the day of a vote (`daysToVote`), and the panel shows the same date (`daysBefore`).
- `rewind.js`: going back now takes votes, the country's numbers and laws with it.
- `voteCard.jsx`, on the Timeline until the Power screen comes.

## Tests
- `node --test` on the 45 test files of what was touched, the new `votes`, `countrySums` and `powerLines` tests, and the notice, gradient and catalogue tests: **548, 547 pass.** The one failure is on the known list
  ("every key of the world the game's code reads…") and names the same six keys as on the trunk. The full suite was not run.
- **Real skips with a stand-in AI,** beside the trunk over the same days: pay, bills, the company's bank (to the penny) and a running research project are the same. Only the votes, Britain's Stability, two events and the
  Prime Minister differ.
- **A trunk save of 20 February 2016 opened with this code** and played to 5 May: the same as a game begun with it.
- A skip in two parts that broke on the second and was retried: the same as one that did not. Undo: back as it was. Stepping in after the fifth event: the Mayor's vote is still to come, and what he had done by then is kept.
- The Advisor's whole path with a stand-in reply: the line is counted, taken out of the reply, and held when he only asked. One call each. Gone back to before it: the vote and Britain are as they were.
- One long skip and the same days in short ones give the same votes and numbers.

## What the AI is sent
| | Before | After |
|---|---|---|
| A skip to 5 May, no Actions | 137,173 | 137,540 (+367) |
| A skip to 23 June, no Actions | 138,838 | 139,371 (+533) |
| The block itself, with Actions waiting | | 466 to 581 |
| An Advisor message, both votes open | 179,443 | 180,023 (+580) |
| An Advisor message, one open | 180,220 | 180,866 (+646) |
| An Advisor message, after both | 180,844 | 181,096 (+252) |

Inside the 900 and 1,000 the plan gives politics. No more calls, but that a skip past a vote is now two.

## Open
- **Not tried with a real AI.** Look first at whether it writes `[PUSH]` when he does something for a side, and what size it picks.
- News that moves Britain carries no date, so it counts on the skip's last day: a strike in February still weighs in full on a vote in May. It moved the Mayor's race by 0.3 in one run. A date on the line would put it right, with the
  `[COUNTRY]` line of piece 3.
- A mayor holds no office in the record: the game keeps none for cities.
- Every size is a first guess.
