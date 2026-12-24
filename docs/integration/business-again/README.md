# Business, looked at again

*"Review the business system and if it can be improved" (HazePURPLEx, 24 December). Done that night by A-5 for Claude A, on
`feature/business-and-rostra`. Not yet looked at in the running game.*

All 27 kinds of business were started from £5,000 and £60,000 and run for up to five years, by hand and by JAX, in his own name and under a
company, at home, in Germany and in India, on the game's own sums with no AI. So were a factory and firms he bought.

## What was wrong, and is put right

| What happened | How to see it again on the trunk | Now |
|---|---|---|
| **Every app, game and channel went bankrupt by growing.** One member of staff for every 5,000 users costs far more than 5,000 users bring | An app of 400,000 users, quality 80, £2m, run by JAX: two years on, 5.5m users, £1.3m owed, nothing left | It needs at most what half its takings would pay. The same app: 20m users, £4.8m a month |
| **A café a week short of money was empty in a month.** Half the staff walked out each time the books were done, now four times a month | A café with £5,000, by hand: staff 6, 3, 1, 0 in a month | Once a month at most. With JAX, the £5,000 café pulls through |
| **An empty business ran up debt for ever** (a club: £966,000) | A nightclub by hand with £60,000, five years | What it owes stops at three months of bills |
| **A security firm or agency under a company of his had one client for ever,** and its page said "Nothing is holding it back" | Start one under a new company, "Grow", run by your chief, 24 months | Its manager hires ahead, as in his own name: 44 clients. The page says when it needs people first |
| JAX paid a tenth of the takings to market places that were full | Any café or gym at 95% | Not where it brings nobody more. A restaurant makes £13,000 a month, not £7,000 |
| "Business" started with no price, so it never took a penny while JAX hired for it | Start a business, kind Business | It starts with a small order, and nobody is hired for orders that bring nothing |
| A factory with £5,000 took the money and stuck, saying its funds "are committed to payroll or bills" | Found one with £5,000, wait a month, press Launch | It says how much it is short, and the form says beforehand that its first line costs £75,000 |
| A company told to grow, run by JAX, never opened or asked for a second place | A café under a company, "Grow", 24 months | It brings him each one to say yes to |
| "Into your Fortune" didn't match the cards under it, nor the row of a company abroad its card | Any business with a supplier or good times | One figure |

## What he sees that is new

1. **Why.** Each business says in a sentence why it loses, when it pays its way, how long the money lasts, or what stops it growing (`firmSays.js`;
   the card, the company's page and the phone). Before he starts one: "It costs about £22,000 before it pays its way, in about 4 months, and makes
   about £7,400 a month after a year. The £5,000 you have isn't enough to get it there."
2. **A rival for sale,** on his business's own card: who it is, what it costs, what it would make him there, and **Buy it out**. Its places,
   people and customers become his business's; one Undo puts both back. Apps and games have rivals now too, here and under Buy a firm.
3. **A trade that is his counts.** Leading one in a country is worth 2 to his standing there, over half of it 5. Owning it from end to end is
   still 4 or 8, and stands in place of these. A man with every online shop in Britain had no say there.

## Money, saves and the AI

- **Money:** the changes above; nothing is given or taken as he opens the game. **Saves:** old ones go on. At the first count JAX lets go of
  people an app of his can't pay; those he ordered by an Action stay. New on a business: `unpaidOn`.
- **The AI is sent less.** Four made-up businesses: the Advisor 9,559 characters (9,564 before), a skip's block 4,751 (4,812), its last words 1,812
  (1,814). No calls. The Advisor's buying line can say app or game.
- **`feature/science-that-counts`** goes in beside it: only `notes.js` meets, both adding at the top. The two together pass, and what he has
  discovered shows in the estimate for a new business.

- **Time:** with sixty businesses the new lines take about 0.2 seconds to work out as the page opens, on this slow machine. They took 8 at first:
  finding a country by its name (`whereSaid.js` `countryNamed`) read the whole map each time. It doesn't now, which helps every skip too.

## Left as it was, and what is his to decide

- **JAX may spend up to half of what he holds on new places.** With £1bn, a £0.5m hotel he bought spent £220m of it in two years. The card says
  when it will. A limit?
- **How a release goes down has a hidden roll** (`ventureTiers.js`), by its id and date. Everywhere else he said no luck.
- **The factory has one buyer** and stops growing at 440 units a month (about £2.5m), and has no place, so no jobs on the map.
- A café started by hand with £5,000 still fails: he is told so before he starts. Client firms by hand stay small until he hires.
- Every size is a first guess: half the takings, three months, 2 and 5.

## Checks

15 tests of their own (`businessAgain.test.js`, `GameUI/ventureNext.test.js`), and the 400 in every file that touches a business. Eleven tests of
staffing used apps that earn nothing; they now earn, and test what they did. **Not done:** the full suite, a build, a browser or phone, pictures,
the real AI. Nobody has seen the new lines on a screen; the pages were only drawn to text by a test.
