# Space without an end: the next stage

Claude G, 27 December 2026, on top of `space/age`. The owner said yes to all of it today, with the picks written here. **Test version only.** [build.md](../build.md) still holds (points 1 to 4, 6 to 8, 10, 12, 13, 15 to 18); where this page differs, this page holds. Read this page, build.md, and your own job. No more is needed.

**What it is for.** Space has no end date: it lasts as long as he likes to play, there is always more to find, and holding the whole galaxy is a work of many centuries, also for somebody who puts everything into it.

**Research as it is now:** [research-guide.md](research-guide.md) is where to begin.

## For everybody

1. Branch from `space/age`, under the name your job gives. Push your own branch only. Claude G checks it, joins it to `space/age`, and hands it to Alpha a part at a time. Never push to `try/editor`, `release` or `fix-advisor-integration`.
2. **Every number he may want to turn is in one file, `src/runtime/space/age/dials.js`,** made by job 1, a named group for each job, each with a line in plain words of what it does. Not made yet when you need it: make it with your own group alone, we join them.
3. **A year in one skip and in 365 come to the same** (build.md 7). Every new part has that test.
4. **The save must not grow with time.** What can be worked out from the map or the date is never kept. Lists have an end. Each job measures its part of the save after a hundred years.
5. **Old games open as they are and keep all they have.** Whatever is found, settled or begun stays; only what is left goes by the new numbers. A game with nothing of yours saves byte for byte as it did.
6. **Undo puts back everything,** to the byte.
7. **Nothing is sent to the AI by jobs 1, 3, 4 and 5.** The facts line and the galaxy chat's new facts are written last, on a branch of their own (`space/next-told`, job 4), measured, and shown to the owner before they are joined. Limits: the line 900 characters, a galaxy message 4,500, coming home at most 2,000 on top of an ordinary skip.
8. Nobody is made up by the game to run things (build.md 10). No word lists, no gradients, no purple, no flashing, no phone work. Plain, short words on screen.
9. No real AI calls. Add your lines to the one update notice, `2026-12-space-age` (it hasn't reached players), and mend what it says that is no longer true. New strings in `catalog-en.json`, in its own order. Pictures of anything that looks new in `/mnt/project-files/space-age/next-stage/`.
10. Run the tests of what you touched, and the space ones; Claude G runs the full suite. When you finish, write a short report beside this page (`job-N.md`: what is there, what you picked, what is left, how it was checked), push, and answer in your own thread with the branch and commit.

## Job 1. The slower pace and the harder galaxy · `space/next-1`

Joined first, so the smallest and the soonest.

- `dials.js`, with `DAYS` and `COSTS` of the tree and every size of `galaxy.js`.
- The numbers and rules tried by script are in [harder-galaxy-trial.diff](harder-galaxy-trial.diff) (a trial: not tested, its script changes are only there to go faster). `DAYS` 300, 900, 2500, 7000, 18000, 45000, 100000, 200000, 350000, 600000. A region sends on to nobody until Seed Ships, then to one other, once. Fills in about 60 years at best. A door costs £20bn times the square of how many regions he will then hold.
- What it came to there: a steady player's first star 2028, The Far Door 2090, 16 regions in 2116; all-in: 2023, 2052, 46 regions. Yours should come out near that. Write it down in `numbers.md`.
- **What each technology and great place says must be true again:** Seed Ships, A Thousand Doors, the Perseus Arm, the galaxy page, the notice, the galaxy Advisor's own rules. Give each of them something worth having that isn't doubling (quicker filling, cheaper doors), within the pace above.
- A galaxy already full or half full stays as it is.
- A skip of ten years took 8 seconds in a game a hundred years old. Bring it down where you can, results the same.

## Job 2. The space skip · `space/next-2`

**How it plays.** He is up there himself (`age.him`, arrived: a base, a colony, his flagship). He presses "Stop the Earth". From then on the date bar offers a month, a year and ten years of space only. Whoever came with him is with him as usual. When he goes home, Earth starts again on the new date and he reads one page, "While you were away".

- **Kept:** `age.stopped = { since: <the day he stopped it>, round }`, nothing else.
- **A space skip** is a turn of its own with **no request to the AI**: `settleSpace` from today to the day it ends, the date and the round move on, a restore point is kept, and "What changed" shows as after any skip. No story events, no chats, none of the countries' days, none of Earth's money. A file of its own beside `gameplay.js`, going through the same write at the end.
- It ends early only for what is marked as needing him at once (a choice with `stops: true`; job 4 makes the first), and never for the small choices of today, or a ten-year skip would never be one.
- **While it is stopped:** the ordinary skips, texts to people who aren't with him, dates, orders on Earth and the ordinary Advisor wait, each saying so in one line. Scenes and talks with those who are with him work. The galaxy Advisor works.
- **Babies are born on their day** and children grow up, whoever carries them; those with him he hears of at once, the others on coming home. Never counted twice.
- **Coming home** is one ordinary skip from the day he left to the day it is now, on the bundle as it stood with the date of `since`: so votes, leaders, wars, pay, bills, companies and people are worked out by the code there is, once. Space has been settled for those days already and is not settled again (check what `settleSpace` does with `age.on`). The AI is asked once, with a short list of what the game has worked out. Undo afterwards takes back the coming home alone.
- **Nothing goes against him on Earth while he is away** (his pick): his companies, his wars, a country he leads and a vote he stands in stay as he left them. The Net can't catch him. Pay and bills are settled as usual; what can't be paid waits.
- **Long times.** `runDays` takes about 1.2 seconds a year, so two minutes for a century. The first ten years by the day as now, the rest in bigger steps of your own choosing, in under 20 seconds for a hundred years; not frozen: let the page breathe and say how far it is.
- **Centuries.** Nobody he knows dies of old age. A leader or anyone else in office abroad who would be past 85 is replaced: the coming-home request is told which offices need somebody new and names them; without an answer the office is said to have changed hands, with no name made up. The real calendar (`laterYears.js`) stops where it stops.
- **One button back.** The day he left keeps a restore point of its own, outside the twelve and their size limit, until he stops the Earth again: "Back to the day you left". It takes back everything since, coming home included.
- Not in shared games, not while a scene is open, not with a turn held.
- Measured and written down: the characters of the coming-home request beside an ordinary skip on the same game.

## Job 3. More research · `space/next-3`

- **One tree, more lines.** The space tree's own code and record (`tree.js`, `age.tree`) carry them: one under way in each line, one funding, one goal. `techs.js` says which side a line is on, `earth` or `space`. Earth's lines can be researched by somebody with nothing in space, from the Science screen; space's stay where they are.
- **Earth, five lines, about 30:** Medicine, Energy, Machines, Food and land, Materials. **Space, two lines, about 20:** Places (each needs somebody or a laboratory of his at one named place: Titan's seas, a dead star, the middle of the galaxy) and Living together (charters, courts, shared money: job 4 reads it through `knows`).
- **Every one moves a sum the game already has,** or it isn't put in: what his homes and companies pay, power and food sold to countries, how much a country needs him, robots, soldiers, building, a colony's growth. Write a table: name, what he reads, which sum, how much. Sizes small enough that the early game isn't upset.
- **Medicine stops ageing.** From one technology on, he and any **grown-up** he gives it to stay the age they are. Kept as the day it stopped, never by changing when somebody was born. One function reads an age, and every place that shows, tells or checks one goes through it. **It can only be given to somebody whose own records make them 21 or older that day; never to a child, never to somebody whose age isn't known, and it can never make anybody count as older or younger than they are for any check.** Tests for each of those.
- **Steps for ever.** Once a line's last one is found it goes on in numbered steps ("Engines, step 1"). Each takes a quarter longer than the one before and gives a little (2% or so, and never adding up to more than a limit you set for each line). Kept as a count for each line, not a list.
- Labels, days and prices in `dials.js`. Never sent to the AI.

## Job 4. Factions · `space/next-4`

- **Four kinds, one after another, each from something he did:** companies that ride on his rockets (Reusable Rockets and launches sold); groups of countries (a country's programme reaches a base on the Moon, `programmes.js`); the people of a colony that has become a city (50,000); people round other stars who never saw the Earth (a colony or region more than 60 years old). At most twelve at once.
- **Kept:** `age.factions = [{ id, kind, name, since, of: [colony, region, base or country], mood, wants, left }]`. `mood` 0 to 100. Its size is worked out from `of`. Names from the places themselves (never a real company, never a made-up person).
- **Each wants one thing at a time,** out of a short list for its kind (lower prices, a dock of their own; land, a say in the rules; a council, their own taxes, to rule themselves; to be left alone, to lead). It comes as a choice (`choices.js`) with three answers: give it, trade for it, refuse. All say what they do before he presses.
- **What moves the mood:** what he gives and refuses, the Living together line, a leader they like, his visits, how far away they are, how many he holds. Slowly, by the month.
- **Happy:** they trade more, grow faster and stand with him. **Unhappy:** first a strike (a season without what they bring), then they leave with what is theirs (`left`: the day). A thing that left stands where it was, is drawn as theirs, brings him no money but some trade, and can be won back.
- **They never attack, sink a ship, take anything that isn't theirs or kill anybody.** Nobody leaves without having told him at least a year before (`stops: true`, so a space skip stops there), and never in the first five years of a faction.
- One page on the Space screen: who they are, their mood in a word, what they want, what they bring, what he can do.
- Last, on `space/next-told`: the facts for the AI, inside the limits above, off until the owner has seen the sizes.

## Job 5. Wonders, and the first galaxy beyond ours · `space/next-5`

After job 1, by the same hands.

- **Every region has its own three to six wonders,** worked out from its number and never kept until he goes there: what it is, what it looks like on the page, and what it gives (small, and different in kind). No two alike in one region, and not one list said over and over: made of parts that go together.
- **The galaxy beyond ours, Andromeda,** opens with A Thousand Doors and long work: a map of its own by the same code and the same record under a key of its own, harder again. The code takes any number of galaxies; only one more is drawn now.

## Job 6. Playing it · `space/next-6`

When jobs 1 to 4 are on `space/age`: from 2016 through a century and more, in the browser with a pretend AI. Stop the Earth, ten skips, home, Undo, the button back. The save's size every 25 years. Then what a player would find dull, wrong or unclear.
