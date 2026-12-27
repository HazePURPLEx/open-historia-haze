# Job 3, more research: the report

Branch `claude/project-thread-gd8lma` (the only one this helper may push), from `space/age` `6c7703069`. The table of names is [research.md](research.md), written out by `node scripts/space-age/research-table.mjs`.

Brought onto the one map since, on the slower tree and the new economy: what changed by it is in [one-map-d.md](one-map-d.md).

## What is there

- **Fifty more technologies on the same tree and the same record.** Thirty on Earth in five lines (Medicine, Energy, Machines, Food and land, Materials), twenty in space in two (Places, Living together). Every one moves a sum the game had before. `DAYS` and `COSTS` are not touched.
- **On Earth:** Science screen, a new page "New on Earth". It needs nothing in space. Days, prices and sizes are in `dials.js` `RESEARCH`.
- **In space:** the research page has a second button, "Places and people". Each of the Places needs somebody of the player's, or a laboratory, at one place. "Begin it when they are there" waits for the day they land.
- **Steps for ever.** A line with nothing left goes on in steps, each longer than the one before, kept as a count for each line. What they bring and how long they take: `research-pace.md`, "After the end".
- **No More Ageing.** Its card has a button for the player and a list of the people it may be given to.
- The update notice has a page "New on Earth", and what it said of the tree is put right.

## The rule on ageing

Only the day it stopped is kept (`stopped`), on the player's sheet, a person's card, and the record of a grown child. When they were born is never changed. `space/age/ageless.js` alone gives it, and the story, the AI and the editor can't write it on a card.

- 21 or older that day by every record there is of them. A year of birth alone counts as the youngest it can mean. An age that isn't known is a no, and so are two cards or records that don't agree.
- Every check on an age reads the birth alone, as before. A test goes through ten births on five days with and without it, and the answers are the same. If a birth is put right later to a child's, the day counts for nothing and they are a child everywhere.
- What is shown and told is `ageNow` in `ages.js`: cards, the player's sheet, the scene's line, Rostra, birthdays, the Web.

## What I picked

- Ageing is a press, for the player too. It doesn't happen by itself, and only Undo takes it back.
- A grown child of the player's can have it, by the day they were born on both records. To every other check they stay the player's child.
- Because checks read the true birth, having children still ends at the age it did. **For the owner:** should somebody who stays 30 go on being able to?
- Steps go on by themselves once begun, or with "Keep every line busy". That button is one for space and one for Earth. A game that has it on for space takes up the two new space lines too, and pays for them; Earth's wait to be chosen.
- One choice of funding for all of it.
- What moves a company, healing, the workshop or soldiers counts from the next skip, as finds on the Science screen always have. Rent and everything in space count from the day itself.
- Something of Earth's given to a country makes life better there and makes it need the player. It doesn't take it further in space. A step can't be given.
- Nothing of the fifty is told to the AI, the galaxy's own chat included, so that chat can't begin them by words. The one thing the AI sees differently is the age of somebody who stays as they are, in the same places as before.

## What is left

- The prices and days on Earth were a first guess; they are tried from a new game now (`research-pace.md`).
- Titan's Seas and the other Places read bases, colonies and people as they stand. If job 2 or 5 adds a new kind of place, `there.js` is where to add it.
- A grown child who had it before they had a card shows their true age on a card made later, until it is given again.

## How it was checked

- `space/age/more.test.js` and `ageless.test.js`: 20 tests, among them a year in one skip, in weeks and in 365 days to the penny, Undo to the byte, a game with none of it left as it was, and nothing in the AI's text.
- With all 115 found and every line busy, the tree's part of the save is 5.8 KB, and 6.4 KB after a hundred more years, which take 1.1 seconds to work out. Space's lines were then at steps 11 to 13 and Earth's at step 6.
- 11,333 of 11,367 tests passed in a wide run (23 known failures, one for new words since added, ten because a scene test's own setup lacked `ages.js`, since added). After the last changes the 108 files that touch any of this: 1,203 passed, none failed. The full suite is left to whoever joins it.
- Played with a pretend AI: gave No More Ageing to somebody, took it, began Light Steel, and skipped a month and then three. The requests held none of the new names.
- Pictures are with the project's files, under `space-age/next-stage/`, named `job3-`.
