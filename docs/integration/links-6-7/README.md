# Links 6 and 7: your companies build your space, offices and homes do something

**2 January 2027 · links role ("Connect the game's systems") · `claude/project-thread-5sex27`.** Stands on `try/editor` `0ad96a1c2` (rivals joined). The newest line of the rivals' report (`157a13e16`) comes with it: text only.

**The owner said yes to these numbers** on 2 January, 17:36.

## For the owner
Your construction, software, aerospace, robotics, energy and semiconductor companies make what you build in space cheaper, and are paid for the work. Your offices hold your companies' staff without rent. People living in your homes make life in that country better and your grip on it firmer.

## The numbers (Rules & AI page, `LINKS`)
| What | Number |
|---|---|
| Space is cheaper for each company that fits | 10% |
| At most | 25% |
| What each is paid, of what you pay | 10%, 25% at most for all together |
| Office floor for one member of staff | 10 m² |
| People in your homes for one point of pay in the country | 25,000 |
| At most | 10 points |

A base on the Moon of £101m: £91.3m, £81.1m, £76.1m with one, two, three companies.

## What changed
- `links/firmsBuild.js`: who fits, the price, the pay. One line each in `program.js`, `colony.js`, `fleets.js`, `stations.js`, `sales.js`.
- `links/land.js`: staff in offices, people in homes. One line each in `ventures.js`, `countrySums.js`, `grip.js`, `plots.js`.
- `elsewhere.js`: a line on the companies' page and the Earth's overview, and a list on the card of a plot. A press leads to the other end.
- `recordChanges.js`: a company of which only the money changed says how much ("Keel and Mason: +£84,800"). Before, "Your last order" said "Business updated" instead of what was built.

**Not asked for, or easy to miss:**
- A company counts when it is yours, earns money and is no branch of another. Which kinds fit is our pick: construction and software firms, and aerospace, robotics, energy and semiconductor businesses.
- Cheaper are probes, crews, satellites, bases, buildings, ships and stations. Not people's fares, a launch site on Earth, or what one buys with credits at a market.
- The pay goes into the account of the company that owns the firm, where there is one.
- The offices still bring their full rent. Only companies that work for clients pay for desks, so only they save.
- Homes count for the whole country, not one city. The hold on a country has its old top of 20; when that is full, homes add nothing and the card says so by leaving the line out.
- Another country hiring your company is left to link 8.

## Tests
- Full suite outside the scene editor, before the last small changes: 27 failed: the 26 known, and a count of rows in `links.test.js`, since mended. After that, what the changes touch and the notices: 106 pass. Scene editor: not run, nothing of it touched.
- **What the AI is sent:** two skips of 12 days in a rich save, with and without these links: 1,118 lines both times, 13 differ, only in amounts of money. No new words.
- Undo of an order gives back every pound, the company's too; tested and played.

**Played in Chromium with a pretend AI.** A rich save (the companies, offices and homes put in by hand): a satellite for £848,000 in place of £1.06m, both companies paid £84,800, taken back; the lists, and the press from each. A new game: no empty line, nothing out of place.

## Players see
The notice `2027-01-built-by-yours` (minor).

- ![Companies](pictures/16-companies.png)
- ![Earth](pictures/17-earth.png)
- ![Satellite](pictures/18-satellite.png)
- ![Offices](pictures/19-offices.png)
- ![Homes](pictures/20-homes.png)

## Open
- Not looked at on screen: phone width, and founding the first fitting company in a new game (tests only).
- The Atlas had no ground picture here (no network), so the plots stand on plain blue.

## To go back
Revert the join. Nothing new is kept in a save except money already paid.
