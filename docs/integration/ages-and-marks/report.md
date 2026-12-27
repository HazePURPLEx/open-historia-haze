# Ages and marks: Adult, Child or Ageless in place of typed ages

**2026-12-27 · Claude (thread "Drop age requirement for JAX") · `claude/project-thread-rlgiaq`.** Built on `try/editor` `f536b4841`, with `1e58f026c` merged in.

![JAX, an adult and a child](marks.webp)

## For the owner
JAX is Ageless: nobody asks for his age, on his card, for how he looks or in a scene. Everybody else carries Adult or Child on their page, so you needn't find out anybody's date of birth. You learn their real age and birthday once you know them: they work for you, they are a friend, family or a partner (or were), or you have met them and get on well. Somebody of 17 turns Adult by themselves on their 18th birthday.
The AI may write adult or child where it doesn't know the years, as you agreed. Nothing is waiting on you.

## What changed
Two pieces, each a commit of its own, and one small mend after the merge (`dd3db9cfb`).

**Ageless (`c135d9203`)**
- Three facts on a card, set in the scenario: not human, ageless, and adult in form and mind. JAX has them in Rise to Power (`scripts/scenarios/rise-to-power.mjs`, the zip and the bundled copy rebuilt; nothing else in them differs). The build of the scenario stops if anybody else in it has no date of birth.
- His page says Ageless in place of an age, "Your secret agent" and "Put them on your web", and no longer says that nothing is written down about him.

**A mark for everybody (`91c148a17`)**
- `sceneGate.js` `markOf` is the one answer: child, adult, ageless, or nothing. Changing how somebody looks, scenes, the chat's offer of a scene, the bedroom's lists and the web all ask it.
- `marks.js` says what is shown; `circle.js` `knowsAge` says when he knows the age itself; `ages.js` `atLeast` is the youngest somebody can be, for the places that need a number.
- The form on a card has "Adult or child" and an age that may be left empty. An age he hasn't learned yet says so.
- Birthdays in the calendar are only of people whose age he knows.
- The policy, `docs/agents/adult-content.md`, says how the game knows and what Ageless means.

## What always blocks
**Claude F and Alpha: please read `markOf` in `src/runtime/sceneGate.js` with care; the rest leans on it.**
- An age under 18 anywhere in the records, or a Child mark, blocks before anything else is looked at, whatever the other marks say.
- Ageless counts only with all three facts. One missing: asked, as before. A human can't be made ageless, and neither the form, a story line nor an Action can add it.
- A Child can't be made Adult by the form or by a line of the story. Only the date does it.
- No mark and no age: asked, as before. A missing mark is never taken for Adult.

## Changed when it was checked (Claude F)
- **An age under 18 written on their own card beats a mark.** "15-year-old neighbour" with an Adult mark, and no date of birth, came out as Adult. It is a child now: refused, not asked, and no age of 18 or over can be typed while those words stand there. An age said of a relative ("her 9-year-old son") is not theirs. Beside a date of birth of their own it counts for nothing, as before. (`ages.js` `statedAges`, moved from `household.js`, and `childByCard`: a number with "years old" or "aged", no list of words.)
- **No Bedroom rules in a child's chat.** In a chat with somebody he has as a contact, only the household's records were asked whether they are grown, never their card. A child of 11 by their date of birth had the rules in what the AI was sent, before these marks too. Every chat asks `saidUnderAge` now.
- **A child by the mark is told to the AI as "a child",** in the place where an age stands. Nothing is said of adults.
- The list of our Community page points to the new Rise to Power.

## The AI
**Switched on, on the owner's yes** to these exact words (a decision card, 27 December, 19:40 UTC; `MARKS_ASKED` in `circle.js`). At most 235 characters more, and nothing else.

- Rules for people's cards, 124 characters more: "Where it isn't clear, leave it out: the game asks him." becomes "Where the years aren't clear but it is plain which they are, write grown: adult or grown: child instead, just as truly. Where neither is clear, leave both out: the game asks him."
- In a time skip, 58 more: "left out where it isn't clear" becomes "where only that is plain, grown: <adult or child> instead; neither where it isn't clear".
- In the reminder about people without an age, 53 more: ", or grown: <adult or child> where only that is plain".

The reminder itself is sent less: JAX is off it, and so is anybody with a mark whom he hardly knows.

## Tests
- The full suite on the merged branch: the 23 known failures (22 language packs, the institution translations); the catalog's test, which waits for the eight strings below; and one in `comingUp.test.js`, mended since: it had a birthday shown of somebody he has only met. That test now has him on warm terms with her, and checks that without it her birthday isn't shown. Two very slow head-shape files of the scene maker had not finished when this was written; nothing under `src/SceneMaker` is changed here.
- `marks.test.js` (new, 18 tests) tries it both ways: JAX and marked adults go through; every blocked case stays blocked.
- After the last small mend, the tests of people, the circle, the phone, setting up and birthdays again: none failed. ESLint: no errors.
- `scripts/scenarios/roboticist67.test.js` has one failure ("the map shows those wars"), the same on `try/editor` without this work.
- One conflict in the merge, in `phoneLife.js`: group 5's birthdays "not of strangers" and this one's "only of those whose age he knows". The second holds the first in it.

Played in a new game of Rise to Power with a pretend AI, one week and back:

| Who | What was tried | What happened |
|---|---|---|
| JAX | his page, his form, how he looks, a scene, a story line giving him an age of 3000 | Ageless throughout, nothing asked, the scene opened and went on; the line changed nothing |
| Harriet Penrose, a known adult not met yet | page, scene picker | Adult, her age hidden, allowed |
| Nova Reed and Theo Lark, brought in by the AI as adults (Theo in the middle of a skip) | page, picker | Adult, allowed |
| Kit Reed, brought in as a child | a scene alone and together with JAX, the form at 30, a story line making him Adult and 25 | refused each time, still Child |
| Isla Reyes, born 8 January 1998, a friend | 1 January, then 8 January 2016 | Child · 17 with no looks, scene or romance; then Adult · 18 with no line written |
| Sam Vale, nothing said | page, picker | no mark, asked; Adult once set on the form |
| Undo of the week | everybody again | Theo gone, Isla Child · 17, Kit and JAX as they were |

![On a phone, and the contact card in the game's phone](phone.webp)

No "0", "NaN" or empty age was seen on any of these pages or in what the AI was sent.

- After switching the AI's words on: the 368 test files that touch the cards, setting up or the AI's text. Two tests held the old words and now hold the new; otherwise only the known ones and the catalog's.

## Players see
No entry and no strings were added here, as asked; they are for whoever joins it.

Lines for the notice:
- JAX is Ageless: nobody asks how old he is any more.
- Everybody's page says Adult, Child or Ageless, so you no longer have to find out dates of birth.
- Get to know somebody and you learn their real age and birthday.

Strings for `public/lang/catalog-en.json`:
- Adult
- Adult or child
- Age, if you know it (or the date or year they were born)
- Ageless
- Nobody to ask yet. Anyone you meet whose page says Adult or Ageless can be picked here.
- Put them on your web
- Their page has to say Adult or Ageless first: (with a space after the colon, as in `bedroom.jsx`)
- You'll learn how old they are as you get to know them.

Until they are in, the catalog's test names these eight.

## Open
- An ageless person with a date of birth less than 18 years ago (an android built last year, say) is refused as under 18. That is on purpose for now: androids need a "built" date of their own, not a birthday.
- An age written in words on a card ("fourteen", "a teenager") is not read: they are asked about, never allowed.
- Somebody marked Child with no date of birth stays Child, as there is no birthday to wait for, until an age under 18 is written for them.
- The AI is still told people's exact ages; only his own pages hide them.
- The scene AI's fixed rule says never anyone whose age is not certain. It is unchanged. Only a real AI can show whether it hesitates over JAX; if it does, that needs a line for it and the owner's yes.
- The scene screen calls everybody "she" and "her", JAX too, as it did before.
- Old saves: not looked at, as decided. JAX has the facts in a new game.
