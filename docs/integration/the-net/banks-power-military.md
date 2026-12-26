# The Net: banks, power and military (N6)

**2026-12-26 · Claude Opus 5.6, under Claude G · `net/banks-power-military`.** Built on `net/fits` `aaa29e980`, with the map thread's buttons (`497a6890c`) and `try/editor` `a98c649f6` merged in.

## For the owner
Once a country's banks, power or military are his, each can be put to control, siphon or chaos, and it now does something. Siphoned banks pay him every day. He can freeze people and companies by name, switch the light off city by city, black out a whole country, make his companies there cheaper to run, speed up his research with an army's designs, and stop an army fighting properly in a war. What he does to a country lasts for as long as it runs, and fades from the day he stops it.

![Frozen by name, and cities without light](bpm-1-frozen-and-dark.webp)
![Free power, designs, and units cut off](bpm-2-siphons-and-chaos.webp)

## Every amount, for a small, a middling and a big country
All first guesses, all in `src/runtime/net/numbers.js`. The falls are out of 100 after two months of it, as Economy / Living / Stability. They are the same for every size of country, but for the cities.

| Use | Iceland | Spain | United States |
|---|---|---|---|
| Banks, control | Who he picks is frozen. No sum changes | the same | the same |
| Banks, siphon: pays a month | £68,000 | £4.0m | £60.6m |
| Banks, siphon: the country falls | 0.3 / 0.9 / 1.0 | the same | the same |
| Banks, chaos: the country falls | 7 / 6 / 8 | the same | the same |
| Power, control: the biggest city dark | Reykjavik, 36% of the people: 1.9 / 1.3 / 2.7 | Madrid, 7%: 0.4 / 0.3 / 0.5 | New York, 2.5%: 0.2 / 0.1 / 0.2 |
| Power, control: every city listed dark | 39% of the people | 24% | 20% |
| Power, siphon | His companies there cost a tenth less to run | the same | the same |
| Power, chaos: the country falls | 5 / 4 / 8 | the same | the same |
| Military, control | Half its army counts in a war | the same | the same |
| Military, siphon: his research, alone | 8% faster | 12% faster | 17% faster |
| Military, chaos | A quarter of its army counts, and it can't go forward. The country falls 2 / 2 / 6 | the same | the same |

A second army's designs add half of what the first would, a third a quarter. The United States, Britain and Israel together come to 29%, and no number of armies takes it past 35%.

### Siphoning the ten biggest countries' banks at once: £166m a month
United States £60.6m, China £36.9m, Japan £16.5m, Germany £11.4m, Britain £8.7m, France £8.0m, India £7.4m, Italy £6.1m, Brazil £5.8m, South Korea £5.1m.

- **Servers:** 10 of the 50 one data centre runs (£20m).
- **Time:** 3 days, with JAX alone, against ordinary defences.
- **Notice:** +5 in each to break in, then a siphon of the banks is noticed by what it pays. **The owner's choice, 26 Dec 20:18: the same money, but the big ones notice.**

A siphon of the banks adds the +10 a month any system adds, and up to 40 more: the whole 40 where it pays £10m a month or more, half of it at £5m (`BANKS` in `numbers.js`, `siphonsAdd` in `program.js`). A better guarded country notices more, as with everything else. With JAX on it, never stopping, from a Notice of 5:

| Country | Notice a month | Caught after |
|---|---|---|
| United States | 61 | 3.1 months, with about £185m |
| China | 60 | 3.2 months |
| United Kingdom | 55 | 3.8 months |
| Japan, Germany | 50 | 4.8 months |
| France | 42 | 8 months |
| India | 40 | 10 months |
| Russia | 36 | 15 months |
| Italy, Brazil | 34, 33 | 22 and 30 months |
| South Korea, Canada, Spain, Egypt, Portugal, Iceland | 30 or less, as fast as it falls | never |

He can stop and start, or hold them off once caught.

## What changed
- `src/runtime/net/works.js`: the one place in a skip where uses take effect by the day (money in, pushes on a country's numbers), next to `settleNet`. Each system has a file of its own beside it: `banks.js`, `power.js`, `military.js`. `running.js` says what runs, for the rest of the game to ask.
- `src/runtime/net/freeze.js`: who can be frozen: who runs the country and its parties, people he knows, and listed companies there. Read from the game's records.
- `kept.js`, `program.js`: a use can be pointed at names (`at`). Changing them adds no Notice, and they go when the use ends.
- `countrySums.js`, `countryDays.js`: what he does to a country is asked for each day.
- `wars.js`: how much of an army counts, on either side, leading or helping, and for the odds he is shown before he attacks.
- `ventures.js`, `businessDays.js`: free power. `science.js`: designs.
- `src/Game/Net/uses/banks.jsx`, `power.jsx`, `military.jsx`, `uses.css`: their parts of the card. New words in the catalog.

**A fault that was in the game already, fixed here:** sharing a Money discovery with a country added to its Jobs again every single day, so 2.3 points became 142 in two months and its Jobs went to 100. It now counts once. A save it happened in should put itself right when his businesses next do their books (read in the code, not tried).

## Tests
- `npm test`, after the merge: 15,567 tests, 23 failures, all known (22 language packs, the institution translations).
- Near tests after the merge (net, wars, science, businesses, countries, contracts, history of changes, catalog, no gradients): 428 pass.
- In the built game, on a new Rise to Power 1.1 game and a pretend AI, with eight uses running in Spain, Egypt and the United States and a made-up war between Spain and Portugal:
  - **One skip of a month and ten of three days end the same:** the Net's record, every country's numbers, the armies, the war, the land, his businesses and his discoveries. His money was 2p apart, from rounding his living costs, which is not the Net's.
  - **A siphon pays by the day:** £63.7m in 30 days from Spain and the United States, £6.4m in every 3 days.
  - **A blackout ends the day it is ended:** Egypt's was stopped, and from the next day nothing of it was left on the country and its order rose, 51.3 to 52.4 in three days.
  - **Undo** put the blackout back, and closing and opening the game kept every use, name and city.
  - His café in Spain cost £13,447 to run where it had cost £14,941. The one at home was unchanged.
  - Spain was winning its war. With its units cut off it took nothing.
- By test only, not seen in the built game: a system the country takes back stops on that day, however it is skipped; an army that is controlled; a listed company being offered to freeze (Spain's list had none in that game).
- **AI requests: nothing new is said.** Seven requests over two skips of a month, the same game with and without eight uses running. The lines were the same. Three requests had other figures in lines they already had (his money, what the café costs, how the war goes) and were 10 characters shorter, 5 longer and 10 shorter. The other four were identical.

## Players see
The pictures above. No update notice yet: that is N9's.

## Ours, not the design's
- Every amount above.
- **Freezing changes none of the game's sums.** The card says only that somebody is frozen. (G's word; shares falling is a question for the owner.)
- Dark cities count by their people out of everybody in the country, not out of its city people. So every listed city dark is still far less than the blackout.
- Only a siphon of the banks lowers a country. Free power and stolen designs don't.
- Designs speed up all his research, not only the military kind.
- Siphoned money goes to his own bank, and isn't taxed.
- His own army of his own people is not a country's, so nothing here holds it back. A country he leads, or fights beside, is treated as any other.

## Open
- A war that only the story tells (Afghanistan and the Taliban) has no army sums, so control and chaos of the military change nothing there.
- Dark cities are not drawn dark on the map: the design doesn't say they are.
- Somebody who is frozen and then changes name stays on the list under the old one.
- Phone width not looked at.
