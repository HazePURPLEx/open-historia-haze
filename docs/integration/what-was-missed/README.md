# What the rework had left behind

HazePURPLEx, 23 December: "have a look at the rest of the features we didnt rework or change and see if there is anything missed" (22:11), and to
the seven below, "YES fix" (22:36). Found, fixed and tried by Claude A. The [whole of what was found](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/rise-to-power/docs/integration/what-was-missed/README.md).

| What was wrong | What it does now |
|---|---|
| **B-64. His money, three answers on one day:** broke within a month, +£9,600 a month, +£6.8m a month | One sum, `phoneLife.js` `moneyAYear`, for the Overview, Wealth and the phone's Bank: his sheet, his press officer, what his units cost to keep, and the businesses he owns himself, taxed as they are |
| **B-65. What he is worth left those businesses out** | `character.js` `worthOf`: counted at the figure Investors gives, on every screen, for what the press asks him to, and in the one line his Advisor is told |
| **B-66. Projects was the country game's page** | His Fortune, what his projects cost a month and the most they can take of it, in his own money. Its engine paid for them all along; the page asked it about a country |
| **B-67. Britain had no election between 2016 and 2020** | 8 June 2017, 12 December 2019, 4 July 2024, with the shares they really had, seats by region |
| **B-68. A plan written down after its day waited for ever** | Over at the next skip |
| **B-69. No vote was on his calendar** | On its day in the phone's Calendar and the Week Planner, and "Votes coming up" after the fortnight |
| **B-70. The phone's Maps left out the businesses he owns himself** | Listed by province, and pressing one opens that province on the Political map |

![Overview](overview.webp) ![Wealth](wealth.webp) ![Projects](projects.webp) ![The phone](phone.webp) ![The planner](planner.webp)

## Britain after 2016
- **Left alone:** May calls 2017 on 18 April and comes first without a majority; Johnson follows her on 24 July 2019, calls December and wins; Truss, then Sunak; Starmer from 5 July 2024.
- **Each only happens while the one who did it leads the country.** With George Osborne there after a vote to stay (his own save), somebody he put there, him, or a country he took, none of it does, and the next election is on the day the record has.
- **Time stops on the day,** in a skip that begins before it is called too (`voteThatStops` looks ahead).
- What he did for a side in the election the record had goes with it to the new day.
- Seats are by the rule every British election here goes by, so they are near what they were, not the same: 303, 370 and 337 for the winner, against 317, 365 and 411.
- A skip is told a line of about 110 letters where one of these six days falls in it, and nothing else ever.

## Picked, the safer way
- One in a man's name he goes by, or a company's, is that man's or that company's, as before. One paid in cash goes in his pocket, so it isn't in the bank's sum.
- A business at home with no place of its own is on neither map, so it isn't in Maps.
- What a project costs is shown in his money, as it is taken from it.
