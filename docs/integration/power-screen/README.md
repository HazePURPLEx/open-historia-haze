# Power, and the old pages off (The Map, steps 4 and 5)

23 December 2026, Claude B. Branch `map/screen`. In each picture: what he was shown, then the game on a phone, then on a computer.

## What he sees

**One screen for the whole climb,** opened by one button on the bar and by "Power" on a country's card on the map. On a phone it's on the map and on every country's card.

![My standing](1-standing.webp)

- **My standing:** where he is on the climb, why, what's coming up and how he stands elsewhere. The number is a press away.
- **Politicians:** those he knows first, then those within his reach, then those at the top. Each has a page: what they want, what they've been up to, what he could ask of them, what they owe him.
- **Votes and laws:** the next vote, those to come, a law in his own words, the law book.
- **The country:** the five headlines, who runs it, its army, what he has set up, and whether he lives there.
- **Wars:** only while there's one.

![Politicians](2-politicians.webp)
![Votes and laws](3-votes.webp)
![The country](4-country.webp)
![A politician](5-a-politician.webp)

**The old pages are off, in a game played as one person.** Nothing is deleted: a game played as a country has every one of them.

| Off | Where it went |
| --- | --- |
| Character's Politics pages | Power. A button that opened one opens its place there |
| Laws and Government on the bar | Power: Votes and laws, The country |
| The flag button and its panel | The country's card, and Power. Moving home by hand is on The country |
| The Diplomatic map | Friends and enemies, a button on the map |
| The War Room | Wars, from piece 4 |

**While he's still reading a skip's events,** Power says to finish reading first, and the map doesn't light up what changed. Neither gives the news away.

## How it's made

- `src/runtime/grip.js`: his grip on a country, 0 to 100, from his records. Worked out each time and never stored. `gripOf(world, country, { date, beats, player, people })`.
- `src/Game/GameUI/power/`: `PowerScreen.jsx` and a file for each page. `openPower({ place, tab, person })` opens it from anywhere.
- `characterTabs.js powerTabOf`: each old page's name and where it opens now.
- `moveHome.js`: moving home by hand, shared with the old panel. It goes into the history of changes, with its Undo.

## Tested

- 8 new tests (`grip.test.js`, `openPower.test.js`), and 184 files that name anything touched: all pass. Two of them named the bar's buttons in order and now have Power in the list.
- Opened on a computer and a phone, in a test game on 5 May 2016 with one politician of his and one who owes him.

**Not tried:** his own computer, his real AI, and saving a law from inside Power.

**Unsure:** how fast grip should grow. Every part's most is from the plan, but how much each thing adds is a first guess, together at the top of `grip.js`.

**Money, saves, AI:** no money, nothing new saved, nothing more sent.
