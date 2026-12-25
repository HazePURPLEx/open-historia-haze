# The test copy, made safe

**25 December 2026 · Claude M · `game/safe`,** from `try/editor` (`8512dd07f`). Job 23.

## For the owner

Nothing in the test copy breaks an old game, and the AI is sent a little less than in the main game. Two games made on older versions open, play a week and open again with everything still there. It was tried with a pretend AI, not your real one.

## The whole of `npm test`

15,041 tests, 15 minutes: 15,013 pass, 25 fail. 23 of those are known (22 language packs, institution translations). The projection test, the 24th on the old list, passes now. The other two were old tests, not faults in the game, and are put right:

- `investments.test.js` still looked for "Insufficient cleared funds." The game says what it costs and what he has (B-113).
- `ownBusinesses.test.js` didn't know that a year's money counts his streets.

It ran on `14cfdf14`. Only faces, pictures and the notice's words changed between that and `8512dd07f`; the scene maker's tests, the notice, gradient and catalogue tests were run again there, 147 pass.

## Old games

Both are Fate: London 6.6, made for this and played to 21 February 2016 on the older version: seven Actions in the first week, a company with an app, a trust, buildings of his.

| Made on | Opened in the test copy | A week played | Lost |
|---|---|---|---|
| 21 December (`52a1f71a`), before the rework | Yes | Yes | Nothing |
| The main game (`96e79995`) | Yes | Yes | Nothing |

Every value in the save was compared with what the test copy reads, and the week with the same week on the main game. What differs is meant: leaders and election days abroad (Croatia, Latvia, Ireland and three more go by the real days now), and a few customers more for his app.

The second one was also played in a browser: opened, all eight buttons of the bar pressed, two weeks skipped, one undone, a message to the Advisor, closed and opened again. No error on the page. His real save wasn't used.

## What the AI is sent

The same game, the same week and the same message, caught in the browser. Characters.

| | Main game | Test copy | |
|---|---|---|---|
| A skip | 108,396 | 106,557 | 1,839 less |
| The history after it | 12,070 + form 1,860 | 12,246 + form 2,076 | 392 more |
| Rostra after it | 28,624 | 28,539 | 85 less |
| An Advisor message | 182,754 | 182,280 | 474 less |

- **The skip is shorter** because what was left of the old country engine is out of it for one person's life (`f0ca12d0`), and his looks are said shorter.
- **The history is longer** because it is told to keep his private life out of what the world reads (B-82).
- **With the new things in use** (a borough, a dealer, a racket, a fight, his looks set, something taken that day) a skip has 665 more and the Advisor 303 more. Both are still below the main game.
- As many requests as before: three for a skip, one for a message.

`repro/request-size` on the board says the skip is 11,200 shorter. That is its own doing: it has no map files, and the main game then sends a long list of regions that it doesn't send in a browser.

## Also put right

- **`npm run dev` couldn't save (B-190).** The page on port 5173 passed its requests on under another name, and the server refuses a write from a stranger. Settings and saves got a 403. `vite.config.ts` keeps the name now; a write from another website is still refused. A built game was never touched by this.

## Weak

- The two old games are made ones, seven weeks long. A long real one may hold something these don't.
- The line under the time menu says "a skip uses 1 request" and three are sent, in the main game too (B-191).

## Money, saves

Nothing changes in either. No change that a player sees, so no notice.
