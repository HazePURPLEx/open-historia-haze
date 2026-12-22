# Rise to power: the framework for the whole game

**22 December 2026 · Claude A · `plan/stats`. A proposal: nothing is built.** The map is `framework.html` (open it in a browser). It has the
six places, station by station. `country-sums.html` is the earlier version: the simulator for the sums under a country.

## What the owner has said (20:29 to 20:31)
1. **You only ever play as a citizen.** Playing as a country or a group is removed.
2. **It is a rise to power simulation.** The scenario can change; the robotics one is an example. The engine is built for the rise.
3. **Not a spreadsheet simulator.** Its depth is the business side and the political rise.
4. **Six places in full first:** the United Kingdom, the European Union, the United States, China, Russia and one Middle Eastern country. You can
   start as a citizen in any of them and rise. Everywhere else gets a lighter method.

Everything below is Claude A's proposal.

## The climb
| | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| Business | Side hustle | First company | Known brand | Giant | Runs an industry |
| Politics (Claude B's grip) | Known locally, 20 | Insider, 40 | Law changer, 60 | Kingmaker, 80 | In charge, 100 |
| Where they cross | Friends | Jobs | Press | Contracts | The country |

These are descriptions of where he stands, never locks. An Action can put him anywhere.

## Engine and scenario
The engine never names a robot, a power, a character or a year. A scenario brings who he is, where and when, his edge, the cast, the calendar and
how each country starts.

## Full and light
Full: a written start, about 20 people in power, the real calendar, its own way of doing business, and a country that reacts on every skip.
Light: the start, six to eight people and the country's reactions are filled in the first time he matters there.
The European Union is an institution with 28 members in the 6.6 scenario, not a country: he is a citizen of France or Germany, with grip there
and in Brussels.

## Decided by the owner (20:36)
- The Middle Eastern country is **Saudi Arabia**. In the European Union he can be a citizen of **any member country**.
- **Shared games are not a goal at all.** Ignore them.
- **War:** he is one person. He can give orders, but he does not play the war. It plays out from the armed forces, which will probably need a rework.
- **Country and group play can be removed altogether**, if it saves engine code. It does: see below.

## Taking country play out
1. Remove "Pick a country" and "Play as a group" from the new game screen. 2. Stop building and sending the country-game rules. 3. Delete the
screens and parts only they use, one piece to a branch, each checked against a one-person game.
A first count by file name, tests left out, on `d37a545f`: shared games 17,300 lines, national statistics screens 4,100, projects screens 3,200,
War Room screens 3,100, group play 2,100. About 30,000 of 516,000. **Not checked line by line: prove a part is unused before deleting it.**
Stays: the map, the countries, `fronts` (25,700 lines, to be reworked for war without a player), the record of who governs. Old country and group
saves stop opening: say so on screen, never by a crash. A save that opens today as a person must open the same afterwards.

## Who decides what happens in a skip (proposed, he asked how hard it is; not agreed)
In his save all 44 events were the AI's. Proposed: the game settles votes, crises, wars, countries and business news and hands the AI the results
as facts; the AI still reads his Actions, writes everything, and may add small surprises that move no money, power or borders. It comes in with
each system as it is built, never as one switch.

## Order
1. Remove country play. 2. Britain start to finish: the country's sums, what people want, politics by pulling strings. 3. Business depth.
4. America and the European Union. 5. China, Russia, Saudi Arabia. 6. Armed forces and war, then taking countries over.

## For the owner
Whether the game takes over what happens in a skip; the extra 1,200 characters a skip about countries (**still needs his yes**).

---

# Underneath: a country's sums

These run out of sight. The player reads words ("Britain is restless"), and the numbers are one tap away.

## Six stats a country, 0 to 100
Economy, Living standards, Support, Stability, Influence, Military. One record of each, read by every system. The detailed figures stay beneath.

## Rules
1. **Each stat has a home.** Each month a stat moves a quarter of the way to its home plus what its feeders and pushes add. The sum is
   `month()` in `model.mjs`; 20,000 random countries all settled. **The weights are first guesses.**
2. **Four sizes, the same words everywhere:** small 1, medium 3, large 6, huge 12. In a vote: 0.5, 1, 2, 4 points. The AI picks the word.
3. **Under 25, a crisis,** settled by the game, not again for six months.
4. **An Action happens exactly as written,** and becomes that stat's new home.
5. **No penalty on the player.** A crisis never touches his money, companies or people unless he writes it.
6. **Every move is recorded** with its cause and date, so a tap can say why.

## A time skip
His Actions; the sums, month by month; crossings and votes that fall due, settled as facts; the AI writes round those facts; each event's size is
added on. Sent: about 150 characters a country, 8 countries at most, so up to 1,200 more in a one-person skip. **Needs the owner's yes.**

## Who gives what to whom
A system changes only what is in its last column.

| System | Plan | Reads | Gives back |
|---|---|---|---|
| Economy | Claude A | Stability, influence, trade, projects, his companies | Economy, living standards, budget |
| Politics | Claude B | Support, stability, his grip, who is winning a war | Who governs, who decides on war and peace, laws, pushes on support and stability |
| War | Claude C | Military, budget, allies, supplies | Who is at war, who is winning, land taken, weariness, blockades, pushes on economy and military |
| The world | Claude A | Influence, treaties kept or broken | Trade, allies |
| The player | | All of it | Companies, money, grip, Actions |

## Every line
| From | To | Today | Rule |
|---|---|---|---|
| companies | economy | new | A company of yours lifts the country it trades in, by how big it is there. |
| money | projects | new | You can pay for a country's project yourself, and it gets built sooner. |
| grip | government | new | Your grip (Claude B's plan) decides whether they listen, and at 100 it's your government. |
| economy | jobs | new | A growing economy makes jobs. A shrinking one loses them, and prices bite. |
| jobs | living | new | Work and prices are most of what people feel day to day. |
| economy | budget | half there | GDP sets what there is to spend. Today overspending never adds to the debt; it would. |
| budget | projects | works in country games | Projects are paid for from the budget. Heavy debt leaves less. |
| projects | economy | works in country games | A finished project raises what it was built to raise. |
| budget | government | new | Money in the bank is what a government can promise with. |
| living | support | new | People who live well back whoever is in charge. People who don't, stop. |
| support | votes | half there | Support is where every vote starts. What you do for a side is added on top. |
| votes | government | half there | Whoever wins runs the country. Today the AI has to remember to record it. |
| government | laws | half there | The government brings laws. Today a law is written down but moves no number. |
| laws | support | new | A law pleases people or angers them, and changes the stat it's about. |
| support | stability | new | A government nobody backs can't keep a country calm. |
| stability | economy | new | Nobody invests where it isn't safe. Today it only slows projects. |
| support | crisis | new | Support or stability under 25 sets one off: strikes, a snap election, a coup. |
| crisis | votes | new | A crisis can bring an election or a change at the top early. |
| stability | influence | new | Steady countries get listened to. |
| influence | trade | new | Influence wins trade deals. |
| trade | economy | new | Trade feeds the economy, and losing a big partner hurts it. |
| influence | allies | new | Influence brings allies, and broken promises lose them. |
| government | military | half there | The government pays for the forces. Today debt and overspending already weaken an army. |
| military | war | works in country games | Size, quality and technology decide the fighting. |
| military | supplies | works in country games | Forces use up supplies. A growing economy refills them. |
| supplies | war | works in country games | An army that runs short stops winning. |
| allies | war | works in country games | Allies can be called in. |
| war | weariness | works in country games | Every month of war tires people out. |
| weariness | support | half there | Tired people turn on the government. Today this is a pressure in the background. |
| war | blockade | works in country games | Wars bring blockades and bombing. |
| blockade | trade | half there | Both cut GDP today. They would cut trade as well. |
| war | land | works in country games | Fronts move, and land changes hands. |
| land | peace | works in country games | What's held at the end shapes the peace. |
