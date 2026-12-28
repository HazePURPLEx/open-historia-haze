# Street plots: buying them and building on them

**28 December 2026 · "Design country progress, version B" · `claude/project-thread-x8mnb9`.** Merged with `try/editor` `f104b4f3c`, on top of [finding-plots.md](finding-plots.md).

## For the owner
Press a plot on the Atlas and its card has a price and a Buy button. Every owner sells. On land that is yours you can build homes or offices, with as many floors as you like; the card says the cost, the day it's ready, what it's worth and the rent before you press Build. Your plots have a gold line on the map, and building work and finished buildings are drawn on them. Rent comes in at every time skip. You can sell again. In the country you type how many hectares you want.

The owner said yes to the five limits, to joining, and to the line the AI reads, on 28 December at 16:33.

![Before you build](buying-london.jpg)

![Homes being built in London](homes-being-built.jpg)

![Homes finished in London](homes-london.jpg)

![Two sites going up in fields near Leeds](field-leeds.jpg)

## Numbers, all on the Rules & AI page
Fifteen, under "Buying and building on plots" in Simulation Rules, "Built into the game". Each can be changed or deleted.

![Eleven of them; the four limits came after the picture](numbers.jpg)

Four of them are limits: at most 1,000 floors, a part of a plot from 2 hectares up, the price of open country from 2 hectares up, and how far a city's prices reach (25 km).

## Limits and rules a player can't see on that page
- Homes hold 2.3 people each (the real average). It is only said on the card and changes nothing.
- A building of unknown height counts as three floors in the price.
- Open country has under 2% built on it, where the map shows fields, woodland, grass or nothing.
- Where nobody has counted what people make, the country's figure is used, and where there is none, £7,600 a year.
- Parks, schools, hospitals, military land and cemeteries say "The state" as owner. It sells like everybody else.
- When the money runs out, the building waits, and goes on when there is money. Nothing is lost.
- Selling while something is being built brings the price of the ground and what was spent.

## Different from what the owner was shown
- The write-up had offices, laboratories, factories, parks and stations with effects of their own. Built now: homes and offices. The others need effects the owner hasn't agreed.
- Farmland is priced for itself (a thousandth of floor), as it would otherwise cost as much as building land.
- The example in London costs £356 million, not £361 million.
- What stood on a plot when it was bought pays rent as well. Selling was added.
- New homes don't change how many people live in the province. Rent isn't taxed.

## The line for the AI
Time skips and the Advisor read this while he has plots, and nothing while he has none. Fate scenes and the people he writes to don't. The words are those the owner said yes to:

```
Land he owns (the game keeps it; don't change it or its money):
- Kingsway and Kean Street, London: 0.7 hectares. Homes, 10 floors, 472 homes. Worth £321 million, rent £12.84 million a year.
- Leeds Road and Long Lane, Yorkshire: 20 hectares. Offices being built, 4 floors, ready August 2036.
```

A plot he has built nothing on is told with the same words, less those about a building: `- Carey Street and Bell Yard, London: 5.5 hectares. Worth £2.29 billion, rent £87 million a year.` A plot that a secret identity of his bought is told to the Advisor, and not to a skip, which would give away who that is. The first line is on the Rules & AI page, under "His businesses". The list of rules (`catalog.js`) got that one line by hand, as building it anew would take the owner's own sentences with it.

## Mended after Claude F's check
- A plot belongs to whoever paid for it, himself or one of his identities. That one pays the builders and gets the rent and the price.
- The builders are paid last in a skip, after his bills and with all that came in counted, so that one long skip builds as much as short ones, and his bills are never left unpaid for them.
- The page after a skip says what is ready and what stopped for want of money. A province's card lists his plots there, and a press goes to one.
- The four limits are on the Rules & AI page.

## What changed
- `src/runtime/plots.js`: prices, plans, buying, building, selling, and what a skip does (`settleRent` with the rest that comes in, `settleBuilding` after everything else, both in `gameplay.js`). `world.plots` keeps each plot's own outline, as the street map changes.
- `src/runtime/plotsTold.js`: the line for the AI; put in by `gameplay.js` (skips) and `main.jsx` (the Advisor).
- `src/runtime/rules/numbers.js`, `BuiltInRules.jsx`: the numbers.
- `plots/PlotCard.jsx`: the card. `plots/cut.js`: a part of a plot, and what is left beside it. `plots/plots.js`: drawing what is his.
- `plots/findPlots.js`: how much floor there is, what is open country, and where the buildings of a big plot stand, so that a part is priced by its own.
- Undo: `recordChanges.js`, `rewind.js`; other players' view: `projection.js`.

## Tests
- Full suite: 16,788 pass, 24 fail, all known: 22 language packs, institution translations, and "no secret rules", which fails since `34f229488`.
- Played in Chromium on the development server, with a pretend AI: bought a block in London, built ten floors of homes, skipped a month, a year and six months, got rent, sold it. Undo put the building work and the money back to the penny. Two parts of one field near Leeds, a reload, and buying with too little money.
- Built for production: passes. The finished build was opened for part 1 only; part 2 was played on the development server.
- With the line switched on: no plots, still the same text byte for byte; three plots, 371 characters more in each of a skip's requests, and nothing else but his fortune.
- Before the line was switched on, two skips in code, the same save. With no plots: the same text as before this work, byte for byte (`tools/game-speed/skip.mjs`). With three plots: the same text, but for his fortune, which is lower. Undo of both skips gives the same save. The Advisor asked "What do I own in London?" in the game: its requests hold no word of the plots.

- After the merge with `f104b4f3c`: ten files overlapped, nearly all beside the religions; both sides are kept. Tests near them: 785 pass, 2 fail, and both fail on `f104b4f3c` by itself ("no secret rules", "only the four that are always on are fixed"). The two skips in code give the AI the same text as `f104b4f3c`, and Undo the same save. Played again in Chromium: buying a block in London and building offices. Full suite on the mended commit `0ad93fa2b`: 16,828 pass, 27 fail: 22 language packs, institution translations, and four that fail the same way on `f104b4f3c` by itself ("no secret rules", "only the four that are always on are fixed", "whether somebody is real is never guessed from a name", "the skip is told the line only where there is someone it could be for").

## Players see
The notice `2026-12-street-plots`, extended.

## Open
- The Advisor knows his plots, but can't buy, build or sell for him.
- Not checked: the Windows client, a real graphics card, a game with other players in it.
