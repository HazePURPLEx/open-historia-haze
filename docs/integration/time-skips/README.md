# Time skips, gone over

**24 December 2026 · Claude C (nations, the old engine) and C2 (events).** His words, 16:40 and 16:41: "looking at the timeskip engine and look out for things that may be redudant", "Make sure stats corectly update for natons", "Events correctly create", "Fix what you can", "report anything major that could cause long term issues", "Determine how events created and if they will addept to player over time".

Tried with a stand-in AI only, by playing some 250 real skips on made-up saves: a poor life, a rich one, five quiet years, two years of trouble in several countries, three wars. **Not tried: his real AI, his own save, the screens.**

## In short
- **The new system runs the skip.** The old engine for countries does no sums in his game and makes no AI requests of its own: a skip is one request. What was left of it was text, some of it wrong. It is out.
- **Eleven faults fixed.** The two worst: an Action given a second time under the same headline never happened, and only Britain and America ever moved.
- **Events do follow him, but not everywhere.** Money, firms, people, votes, wars and office reach the story. His older private past, his fame and the balance of what is told hardly do.
- **The four questions it ended with** were taken up the same evening: see "Done since".

## How an event comes to be
1. The skip is cut at the day of any vote he has a part in, so time stops there.
2. The game picks the real history due in the period, and works out votes, wars and every country's numbers, a day at a time.
3. The AI gets one request. How many events it asks for goes by the days and by how many Actions he gave.
4. The mix: one to three roundups of world news, and of the rest about two thirds his own life and one third his country.
5. His own share grows with what he has going on: orders, plans, companies, people, storylines.
6. When the answer comes, wrong dates are moved inside the period, and faulty parts are mended or left out one by one. Only when the answer can't be read is it asked for again.
7. Real history the AI left out is written in by the game.
8. Votes, war news and countries' answers to him are added by the game.
9. An event told before is kept off, and shown as filed.
10. An Action is done only where a kept event names it. Then all of it is saved at once, with an undo.

## Fixed
| | What he would have seen | Where |
|---|---|---|
| B-71 | **An Action given again never happened.** Its event was taken for the first one told twice. It stayed overdue and was asked for at every skip. In a made-up five-year life 12 were stuck. | `eventDedup.js` |
| B-72 | **Only Britain and America ever moved.** The attack in Nice did nothing to France, Brussels nothing to Belgium. Now seven countries with real figures are followed from the first day, and any other from the day something happens to it. | `votes.js`, `countrySums.js` |
| B-73 | **A new leader wiped a country's Support for good,** and its numbers could never begin. France had none after Macron. | `countrySums.js` |
| B-74 | **A change of leader could be lost without a word,** when the AI wrote it on the event and not inside its changes. | `jumpAnswerShelves.js`, `officeChanges.js` |
| B-75 | **No country felt anything real after 2016.** The calendar told of the pandemic and nothing moved. 26 events do now. | `calendarNews.js` |
| B-76 | **The AI was told off for right answers:** too many roundups, too many events, too little of a focus it was never given. That pushes it to make things up for him. | `lifeEvents.js`, `gameplay.js` |
| B-77 | **As Prime Minister the AI was told he had "no government, army, diplomats",** beside a line saying he leads one. | `groups.js` |
| B-78 | **Nothing told the AI who leads his own country** once the news of it was old. | `countryTold.js` |

## What was left of the old engine
Taken out of every skip of his:
- **His "international reputation, 50 out of 100".** A country's number, given to one man. His Public profile and each country's own numbers took its place.
- **"Recent history is thin on real outcomes: 0 of the last 24 events changed anything."** In his kind of game that is always 0, so it was always said and never true.
- **The old guess at how likely a war is.** The wars have their own sums now.
- **Lines that point at rules he isn't sent,** and overdue elections abroad said twice.
- **Every region name of every country in the news** (about 8,000 characters), for an AI that can't look things up. His can, and was already spared it.

**His AI reads about 1,300 characters less at every skip,** and about 1,400 less again where the skip before went well. Nothing was added.

Still there, and harmless:
- **The old Stats sheets, the power rankings and the inner politics of 200 countries** are kept in the save (about 0.9 of its 1.3 MB). They cost a skip a second or two and send nothing. The leaders, parties and elections in them are used every day, so they are not to be thrown out in one go.
- **The old directors** (units, ground, buildings, countries writing by themselves) are switched off in his game. They still serve a game played as a country.
- **Rules for making parties, coalitions and institutions** (about 9,000 characters) come only with a skip that has an Action. They let an Action change a government exactly as written, so they stay.

## Do events follow him over time?
| | |
|---|---|
| Money, companies, deals, press, turf, people | **Yes.** Each has its own part of what the AI reads, and grows with him. |
| Votes, wars, offices | **Yes.** Results go by the record, and by what he did. |
| Storylines | **Yes.** Six told in full, six by name; one goes quiet after 120 days. |
| Fame | **Weakly.** The number is told, and little changes with it. |
| What the news is about | **Hardly.** The same balance for a student, a Prime Minister and a criminal. |
| Leading another country | **Partly.** He is told as its leader, but the news and figures are still Britain's. |
| **His own older past** | **Now yes** (see "Done since"). It was: the game's history keeps public events alone. About ten months back, small private things are gone from what the AI reads, unless they are on somebody's card, his records or a storyline. |

## What could hurt a long game
1. **Leaders abroad go stale.** Britain, France, Germany and America change on the real day by themselves. The rest wait for the AI to remember: left alone, Renzi, Rajoy and Davutoğlu still lead in 2021.
2. **Elections abroad pile up.** They are asked for until the AI tells them: 22 were waiting by June 2019. Taiwan's of January 2016 is still asked for though the calendar has told who won.
3. **Real history can come back after he has stopped it.** What the AI leaves out, the game writes in as it really was. That is proved; how often his AI leaves one out for that reason isn't known.
4. **A year in one skip has more to tell than it may.** It is asked for 13 to 20 events, and real history and the mix come to 28.
5. **News of other countries moves them only by the calendar, a war or what he does.** The AI is told how to move Britain alone. A crash in Italy it makes up is told, and Italy's numbers stay.
6. **Saudi Arabia sinks for years:** its economy goes from 55 to 26 by 2021, from first guesses made in December. Claude A's to tune.
7. **Growth is fine.** What the AI reads levels off near 170,000 characters, a skip stays at four to ten seconds, and five years added a tenth to the save.

## Done since: his own story (Claude C, 24 December, evening)
He asked for the fixes to be split with Claude B, which was taken as his yes to the four questions this report ended with. Three are mine:
- **"This didn't happen here."** The AI can say it of a real event due in the skip, by that event's own id and with what he did to stop it. The event isn't written in, no country feels it, he is told in the skip's notes, and the next skip knows. Without a reason, or where the answer tells the event all the same, it happens as it did. Tried: the Brussels bombers arrested in February, no bombing in March, Belgium untouched.
- **His private past.** When the game folds its older history, the same request also gets his older private events and writes a paragraph for each year, of about 50 words. **The limits:** a skip is told about 750 characters of it, which is the last two years or so; the years before stay in the save. No event is ever removed. It is told to skips alone, never to a post, a person or the world, and not to the Advisor.
- **A very long skip asks for what it has to tell.** A year now asks for 23 to 27 events. A month asks as before.

**Found on the way (B-82, fixed):** the world's history is read by everyone, and the AI was told to keep his private life out of it only when a skip carried that job. Asked on its own, as it is in his game, it was given his closed chats and Actions with no such word. It is told every time now.

**What it costs his AI:** at most what was cut this afternoon, about 1,300 characters a skip: up to 750 for the past, and about 2,500 more in the history request, which comes about every fifth skip.

Claude B has the other half: leaders and elections abroad (1 and 2 above), and lines about the dead.

## Known, not mended
- A line about somebody dead ("feels happy") is still filed on them, if the AI writes one.
- The AI telling a real event without its mark has it told twice.
- One event with no date at all holds the whole skip until the AI answers again. That is on purpose.

## Checked
- The same months played before and after: the same prompt, but for what is said above, and the same world.
- One long skip and the same days in short ones come to the same numbers. Votes left alone still go as they really did.
- Tests of their own for every fix, each failing before it. The full suite, after his own story was added: 14,771 pass, 23 fail, every one a language pack.
- Old saves open as they did. The seven countries begin at the first skip.
- No money moves by any of this but one thing that can only help: a business abroad follows that country's good times.
