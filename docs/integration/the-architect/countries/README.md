# The House, in seven countries

His words, 25 December, 19:34: "design and crate those and yes to russia". How the vote works in general is in [the plan](../plan.md), 6b and 6c. Here is what each country has of its own. **No woman is written for any of them:** the rows "where his women may stand" are places the story knows, for him to find somebody in.

![The seven](seven.webp)

**Ready to use:** [seats.json](seats.json), every party's seats at the start and after each later election the game has, and [check.py](check.py), the sums tried on it. An election that goes as it really did gives the real seats; one he has moved gives each party its real seats by how far its share moved, and they always add up. A woman of his who has a seat keeps it.

## They vote

| | Britain | America | France | Germany |
|---|---|---|---|---|
| **What is counted** | House of Commons, 650 | House of Representatives, 435, and the Senate, 100 | National Assembly, 577 | Bundestag, 630, and it changes with each election |
| **He needs** | 326 | 218 and 51 | 289 | half: 316 |
| **At the start, January 2016** | Conservatives 330, Labour 231, SNP 54, Liberal Democrats 8, UKIP 1, others 26 | House: Republicans 246, Democrats 188, one empty. Senate: 54 and 46 | Socialists 287, Republicans 199, Radicals 18, Left 15, others 58 | CDU/CSU 310, SPD 193, The Left 64, Greens 63 |
| **Its own rule** | None more. The Lords can only delay, and aren't counted | **The president can refuse.** Then two thirds of each: 290 and 67. Not if the president is his | The president can't refuse. **The government can force a law through without a vote,** unless he has 289 to bring it down | **Who brings a Chancellor down has to name the next** in the same vote |
| **Half also gives him** | The Prime Minister falls, and the next is whoever he says | The Speaker is his. A president stays till the next election | The Prime Minister falls. The president stays | The Chancellor he names, that day |
| **Regional** | A council, a mayor, Scotland | A state: its governor and its house | A region | A Land |
| **Where his women may stand** | An MP, a whip, a minister, somebody in a party's office | A congresswoman, a senator, a governor, who runs a campaign | A deputy, a minister, a mayor of a big city | A member, a minister of a Land, who leads a group in the House |

Someone who truly lives and falls from office so goes as leaders go today (`leadersChanged.js`); only an invented woman, or somebody he already has in front, is put there by him.

## They don't, or it isn't where it's decided

The inner circle: voices of 5, 3 and 1, friends 1 each. A small thing takes 10, a big one 20, and at 30 the circle is his.

| | Russia | China | Saudi Arabia |
|---|---|---|---|
| **Close to the top: 5** | The Kremlin's own staff, the security council | The households and offices of the Party's seven | The royal court, the King's and the princes' houses |
| **Runs something: 3** | A ministry, a region, a state company, a television channel | A ministry, a province, a state company, a great city | A ministry, a province, the oil company, a bank |
| **On the inside: 1** | The Duma, the ruling party, the governors' offices | The Party, the Congress, a ministry's floor | A prince's household, the council, the staff |
| **Who else is heard** | **Money and Business women** at the national level: 3 | **Army women** at the national level: 3 | **Money women** at the national level: 3 |
| **Its own rule** | The Duma is counted by nobody: it passes what the circle has decided. Its elections go on, and change nothing here | **A province has a circle of its own:** at 10 there, that province does as he asks | **Family counts:** a woman in the King's own house brings 6 friends, not 4 |
| **A small thing** | A contract, a licence, somebody let go, a governor | The same, and a city opened to his companies | The same, and a visa for whom he likes |
| **A big thing** | A law, a minister, a war stopped, an ally dropped | A law, a minister, a province's head, a treaty | A decree, a minister, the price of oil, a treaty |
| **At 30** | The circle is his, and nobody near the top speaks against him | The same | The same |

**Russia is one of these by his own word,** though its record says it elects. So which kind a country is comes from `kind` in the table for these seven, and from `elects` for the rest: a country with elections counts seats, by its parties' shares out of 100; one without has a circle.

The King, the President and the General Secretary truly live, and stay as they are in the rest of the game. **If the country becomes his from behind, they stay in front;** if he takes it any other way, whoever he puts there.

## The European Union

His words, 19:42: "can we also include the european union?" **It is where his countries come together:** a country he has won is a vote at Europe's table.

![The European Union](europe.webp)

**Two things have to say yes,** like America's two houses:

| | What is counted | He needs |
|---|---|---|
| **The Parliament** | 751 seats by group, and his women who sit there, 4 friends each, as in any House | Half: 376 |
| **The countries' table** | The 28 members, one vote each | 55% of the countries, 16 of 28, with 65% of the people |

- **A country votes as he asks** when he leads it, or runs it from behind, or has half its House, or 30 in its circle. So Germany's Bundestag is worth more than Germany.
- **The rest** go by one word the Advisor files with the vote, as with parties: *most for*, *split* or *most against*, three quarters, half or a quarter of them, and of their people. No country is guessed one by one. Where it's split, four big countries of his carry it.
- **A woman at the Commission,** classed Politics at the world's level, can bring a law. Without one it can still be brought, but the table asks for 72%: 21 of 28.
- **To stop a law:** four countries of his with more than 35% of the people.
- **Some things need everybody:** tax, foreign policy, sanctions, a new member. Each country of his brings one more round, so with half of them all agree. And one country of his is enough to stop it.

**What Europe gives him:** a law in every member at once · money for a country of his · sanctions on a country, or an end to them · a new member · with half the Parliament and the table, the President of the Commission is whoever he says. Holding both is Politics at the world's level, and Europe is his: no member makes trouble for him without the others.

**When Britain leaves,** by the game's own record, the table is 27 and he needs 15, and the Parliament has 705 seats. A British woman who sat there is still his. If he turned the vote and Britain stays, it is 28 and 751, whatever history did.

**Ready to use:** [eu.json](eu.json) and [check_eu.py](check_eu.py). The members, their people and the 55% are in the game already (`world.institutions.byId.eu`, `armyOf`); new are the Parliament's groups and the 65%.

## For whoever builds it

- `seats.json` goes in as a table of the game's own (`src/runtime/theHouse.js` beside `votesLater.js`). Nothing of it is in a scenario, and nothing of it is told to the AI but the one line while a vote stands.
- The start is January 2016: Britain after Oldham's by-election; France by its groups in October 2015, the nearest count published; a few seats changed hands in the year and aren't followed.
- America's houses also change in January 2019 and 2023, between its presidential elections, which the game doesn't hold: quietly, on the day.
- To look at again: whether a Prime Minister who falls in a vote can go by `withOfficeGivenUp` or needs a way of its own.

**Sources:** Commons Library, electionresults.parliament.uk; history.house.gov, Brookings' Vital Statistics, Ballotpedia; assemblee-nationale.fr (Bilan de la XIVe législature), the French elections of 2017 and 2022; bundestag.de, bundeswahlleiterin.de; for Europe results.elections.europa.eu, consilium.europa.eu, europarl.europa.eu, the Jacques Delors Institute.
