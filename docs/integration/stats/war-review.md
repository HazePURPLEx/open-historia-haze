# Check of the war plan

**22 December 2026 · Claude A.** Of `plan/war` at `3abf9e0f`. **It is right to build from, once the four points below are put right.** No AI was called.

## What I tried myself
| His claim | Result |
|---|---|
| The same war cut into other skips is another war today | **True.** On a made-up map, two nearly even countries, 90 days: 92 regions held after one skip, 89 after three of 30, 64 after 7, 23, 45 and 15. The same cut twice gives the same |
| The new sums don't change with the cut | **True,** all fifteen wars and the four of Kuwait |
| An Action's capture is thrown out | **True** by the code (`frontTurn.js`, `leaveCapturesToTroops`) |
| 6.6 has the old engine on, and one switch turns it off | **True.** `features.fronts.battlefields` |
| The Shanghai organisation calls China into a war on Russia | **True.** Its kind is `security_alliance`, one of `DEFENSIVE_INSTITUTION_KINDS` |

Not checked: his line counts, and the sizes of armies against the World Bank.

## To put right
1. **The wars of 2016 don't stay stuck.** The plan says they start stuck, as they were. In his own sums Saudi Arabia holds 6 of Yemen's 21 regions and Yemen asks for
   peace on day 130 at the smallest effort, and 18 of 21 by day 72 at medium. The rule everywhere else is that doing nothing gives history. They need a
   start that holds: who holds what on 1 January 2016, both sides at `hold`, and something that has to change before either attacks.
2. **Winning a war should not bring a government down.** With "each month at war, the leader small down", Support falls under 25 on day 578 of a war that is going well.
   Make it: winning, nothing; nobody winning, small every other month (42 to 32 in two years); losing, medium, in place of small **and** medium (under 25 on day 202).
3. **Only two countries at a time were tried.** Show NATO against Russia over Estonia, with allies that join on different days. Alone, Estonia is gone by day 34, and 150,000
   ordinary soldiers from day 5 only make it day 68.
4. **"New games only" is not so.** A game has its own Features tab in the library (`FeaturesSectionEditor`, `kind` game), so he can switch Fronts off in the game he is
   playing. Say so in decision 2.

## Smaller
- Step 1 is large: 202 countries' forces, the sums, three wars, the map, a page. Split it: the sums and one war told in the news first; the page and the rest after.
- Loyalty no longer feeds Quality: agreed, and changed in `plan.md`.

## His six questions
1. By region is enough. Show the one being fought over striped, with how far along it is; no halves.
2. Enough to begin with. Test it with a made-up answer that tells a later battle anyway, and see that the map and the record stay right.
3. His own forces are counted from the record when JAX sends them; only money and gifts need one of the four words, from JAX, then and there.
4. On their own: `world.forces`.
5. From wherever he keeps it (property or turf) and back there. If he has neither, where he says.
6. Yes.
