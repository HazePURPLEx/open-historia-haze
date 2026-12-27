# The space age: what your ships do on Earth (job 146)

**27 December 2026 · Helper One · `claude/project-thread-dikidj`.** `space/age` (`b068d6402`, with the colonies) is merged in.

## For the owner
A fleet over a country now counts there. Cruisers fight beside whoever is at war with it, guard its own land, or stand over it as guns behind what you demand. Freighters carry it help. You can sell a country power from the Sun or metal from the asteroids, and it needs you for it. The page says what an order would come to before you give it. To fight a country that is at peace is to begin a war: that takes a second press that says so.

![A second press begins a war](earth-begin-war.webp)
![Power sold to a country](earth-sales.webp)
![What it does to your standing there](earth-grip.webp)

## Each effect, with it and without it
The same small made-up map each time (`onEarth.test.js`): "Big" attacks "Small", which has nine pieces of land.

| What he does | Without | With |
|---|---|---|
| Cruisers guard Small, 200 of them, 240 days | Small has 3 of its 9 lands left | 9 of 9 |
| 40 Cruisers fight Big, for Small | nothing | 20,000 soldiers more for Small, in attack and defence |
| 10 Cruisers, with Shields / with Shields, Star Lances and Star Metal | nothing | 20,000 / 125,000 soldiers |
| 400 Cruisers begin a war with Small | no war | Small is his within 300 days |
| 10, 50 or 100 Cruisers stand over Small, he demands to rule it | 0 of 40 for guns, it laughs at him | 14, 32 or 40 of 40; from 50 on it no longer laughs |
| Then he threatens to send his army, Small shaky | it laughs | it gives in |
| 10 Freighters carry help to Small, 120 days | nothing | services +9.3, safety +4, his grip 0 to 8 |
| 2 power stations for Small, 90 days | nothing | growth +10.7, his grip 0 to 9, £292m a month for him |
| 10 Freighters bring metal home | making costs 0.96 of the price | 0.84 (up to a quarter off, with many) |
| Star Metal | 1 | soldiers and robots worth 1.25 |
| A garrison of 10,000, 10 Cruisers and 2 Arks over Small | 5,000 soldiers | 12,000 (there is room for 7,000) |
| His lives | nothing | Warlord 8 for a country that gives way to a fleet, 6 for a war fought from above; Architect 6 for a country that needs him; Paragon 6 for help carried. Each once |
| No fleets, or fleets with no order on Earth | the same | the same, to the figure |

## What changed
- `age/aloft.js`: what the rest of the game asks of his ships. `age/sales.js`: power and metal. `age/skies.js`: where everything was on each day of a skip.
- The sums stay where they were made and take the ships in: `wars.js`, `hisPart.js`, `takeover.js`, `standoff.js`, `grip.js`, `countrySums.js`, `countryDays.js`, `techAtWork.js`, `growingLife.js`, `yourStats.js`.
- `age/standing.js` is new and holds nothing new: the part of `colony.js` that is only read (its size, what a district does, `soldiersOf`), moved so that ships can ask for his soldiers without the files asking each other in a ring. `colony.js` gives all of it on, so nobody has to change a line.
- Pages: `OverCountry.jsx` (what an order would come to), `Sales.jsx` (on the overview, once he has Sun Power or Asteroid Mines), the order form, his fleets on a war's card, and what space does for his standing and his demands.
- The notice has a page, "What they do for the Earth", and says nine orders.

![The notice](notice-above.webp)

## Picks he may want otherwise
- **Garrisons** (Claude G left this to me): their soldiers come down with his Cruisers, by themselves, once he has the Lift Engine. Room for 500 a Cruiser, 1,000 an Ark, 5,000 the flagship. Nobody is in two places. They don't come without ships.
- A fleet that guards fights only for the country's own land. It never attacks.
- His ships are never worn down or lost.
- A threat to send his army sends the fleets that stand over the country too. A threat to cut them off stops the power and the metal.
- A power station whose country he stops stays his, and can be given to another for nothing.
- A war begun from above is begun once for each time he says so. If it ends, it isn't begun again by itself.
- Every size but the price and money of a power station is a first guess.

## Worth knowing
- **Wars the story tells** (against a side with no land on the map: Iraq, Syria, Yemen in Rise to Power) aren't worked out by the game, so ships do nothing in the fighting there. The page says so and tells him to write an Action. Counting them would mean telling the AI of his ships, which this job may not. To fight a country that is only in such a war begins a war of his own.
- Left to others: a technology given to a country (147), a world made green counting for Paragon (145).

## Tests
- `onEarth.test.js`, 12 tests: the table above, a skip whole and in odd pieces alike, Undo keeps the peace, and a hundred fleets over a hundred countries for a year in under 4 seconds.
- The near tests: 331 pass, none fail. The notice, gradients and strings: 23 pass. The full suite was not run.
- Played in Rise to Power with a pretend AI, a skip of 35 days each time: with guarding, help and three stations; with a war begun by the two presses; and without any of it. The war was played again after the colonies were merged in.
- **What the AI is sent:** with guarding, help and stations the requests are the same as without but for the money he has left. A war of his own is told as one begun by his army always was: about 290 characters. No ship, fleet or colony is named.
- Looked at at 1920 by 1080 and 1366 by 768, and the notice at phone width.
