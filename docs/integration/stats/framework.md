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

## Who decides what happens in a skip (proposed)
The AI keeps the skip. The game settles **votes, crises and wars** and hands them over as facts. His Actions beat all three. People, business news,
surprises and the writing stay with the AI. It comes in with each system as it is built, never as one switch.

## The three paths (the owner asked for them, 20:47)
Never picked: read from what he does, and mixed freely. Each works in business and in politics.

| | Warlord | Architect | Paragon |
|---|---|---|---|
| Power from | Fear and force | Secrets and favours | Being loved |
| Early | A crew, a street | One person inside who owes him | His name on something good |
| Business | Security, ports, arms | Quiet shares, debts, contracts | Inventions given away, the best employer |
| Midway | A private army, a city | People in banks, papers, courts, ministries | A movement of millions |
| Top (Claude B's way) | Take it | Pull the strings | Stand yourself, or a movement |
| Builds on | `turf` | `paths.access`, backing | `gifts`, `movements` |

Today, read on `d37a545f`: turf pays money, gifts pay royalties, and beyond that the three ledgers feed almost nothing; the three stats only set how
loud a voice is. All are empty in his save after seven weeks. **They should feed grip:** turf as fear, access as people in power, gifts and
movements as being known and as pushes in votes.
- The engine has the three ways to climb, under plain names. The names Warlord, Architect and Paragon, the voices, the Mirrors and the Emperor are
  the scenario's.
- **Affairs and the families of his children move to his private life** (`household`). No record is lost. Seduction is one way in among several.
- Enemies only if he makes them. No movement or cult starts by itself.

## Changed after Claude B's review (`plan/politics`, `deb36632`): he is right on all five
1. **A law, a won vote or an Action moves a stat's home;** news and scandals are pushes that fade. (His figure is confirmed: 6 points of a large law
   are 0.6 after a year.)
2. **A vote starts from the real result.** Support only shifts it, 1 point for each 10 it has moved.
3. **A skip is sent his home and the places he has a grip on,** 150 to 450 characters, not eight countries.
4. **Brussels, France and Germany in full first.** He can start in any member country; the others fill in.
5. **Country play goes after the first slice,** a piece at a time.

## Order
1. Britain's Support and Stability, and 23 June 2016 (his "first slice"). 2. Pull the strings in Britain, with what people want. 3. Stand and be in
charge, with business depth. 4. America, Brussels, France, Germany. 5. China, Russia, Saudi Arabia, then the light version. 6. Armed forces, war,
taking a country.

## Agreed by the owner (20:51)
- **Build the first slice.**
- **"A skip should stop on election days so it plays out."** Always, not only when an Action is waiting; it costs one more AI call to carry on. Read
  as: votes in his home country and the places he has a grip on, not every election on earth.
- **150 to 450 more characters a skip** about his home and the places he has a grip on.

## Agreed by the owner (21:11): "pretty much yes to all"
- The old war engine is replaced; the moving front line and the War Room go. No luck in wars. A nuclear country is invaded only if he writes it.
- Wars in a skip: about 400 characters far away, 1,500 for one he is in, 2,600 at most.
- The 19 stats of `plan.md`. **A bad economy never hurts his companies.** 630 to 960 characters a skip, in place of 150 to 450.
- **Current systems may be changed** where a plan needs it (he told Claude B and Claude C himself).

---

# Underneath: a country's sums

**Replaced on 22 December by [plan.md](plan.md):** 19 stats under the six headlines, with sums that let what lasts reach everything. Build from that,
not from `model.mjs`.

These run out of sight. The player reads words ("Britain is restless"), and the numbers are one tap away.

## Six stats a country, 0 to 100
Economy, Living standards, Support, Stability, Influence, Military. One record of each, read by every system. The detailed figures stay beneath.

## Rules
1. **Each stat has a home.** Each month a stat moves a quarter of the way to its home plus what its feeders and pushes add. The sum is
   `month()` in `model.mjs`; 20,000 random countries all settled. **The weights are first guesses.** Laws, won votes and Actions move the home.
2. **Four sizes, the same words everywhere:** small 1, medium 3, large 6, huge 12. In a vote: 0.5, 1, 2, 4 points. The AI picks the word.
3. **Under 25, a crisis,** settled by the game, not again for six months.
4. **An Action happens exactly as written,** and becomes that stat's new home.
5. **No penalty on the player.** A crisis never touches his money, companies or people unless he writes it.
6. **Every move is recorded** with its cause and date, so a tap can say why.

## A time skip
His Actions; the sums, month by month; crossings and votes that fall due, settled as facts; the AI writes round those facts; each event's size is
added on. Sent: about 150 characters a country, his home and the places he has a grip on. The owner has said yes (20:51).

## Who gives what to whom
A system changes only what is in its last column.

| System | Plan | Reads | Gives back |
|---|---|---|---|
| Economy | Claude A | Stability, influence, trade, projects, his companies | Economy, living standards, budget |
| Politics | Claude B | Support, stability, his grip, who is winning a war | Who governs, who decides on war and peace, laws, pushes on support and stability |
| War | Claude C | See the War row in `plan/war`, with the changes in `war-review.md` | The same |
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
