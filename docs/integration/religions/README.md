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
TESTS_HERE

## Players see
Notice `2026-12-religions` (its own theme, a floor of coloured tiles).

PICTURES_HERE

## Open
- The Advisor isn't told of religions yet: its words weren't on the page, so founding by telling it does nothing until the owner has said yes to them.
- Not played: a phone, the Atlas and a shared game.
