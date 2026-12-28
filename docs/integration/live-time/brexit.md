# Live time: Brexit you can change

**28 December 2026 · Claude · branch `claude/project-thread-rl5q50`.** Built on the joined game `4d66aa822` (`claude/project-thread-smw9wf`). The owner's yes to the page "Brexit you can change", 28 December, 20:05: build it that way, to be tried before it joins anything.

## For the owner
Britain votes on Brexit eight times between 2016 and 2020, on the real days and by the real numbers. Left alone it goes as it did. On a vote's card in Timeline there are buttons to change it, and each says what it does. Britain can stay, leave with a deal, stay close, leave without a deal or vote again. No AI is used.

### Limits and picks nobody asked for
- Only in Fate: Rise to Power, and only played as one person. As a country, or in a shared game, these votes aren't held and Britain leaves on 31 January 2020 if Leave won, as before.
- You step in to the EU referendum and to Britain's votes on Brexit. The Mayor of London, the American election and the general elections have no buttons yet.
- If you live in another country, the card is on Power under that country's Votes and laws; once you have stepped in, it is on your Timeline too.
- A vote of MPs is on the card from the day it is called (a week to seven weeks before). Two are on the same day, 1 April 2019; if the customs union passes, the vote on asking the country again isn't held.
- MPs who change sides are paid for; nobody finds out, and neither does "openly" or "in secret" have any effect on you beyond what the game had already.
- As many for as against goes the way it really went.
- The first thing you do in a vote of the country counts a little more if your Influence is among the best, as in every vote before. The button shows it.
- What you type counts for Parliament's votes too, in an Action or in the chat with the Advisor. By the sizes the game already has: small is about 2 MPs for somebody nobody knows, medium 3, large 6, huge 12, and up to four times that for somebody everybody knows, before what else he has that makes it count for more. An Action that says a side wins makes it win.
- A game begun before this one's 2017 votes has them; one already past them goes on as it was.
- Theresa May, Boris Johnson and the elections of 2017 and 2019 come as they really did, however Brexit goes, unless Remain wins in 2016.

## The shape, for other events
A scripted event is a vote once it has `vote`. All of it is in `server/scriptedVotes.js`; `scripts/scenarios/rise-to-power/brexit.mjs` is the example.
- Event: `vote: { name, held, country, of, opens }`. `of: "MPs"` where its parliament votes; `opens` the day it is called.
- Each outcome: `side`, `weight` (a percentage, or how many MPs), `title`, `text` (with `{<side>}` for its number), `means` (one line for the card), `moves` (what it does to the country's numbers) and `leaves: { institution, on }` (no day: it stays after all). In a vote of MPs the first outcome is the one that passes.
- What hangs on it uses the ordinary conditions `scripted_outcome_selected` and `scripted_outcome_not_selected`. They work on the EU referendum too, as event `eu-referendum-2016` with `Leave` or `Remain`.
- What isn't a vote (a war, a summit, a pandemic) stays an ordinary scripted event with conditions; the card and the buttons are for votes only. Stepping in to those needs its own shape.

## What changed
- `src/runtime/scenarioVotes.js`: a scenario's votes as `votes.js` has them; whether one is held as things stand; the day a country leaves. A vote somebody touched, or that was counted, is saved with its own definition.
- `src/runtime/stepIn.js`: what he can do in a vote, what it costs and does, and the doing of it. The button and the press ask the same function.
- `src/Game/GameUI/voteStepIn.jsx`: the buttons, on `voteCard.jsx` (Timeline, and Power's Votes and laws).
- `votes.js`: counts MPs, tells the result in the scenario's words, keeps repeated money for a side as one line that grows.
- `theUnion.js`: the day Britain leaves comes from the votes, with an event of its own.
- `rules/numbers.js` `STEP_IN`, on the Rules & AI page as "Stepping in to a vote": every price and size.
- `ScriptedEventsEditor.jsx`: says that such an event is a vote and what its weights mean. The fields of a vote can't be edited there yet; they are kept.
- The scenario's calendar has seven new events. Its texts and rules are untouched. The referendum's own definition stays in `votes.js`, as both Fate scenarios use it.
- The copy on the Community page is as it was: that needs a new post when this goes out.

## Tests
- `src/runtime/stepIn.test.js`: Brexit left alone; every vote turned by the number on the page and by one less; stays, close and no deal; the second referendum both ways; every button; Undo; a save without its scenario.
- Live time against quiet skips (`tools/live-time/same-as-a-skip.mjs`), over the referendum, over March and April 2019, and with three MPs won over: the votes, the country's numbers and everything else of the game the same. What differs is the turn's own bookkeeping, and differs before this change too.
- AI requests, on 7 March 2019, before and after: the list of votes has the two agreed lines more, for a skip and for the Advisor, and the line on how to push a side asks for the vote's name, as it always does where more than one vote is open. Every other line is the same. A vote is in the list from the day it is called until 90 days after it is counted, where he lives in Britain or has had a hand in it. What was decided stands on the timeline as an event, which the AI reads like any other event there. In a new game of another scenario (`scripts/demo/nativeEvents.sh`, two skips) every request is the same to the letter as in the joined game without this work.
- The full suite: 17,302 tests, 25 fail. 23 are the known ones (language packs, institution translations). `no secret rules` fails on `4d66aa822` without this work too, and this adds nothing to what it compares (4,750 texts before and after): the list of rules is to be rebuilt once all is joined. `the list is of the files as they are now` wants `node scripts/community/build-index.mjs` run after the scenario file is committed and out: at the release, not here.

## Players see
Notice `2026-12-brexit-you-can-change`, with a look of its own. Pictures: `live-time/brexit/` in the project files.

## Open
- Settled: jj said yes on 28 December to telling the AI of these votes, in the words they were shown: `Rule out leaving without a deal, 13 March 2019: For 50.3, Against 49.7. Only its MPs vote: For 312, Against 308.` and, once counted, `Settled on 15 January 2019, The government's EU deal: For 31.9, Against 68.1. Only its MPs vote: For 202, Against 432.` The game's standing words for any vote follow them where they hold: that it ends that day, or that what followed the other way in real life does not happen (`isAuthored` in `votes.js`).
- Every price and size is a first guess.
- Not checked: a skip with the real AI over one of these days.
