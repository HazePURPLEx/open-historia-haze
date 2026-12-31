# Capturing an alien city, the Liss first (parked)

The owner, 28 December, 19:12: yes. A captured city becomes plots on the colony grid that the owner owns, with the city's own buildings kept. 19:14: it waits until everything is linked. Nothing is built.

## How it would work (our picks, the owner has seen none of the numbers)
- The Liss have three cities on their home, Calal III (`p:r165-3:3`), in the lands `the-long-flats`, `the-warm-coast` and `the-long-ridge` (not in the first land, where a ship comes down by itself). They are there once he has met them, and on the world's card.
- He takes one with warships in port at that star: 12 at the least, a number on the Rules & AI page. No ship is lost and nobody is hurt.
- It costs 40 points of what they think of him, for 20 years, and ends the treaty. Under 25 points they don't trade.
- It is then a colony like any other (`withColony`, with `taken: { from, on }` in its row). Its rows on the plots have `look` as well as `what`; a row he builds over has none.
- `homes.js` hides a great power's home where people of his live round that star. That has to go by whether they lived there before he met them.
- His own colonies, and the spread of them (`spread.js`), have to leave a land with a city alone.

## The layout (proposed to "Bring space colonies to life", no answer when written)
Plots of `plots.js`, 70 m from middle to corner. Plot 0: the island, the square, the council. Plots 1 to 18: terraces (homes, towers, gardens, market, port). Plots 19 to 36: open water, his to build on.

## Needed besides
Buildings in the shape of the Liss in `src/Game/Space/ground/buildings.js`; words for the Advisor to order it (the owner sees them first).
