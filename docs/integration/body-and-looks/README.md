# Your body and looks, as something people see (R-1)

**25 December 2026 · Claude B · `feature/body-and-looks`.** Built on `try/editor` (`b2d0792e4`), by [the plan](plan.md) he said yes to at 12:00 and 12:05.

## For the owner

**All four steps can be played. Step 1: the page, and who is told of it.**

- **You, Body and looks** has a field each for height, build, how defined you are, skin, face, eyes, hair, beard, marks and how you dress. Your own text is below them, untouched.
- **How good-looking you are** is ten buttons. You pick; the game never changes it.
- **The Advisor, time skips, scenes and calls** are told it as you set it. The page shows you the line they get.
- **The story can change** your hair, beard, clothes and marks, never your height, build, face or mark out of ten. The page says what changed and when, with "Put it back".
- **The price of being good-looking is gone.**

**Step 2: texts, group chats and the dating app.**

- **Somebody who has met you** knows how you look when they text. So does anybody you have sent a photo to, and anybody you matched with. Somebody who has never seen you isn't told.
- **A group chat** is told once, and who in it has never seen you.
- **The dating app** goes by your mark out of ten: the better it is, the more like you back. They still choose for themselves. With no mark set it is as it was, about one in three.
- **A woman who knows you only as one of your other lives** isn't told your own looks.
- **Any photo you send counts,** whatever you say is in it: the game doesn't read your words to guess.

**Step 3: "Make my figure match".**

- **A button on the page** sets your figure in scenes to your height, build, definition, face, hair, eyes, skin and beard. Its clothes and other sliders stay as you have them, and it never happens by itself.
- **Yours only,** never anybody else's figure. After it you change what you like by hand, with "Edit how you look".
- **The figure can be from 160 to 205 cm.** Taller or shorter than that, the page says so, and everybody is still told your own height. Marks don't go on the figure.

![Before and after the button](figure.jpg)

![](button.jpg)

**Step 4: training shows.**

- **Every session you keep counts,** when time skips: training you put in your week, and routines that build Fitness.
- **12 sessions** make you a step more defined, **40** a step more built. You can switch the second one off.
- **It only adds.** A missed session takes nothing away, and it stops at the top step.
- **The page shows** how far to the next step, and what changed and when, with "Put it back".
- **Not counted:** training a power, and a routine that builds something else. The game goes by what the routine says it builds, never by its name.
- **Where you haven't picked** a build or how defined you are, the sessions wait till you do.
- **Your Fitness number** goes on being moved by routines as before.

![After a month of the gym](training.jpg)

![What has changed](changed.jpg)

![On a phone](training-phone.jpg)

![](page.jpg)

![The story changed something](story.jpg)

![On a phone](phone.jpg)

## What changed

- `src/runtime/appearance.js`: the fields, the story's changes, and the line that is told. Kept as `character.appearance`, empty till he sets something.
- `character.js`: a `[CHARACTER] look set` line, from the Advisor and from a skip.
- `powersInPlay.js`: the "cost" rule is out.
- Three places looked for words such as "athletic", "charm" or "attractive" in his text or his powers' (`privateContinuity.js`, `sceneDrive.js`, `commitments.js`). They go by the build and definition he set, his mark, and the power called Magnetism as it is set. **In a game begun before,** a body only described as athletic counts again once he sets his build.

## What the AI is sent

Measured on a Rise to Power game five weeks in, his mark at 10 or 9:

| | Before | Nothing set yet | Everything set |
|---|---|---|---|
| A time skip, his part of it | 18,823 | 18,298 | 18,662 |
| The Advisor, his part of it | 29,833 | 29,320 | 29,493 |
| A scene or a call | 700 | 700 | 873 |

A text is told one line more, under 150 characters, and only for somebody who has seen him; a group one line for all of them; the dating app one line of what he set. Nothing where he has set nothing.

Training sends the AI nothing. No new request.

## Tests

The tests around it pass, sixteen of them new. Built, and used in the game with a pretend AI at 1366 by 768 and 390 by 844: every field set, his head shaved by telling the Advisor, and put back; the button pressed, and the figure looked at before and after; a month skipped with the gym every day, which gave 30 sessions and both steps. A text, a group and the dating app were tested in code, not in the browser. Not the full suite.

## Open

- When the game asks by itself whether anybody would text him first, it isn't told his looks: it doesn't yet know who is writing.
- The marks he sets don't go on his figure.
