# A long life

`feature/long-life`, on top of `feature/phone-apps`. The job from the board: "a test game skipped month by month through 2016 to 2020 with the stand-in AI: what
goes wrong, stands still, repeats or contradicts itself?"

## How
Three lives of made-up people, from 5 May 2016 to 5 January 2021, each month a whole skip through the real turn (59 skips each, one stop for each British vote):
1. **Quiet:** two companies, three businesses, a dozen people, and an AI that says nothing.
2. **Fuller:** the same with a job, a course, routines, a holiday, a girlfriend expecting, a lover, research, a signed deal and an investor.
3. **Talkative:** the second, and an AI that every month brings three new people, news, deals, results and nights.

After every skip, his records were read against the ones before: money, companies, people, plans, votes, leaders, births, deals, events, the size of the save and of what is sent.

## What went wrong, and is right
| What | Why |
|---|---|
| **An investor of 2016 lost his 12% on 5 August 2018.** Nobody had bought it back | Only the last 40 offers were kept, and the one he took *is* that investor's shares |
| A signed deal would have stopped paying after 40 more | The same |
| After 20 jobs, 20 courses, 60 enemies, 100 companies, 60 businesses, 120 routines or 60 arrangements, those long over too, **a new one was refused without a word** | The list was full, and the oldest stood first |
| **After 120 people, nobody he met had a card.** The talkative life got there in 2020 | The same |
| "Last seen 3 May 2016" on her page, after a year of Saturdays, two dinners and a birth he was there for. The AI was told so too | Only a text or a line about her moved it |
| A café that lost customers every month for four years was "Growing", its momentum "Rising" | The word is the one it was given in 2016 |
| A car bought for £28,000 was worth nothing from the first day | No worth was given, so none was kept |

![A business that shrinks says so](shrinking.jpg)

**The rule for a full list** (`runtime/keepLive.js`): what is over goes first, the oldest of it before the rest; what still counts never goes. **People:** 400 cards; the AI is told of
120 at most, as before: everyone who serves him, is with him or is family, then whoever he saw last (`circle.js` `toldCircle`).

## What held
- **59 skips, three times over, and none failed** or stood still. The last month of the talkative life takes 8.6 seconds of the game's own work on this machine, the first 7.1.
- The save grows by a ninth in five quiet years (1.27 to 1.42 MB), and by a quarter in five talkative ones (1.28 to 1.61 MB).
- Britain's three votes, America's two, France's and Germany's on their days with the right winners; May, Trump, Macron and Johnson in office from the right one. **His own money is his ledger to the penny in all 58 months of the fuller life.**
- Two births on their days, names given at six weeks, first words, first steps, school in the right September. Nothing planned was left hanging.

## Left as it is, and why
- **Talks nobody touches stay open for ever** (30 of them after five talkative years, each told to the AI every time). Whether they lapse is the owner's to say: it is on the board.
- Leaders outside the six countries change only if the AI says so, as decided. With a stand-in that says nothing, Renzi governs Italy in 2020.
- The pandemic of 2020 comes as news. What it does to a country's numbers is the AI's to say.
- What is told of 120 people is an eighth of a skip's text at the end of the talkative life. It was so before.

## Tests
`runtime/longLife.test.js`, eight. 2,014 around the screens and 487 around the records pass. **A skip is the same to the character; an Advisor message four fewer.** **Saves:** nothing
new in them; an older game opens as it is. A share that is lost already does not come back. **Not tried:** his save, a real AI.
