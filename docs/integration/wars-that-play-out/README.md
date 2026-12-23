# Wars that play out

**Piece 4 of [the one plan](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/rise-to-power/docs/integration/THE-PLAN.md), Claude C's. The plan it follows: [war-rework/plan.md](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/rise-to-power/docs/integration/war-rework/plan.md). 23 December 2026.**

A war is worked out by the game, day by day, inside a time skip. Every country has an army of its true size in 2016. Who is stronger, who comes to help, whose leader has had enough: the sums decide, with no luck, and the story tells what came of it. His Action beats all of it.

| What | Where |
|---|---|
| The war itself: a day of it, friends coming in, asking for peace, the end | new `src/runtime/wars.js`, a step of `countryDays.js` beside the country's numbers and the votes |
| What a war's record keeps (`world.wars[].fight`) | new `src/runtime/warFight.js`, kept by `warRecord.js` |
| 202 armies: size, quality, reach, condition (`world.forces`, only for countries a war has touched) | new `src/runtime/warForces.js` |
| Which regions touch, how far apart, where the capitals are | new `src/runtime/warLand.js`, read from the scenario's own map |
| What the story, the Advisor, the pages and the cards are told; the `army` lines the story writes | new `src/runtime/warsTold.js` |
| Politics, Wars | new `src/Game/GameUI/power/WarsTab.jsx` |
| Stripes on land being fought over | `useWorldState.js` |
| What its army is like, on The country (the old sheet's military numbers, by `stats/old-stats.md`) | `CountryTab.jsx` |
| A country renamed or gone keeps its war and its army | new `server/warsPolity.js` |
| The old war engine and the War Room, off in a game played as one person | `warsPlayOut()` in `gameFeatures.js` |

## The rules, and what keeps them

- **His word beats everything.** A city he says falls, falls. A war he ends is over that day. The war is worked out again from what he wrote, and nothing the sums had for later that skip is told.
- **The same war however a skip is cut.** One skip of 104 days and four short ones leave the same wars, armies, countries' numbers and map.
- **No luck.** The same war from the same day comes out the same.
- **Nobody enters a nuclear country** unless he writes it.
- **Allies come by treaty**, each on the day their army can get there. He doesn't have to be asked; the War Room's calls to arms are gone from a one-person game.
- **A leader in crisis asks for peace.** Thirty days of talks, then each side keeps what it holds. Losing a war costs a leader standing; winning one gives some.
- **One war a skip can start in the news**, for a reason the story gives. A government or place the game doesn't know is refused.
- **A side with no land on the map** (a movement, a militia) can't be worked out. That war stays the story's own and is still told of.
- **No word lists.** The AI writes named fields and the game reads those fields.

## Played

Fourteen wars, a year each, on the 6.6 map, each in five different cuts of time: every one the same in all five. A year takes 0.06 to 0.9 seconds.

| War | What happens |
|---|---|
| Russia into Estonia, half its army, NATO comes | Two regions fall in five days, then 26 allies arrive and it stops there |
| The same with a quarter of its army | Thrown out by day 28 |
| The same with nobody coming | No Estonian land left on day 29 |
| Iraq into Kuwait | Over in 16 days |
| Russia into all of Ukraine, half its army | Kyiv in 17 days, Ukraine beaten in 82 |
| The same with a small part of its army | Kyiv in June, Ukraine asks for peace in September |
| United States into Iraq | Baghdad in 29 days, over in 67 |
| Germany and Poland, France and Britain, the two Koreas | Goes nowhere |

And whole skips of a fresh 6.6 game with a stand-in AI: Estonia; Kuwait, where his Action frees Kuwait City; Germany and Poland, where his Actions take Warsaw and then make the peace; India and Nepal, begun by the news.

**Tests:** `wars.test.js` (14). Of 922 test files that name anything touched, the only ones that fail are the 23 tests that fail the same on the trunk (22 language packs and `projection.test.js`).

## What the AI is sent

No new requests. No change to money. New in the save: `world.forces`, and `fight` and `his` on a war.

| | Characters |
|---|---|
| A skip with no war | 228 more. The plan said none: this is the rule for how a government may start one |
| A skip with one war near home | 1,100 to 1,300 more |
| A skip with several wars | about 730 for four far ones, up to about 1,800 with two near ones (his limit: 2,600) |
| An Advisor message | none with no war, 446 with one, about 1,040 with three |

## Worth knowing

- **Army sizes are looked up; how good and how far-reaching each army is are my first guesses.** Sizes: World Bank, armed forces personnel, 2016. Taiwan: 290,000, from The Military Balance. A country with no figure is reckoned at 0.4% of its people.
- **Wars between equals go nowhere by themselves.** That is the sums, not a fault. His Action, or help from outside, moves them.
- **6.6 begins with no wars.** The wars of 2016 (Yemen, eastern Ukraine, Syria) and what came of them belong to the 6.7 scenario.
- His part in a war (orders through JAX, sending help, an army of his own) is piece 6. When it's built, `wars` and `forces` must join `MOMENT_SECTIONS` in `rewind.js`.
- Whether the story tells a war well only shows with the real AI, which hasn't been used.

![The Wars page](page-desktop.webp) ![On a phone](page-phone.webp) ![Taken and fought over](map-desktop.webp) ![On a phone](map-phone.webp) ![What changed](what-changed-desktop.webp) ![On a phone](what-changed-phone.webp) ![The country](country-desktop.webp) ![On a phone](country-phone.webp) ![The notice](notice-desktop.webp) ![On a phone](notice-phone.webp)
