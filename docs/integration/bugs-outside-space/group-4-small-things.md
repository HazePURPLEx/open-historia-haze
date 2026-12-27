# Bugs outside space: group 4, the small things

**27 December 2026 · Claude (Fix bugs outside space) · `claude/project-thread-zz3txw`.** Built on group 3 as Claude F passed it on (`7fd979ebf`). For Claude F to check.

## For the owner
When the AI fails, the game now says so in plain words. The skip buttons say why several of them end on the same day. A row of small wrongs on You, Business, the Underworld and the phone is put right.

## What changed
- **B-550 · The skip buttons past a vote.** Dates read "5 May 2016". Above the first button that is cut short: "Longer skips stop on 5 May 2016", and the vote's name. "Custom" fits its box. `time.jsx`. (Where it is the Net that stops him, only the day is said, as before.)
- **B-551 · The program's own words when the AI fails.** "The AI's answer couldn't be used, so nothing was changed. Try again." What a provider says (a refused key, no credit) is still said, without the task's name. The log keeps every technical word. Held skips read plainly too. `failureSaid.js` (new), `gameplay.js`, `gameplayLazy.js`, `advisorRequestModes.js`, `finding.js`. The scene screen says failures in its own way and is as it was.
- **B-552 · You.** "Show all 16" under Powers. After a year's skip a stat shows a month's share, not the year's fall. "See Harriet Penrose" no longer has "with Harriet Penrose" after it. The Fortune setting has no "(its key)". `characterScreen.jsx`, `character.jsx`, `yourStats.js`, `growingLife.js`.
- **B-553 · Business and money.** No "Companies 0" beside something he runs himself. A buyer's offer on Deals leads to Investors, where he can say yes. Selling outright says the money counts for tax. Research is in what goes out each year. The tax lines have no bare "180.71k" in them. `corporation.jsx`, `investors.jsx`, `deals.jsx`, `science.js`, `phoneLife.js`, `character.js`.
- **B-554 · The Underworld's rule and its fights.** No rule of play is wrong: at Fitness level 5 every fight takes a day, and the page didn't say so. It does now, to somebody who has it. `UnderworldTab.jsx`.
- **B-555 · Wording and looks.** "Sophie Sterling's husband". "Since" for somebody he is only talking to. An empty Events panel says what will be there. "Your year", with the years on its dates. Up to three robots with nothing to do are shown, not folded away. An app he opens himself on the phone has no "‹ Harriet Penrose" on it. A long name goes over the date, whole. `strangers.js`, `PersonPage.jsx`, `time.jsx`, `recap.js`, `YourWeek.jsx`, `robotsTab.jsx`, `trail.js`, `phone.jsx`.

No word lists. What failed is told by what the error carries, never by its words. No Action is changed or capped, and no rule of play.

## Tests
- New: `failureSaid.test.js`, and more in `growingLife`, `phoneLife` and `recap`. The page-only mends (dates in the skip panel, Show all, the links on Deals, the robots, the way back) have none.
- Tests brought up to date for wording that changed: `foldedSkip`, `advisorRequestModes`, `tax`.
- Every test in `src/Game/AI` (3,927) and `src/Game/GameUI` passes, and those in `src/runtime` near these files. `i18nCatalog.test.js` fails only on the new strings below. The whole of `src/runtime` was not run.
- **The AI is sent the same:** five skips from January 2016 to the 2017 election, `7fd979ebf` against this, the same byte for byte (511,262).
- **Tried in the built game,** pretend AI, Chromium, 1600x900: the skip panel on 8 January, a search on the dating app that the AI answers wrongly, the way back from a text to another app, the name in the date bar, You, the Underworld and Deals.
- **Not seen in the built game:** "Show all" under Powers (this start had eight on), a buyer's offer on Deals and what selling outright says, the Underworld's line at Fitness level 5, a year's summary, the robots, the Events panel with nothing in it.
- **Not tried:** phone width, Firefox, a real AI.

## Players see
![Why the longer skips stop](images/skip-dates.jpg)
![What a failed search says](images/plain-words.jpg)
![A name, whole](images/name-in-the-bar.jpg)

New strings for `catalog-en.json`, as the test names them:

- `"The stat your Fortune is kept in"`
- `"Say yes, or ask for more, on Investors. Refusing here closes the same offer."`, `"See it on Investors"`, `"Refuse the offer"`
- `"None yet. What you run yourself is below."`, `"Sell it for good? It counts as income, so any tax on it comes with your next time skip."`
- `"A fight is always won, and at your Fitness each takes a day, however many they are."`, `"A fight is always won. It takes twice their men divided by yours, in days, one fight after another."`, `"Streets cost a year of what they bring, or less for a name they know. Join with a gang and it keeps its streets, and its men count as yours. Each borough you take builds your Street name."`, and the first and the third as one, with a space between
- `"Longer skips stop on"`, `"Longer skips stop on {{jumpLandingLabel}}"`, `"Nothing has happened yet. Skip some time, and what happens shows here."`
- `"Show all {{onCount}}"`, `"Corporation tax, {{company}}% of the profit"`, `"Income tax, {{personal}}% of earnings"`

For `notes.js`:

- "When the AI gives an answer the game can't use, it says so plainly, and that nothing was changed."
- "The skip buttons say which vote stops a longer skip."
- "What your research costs is in what goes out each year."
- "A buyer's offer on Deals takes you to where you can say yes."

## Open
- Nothing for the owner.
- **Couldn't make it happen (B-551):** a skip answered in the wrong shape passing as a quiet week. With no events and no summary the game asks once more, then says the skip failed.
- **Left:** his initials where others have a face, and "he" in the words of a scenario's powers (B-552). A sale between two skips isn't in the next summary, and one business page says a sentence twice (B-553). Two boroughs have no name at the zoom the map opens at (B-554). One line for every technology of a field, "Become…" only typing "AS >", the lock on the black market, forms in Your days, a lost vote in the summary (B-555). Two skip choices show without scrolling at 1600x900 (B-550).
