# A child on the way

*"Pregnacy system could use improvment" and "with pregnancies, he could make cheating women preg too married oned so consider that" (HazePURPLEx, 24 December). Built that night by A-4 for Claude A.*

Between the line that said a woman was pregnant and the day the child was born, nothing happened. Now it is lived, from the records alone.

## What he sees
- **She tells him, and it goes on.** Late, a test, the first scan, it shows, the first kick, the second scan, a name, the small room, the last weeks, and a birth with its hour and weight. One line a month at most until the last month (what follows his own word to a husband comes when it comes), in the Household's Chronicle. A skip ends with the family's news on the "What changed" page, three lines at most.
- **Boy or girl** only if he asks. **The name** is his to choose or to leave to her; if nobody has by six weeks, she puts one on the form and he can still change it. **Twins** about once in thirty, told at the first scan.
- **A woman with a husband.** Everybody thinks it is his, or nobody is sure, or he knows. It starts from what her affair already says he knows, and moves that on. About six months in he may wonder, ask, or be told; two months later he stays and brings the child up as his own, leaves, or is left. Elsie Hill has his name, and may learn who her father is at nine to sixteen, or never.
- **His say, as buttons** (Bloodline, her private record, her affair's card): offer to be there, keep quiet, pay for it, have a test done, say the child is his, keep out of it. Her answer is hers, and is kept.
- **"New pregnancies"** on the Household's Bloodline page: Let it happen, Only when I'm trying, Never. It starts on Never, so his present game goes on as it is.
- **His children's days:** first smile, word and steps, school, every birthday to eighteen. Fewer for one brought up by another man.
- **The phone's Calendar** has the scans, the due date and his children's birthdays.

## The rules
- **Nothing is rolled when a skip is settled.** What is uncertain comes from the record's own seed, and each day is gone through once: one long skip and the same days in short ones come to the same.
- **The game begins one only as he has let it,** from a night's own record: protection as set on the scene screen, whether he finished, birth control as set on the same page, and where she is in her month (by her name, steady; about six days in it). Nothing for a woman whose age is not known to be 18 or over, or is over 50. He hears of it when she tells him: about seven weeks where they are together, up to sixteen where she has a partner. Until then it is on no screen and in nothing the AI is sent.
- **What the story writes counts as it did.** If the story or he says a pregnancy has ended, it is taken off and nothing is said. The game never ends one.
- **It costs him nothing** but what he offers to pay. A husband who finds out changes nothing in the affair, and a family the Architect is building holds unless he says the child is his.
- **Ages:** nothing is lived of a mother unless the game knows she was 18 or over when it began, by the scene's own check on every record she is on: not of one under 18, nor of one whose age nobody has written down. Her pregnancy stays as it was put and is born as one always was; where only her age is missing, the page asks for it. A child from before this is lived where its mother's card has when she was born. Nor of one of his own family (`fix/scene-check`, joined here). His children are never in anything but family life, at any age and under whatever name a card has them.
- **Whoever has died or gone:** a partner the story has parted from her, or whose card says he has died, works nothing out and does nothing. Nothing is made up of a mother or a child who has died; a baby whose mother has is still born on its day, as it always was.

## What is kept
`life` on a pregnancy, carried on to the child (`src/runtime/expectingRecords.js` lists its fields); `expecting` (nobody told yet), `settings.begins`, `came` on a scene's night, `control` on a profile, and `own` and `told` on a chronicle line the game wrote. All optional and bounded. The game's own lines on the chronicle are at most 200, fewer where his need the room. The work is in `src/runtime/expecting.js`; `gameplay.js` calls `settleExpecting` where it called `birthsDue`, and `withNightCame` as a scene ends. A screen shows it with `<Expecting />`, or `<Expecting mother={name} />` for one woman.

## What the AI is sent
No calls, and no more words. The game's own lines are never sent. The same three women in the trunk's code and in this, over 200 lives, in characters:

| | Before, all three pregnant | Six months in | A child born |
|---|---|---|---|
| A time skip's household | 391 | 7 to 33 fewer | 24 to 83 fewer |
| The Advisor's household | 2,253 | 2 to 11 fewer | 28 to 108 fewer |
| The Advisor, when she is named | 2,447 | 3 to 26 fewer | 31 to 216 fewer |
| Her own chat | 405 | 0 to 25 fewer | 0 to 151 fewer |
| His affairs | 367 | 0 to 5 fewer | 0 to 77 fewer |

Two things can add to it, as they always would: a second child is a second record (up to 116 with twins), and a child who used to stay unnamed now has a name. What the AI does learn, in that room, is whether it is a girl, a boy or twins once he knows, and what her husband knows.

## Checks
- 19 tests of its own. About 2,000 made-up lives, each in one long skip and in random short ones with a button pressed on the way: all the same. A married woman followed from the night to the child at school in each of the five ways it can go, and every line read.
- Then broken on purpose by another agent: over 600 households with deaths, the story's own changes and his buttons at random, every press undone, and each AI text measured against the trunk's.
- **Old saves:** nine Fate scenarios and 1,500 made-up households read by the trunk's code and by this: identical, and the same children born on the same days.
- **Not tried:** the running game. No build and no browser were allowed on this machine, so the panel was drawn to text only, and **there are no pictures**: look at it at phone width before it goes in. No real skip with an AI. In a skip of many years with daily arrangements the log keeps 2,000 nights, so nights past that are not looked at.
- **From the chat:** a name ("call her Rose"), what her husband knows, and that it has ended are filed as before and followed here. The other buttons are only on the screens: teaching the Advisor them would send the AI more.

## For the owner
1. It starts on **Never**. Should a new game start on "Only when I'm trying"?
2. "On the pill" written in a woman's notes no longer decides by itself once he lets the game begin one: he sets birth control on the Bloodline page. Is that right?
3. A husband who finds out may leave her, and then her affair has no partner on it. Is that what he wants, or should he always stay?
4. If a woman dies while she is carrying his child, the baby is still born on its day. Should it be, or should the pregnancy end with her?
