# Step 6: the space skip, on the one map

Finished on 27 December 2026, played on the pretend AI. It replaces the page of the same name about the paused job.

![The Earth is stopped, and the reports](space-skip.webp)

## What the player can do

- **Stop the Earth**, once he is up there himself: on the Timeline, on the solar system's card and on the card of the world he stands on. Then a month, a year or ten years of space at a press, with no request to the AI.
- **One report for each place.** A planet round the Sun sends one, however many colonies are on it. Another star sends one for all its worlds, and a region of the galaxy one further out. What is wrong comes first, in red. Press one to go there. They stand on the card where he pressed, and on the Timeline's page of that turn.
- **A report says who governs the place**, where somebody does, with what they built and how many people came.
- **It stops before a colony runs short:** when food, metal, fuel or power has six months or less left, again when there is none, and once more when people begin to die of hunger. What he has seen doesn't stop the next one. Round the Sun, and through open star gates, the Earth sends what is missing, so nothing stops there. A choice that needs him at once stops it too.
- **Go home**, or start the Earth from up there. Earth is caught up in one skip, and "While you were away" is the first thing he sees.
- **Undo** takes back the last turn. **Back to the day you left** takes back all of it.

## Mended while playing it

- "Go home" left him in space where the way home took no time (a gate, or a fast engine).
- "While you were away" was above the last events, so he saw it only if he scrolled up.
- The reports were only on the Timeline, not where he had pressed.

## Checked

- **Undo after coming home:** the world is the same to the byte.
- **An ordinary skip** (one week, late save) sends the same as `space/one-map` `088c1f563`. Two of its three requests are the same to the byte. The first differed only by the "Related past events" part: this copy's browser had that part's search model loaded and the other's hadn't. Without that part it is the same to the byte.
- **Time:** two and a half years that ended for food took 3 seconds, saving included. In the tests, ten years with 60 colonies stay well under 6.
- Played at 1366x768 and 1920x1080 in Chromium. A production build works. Near tests pass; the full suite was not run.

## For the owner to see first: what the AI is told on coming home

No skip but the one that catches Earth up has this. It was 1,237 characters here, and never more than 2,000. The whole request was about the size of an ordinary one. The words, after three years away:

> [Home After 3 years and 1 month] He was away in space from 2016-03-31 to 2019-05-01, out of everybody's reach, and is back on 2019-05-01. The game has worked those days out: every vote, number and price here stands as it is on 2019-05-01.
> Tell only 2018-05-01 to 2019-05-01, as the world is by then; earlier days are done, so give no event an earlier date. Nothing went against him while he was away: his companies, his wars, his votes, his people and his good name stand as he left them. No event of these days has him do, say or meet anything before 2019-05-01, or takes anything of his. One event, dated 2019-04-30, tells that he is on his way home, and how that is met.
> Settled already, and told by the game (don't tell them again): Britain votes to leave the European Union (2016); Donald Trump wins the US election (2016); [four more]; and 1 before them.
> 27 real events of the years before happened as in real life.
> Anybody in office who would have died or left it by then is followed by somebody new, named in officeChanges.

After a very long time away it also lists offices whose holders would be over 85, for the AI to name somebody new.

## Picks made

- The story tells only the last twelve months away. The game itself tells the years before.
- What he planned on Earth, and what his Advisor holds for him, moves on by as long as he was gone. Nothing goes against him on Earth meanwhile.
- At most twelve places report after a skip. The rest are one line, which says whether anything is wrong with them.
- The first ten years on Earth go by the day, then a look every three months, and by the day again for the last three.

## Left

- Not tried on a real AI. (Calls and scenes with somebody who is with him have been played since: [everything-at-once.md](everything-at-once.md).)
- "What you need next" can say the colonies round the Sun have food for some weeks, although the Earth sends it. That list is `nextUp.js`, and the economy's.

## Where it is

`src/runtime/space/age/`: `stopped.js` (the rules), `runsShort.js` (what ends a skip), `reports.js` (the reports; `voices` lets something else write a place's), `earthWaits.js`, `awayYears.js`, `homecoming.js`, `dials.js` `AWAY` (the numbers), and `lastsOn` in `economy.js`. `src/Game/AI/spaceSkip.js` runs it. `src/Game/Space/`: `SpaceTime.jsx`, `Reports.jsx`, `EarthWaits.jsx`. Tests: `stopped.test.js`, `reports.test.js`.
