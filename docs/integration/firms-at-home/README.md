# A country for each listed firm

*In the plan he said yes to ("A country for each of the 48 listed firms"). 23 December, Claude C.*

The 48 firms on the market are made up, by the game, once for each game. All 48 were in eight British towns, so a giant who bought them never left Britain. Now each name has
a town of its own, somewhere in the world the map knows. **About half stay in Britain, the rest are in some fifteen countries.**

![Three taken over: Boston, Stuttgart and Osaka, in Yours](map.webp)

![The list, searched by country](list.webp)

## What he sees
- "Automata plc · Osaka, Japan" in Listed companies, and he can search by country.
- One he takes over stands on the map where it is, with its people, and gives that country work, as any company of his abroad does.
- [On a phone](phone.webp).

## How
- `marketRegistry.js`: `at`, beside each sector's names, is where the first firm of each name is. A second of the same name is in a British town, as before. Nothing else about any
  firm has changed: its name, size, price and earnings are what the same game would have had.
- **A market already made stays as it is.** So a game whose market has been opened keeps its British firms.
- None of the 48 is a real company, so there was nothing to look up. The two older ones, Northstar and Linden, stay in London.

## Checks
- 2 tests: every firm of three games is in a country, on the map, and found by its country; one taken over abroad is his there with its people; an old market is left alone.
- **AI:** nothing more. **Money:** none, but that a firm in a country with bad times is half price, as it has been since the firms for sale came in. **Saves:** nothing new.
