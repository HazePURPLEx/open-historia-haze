# What people want

**Piece 3 of [the one plan](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/rise-to-power/docs/integration/THE-PLAN.md), Claude C's half. The plan it follows: [what-people-want/plan.md](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/rise-to-power/docs/integration/what-people-want/plan.md). 23 December 2026.**

Everyone who matters in his life is after one thing of their own, kept on their card. Time skips move it, he backs it, bargains, blocks it or leaves it, and somebody he helped can owe him.

| What | Where |
|---|---|
| The want itself: `wants`, `soFar`, `told`, `owes`, `asked`, `noWants`. One reader and one writer (`wantOf`, `withWantLine`) for a card now and `world.power.people` later | new `src/runtime/wants.js` |
| `circle update` and `[CIRCLE]` lines carry them; the skip, the Advisor and the person speaking are told them | `circle.js` |
| "Their ambition" on the private page is the card's want. One typed in an old game goes on the card once | `people.js` (`settleGoal`), `personalLife.js` |
| Whoever asks him for help counts towards the two things a month that wait for his answer | `waiting.js` (`people` in `SOURCES`, and `roomIn` for a whole skip) |
| People, and business, have their lines on the "what changed" page | `whatChanged.js`, `peopleChanged` in `wants.js`, `businessChanged` in `businessDays.js` |
| Wants, So far, Owes you on their page, and in Edit | `circle.jsx`, `circleForm.jsx` |
| Someone's page opens on a phone. "Open their full page" in Contacts did nothing there | `chat.jsx` |
| Who works for him after each count, `staffDays`, for the country's jobs | `settleBusiness` in `businessDays.js` |

## The rules, and what keeps them

- **His word beats everything.** An Action or his Advisor changes any want. A skip gives one only to somebody with none, and never writes over one.
- **Only people he knows.** They work for him, or he has met them, or they are in touch. The story still can't decide that he met somebody.
- **It ends once.** `ended: got it` or `gave up` puts it in "What's happened" with its day. Any other word leaves it going.
- **JAX wants nothing.** Whoever keeps his records *and* runs his businesses is marked so, unless he gives it a want. This works in a game already going, so the scenario file didn't need changing.
- **No word lists.** The AI writes named fields and the game reads those fields.

## Played

Ten whole skips in a row of a fresh 6.6 game with a stand-in AI, January to September 2016. He meets Imogen by an Action; she wants a seat, makes the shortlist, and asks him; his Action backs her, she is picked, and owes him; another Action makes her want City Hall, and the story's own line for her in that skip is left out; she pays him back. A stranger and JAX are offered wants and get none. A third person asking in one month is kept as a step with nothing waiting.

**Tests:** `wants.test.js` (14) and one more in `businessDays.test.js`. Of 469 test files that name anything touched, 4,630 pass and one fails, `projection.test.js`, which fails the same on the trunk.

## What the AI is sent

No new requests.

| | Measured | The most |
|---|---|---|
| A skip | 267 with no wants yet, 1,087 to 1,314 after | 1,520 (the plan said 1,640) |
| An Advisor message | 469 with none, 894 with four people | 1,018 (the plan said 1,010) |
| A chat or text with one person | about 240 (the plan said 280) | 634, if everything on the card is as long as it can be |

The most is kept by the game: long ones are left out after 700 characters in a skip and 530 to the Advisor. Whoever his Action or his message names comes first, then whoever he saw last.

## Worth knowing

- **It adds nothing to the number of events.** It gives a reason to those there already.
- Once five people have a want in play, skips give no more until one is over. His Advisor still does, for anyone he talks to.
- "His own people never go behind his back" is told to the AI and can't be checked by the game.
- Whether the wants are any good only shows with the real AI, which hasn't been used.
- 6.6's own rule 1.6 (Life Around Him) says some of the same. Noted under B-32 for 6.7.

![Their page](page-desktop.webp) ![On a phone](page-phone.webp) ![Edit](edit-desktop.webp) ![Edit on a phone](edit-phone.webp) ![What changed](what-changed-desktop.webp) ![On a phone](what-changed-phone.webp) ![The notice](notice-desktop.webp) ![On a phone](notice-phone.webp)
