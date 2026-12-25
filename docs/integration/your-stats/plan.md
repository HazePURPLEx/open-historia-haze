# Your stats, made to matter: the plan

**25 December 2026 · Claude C, planner.** **The owner said yes, 25 December 17:10;** put right since from [the review](review.md), with his six months to the top (17:47). Alpha gives the jobs out ([jobs.md](jobs.md)). On paper only till then.

His words, 17:01: "Yes design a system that impacts, we don't want anything that is meaningless, also remember it should impact the advisor and the timeskips. we don't want the player to manually have to update stats".

![How it would look](how-it-looks.webp)

*(A drawing, with made-up figures.)*

## What is there today

Read in the code of `try/editor` (`8512dd07f`):

- The You screen has 21 bars. **Public profile** counts, in votes, Rostra, the press, investors and movements. **Fitness, Intellect, Charm and Business** set how fast he researches, and what he knows already.
- **The other 16 are in no sum of the game.** Six of them can bring up one hint line each for the AI. A borough won raises Underworld standing, a party raises Connections, and nothing uses either.
- In 18 test games with a pretend AI, 16 of the 21 bars stood at the very same number in every one. Public profile, Stress and Energy move by the game's own drift. A real AI writes more lines, so it will be better than that in his own games; how much isn't known.
- **They are dear.** The 21 descriptions are 7,901 characters, sent with every skip and again with every message to the Advisor.

## The new set

**Ten bars, 0 to 100. Every point counts from the first one.** No bar stays unless the game itself uses it.

| | What it does, at 0 and at 100 | At level 5, an extra |
|---|---|---|
| **Fitness** | He counts for 5 men in a street fight, up to 15. His injuries heal up to twice as fast | A street fight is over within a day |
| **Intellect** | The Workshop, up to 40% faster, and research as below | A technology finished starts the next one he takes up in its field a quarter done |
| **Charm** | How many on the dating app like him back, a third up to two thirds. His movements grow up to 50% faster | Everybody new starts out friendly |
| **Fame** *(Public profile)* | As it works today, in all five places | A good post always trends on Rostra |
| **Connections** | Those who come to him with an offer are bigger: up to twice the money. Bigger papers say yes to him sooner, by up to 15 of what a story needs | One of the month's two is always somebody powerful |
| **Trust** *(Reputation, Financial and Scientific)* | Loans and mortgages up to 25% cheaper. Whoever he asks for more in a deal goes up to twice as far | Loans and mortgages at half the interest |
| **Business** | His companies grow up to 20% faster. Investors and buyers pay up to 25% more | Investors open with the most they had in mind |
| **Leadership** | His staff get up to 25% more done. His soldiers and allied men count for up to 20% more | A manager costs him nothing |
| **Influence** *(Political influence)* | What he does in a vote counts up to 50% more | A side he backs starts five points up |
| **Street name** *(Underworld standing)* | Boroughs and gangs up to 30% cheaper, dealers sell up to 50% more, the black market up to 25% cheaper | Gangs come and offer to stand with him |

**Levels.** 1 from 0, 2 from 20, 3 from 40, 4 from 60, 5 from 80. The level is what people and the story go by, in words that say how strong the bar is and nothing else: just starting, fair, good, very good, one of the best. Never a fact about his life ("knows nobody yet"), which might not be true.

**Research** goes by the bars it goes by today, each for its own field: Fitness for Body, Intellect for Mind, Charm for Social, Business for Money. They go on setting what he knows already too. Nothing of it changes.

**Never more than two things a month wait for his answer** (his yes of 22 December, `waiting.js`). No bar raises that.

**Form**, in place of Stress, Health, Energy and Happiness. Good nights, family, rest, a better home and a month with every bill paid put him on form, and then everything he does builds him up to 25% faster. It eases off over a few weeks. **At its worst it does nothing at all.** Real injuries and illness stay on his medical record, as now.

**His three lives** stay, each with work to do besides its voice: **Warlord**, his soldiers and robots fight up to 15% better; **Architect**, his companies cost up to 10% less to run; **Paragon**, people who stand behind him come up to 25% faster. Their voices are as they are today: scenes aren't touched.

**Power control** *(Ring mastery)*, only for a man with powers: what his powers do to the game's own sums is up to half as strong again.

**Gone:** Suspicion (his yes, 17:10). It is in no sum, and all it could do is take something from him. What somebody knows or saw stays on the records.

**What worked on a bar that goes, works on another:** the six Shadow technologies make his Street name rise faster and the black market cheaper, by the same amounts they took off Suspicion. A power that eases Stress puts him on form faster. A technology that raised Reputation or Scientific reputation raises Trust.

## He never sets one by hand

The game counts what is on its own records, on the day it happens, and says why.

**From nothing to 100 in six months** (his word, 17:47: "Lets say it takes 6 month ti max"). Taken as: six months in the game, at a steady go of it, such as the gym three times a week or a piece of press a week. The amounts below are set by that ([pace.py](pace.py) counts it: 5.9 to 6.4 months for each). He begins above nothing, so the first are sooner. More of it is faster still, and so are Form and his powers: there is no limit on a week.

| | What builds it |
|---|---|
| **Fitness** | a training session +1.3 · a street fight won +4 |
| **Intellect** | a study session +1.3 · a course finished +5 · research finished +5 · something new built +2 to +8 by its size |
| **Charm** | somebody met +1 · a date or a plan kept with somebody +1.5 · somebody grown close +4. A match on the app counts for nothing: he can press for as many as he likes |
| **Fame** | as today: press, parties, Rostra, space, its technologies. At a piece of press a week that is about six months already |
| **Connections** | somebody who owns a firm, holds an office, invests or runs a gang, met +4 · a favour owed him +2 · a party, as today |
| **Trust** | a deal kept to its end +5 · a month with every bill and loan paid +6 |
| **Business** | a deal signed +2 to +8 by its size · a business up a stage, bought or opened abroad +4 · one sold or floated +8 · a month his companies run +4 |
| **Leadership** | a month leading staff or men +4 to +12 by how many · a first hire, a manager +4 · his staff or his men doubled +6 · a party led +10 · a war won +8 |
| **Influence** | each push in a vote +2 to +8 by its size · a seat won +10 · a law passed +6 · a movement doubled +4 |
| **Street name** | a borough +4 · a dealer +2 · a gang that stands with him +10, taken over +10 |
| **His three lives** | what he does the way that man would: see below |
| **Power control** | a session training a power +1.3 |

### His three lives

His own briefs: they "follow his own choices, never events" (`top.md`), and rise when a choice of his clearly fits one (`advisor.md` 3.1). So the gym or a paid bill moves none of them. Two things do:

1. **How he plays it.** The way he takes in a scene or a talk, by the menu's number or in his own words: +1 for the life it fits, once for each scene however many choices it had. The Advisor or the skip says which, in the one line below.
2. **What he does that belongs to that life,** from the game's own records:

| | He | What builds it |
|---|---|---|
| **Warlord** | takes | a borough +3 · a street fight won +2 · an enemy broken +5 · a nation taken +15 · a night with somebody new +2 · a bastard +5 |
| **Architect** | arranges | a deal signed +2 · a favour owed him +2 · a secret affair begun +3 · another kind of power his affairs reach (money, politics, police, media, business, crime) +6 · a child of his raised in another man's house +6 |
| **Paragon** | is loved, and is a fraud | **The face:** a push in a vote +2 · a law passed +5 · a movement doubled +3 · something given to the world +6 · a child with his own name +6 · a wedding +5. **Behind it:** telling a woman she's the only one, then a night with somebody else +3 · each new thing hidden behind the good face (a secret affair, a secret child, a secret group, Sophie's money) +3 · one of them buried for good +4 |

**The Paragon's other half** is his own brief: "a complete fraud … he learned to hide it" (`advisor.md` 3.1), "as bad as the other two" (`threeForms.js`). The game keeps it already: `doubleLifeOf`, and `hidden` in `lives.js`. A scene played his way is the third choice of the menu as it's written: it looks good, and it gets him what he wants. Being found out takes nothing off the bar: what follows is the story's.

One thing he does may build a bar and a life both, or two lives: a secret affair is the Architect's and the Paragon's. The same six months to the top at a steady go; the amounts are the planner's. They ease down as the bars do, left alone for 35 days, unless he still holds something of that life's: ground or an enemy (Warlord), a secret affair or a child placed (Architect), a movement, a gift, a child with his name or anything still hidden (Paragon). **The louder a life, the more often its voice speaks, as today;** what else each does is above.

### Each life and its Mirror

Seraphina is the Warlord's, Valeria the Architect's, Sophie the Paragon's (`form` on `household.mirrors`). It works both ways.

**She builds the life:** she knows it's him +5, once · she is his again +15, once · a night, or a plan or a scene kept with her once she knows him, +2 · something she put at his disposal, used, +3 (a word on her own line: `[LEDGER] mirror | name: <her> | helped: <what>`). Once she is his, whatever builds that life counts for a quarter more.

**The life changes her:**

- **Before she knows,** from level 3 her own chat and scenes are told one short line: he is very like the man she lost (level 4: she can't put it down to chance; level 5: she all but knows). Only where he is with her or texting her already. **She never turns up by herself,** and her one sentence still works at any level.
- **Once she is his,** for each level of the life:
  - **Seraphina:** 5 of her men stand in his street fights, 25 at level 5.
  - **Valeria:** what MI5 finds out gets him terms 5% better in a deal, 25% at level 5.
  - **Sophie:** his movements grow 5% faster, 25% at level 5, and she puts away as much more of her husband's money.

**The Emperor** (the Sovereign till now: [emperor.md](emperor.md)) is all three women his again, as today. **In full** he is that with all three lives at level 5: then each life's own bonus is doubled, so soldiers and robots 30% better, companies 20% cheaper to run, supporters 50% faster.

What she feels and answers is hers, in the story. Nothing about her ever takes a point off. A life rises without her too, only slower. The amounts are the planner's.

- **What no record shows** (a speech that lands, a rescue) the AI says in one line with a word for its size: small +2, medium +4, large +8, huge +15. Never a number, and never for what the game has counted.
- **His Action happens as he wrote it.** "I become the fittest man in London" makes him that. Telling the Advisor to set one does it too.
- **Research** goes on raising its fields, and technologies go on making some of them rise faster.
- **A bar left alone for a month eases down** (his word, 17:10). When nothing has built it for 35 days, and nothing of his stands behind it, it loses a point a week till something builds it again. It never goes under where he began the game.
  - **What he still has keeps its bar up,** however long the skip: a routine (Fitness, Intellect, Power control) · people he is close to (Charm) · a favour owed him, or a powerful friend (Connections) · bills paid (Trust) · a company running (Business) · staff or men (Leadership) · a seat, a party or a movement (Influence) · a borough, a dealer or a gang with him (Street name) · a social media manager or a press officer at work (Fame). One is enough.
  - It is told where the rises are, "Fitness −2: no training for six weeks", so he sees why.
  - The 35 days and the point a week are the planner's figures for his "like a month": two numbers in the one file, easy to change.
  - The old ways of falling go: Fame's 1.5 a month from the first day, and a routine's fade after 14 days.

## In a time skip

1. **Before the story:** the game gives the AI each bar, its level and what that means in words. The rule beside it: a high one shows in how things go and how people treat him; **a low one never stops him, and nothing he orders is made smaller by it.**
2. **During it:** every sum of the skip uses the bars as they stand that day.
3. **After it:** the game adds up what he did, day by day, so one long skip and thirty short ones come to the same. "What happened" lists every rise with its reason, and a new level is a piece of news with what it gives him.

## With the Advisor

- It knows all of them, plays to the high ones, and says what would bring up one that's in the way of what he wants.
- When one is close to the next level it says so once, with what would do it.
- Something he does in the chat counts at once, like anywhere else.

## What the AI is sent

Counted on a draft of the real wording ([told.txt](told.txt)):

| | The bars today | The new ones, with their rules |
|---|---|---|
| Every skip | 7,901 characters | about 1,340 |
| Every message to the Advisor | 7,901 | about 1,340 |

**About 6,600 fewer each time.** The dating app's request changes by a few words, and still asks for four people. No new requests. Each Mirror's own chat gets one short line more from level 3, under 80 characters.

## What stays as it is

Partners, wives, children and Fortune, counted as today. Scenes. His looks. Old saves keep the old bars: this is for new games.

**Beside Claude B's inventory:** the two don't meet. His plan has nothing he wears, drinks or takes touch a stat, so the door for lifts this plan first had is left out.

## What the owner has said

25 December, 17:10, and 17:47 for the last:

1. The ten bars and what each does: **"Look good".**
2. Whether they may fall: **"Lets say they can drop but if you skip like a month".** Taken as: left alone for a month. The rule is under "He never sets one by hand".
3. Suspicion goes: **"YES".**
4. Shown the nine faults and asked whether to put the fixes in: **"Lets say it takes 6 month ti max".** Taken as yes to the fixes, with that added. He has been told it was taken so.
5. Shown how the lives could be joined to the Mirrors, and asked whether to put it in: **"Lets update all mentionw of the sovereign and replace it wirh the emperor"** (17:57). Taken as yes, under the new name. He has been told that too.
