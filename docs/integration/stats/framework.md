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
The European Union is an institution with 28 members in the 6.6 scenario, not a country: he is a citizen of any member country, with grip there and
in Brussels. France, Germany and Brussels are written in full first.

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
Stays: the map, the countries, the record of who governs, the war record. `fronts` goes too, by `plan/war`, once the new war has been played. Old country and group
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
3. **A skip is sent his home and the places he has a grip on,** not eight countries. (630 to 960 characters, by `plan.md`.)
4. **Brussels, France and Germany in full first.** He can start in any member country; the others fill in.
5. **Country play goes after the first slice,** a piece at a time.

## Order
1. Britain's Support and Stability, and 23 June 2016 (his "first slice"). 2. Pull the strings in Britain, with what people want. 3. Stand and be in
charge, with business depth. 4. America, Brussels, France, Germany. 5. China, Russia, Saudi Arabia, then the light version. 6. His part in wars, taking a
country. **War step 1 (a war that plays out by itself) goes in any time after 1.**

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

**All of it is in [plan.md](plan.md):** 19 stats under six headlines, how they move, what they set off. Build from that. The "six stats", the table of lines and
`model.mjs` that stood here are gone; `country-sums.html` and `links.json` are kept only as history.

## Rules every system follows
1. Four words for size everywhere: small, medium, large, huge. The AI picks the word, the game does the sum.
2. One number for each thing, kept in one place and read by everything.
3. His Actions happen exactly as written, and beat every sum.
4. No penalty on the player. Nothing touches his money, companies or people unless he writes it.
5. Every move is kept with its cause and date, so a tap can say why.
6. The same time cut into other skips gives the same result.

Who gives what to whom, and where the plans still clash: `REVIEW.md` on the board (`agents/board`).
