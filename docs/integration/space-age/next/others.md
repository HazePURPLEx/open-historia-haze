# Somebody else out there: the first signs, and the first visit

Built 28 December on `claude/project-thread-i68cu4`, on top of the seven goods. Joined nowhere. The owner's yes to the order of the meetings: 28 December, 17:18. The plan he reads is the Claude Doc "alien races"; who the races are stands in `THE-RACES.md` in the project files.

## What happens
1. **A relic.** The first town off the Earth with 1,000 people finds a thing nobody on the Earth could have made. At a town on the Moon it is found adrift in space, never in the ground.
2. **A signal**, once he has the Antimatter Engine. Nobody can read it.
3. **A white ship**, once a place off the Earth has 50,000 people. It stands past the last planet on the map. He is asked: let it watch (+5 with the Liss for 20 years) or raise his guns (−15 for 20 years; it leaves). Not answered by the time they visit: he let it watch.
4. **The visit**, once people of his live at another star. From then on the Liss are met, and the card of the solar system shows what they think of him, reason by reason.

They come in this order, at least 6 months apart, on the first of a month, by what he has done and never by a date. All seven numbers are on the Rules & AI page ("Those who aren't of the Earth"). None of it is told to any AI.

## Where it is
- `src/runtime/space/age/others.js`: the one record of everybody up there, `age.others`, with their marks and the mood. Young peoples and the great powers use it.
- `src/runtime/space/age/meetings.js`: the four signs. Numbers: `src/runtime/rules/numbers.js`, `SPACE_OTHERS`.
- `src/Game/Space/others/NotOfTheEarth.jsx`: the card. `Choices.jsx`: the question. `zoom/shipsOn.js`: the ship on the map.

## Things the owner didn't ask for by name
- 6 months between two signs. If the relic or the ship is deleted on the rules page, what follows it never comes either.
- What the Liss think of either answer, for how long, and that they begin at 55 of 100.
- An unanswered ship counts as let watch.

## Checked
- `meetings.test.js`: the order, the months between, each answer, a year in one skip and in 365, his own numbers, and that no AI is told.
- 50 years played by script: relic 2020, signal 2022, ship 2027, visit 2027 or 2028. That is today's pace; with the slower climb it should be later (about 2022, 2026 to 2029, 2031 and 2035).
- Looked at on the space map in Chromium, 1600 by 900, with a world from that script.

## Not done
- The white ship is a rough drawing. The real one comes with the pictures of the ships.
- Not played by hand in a whole game yet. Talking and trading with the Liss: built by "Design space diplomacy and coalitions".


# Life on small worlds, and the thirty young peoples
Built 28 December on `claude/project-thread-ubj2vz`, on top of the first signs above. Joined nowhere. The design is `life.md`; the owner's "YES GO" came at 17:18. He hasn't seen the looks or the limits below yet.

## Things the owner didn't ask for by name
Each number here is on the Rules & AI page ("Those who aren't of the Earth") and can be changed or taken out there.
- **When he meets them:** the first people once he has 2 regions of the galaxy; any other when his people come to its region or a ship of his to its star.
- **One thing at a time** with each people: leave alone, watch, trade or help. Trade only from cities on.
- **Unrest:** helping adds 4 a year, and 2 a year go without help. At 100 they fight each other, lose a third of the way to their next step, and take no trade or help for 5 years. The card warns from 60 on.
- **Bad years** of their own: one year in 120. Never a whole step.
- **What they think of him:** 50 of 100 at first, up or down by what he does with them, twice as much for what they prize. It is only shown. It does nothing yet.
- **Money:** watching £5m a month, helping £50m; trade brings £10m, £40m, £150m or £600m a month by step. Never balanced in a real game.
- **Research:** a new plant or animal does a day of it, a useful one ten, a month of watching one.
- **Places kept free of them:** 41 regions of the galaxy that are needed for other things (`YOUNG_DIALS.without` in `dials.js`). This list isn't on the rules page.
- **The same thirty in every game.** Others in each new game was my pick in `life.md`; the owner hasn't chosen.

## What happens
1. The first ship at a star sees the two largest kinds of life on each of its worlds. His people there find another every 3 months. They go into the book of life, each with its picture, its habits and a name he can change.
2. He meets a young people. Its card says who they are, how they live, how far they have come (tools, cities, machines, first flight, the stars) and when the next step comes, and has the four things he can do. Four of his warships in port at their star guard them.
3. If their world is destroyed with a superweapon, the people is gone.

Everybody he meets is grown. There is no love with them. Their young are only words about how a people lives: never somebody to meet, never drawn.

## Where it is
- `src/runtime/space/age/life.js`: what lives on a world. `lifeFound.js`: what he has found (`age.life`). Nothing that can be worked out is kept.
- `peoples.js`: who the thirty are and how they climb. `young.js`: meeting them and what he does with them (`age.others["young-N"]`).
- `src/Game/Space/life/`: the tab "Life" and its cards; `lifePictures.js` draws one small picture a kind, in a worker, and keeps it while the game is open.
- `scripts/space-age/alien-looks/berrotur-people.js` and `town.js`: the picture of the Berrotur, a woman and a man on the scene maker's own people. Run with `shoot-liss.mjs` of "Design how the aliens look" (`claude/project-thread-uenqn1`), told to load this page instead of `liss-people.js`. Not in the game.
- `scripts/space-age/alien-looks/young-people.js`, with `young-kinds.js` (what each kind of body looks like) and `young-strange.js` (the four not built like us): the pictures of the other seventeen kinds, run the same way with `PAGE=young-people.js`. Not in the game.

## Checked
- `life.test.js`, `young.test.js`: a year in one skip and in 365, his own numbers, war, a destroyed world, and that no AI is told.
- Played in the built game in Chromium, 1600 by 900, from a game that a script had taken to 2041: the book, a world's page, the Berrotur's card, trade with them, a skip of a year (three calls to the pretend AI, nothing of this in any of them), and Undo, after which the book and the card were as before.
- 50 years by script: first life 2022, the Berrotur met by 2041, two more peoples by 2066.
- The whole suite: 16,908 tests, 28 fail. 23 are the known ones about other languages; one was a fault of this work, mended (its file passes now); four fail on `e4232018a` without this work as well (two about secret rules, one about real people, one about nights in a skip).

## Not done
- The build was made before the last small rename in `life.js` and `peoples.js`; the tests were run after it.
- Pictures of the peoples in the game: one of thirty is drawn, as a picture for the owner only.
- Reserves, parks, green worlds that kill what lived there, ruling a people, a people that reaches the stars becoming a power, what the great powers do to them, finding life by flying low, talking with them, the leaf and the window on the map.
- If he changes how fast they climb, their past is worked out anew with the new number, so a people may stand elsewhere at once.
