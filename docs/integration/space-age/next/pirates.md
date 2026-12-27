# Pirates and surprises (step 5)

New games only. Nothing here is told to the AI. Every number is in `dials.js`, `PIRATE_DIALS` and `SURPRISE_DIALS`.

**State, 27 December, 20:10:** in the test version. Built by the thread "Build the galaxy map".

## For whoever works on it
- `pirates.js`: who they are, when they are seen, where they live. `raids.js`: the days, what is taken, who guards. `surprises.js`: storms, harvests, finds (`KINDS`). All in `src/runtime/space/age/`.
- **To add a surprise:** a row in `KINDS` in `surprises.js` with when it may come, what it does and what is said. If he has to answer it, its card goes in `Choices.jsx`. Nothing may hang on the player's words.
- **To check it:** `node --test src/runtime/space/age/pirates.test.js src/runtime/space/age/surprises.test.js`. A year in one skip and in 365 must stay the same, also with a raid in it.
- A game to try it in needs `"saveKind": 2` in its `game.json`: older games are not opened.
- Since this was written: a skip with a raid was pressed in Chromium and Firefox 162, and was right ([long-game.md](long-game.md)); pirates stay away for five years once beaten; the Lighthouse of the [great works](great-works.md) keeps them out of the regions it reaches.

## Routes between his stars
`withRoute` had no screen. It has one now, on the card of any star of his (the Sun's too), under what it makes and needs: "To and from other stars" (`Roads.jsx`). It lists every route and every fleet that trades between two stars, whether pirates can get at each, and closes a route. "Open a route" begins with what is shortest at one end and to be had at the other, and says how much there is, how much is lacking and when the first is there. Governors open the same routes by themselves (`governors.js`), and theirs are in the same list.

`Lines.jsx` said "There isn't enough" of what a route brings every month, because it never lies in store. It says "Starsteel comes from the Sun every month" now.

## Pirates (`pirates.js`, `raids.js`)
- A long road takes days between two stars: a route, or a fleet that trades. A gate, a door or a wormhole is no road.
- Six months after his first long road, ships that answer nobody are seen on it. Nothing is taken for six months more.
- Then at most one load in about three months: of a route what it carried that month (gone from the giver, never comes to the taker), of a fleet a month of what it earns, never more than he has. Never a ship, and nobody is hurt.
- A Cruiser or the Flagship in port at the far star, or in the trading fleet itself, keeps the road safe. At home it guards nothing.
- After three loads, or nine months in which every road was guarded, it is known where they live: a star near the end of the road, where nobody of his does. After that they come less often.
- One warship that comes to that star ends it. He has twice what they took, at least £500m, and there are no others for five years.
- Where it shows: "What you need next", the star's card, the near stars' card, red roads and a red ring on the map, the news of the month.

They come to the far regions of the galaxy as well, once he holds three: [far-pirates.md](far-pirates.md).

## Surprises (`surprises.js`)
About one a year at the most, once his oldest colony is two years old. Never two at once, never the same twice running.
- **Storm** on a star with roads of his: told a month ahead. For a month nothing leaves port there and no route to it carries anything. What is on its way goes on, and one he sends himself goes the day he says.
- **Harvest**: told a month ahead. Four months of a star's food are gone, and six months of it are always left.
- **Rich find**: people of one colony find something on the ground of another, and both want it. He says whose it is, or that they share it. The money is his whatever he says; the people go where he gave it. It is one of the questions of the month, so with two others waiting it doesn't come.

## For factions
The find is between two colonies, because factions aren't joined yet. When they are: `KINDS.rich.asks` (who the two are) and `withRich` (what it does) in `surprises.js` are the only places to change, and the card is `Rich` in `Choices.jsx`.

## Checked
- `pirates.test.js`, `surprises.test.js`: four years in one skip and a day at a time come to the same to the penny, with raids, storms and a hunt under way.
- In the game: opened a route, sent Cruisers to their star, answered a rich find, saw a storm that is coming. Undo of opening a route, closing one, sending a fleet and answering a find gives back exactly what was there.

## Left
- A skip in the game itself with a raid in it: the days were worked out by the tests and by script, not by pressing skip.
- Firefox.
- How much a raid takes from a fleet is one month's trade, small beside the £500m in their stores. Easy to change (`least`).
