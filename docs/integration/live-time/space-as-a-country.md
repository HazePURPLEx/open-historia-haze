# Space for whoever plays as a country

**28 December 2026 · Claude · branch `claude/project-thread-rl5q50`.** Built on the joined game `e1b56bf0b` (`claude/project-thread-smw9wf`). The owner's choice, 28 December, 21:34: a country pays "From its Projects money".

## For the owner
Play as a country and open Space: satellites, research, stations, colonies, fleets, factions and what other countries ask for all work, as they do for one person. The country pays from what its Projects leave over each month, saves the rest, and what space earns is added. The Earth's card shows what there is to spend. Time can run by itself as a country too; until now the game refused it.

### Limits and picks nobody asked for
- What a country has each month is the game's own sum for its Projects: 2% of its economy a year, more or less by how its budget stands, less what its Projects use. The first month's is there on the first day.
- Where nobody has worked out the economy yet, or Projects are set to cost nothing, space is free too.
- Its Treasury's cash is not touched. A country that keeps a Treasury can still not let time run by itself; it skips, as before.
- For one person only: flying, landing, walking, jobs, talking in colonies, the People page, the space Advisor, countries that back you, designs from the Net or the Vault, and agelessness.
- Watching and Phones satellites aren't offered to a country: they work on one person's own things.
- In a shared game a country still only looks.
- The AI isn't told what a country has in space. For that its words have to be written and shown to the owner first.
- Your own country never asks itself for rides or a place at your base, joins no group of countries with a voice, and can't be given its own technology. Its real programme (NASA's, say) still goes on beside what you build, on its real days.
- Prices in Space are in the currency picked in Settings, at the fixed rates the game has. The Rules & AI page still writes them in pounds.

## What changed
- `src/runtime/space/purse.js`: the money of whoever plays: a person's Fortune, or a country's purse in `hisSpace.purse` (pounds). Everything in space asks here instead of `character.js`.
- `src/runtime/space/coins.js`, `readIn.js`: the sign and rate prices are written with. `readIn` is called before the days of space are settled and by the Space screen.
- `src/Game/Space/OnePerson.jsx`: round what is for one person only. `CountryPurse.jsx`: the money on the Earth's card.
- `SpaceMap.jsx`: which pages a country has (`pageFor`).
- Live time as a country came into the joined game meanwhile (`f723fc7d5`); this branch keeps that one. Stopping the Earth stays for one person.
- `programmes.js`, `factions.js`: never the country that is played.
- No request to the AI is changed.

## Tests
- `src/runtime/space/purse.test.js`: a month's money, the same however the days are cut, what is too dear, Undo to the penny, the currency, and no asking of itself.
- In the built game, in Chromium: the United States (dollars) and Ghana (euros) from January 2016 to spring 2018 in live time: a satellite launched and taken back to the penny, four finds under way at once, two countries asking for rides, no fault.

## Not checked
- A skip with the real AI while a country has things in space.
- A country far into the space age (cities on other worlds, warships, other stars).
