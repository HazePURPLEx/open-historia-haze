# What his real game showed: the news, the chat and Britain (B-51 to B-53, B-55, B-56, B-58)

**23 December 2026 · Claude B · `fix/his-real-game`**, from trunk `bb8c648f`. The bugs are Claude A's reading of the owner's own game with his real AI, January to July 2016.

## For the owner
What you do in the chat makes news now. The next time skip is told what you did and follows it up, and anything your Advisor says has happened goes on your Actions by itself, with an Undo. The real events of 2016 move Britain without waiting for the AI. A shock like the Prime Minister being shot heals over the years, in the game you're playing too. The What changed card counts what you did between skips, and the flag button shows The country.
It has not been tried with your real AI.

![What the Advisor says has happened, on his Actions with its Undo](it-happened.png)

[On a phone](it-happened-phone.png) · [the National tab](national-tab.png), and [on a phone](national-tab-phone.png) · [the page before the first skip](country-before-first-skip.png) · [What changed, with a new leader](what-changed.png) · [the update notice](notice.png)

## What changed
- **B-58, news of what he does in the chat.** `src/runtime/sinceLastSkip.js`: each push and country line filed from the chat is marked `chat`; the first skip from that day is told them by their own words, as done, to be followed up. Later skips are not. An `[EVENT SUMMARY]` in the chief Advisor's reply is read by its form (`actionEdit.js` `summariesIn`) and queued as "It happened" (`advisorActionReview.js` `happenedProposals`, `advisor.jsx` `queueHappened`), on the proposal card that was already there, with Undo. One already on his Actions is not added. A reply marked `[ONLY ASKED]` only offers it.
- **B-51, told while a skip runs.** `recordCheckScope.js` `timeOnlyWentOn`: same campaign, same man, nothing undone, and the turn he asked in still behind this one. Then it is filed, once, under its message's id. A skip longer than 45 seconds no longer loses it: he reads the reply, and its lines are filed when the skip ends. Where they can't be, the reply or the history says so.
- **B-52, Britain moves.** `src/runtime/calendarNews.js`: what the calendar's own events do to a country, by their id, each once on its day, and only where it happened in this game. What they do is not counted for a side in a vote, so the votes left alone still come out at 56.8, and 51.9 to 48.1.
- **B-55, shocks heal.** From the chat a line with no word on it heals. `lasts` holds a country down only with a `[LAW]` in the same reply; what lifts it may last. His own save: what each reply took off for good, with no law in it, moves from what lasts to what heals the first time the numbers are read (`withChatHealed`).
- **B-56, the card.** `whatChanged.end` is how the last skip left each country, and the next is compared with that. A new leader is a line of its own, and Support is counted from theirs.
- **B-53.** A known calendar id in square brackets comes off a title and text, and is the event's own `scriptedBeat` where it named none.
- **From Claude A's tests:** at most two news lines count on one part in a skip; May's event is out where somebody else is Prime Minister by that day; `staffDays` drives his jobs day by day.
- **The country page** shows the starting numbers before the first skip. It is behind the flag button's National tab, with the older figures folded below it, as his yes to that list is Claude A's to carry out.
- **Found on the way, and in the trunk now:** undoing one push for a vote, or one country line, emptied that whole list: every push, the Mayor's result, all of Britain's numbers. `recordChanges.js` puts back only what it should, for entries made before the fix too.

## Tests
- 456 test files that name what was touched, with the notice, gradient and catalogue tests: 4,737 tests, 4,736 pass. The one failure is on the known list (`projection.test.js`, the same six keys). The full suite was not run.
- **Real skips with a stand-in AI:** January to July in three skips, and January to May in one skip and in three: the same fifteen numbers and the same log. Prime Minister on 5 July in the skip that reaches 13 July: May's event is gone.
- **The Advisor's own path with a made-up reply:** the Prime Minister shot, then two skips: on the first card, not on the second. Faked tapes, then two skips: told to the first, not the second.
- **The real chat in a browser with a made-up reply:** the summary was on his Actions, with its Undo showing. The Undo itself is tested in code, not pressed there.

## What the AI is sent
| | Added |
|---|---|
| A skip | +89 |
| A skip after he did something in the chat | about +260 more, by how much he did (five things at most) |
| An Advisor message | +39 |

No more calls.

## Money, saves
- **Money:** a reply that crosses a skip can now file what it says he spent, once. An undo still refuses it.
- **Saves:** `countrySums` gains `led`, `healed` and `real`, and its log rows and the vote pushes `chat`; `whatChanged` gains `end`. About 2 KB in all. An older version should drop them and play on; that was read, not tried.

## Open
- **Not tried with a real AI.** Look first at whether the skip follows up what he did, and whether it writes more `country |` lines: the ask now says which events need one.
- **The Budget and the Trident revolt still depend on the AI.** They are not on 6.6's calendar, which has 20 events, so there is no id to go by. 6.7's calendar could carry Britain's own.
- **A direct order he sends his Advisor during a skip** (one the game carries out step by step) is still refused after it, and the reply says so. It was worked out on the world before the skip.
- **The healing of an old save without its snapshot** goes by the day: something an Action of his took off for good on that very day would heal too.
- The sizes of what each real event does are first guesses.
