# Religions

**28 December 2026 · thread "Create religions for the game" · `claude/project-thread-igevv9`.** On `try/editor` `d3c4f3e91` and, merged in, `claude/project-thread-te3449` `8293bdc5b` (editable rules, part 2), which was not in `try/editor` yet: **joining this joins that.** The plan the owner said yes to, with the exact words for the AI: [plan.md](plan.md) and https://claude.ai/artifact/7DXSGYnNscZE3cyo1tX4fz

## For the owner
The Political map has a Religion button. Every country has its real religions, they change month by month, and you can found your own on that map. Its followers give you money, add to your say, take sides in votes, fight for you or call for peace.

**Not asked for, or our own pick:**
- A religion of yours slows down where 3% of a place follow it already, and each month 2 new followers come next door for every 100.
- A branch's name (Catholic, Sunni) in the story counts for the whole religion.
- The buttons for votes, wars and peace are on a country's card, and only for religions you founded.
- A colony's religions are those of the country your rockets leave from.
- Followers' money isn't taxed, and nobody gives more than somebody at British pay.
- A game that begins before 2016 uses the figures of 2016.
- North and south Nigeria are an estimate; ten tiny countries have no figures of change, so they stay still by themselves.
- When you open a country from the Religion map it stays coloured by religion, and its religions stand first on the card.
- A law on religion comes only from the story; there is no button for it.
- Five more of our own limits, each on the Rules & AI page under Religion, to change or delete:
  - Followers in a country are called to the same war once.
  - A religion takes a side in the same vote once.
  - One call for peace holds in a war at a time. Allow more, and each makes both sides fight one step less hard.
  - A religion is begun once in the same place, and founding it there counts as that once.
  - When the story moves people to a religion of yours in a whole country, half of them are where its followers are already and half everywhere, by who lives there. Deleted, all of them are everywhere.
- Delete one of the first four and you can do it as often as you like. Set it to 0 and it can't be done: the button goes.

**Asked for:** the map and its card, change over time, founding, places of worship, votes, your say, laws, money, a religion line for people and for you, followers in a war, the call for peace, colonies, every number on the Rules & AI page, and the words for the AI in a time skip.

## What changed
- `src/runtime/religions/`: the figures (`start.js`, `pew.js`, `branches.js`), how they change (`natural.js`), what is saved (`kept.js`, `world.religions`), what everything does (`religions.js`), the AI's words and its two lines (`lines.js`), colonies (`settlers.js`), and `says.js`, through which the sums that can't load the rest ask (as `doorsSay.js`).
- Days: a step in `countryDays.js`. A ban: `countrySums.js`. His say: `grip.js`. Money: `character.js`. War: `wars.js`, `hisPart.js`. Colonies: `space/age/factions.js`, `ColonyCard.jsx`. Undo and rewind: `recordChanges.js`, `rewind.js`.
- The numbers: `RELIGION` in `rules/numbers.js`; the AI's words in `rules/catalog.js`.
- Map: `regions/view.js`, `PoliticalMap/ReligionHere.jsx`. People and You: `people/Belief.jsx`.
- Skips: `skipReligionBlock` and `splitReligionLines` in `AI/gameplay.js`.

## Tests
- All the test files of `server`, `src` and `scripts`: about 16,800 pass. Failing: the 23 known; `scripts/scenarios/roboticist67.test.js` (one), which fails the same without this work; `discordInvites` (one) while the computer was busy, and passes by itself. One of `votes.test.js` failed because of this work and is mended. After that the files touched since were run again, not all of them.
- Own tests: `src/runtime/religions/religions.test.js`.
- Played: a new game of Rise to Power against a pretend AI. New Dawn founded in London; a skip of three months (500 to 596 followers, and their money in the recap); a huge push from the story (982,397 followers, a say of 3, a law in France); a side in the EU referendum; You and a politician's page. Two faults found and mended: his own religion wasn't saved, and his yearly income left out the followers' money.
- AI requests: the time skip gets the words the owner said yes to and nothing else grew (read in the captured requests; Rostra's two have none of it).

- 28 December, the five limits put on the rules page (on `5005e15dd`): each tried as it is, changed, at 0 (the first four) and deleted, with a thing done twice undone one at a time (`religions.test.js`). 513 near tests pass, none fail; the full suite was not run again. Looked at in the built game by Claude F: the five stand on the Rules & AI page; with two calls allowed the buttons go after the second, both lots of followers stand in the war after a skip, "Call for peace" stays where its limit is deleted, and "Begin it here" is gone at 0.

## Players see
Notice `2026-12-religions` (its own theme, a floor of coloured tiles).

![The map](pictures/game-1-the-map.jpg)
![Founding one](pictures/game-2-found-one.jpg)
![A place](pictures/game-3-london.jpg)
![You](pictures/game-4-you.jpg)
![A politician](pictures/game-5-a-politician.jpg)
![The notice](pictures/game-6-the-notice.jpg)

## Open
- The Advisor isn't told of religions yet: its words weren't on the page, so founding by telling it does nothing until the owner has said yes to them.
- Not tried: a phone and a shared game.
- A vote keeps its last 60 pushes, from anybody, as before religions. With the limit on sides deleted, more than 60 in one vote would push the earliest out.
- While a call for peace holds, nothing on the war's card says so: it still shows as many soldiers sent as before, though both sides fight with half.
- With a country open, the others show their own Political colours, as with every button there. Beside the key of religions a blue country can look Christian.
- An Action that names a number of followers can't move exactly that many: the line the AI writes knows only small, medium, large and huge.

## Checked by Claude F, 28 December 2026
Joined with the clearer map on `df1793704` and played in the built game, 1400x850, with a pretend AI, in a game of August 2021 with a war (France into Spain) and a city on Mars put into it for this:
- **A war:** 128,505 followers in France called to Spain's side stood in it the next month, on the card and in what the AI was told. The call for peace halved what both sides fight with. The buttons go once they are used. The turn undone gave back the money, the followers and the war.
- **A colony:** its card says "Religion: Christianity 39%", the most followed in the United States, where its rockets leave from.
- **The Rules & AI page:** all 36 numbers are there. Changed, a part of one ("0.25"), deleted, 0 and one that can't be: right, and saved with the scenario. In code each was tried deleted, at 0, at a half and at its most, through three months: nothing breaks.
- **Skips** of 120 days cut in three ways: the same followers. Without a religion the money comes out the same as before.
- **Mended:** the list of recent changes said "How many follow a religion changed" for followers called to a war and for a law. The test of Undo looked at the wrong thing and could not fail; it does its work now, and Undo was right.
- 7,180 near tests: the 23 known failures alone. The full suite was not run.

![In a war](pictures/check-1-in-a-war.jpg)
![A colony](pictures/check-2-a-colony.jpg)
![The numbers](pictures/check-3-the-numbers.jpg)
