# The AI's words: one person's life, not a country

**2 January 2027 · links role ("Connect the game's systems") · `claude/project-thread-5sex27`.** Built on `try/editor` `d647f47c4`. Meant to join alone, before any of the links.

## For the owner
Where the AI was still told that Fate is a strategy game about a country, it now gets the words you said yes to on 1 January, and only those. It plans your projects with your own money and your own people, suggests things for your own life, and writes your Actions out the way you typed them. In a game where you play a country, nothing changed.

## What changed
- The words themselves: `src/Game/AI/lifeWords.js`, taken from `AI-WORDS.md` on `agents/board` at `500692929`. Each old passage is looked up in the prompt the game ships and that text alone is swapped, after a scenario's own words have gone in, so Rise to Power keeps its own.
- Used only where the player is one person: `gameplay.js` (`inLife`), and `main.jsx` for talks.
- Plans for a project and how far a goal has come now get the passage "Is One Person, Not a Country", which most requests had. Plans also get [His Means] in place of [The Country].
- Suggestions leave out International Reputation and Military Strength in a life.
- The Rules & AI page lists the new words (52 rows; `table.mjs`, `catalog.js`).
- Three tests looked for exact lines of code that changed here; they now look for the new ones.

**Not word for word on that page, please read:**
- The plan's answer form and the game's line about the highest cost both still said "constant 2026 USD". That part is taken out, or the AI would be told two currencies at once. Nothing was put in.
- His money is written with its mark, such as "£5,000".
- **The catalogue of rules was out of date before this** (sentences of the owner's own commits among them). Only these rows were added; `build.mjs` was not run over the rest.

## Tests
- `node --test src/Game/AI/lifeWords.test.js`: 6 pass. With `promptLimit` and `promptCache`: 33 pass. Notice, gradients and catalog of strings: 24 pass.
- The full suite, in parts: everything outside the scene editor, 2,151 files, 17,846 tests. 27 failed: the 22 language packs and the institution translations (known), two in `rules.test.js` and one in `skipNights.test.js` (they fail the same on `20a75b3bf`, without this change), and one in `militaryStanding.test.js`, which looked for the exact old line of code; it is mended and passes. The scene editor's 75 files, which this change doesn't touch, were still running when this was written: 366 passed, none failed so far.
- **What the AI is sent, before and after.** `scripts/demo/lifeWords.mjs` catches 21 kinds of request with a pretend AI, in `try/editor` `20a75b3bf` and here. (`d647f47c4`, merged since, only adds map files nothing reads yet.)

| Game | Result |
|---|---|
| A country | the same (a talk carries a random message id, which differs in any two runs) |
| A life | only the passages of the page differ, every name and date filled in |
| Rise to Power | the same passages, and its own stay |
| A life with no money | as a life, with the "no money" words |

- `scripts/demo/nativeEvents.sh` (a country, two skips): the same, letter for letter. With `NE_VARIANT=business`, where one plays a person, the skip itself carries the order to sum up the past when that is due and can't be asked for on its own; that order is section 9 of the page, and it differs as agreed (218 characters shorter, nothing else in the skip). The caught requests of all these runs are with the project's files, in `links/ai-words/`.
- A plan's price and what is taken from his money are the same sum (£200 in the example).

Size in characters, in a life:

| Request | Change |
|---|---|
| Plan for a project | +672 |
| How far a goal has come | +352 |
| Suggestions | −3,840 |
| Player's words into an Action | −3,045 (Rise to Power −1,775) |
| A scene begins / goes on / is summed up | −5,425 / −1,438 / −133 |
| A country's parties / figures | −38 / −17 |
| Rostra first posts / a place's posts / private message | −8 / −7 / −29 |
| Texts, group chats, dates, scene screen | −22 each |
| Talks / somebody new | −16 / −9 |

To see every difference: run `lifeWords.mjs <plain|rise|country|poor> <file>` in both checkouts and compare the files.

## Players see
The notice `2027-01-one-life` (minor). Picture: `pictures/notice.png`. Nothing else looks different.

## Open
- No real AI was asked, and no game was played by hand.
- Only checked as templates, not caught being sent: the war room, the world's story before the first day, units and borders on the map.
- Phrases about a country that the page doesn't name are left as they were, such as "while adding practical specificity" in the form an Action is answered in, and "[Its Projects Already]". Changing them needs a new yes.
- A scenario in another language keeps the old words. Somebody who had changed one of the old lines on the Rules & AI page finds that change no longer applies in a life; the new line can be changed there.
