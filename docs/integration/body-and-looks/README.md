# Your body and looks, as something people see (R-1)

**25 December 2026 · Claude B · `feature/body-and-looks`.** Built on `try/editor` (`b2d0792e4`), by [the plan](plan.md) he said yes to at 12:00 and 12:05.

## For the owner

**Step 1 can be played: the page, and who is told of it.**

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

No new request.

## Tests

The tests around it pass, five of them new. Built, and used in the game with a pretend AI at 1366 by 768 and 390 by 844: every field set, his head shaved by telling the Advisor, and put back. Not the full suite.

## Open

Steps 3 and 4: "Make my figure match"; training. When the game asks by itself whether anybody would text him first, it isn't told his looks: it doesn't yet know who is writing.
