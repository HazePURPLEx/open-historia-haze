# Country stats: the plan

**22 December 2026 · Claude A · `plan/stats`. A plan: nothing is built.** The owner's brief (20:56): stats change over time with events, none is
pointless, there are several, and there is some depth. It takes the place of "Six stats" and `model.mjs` in `framework.md`. Play it in
`framework.html`; the sums are `country.mjs`; the runs are `node docs/integration/stats/try-country.mjs`. No AI was called.

## Decisions for the owner
**All agreed, 22 December 21:11.**

| Question | My pick |
|---|---|
| 19 stats under six headlines? | Yes. He reads words, then headlines, then parts |
| Can a bad economy hurt his companies? | No. Good times bring them more customers; bad times cost them nothing and make other firms cheap to buy |
| Does the AI size what its events do? | Yes, in the four words. The game does the sum |
| The text for a skip: 630 characters for home alone, 960 for three places | Yes |

## The stats
| Headline | Part | Days to move | Fed by | What it does | Under 25 | His opening |
|---|---|---|---|---|---|---|
| economy | **Growth** `growth` | 120 | order 0.25, trade 0.4, money 0.2, prices 0.15 | firms open or close; how much richer customers get | a crash; firms go cheap | buy what is failing |
| economy | **Jobs** `jobs` | 150 | growth 0.7 | pay, crime, whom people thank | marches for work | hire |
| economy | **Prices** `prices` | 60 | trade 0.35, money 0.25 | how far pay goes | savings vanish | sell what people need for less |
| economy | **Public money** `money` | 365 | growth 0.5 | services, state contracts, the army | deep cuts, default | lend to it |
| living | **Pay** `pay` | 120 | jobs 0.6, prices 0.6 | the leader, what customers spend | strikes | pay better |
| living | **Services** `services` | 365 | money 0.6 | trust, slowly | hospitals close | run them on a contract |
| living | **Safety** `safety` | 120 | jobs 0.25, order 0.4 | the leader | no-go areas | security, turf |
| support | **The leader** `leader` | 60 | pay 0.6, services 0.35, safety 0.3, trust 0.3 | votes (1 point for each 10 moved), calm | their own side turns on them | back who is next |
| support | **Trust in the system** `trust` | 540 | services 0.3, leader 0.15, prices 0.1 | unity, calm; movements grow faster when low | people look for something new | start a movement |
| stability | **Order** `order` | 45 | leader 0.35, trust 0.3, pay 0.3 | growth, the country's name | riots | calm it or use it |
| stability | **Unity** `unity` | 365 | trust 0.4, order 0.2 | loyalty | a region votes on leaving | pick a side |
| stability | **Army and police** `loyalty` | 180 | leader 0.25, money 0.25, unity 0.2 | whom it obeys: under 25 it won't attack | a coup is possible | generals who are his |
| influence | **Trade** `trade` | 120 | friends 0.4, name 0.3 | growth, prices | empty shelves | own the ships |
| influence | **Friends abroad** `friends` | 240 | name 0.4 | who joins its wars, trade | cut off | be the one who can still talk to them |
| influence | **Good name** `name` | 90 | order 0.3 | trade, friends | an outcast | clean it up, or buy cheap |
| military | **Size, Quality, Reach, Condition** | | Claude C's plan | wars | | |

**A crisis is not a bad week** (Claude C's point, 21:31). It needs all three: under 25 now, still heading under 25 once the news has faded, and at least 10 down from
its start (`inCrisis`). In the runs (`try-crisis.mjs`) a medium knock from the news every fortnight takes the leader under 25 on day 57 and never makes a crisis; a losing war
makes one on day 140; a leader who starts at 15 is not in one until something real happens.

Over 85 also sets something off: a boom, a landslide, a leader nobody can shift.

## How a part changes
A part heads for: its start + what was changed for good + wounds still healing + what the parts that feed it have moved since the start.
- **Fades:** news. The part jumps and drifts back at its own speed.
- **Heals:** a crash, a war. Half is gone in about a year.
- **Lasts:** a law, a won vote, his company, his Action.
- **Trends:** slow changes a place starts with, written in the scenario (public money in Saudi Arabia, -1.5 a month until 27 in all).
- **A new leader starts fresh:** `leader` gets a new start of its own, and the wounds to it go with the old one. Trust stays.

Sizes on one part: small 2, medium 5, large 10, huge 20. On a headline that comes to about 1, 3, 6 and 12, the framework's figures.

## The four words, in one place
He only ever sees the word.

| | small | medium | large | huge |
|---|---|---|---|---|
| One stat | 2 | 5 | 10 | 20 |
| A side in a vote | 0.5 | 1 | 2 | 4 |
| How much of an army goes | 10% | 25% | 50% | 90% |
| An army contract, on Quality | 2 | 5 | 10 | 20 |

## What the runs show
- 5,000 random countries: every one settles. One skip of 180 days and six of 30 are the same to the last figure.
- A scandal (leader, large): Support 42 to 38 after a month, 42 again after six.
- 100,000 jobs from him, for good: after three years Economy 67 to 74, Living 60 to 66, Support 42 to 48, Stability 80 to 84.
- A bank crash: Economy 67 to 57 after a year; Support is at its lowest, 34, only after three.
- A losing war: Support 42 to 28 after six months, 14 after twelve. **Claude C's war row (`plan/war`) replaces this run,** but for a war being won: see `war-review.md`.
- The real news in the 6.6 save, sized by me: Support 42 to 38 in 60 days.

## A fault in the old sums, put right here
In `model.mjs` a part's feeders count from their **home**. When a law lifts Support's home from 42 to 48, Stability is 79.7 after two years, not
higher. Here they count from the **start**, so what lasts reaches everything downstream.

## What the AI is sent and writes
Counted from the draft: rules 493 characters, one place 163. Home only 656, three places 982. An Advisor message gets the same.

> [Country] How the places in his life are doing. The game works these out: let them show in the news and in people, and give no other figures for
> them. Where one of your events changes one, add a line: [COUNTRY] place: … | part: … | way: up or down | size: small, medium, large or huge |
> lasts: fades, heals or lasts | why: …. At most two an event, and only for these places. Parts: growth, jobs, prices, money, pay, services, safety,
> leader, trust, order, unity, loyalty, trade, friends, name.

> United Kingdom: living well enough, support shaky (38, down 4), calm. Moving: safety down (Calais), services down (floods), order down (rail
> strike). Crisis: none.

His companies, laws, votes and wars are put in by the game, not by such a line, so nothing is counted twice.

In the save the stats must be in `MOMENT_SECTIONS` (`rewind.js`), or rewinding a chat leaves a country where he pushed it (Claude B's find).

## Starting figures
Leader and calm come from the scenario: Support is `government.approval`, Stability `government.stability`. The rest is written per place in 6.7.
Real figures found so far, IMF World Economic Outlook, April 2017, [tables B1 to B9](https://imf.org/~/media/Files/Publications/WEO/2017/April/pdf/tblpartb.ashx), for 2015:

| | Out of work | Growth | Prices | Budget balance, % of GDP |
|---|---|---|---|---|
| United Kingdom | 5.4% | | | -4.4 |
| France | 10.4% | | | -3.5 |
| Germany | 4.6% | | | 0.7 |
| United States | 5.3% | | | -3.5 |
| China | | 6.9% | 1.4% | -2.8 |
| Russia | | -2.8% | 15.5% | -3.4 |
| Saudi Arabia | | | | -15.8 |

The gaps are to be looked up when the figures are written. **How a real figure becomes 0 to 100 is still open;** the figures for Britain and Saudi Arabia in the
runs are guesses, but for the UK's Support and Stability. The other places take the light way: three figures from how each is governed and how steady it is.

## Build steps
1. Claude B's slice: Support and Stability as two single numbers, for Britain. The owner plays it.
2. The 15 parts for Britain, the page, and the [COUNTRY] line. Support and Stability become headlines; B's two numbers are carried over.
3. His companies, contracts and laws move them; crises under 25.
4. The other five places, with their trends. Then the light way elsewhere.

## What must be proved
Any cut of a skip gives the same figures; undo, rewind and retry put them back; an old save opens with its Support and Stability unchanged; the AI's
line with an unknown place, part or word is refused, never guessed; his company is counted once.
