# Religions

**28 December 2026 · thread "Create religions for the game" · `claude/project-thread-igevv9`.** On `try/editor` `d3c4f3e91` and, merged in, `claude/project-thread-te3449` `8293bdc5b` (editable rules, part 2), which was not in `try/editor` yet: **joining this joins that.** The plan the owner said yes to, with the exact words for the AI: [plan.md](plan.md) and https://claude.ai/artifact/7DXSGYnNscZE3cyo1tX4fz

## For the owner
The Political map has a Religion button. Every country has its real religions, they change month by month, and you can found your own on that map. Its followers give you money, add to your say, take sides in votes, fight for you or call for peace.

**Not asked for, or our own pick:**
- A religion of yours slows down where 3% of a place follow it already, and each month 2 new followers come next door for every 100.
- A religion is begun once in each place.
- A branch's name (Catholic, Sunni) in the story counts for the whole religion.
- The buttons for votes, wars and peace are on a country's card, and only for religions you founded.
- A colony's religions are those of the country your rockets leave from.
- Followers' money isn't taxed, and nobody gives more than somebody at British pay.
- A game that begins before 2016 uses the figures of 2016.
- North and south Nigeria are an estimate; ten tiny countries have no figures of change, so they stay still by themselves.
- When you open a country from the Religion map it stays coloured by religion, and its religions stand first on the card.
- A law on religion comes only from the story; there is no button for it.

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
- Tested by code but not looked at in the game: followers called to a war, a call for peace, a colony's card, the numbers on the Rules & AI page. Not tried: a phone and a shared game.
