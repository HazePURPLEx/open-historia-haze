# Job 4: factions

Branch `space/next-4`, from `space/age` `6c7703069`. Test version only. Nothing here is told to the AI.

## What is there

- **Four kinds come one after another**, two years apart at least and twelve at most: companies on his rockets, groups of countries with a base on the Moon, the people of a city, and people round other stars after sixty years. Rules in `factions.js`, what they are and hold in `theirs.js`, every number in `dials.js` under `FACTIONS`.
- **Each wants one thing at a time.** It comes as a choice with three answers (give it, trade it, say no), and each says what it does and costs before he presses. Two at most wait at once.
- **Mood, 0 to 100**, goes one step a month towards what they think of him: what they have had, what he refused in the last ten years, Living together, a leader he knows, his visits, how far away they are, how many there are. The page lists each of these with its number.
- **Happy** (70 and over): a quarter more money and faster growth. **Unhappy** (under 30): work stops for 90 days. Under 20, once they have stopped work at least once, they say they will go.
- **Going.** Always told 366 days before at least, never in their first five years, and never in the same skip they said it in. What is theirs stands where it was, pays its own way and brings a fifth as trade. They can be won back after a year for money, or come back for nothing if they like him again. Nobody attacks, takes or kills.
- **The choice that stops a skip** is in `age.choices.open`: `{ id, kind: "faction", on, about, name, want: "go", stops: true }`. Job 2 reads `stops`. It comes even when other choices are waiting.
- **On screen:** a Factions page on the Space screen, their choices on the overview, their flag on a colony's page, a sea-green mark for what has left on worlds and in the galaxy. News, "What changed" and the history of changes have their lines. The notice has a section in "Life up there".

## What I picked

- Names: companies and groups of countries are named after orbits, trades and craters on the Moon; people are named after their own colony or region. No made-up persons and no real companies.
- A group of countries needs two with a base; up to four go together.
- His own capital (Nova Prime) is never a faction.
- Letting them rule themselves keeps them for good, for half of what they bring.
- A present once a year, for three months of what they bring.
- The Living together line is read by its exact name in the tree. Until job 3 is joined it counts nothing.

## What is left

- The Advisor can't answer a faction by chat, and the facts line still says he has a colony that has left. Both belong to `space/next-told`.
- Once a faction has had everything on its list, it asks for nothing more. There are three or four things for each kind.
- In one long skip nobody can leave: they say so, and go in a later one. That is meant, so that he can always answer.
- Job 2's skip isn't here yet, so stopping it was checked only by the record.
- `dials.js` holds my group alone, as agreed. Others join theirs.

## How it was checked

- `factions.test.js`, 13 tests: how each kind comes, a year in one skip and in 365 the same, every answer, strike, warning, going, coming back, a game with none saving as before, and Undo back to the byte after every press.
- The space tests, the Space screen's, the notice's, the no-gradient and the word list's: 274, one failure (an icon name in the notice), mended and that file run again. The rules' own 185 and the word list's were run again at the end, all passing. The full suite was not run.
- A hundred years in code, once refusing everything and once giving everything: twelve factions, 3,079 and 3,128 characters of the save, much as at fifty years (3,206 and 2,972). What he answered them is forgotten after a year, so it doesn't pile up; the list of everything else he has decided had grown before this job and still does, to 200 rows at most.
- Played in the built game at 1366 by 768: a wish given, one faction let rule itself, both saved. Separately, four months skipped with a pretend AI, and the three requests of that skip searched: no faction's name in them.
- Not tried on a real AI or a real graphics card. Undo was checked in code, not pressed on screen.
- Pictures: `space-age/next-stage/factions/` in the project files.
