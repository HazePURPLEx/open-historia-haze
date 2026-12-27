# Bugs outside space: group 5, what was left of the small things

**27 December 2026 · Claude (Fix bugs outside space) · `claude/project-thread-zz3txw`.** Built on group 4 as Claude F passed it on (`7fc2e21ff`), with `try/editor` `338441d51` merged in. For Claude F to check.

## For the owner
Your summary after a skip now also has what you sold or bought just before it, and the votes you stood in, won or lost. Every borough has its name on the turf map. Each technology says what it does itself. More skip choices show at once.

## What changed
- **B-553 · A sale between two skips.** "Money" in the summary has a part of its own, "Between this skip and the last": what was sold, bought or paid after the last skip landed. It is in neither sum, as it is no part of those days. Each summary keeps how many lines of its last day it had seen (`seen`), so nothing is told twice. A summary written before this has no such count, so the first skip after it shows none. `recap.js`, `schedule.js`, `YourWeek.jsx`.
- **B-555 · A vote he lost.** "Votes" in the summary: "Hackney council seat, Labour, 39.7 to 31.7 to 9.8. You lost". Those he stood in, put somebody up for or worked for, won or lost; "Your side lost" where he only worked for one. What he did over the Net stays off it. The votes are counted after the summary is written, so they are put in once the period's days are gone through. `votes.js` `votesRecap`, `recap.js` `withVotesTold`, `gameplay.js`.
- **B-554 · Boroughs with no name.** A name with no room at its area's middle goes higher or lower on the same ground, a little over the edge if it must, never over another name. His own mark no longer covers a name either. `turfOver.js`.
- **B-555 · One line for every technology of a field.** What it does itself comes first, from the sums it is really in: "Your music finds listeners 25% faster. Like all of Craft: the Workshop builds faster, …". Next to each on Working on: its own line only. One with nothing of its own says what its field does. No sum is changed. `techAtWork.js` `techSaid`, `science.jsx`, `WorkingOn.jsx`.
- **B-555 · "Become…".** It opens his identities by name; one pressed puts "AS > Nightshade" in the box. With none, it says so. A command that waits for a name leaves a space after it. `advisor.jsx`, `quickCommands.js`.
- **B-549 · People he has never met.** They're off the list on Your three lives and off the names to add on the bedroom page. The lists only. `circle.js` has the one test for it now (`isStranger`), which the phone and the planner use too.
- **B-550 · Skip choices.** The panel is as tall as its choices, up to the screen's height: five show at 1600x900 under three votes, where two did. `time.jsx`.
- **B-553 · The sentence said twice.** Why a business loses money stood under "Needs from you" and again beside its figures. Once now. `ventures.jsx`, `BusinessPages.jsx`.
- **B-555 · Your days.** The boxes of a form line up where one label takes two lines. `schedule.jsx`.
- **B-555 · The black market.** Nothing locks it: the padlock was the button that opens it. It says "Black market" beside it now. No rule is changed. `phoneShop.jsx`.
- **B-552 · His face.** The round with his initials can be pressed to put a photo there, as on anybody else's page. How he looks in the scene maker still shows by itself once saved. `characterScreen.jsx`.
- **New, found on the way: a debt counted every week.** A business that couldn't pay its bills had the whole unpaid sum in its result again at every count. A café losing about £2,300 a week showed −£27,036 for six weeks. A count's result is now its own days only. What is charged, what is owed and what the staff do about it are as they were. `ventures.js`.
- **New, found on the way:** a café with a price said "It makes no money yet: set how it makes money". It doesn't now. `ventures.jsx`.

No word lists: "Become…" is known by the command's exact form, `AS >`. No Action is changed or capped, and no rule of play.

## Tests
- New: `turfOver.test.js`, and more in `recap`, `races`, `techAtWork`, `lives`, `quickCommands` and `businessGaps`. The page-only mends (the skip panel's height, the sentence said once, the form's boxes, the words by the padlock, the photo, the café's line) have none.
- **Group 4's own miss:** `ownBusinesses.test.js` test 1 didn't know of the `research` figure. Mended by itself in `9088ceeba`.
- All of `src/runtime`, `src/Game/AI` (3,934), `src/Game/GameUI` and `src/Game/PoliticalMap` were run. What fails: the language packs and the institution translations (known), and `i18nCatalog.test.js` on the new strings below. After the last mend (the debt) only the business, venture, war and story tests were run again.
- **The AI is sent the same:** five skips from January 2016 to the 2017 election, `338441d51` against this, the same byte for byte (801,150). Three more with a player who has no money and three businesses: the same (1,095,474).
- **Tried in the built game,** pretend AI, Chromium, 1600x900: the turf map, the skip panel, a council seat stood for and lost, something bought between two skips, a year's summary, Working on in Science, "Become…" with one identity, a business that loses money, a routine's form, the Shop, You, and the robots.
- **Set by hand in the saved game to get there:** the business, the money, the robots and the year 2018.
- **Not seen in the built game:** a vote he only worked for, "Become…" with no identity, a photo put on, the two lists of B-549, the café's own line and the debt (their tests pass), and a technology's two sentences on Everything there is.
- **Not tried:** phone width, Firefox, a real AI.

## Players see
![Every borough has its name](images/turf-names.jpg)
![A vote lost](images/lost-vote.jpg)
![What each technology does](images/what-each-does.jpg)
![More skip choices at once](images/skip-choices.jpg)
![Who to become](images/become.jpg)

New strings for `catalog-en.json`, as the test names them:

- `"You won"`, `"You lost"`, `"Your side won"`, `"Your side lost"`
- `"Between this skip and the last"`
- `"Who to become"`, `"You have no other identity yet. New identity makes one."`

For `notes.js`:

- "Your summary after a skip says what you sold or bought just before it, and how the votes you stood in went."
- "Every borough has its name on the turf map."
- "Each technology says what it does itself."
- "Become… lists your identities to pick from."
- "The Timeline shows more skips at once."
- "A business in debt no longer counts the same unpaid bill as a new loss every week."

## Open
- Nothing for the owner.
- Left: "he" in the words of a scenario's powers (B-552), as that text goes to the AI. Under each summary line of a business stands what it made, paid or not: the money that left him is under Money.
