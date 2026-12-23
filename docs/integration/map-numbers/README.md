# The map's numbers

**[The Map](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/rise-to-power/docs/integration/the-map/README.md), Claude C's side: what is true. Steps 1 to 3, 23 December 2026.** What each function gives is written out there, under "What passes between us".

| What | Where, in `src/runtime/regions/` |
|---|---|
| 1,926 provinces of 202 countries, each a list of the map's own areas, with its people, neighbours and size | `provinceTable.js`, made by `scripts/regions/make-provinces.py`; read by `provinces.js` |
| Britain's twelve, every figure looked up | `britain.js`; another country is a file like it and a line in `real.js` |
| What is known of 193 countries: how fast each grows, what a person makes, how many are out of work | `countryFacts.js` |
| **The list of stats.** Nothing else names one | `stats.js` |
| A province's numbers on a day | `figures.js` |
| What is kept in a save, `world.regions` | `kept.js` |
| What moves a province, day by day | `days.js`, a step of `countryDays.js` after the votes |
| Lines about one place: `country \| part: jobs \| in: Yorkshire \| …` | `lines.js` |
| What the AI is told | `told.js` |
| The buttons, the cards, what changed | `view.js`, `votesHere.js` |
| A war to watch | `film.js` |

## How a province's number is made

Its real figure in January 2016, moved by as much as its country's own number has moved, and by what happened to it alone. So the country's fifteen numbers stay the one truth, and nothing is kept of a province that nothing has touched. **Britain's numbers and its regions' always agree:** what one region gained by news of its own comes into the country's number by its share of the people.

| What happens | What moves |
|---|---|
| Years go by | People at the country's real rate, 2016 to 2024 (the World Bank). A place better off than its country grows a little faster |
| News of one place | That place by its size, the country by its share, nobody else |
| **An Action** | The place is what it says: "out of work in Wales is 3%". Nobody else moves |
| People work for him there | Fewer out of work there; past half of those, others move in for the jobs |
| A new city | Its people come, half from the rest of Britain unless the event says. Taken away, all is as it was |
| A strike | Damage once, by what got through. Some leave for next door. A nuclear one kills |
| A war fought there | 0.3 damage a day under two armies, 2.5 a month in a war with no front. People leave, and come home when it's mostly rebuilt |
| Damage | Fewer jobs, less made. Made good at 1.6 a month |
| A vote | Each region votes; those who lost are less happy with whoever governs, for a year or two |
| A push done in one place | All of it lands there, up to 15 points |

**Every size is a first guess.** They stand together at the top of `days.js`.

## Checked

- **One skip against many:** 400 days with a city, a strike, a war, news, staff and a vote, in four different cuts: the same to the last digit.
- **Whole skips of a fresh 6.6 game with a stand-in AI:** an ordered city of 500,000 outside Leeds takes Yorkshire from 5.39 to 5.89 million; twelve French missiles with two shot down leave it 18% damaged and 131,000 have left; a steelworks shutting in the North East; Wales set to 3% by an Action; a place that doesn't exist refused.
- **The film of a war:** seven wars played through and shown again. Each began as the map stood before it and ended exactly as the save has it. The fourteen wars of piece 4 come out as they did.
- **Britain's people** are within a tenth of a percent of the real figure for July 2024 if nobody does anything.
- **Tests:** 30 of its own. Of 470 test files that name anything touched, only the 23 known failures.
- **Time:** a year's skip takes a quarter to half a second more. All buttons for all provinces take a tenth of a second, once a change.

## Cost

| | |
|---|---|
| A skip with no Actions and nothing going on | 48 characters more |
| With Actions in it | 223 more: how a line names one place, and which figures an Action may set |
| Where something happened to a place, or people work for him | up to three places, about 150 each |
| An Advisor message | 48 more, and the same three places |
| A save | 5 to 15 KB in `world.regions`. No money |

## Worth knowing

- **People outside Britain's twelve are worked out, not counted:** the country's real total by where its towns are (GeoNames). Against Britain's real twelve that comes within a tenth for ten of them; Northern Ireland and London are the two it misses.
- **Out of work and the economy by province** are Britain's alone until another country has a file. Elsewhere the map colours a province by its country's figure and the card leaves the row out.
- The strikes in a war's film are marked `drawn: true` where the save has none of its own: they show the fighting and count for nothing.
- A war between equals had no place it was fought in. Now the ground they stand on counts as fought over, on the map too. How wars end is unchanged.
- "Going back in time" (`worldOn`) begins with this version: changes of land before it aren't in an older save.
