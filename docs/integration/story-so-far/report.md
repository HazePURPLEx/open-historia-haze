# Your story so far: the first version you can play

**2026-12-27 · Claude (the editor's memory thread) · `claude/project-thread-si97ir`.** Built on `try/editor` `bc5da1e2a`. Kept off the test version until the owner has seen it.

## For the owner
**You** has a new page, **Your story so far**. It tells the whole campaign back, newest month first: who you met and married, children, jobs, businesses, money, votes, wars, finds and rockets, each on its day. Press a line and it opens that person, company or place; Back returns you to the same line. It works on the campaign you already have and costs nothing. Whether it goes in is yours to choose.

## What changed
- `src/runtime/storySoFar.js`: reads the records the save has and gives the months. It writes nothing.
- `src/Game/GameUI/you/StorySoFar.jsx`, `storySoFar.css`: the page. One line in `character.jsx`, one entry in each of the two lists of `characterTabs.js`.
- `notes.js`: the notice. `catalog-en.json`: 59 new strings.
- The space files are only read (`program.js`, `age/record.js`).

## How it keeps the rules
- **Never early.** While a skip is still being shown, the page ends the day that skip began, and says so. Somebody only texted or heard of isn't in it. A pregnancy is in it only from the day she told him.
- **Safe to have open.** The log, the nights, the scenes and the household's chronicle are never read. Events of his private life are counted, not quoted, with a press to Events.
- **No word lists.** The kind of record decides, never what is written in it.
- What only he knows has a small padlock.

## Tests
- `src/runtime/storySoFar.test.js`, 10 of 10: the order and the days, what is left out, pregnancies, nothing of bed, an unread skip, money, offices, secrets, an undone world, broken saves.
- Near tests, 220 pass, 0 fail (the notice, gradients, the catalog, and every test that names the pages of You). The full suite was not run: that is Alpha's.
- In a running game, on a made-up campaign of ten months: all 31 lines open what they tell of and Back returns to the same line; at 390 wide nothing runs off the side; the empty page; the page with a skip half read.
- The ten older scenario files (5.4.1 to 6.7, and Rise to Power 1.1) read without a fault. A campaign with 300 people and 5,000 events takes about 50 thousandths of a second.
- AI requests: unchanged. Nothing outside the page reads the new file, it saves nothing, and with the page open and scrolled the browser sent nothing but reads.
- Undo: the page is worked out from the save each time, so an undone skip is gone from it (tested on a world put back, not by pressing Undo in the game).

## Players see
Notice `2026-12-story-so-far` (minor). It must wait with the page, and its date set to the day it goes in.

Before (You, with no such page): `before.webp`. After: `after.webp`. On a phone, before and after: `phone.webp`. The people in the pictures are invented and their faces come from the scene maker.

## Open
- Not tried on a real long campaign: there is none here.
- Faces show where there is a photo or a portrait; otherwise initials.
- Money goes back only as far as the bank's own lines, and stops where they don't add up.
- Two dozen counts are kept of a business's crowd, so an old one's first 10,000 may be missing.
- Not in it, because the save keeps no day for it: when somebody died, a company sold or closed, a home bought, a country's systems taken over by the Net.
- If a skip files something under a day before the skip began, it shows before he has read that skip.
- Chosen while the owner slept: its place second on You, two world events a month at most, a minor notice and not a major one.
