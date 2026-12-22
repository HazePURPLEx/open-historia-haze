# Country stats: what they do today

**22 December 2026 · Claude A · `plan/stats`.** A review, on trunk `d37a545f`. No game code is changed. The owner (20:16) wants the stats
redesigned so that they matter. Measured with `node docs/integration/stats/measure.mjs`, by reading, and from a 6.6 save seven skips in.
No real AI was asked. His own stats (Fortune, Stress, Charm) and the screens were not reviewed.

## In short
1. **In a one-person game no country has any stats.** 6.6 ships none; the save has none; a skip is told "this game keeps no country stats"
   (`lifeEvents.js`) and any it writes are removed (`gameplay.js`, `state.life`).
2. **In a country game most stats are only words for the AI.** Of the six indices, none changed any sum measured.
3. **Stats do not move each other.** Over five years only GDP and population moved by themselves.
4. **There are two of some.** Stability is on the stat sheet and again in the government's record, and neither reads the other.

## What each stat does in a country game
An ordinary country (stability 60, growth 2%, debt 85%), one stat changed at a time.

| Stat | Changed to | What the game's own sums do |
|---|---|---|
| Stability | 5, 95 | Projects run at 0.63 or 1.35 of normal speed (1.07 before). Below 35 it feeds distrust into politics |
| GDP growth | -8%, 8% | GDP after five years 2.31 or 5.14 trillion (3.86 before). War supplies refill at 0.53 or 1.24 (0.97) |
| GDP | | Pays for projects and the army; ranks the powers |
| Population | | Soldiers; ranks the powers |
| Debt | 250% of GDP | Project money 5.15 to 3.7 billion a month; army weight 0.88 to 0.64 |
| Budget balance | -20% | Project money to 3.5 billion; army weight to 0.60. **It never adds to the debt on the sheet** |
| Inflation | 80% | Political pressure only |
| Unemployment | 30% | Political pressure only |
| Sovereignty, food, energy, economic independence, internal security | 5 | **Nothing measured** |
| Reputation | 5 | **Nothing measured.** A broken treaty lowers it; the AI reads it |
| Military figures, intelligence, war weariness, war supplies | | Not measured here. The war and spy systems read them |

After five years at 80% inflation, 30% unemployment, 250% debt or stability 5, each was the same number as on the first day.

## How a stat changes
| What | Which |
|---|---|
| The AI, in an event of a skip (`polityChanges.stats`) | Any |
| The clock (`countryStatsProgression.js`) | GDP and population, at their own yearly rates |
| Projects, science, treaties | The stat they name |
| Blockades and bombing | GDP; a blockade the budget too |
| A background AI reading, every 6 months of game time or after a major event | Up to 6 countries at a time |

## What a skip reads
- **Country game:** one line each for at most 8 countries (`MAX_ECONOMIC_ACTORS`): GDP, growth, inflation, unemployment, debt, budget, food,
  energy and economic independence, with a few words such as "large fiscal deficit". Stability and internal security are not in that line.
- **One-person game:** none of it.

## What the one-person game has instead
Each of 203 countries has a government with an approval and a stability of its own, and a power rank. After seven skips 2 of 203 had moved
and 14 felt any political pressure. The United Kingdom stood at approval 42 and stability 80, as on day one. With no sheets, the economy
part of the pressure system (`politicalStructuralPressure.js` `statsSignals`) has nothing to read.

## A shape for the redesign (proposed, not agreed)
1. **Few stats, each with a job.** Six for every country: Economy, Stability, Support, Military, Influence, Living standards. The detailed
   figures stay beneath them for those who want them. No stat goes in without something that reads it.
2. **They move each other,** by the game's own sums, a little each skip: dearer living lowers Support, low Support lowers Stability, low
   Stability slows the Economy.
3. **Thresholds cause events.** Crossing one hands the skip a fact to tell: strikes, an early election, a run on the bank, a coup.
4. **The player can move them.** In a life: his companies, money, inventions, press and Actions. In a country: budget, laws, war.
5. **The AI tells, the game counts.** An event names what it did in fixed words (small, medium, large); the game does the sum and shows why.
6. **One of each.** One stability, one approval, read by politics, war and skips alike.

## Order
Politics (Claude B or C) and war are being reviewed now and both lean on these numbers. Agree the list of stats first; then those two can
be redesigned on top of it.

## For the owner
1. Is this for his one-person game first, for country games, or both alike?
2. Six main stats, or keep them all?
3. May a country fall by itself (crash, coup) with nobody ordering it?
4. Every country, or only those his life touches and the big powers?
5. How much more may a skip send? One line a country is about 150 characters.
