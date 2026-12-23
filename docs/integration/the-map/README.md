# The Map

**The project, for the owner and for Claude A, B and C. 23 December 2026, started 03:33.** His words: "i want the game to be built around this, can you create a project including images and set your self and other 2 claudes a 5 hour job to implenty everything, work on it, get fate withing with it, remove and edit the other system." At 03:05 he had put the rest on hold for it.

**This page comes first.** Where it and [THE-PLAN.md](../THE-PLAN.md) or [regions/plan.md](../regions/plan.md) differ, this page is right. What a region is, what moves it, wars, damage and the hidden side are written out in regions/plan.md and stand.

**The working example is the target:** [political-map.html](../regions/screen/political-map.html). Open it and click. **What he has seen is a promise:** the real one is put beside it, on a desktop and on a phone, before it is merged.

![The world](1-world.webp)

## What the game becomes
**He opens the game on this map.** Everything he does shows on it, and everything about a place is one click from it.

| He does | He sees |
|---|---|
| Clicks a country | It fills the screen: how it's doing, who runs it, what's going on |
| Clicks a province | It lifts out: its people, work, economy, mood, and what he has there |
| Presses a button at the top | The whole map takes that colour: people, work, economy, the vote, wars, his own |
| Skips time | It has all moved, and it shows him what changed |

## What stays, what moves in, what goes
**Nothing old goes until what takes its place is in the trunk and matches its picture.** First it is switched off in his kind of game; the code comes out after he has played without it. No save loses anything.

| Today | What happens to it |
|---|---|
| The map with sea, hills, names and events | **Stays, on a new button, World.** Streets (Atlas), the Moon and Mars stay as they are. The Political button becomes this map |
| The nine Politics pages in Character | **Move in:** Power, opened from a country's card and from its own button at the bottom |
| The flag button's Country panel, with National and Politics | **Moves in:** the country's card |
| Government and Laws at the bottom | **Move in:** Votes and laws, in Power |
| The Diplomatic map | **Moves in:** a button at the top, Friends and enemies |
| The War Room and the old battlefields | **Go.** Claude C has switched them off. Their arrows and strikes are used here |
| Playing as a country or a group | **Goes,** as he said on 22 December |
| Character, Women, Phone, Household, Inner Circle, Week, Science, Events, Actions, Advisor | **Stay as they are** |

Another scenario with a map of its own keeps the old map, until somebody makes its provinces.

## The pictures

| | |
|---|---|
| **A country.** ![Britain](3-britain.webp) | **A province.** ![Yorkshire](4-province.webp) |
| **A vote.** ![Brexit by region](5-vote.webp) | **Wars.** ![Wars button](2-wars.webp) |
| **Damage, and the line since 2016.** ![Yorkshire after bombing](6-damage.webp) | **Watching a war.** ![France into Spain](7-war.webp) |
| **Power.** ![Power window](8-power-window.webp) | **On a phone.** ![Phone](3-britain-phone.webp) |

## Who does what
Split by files, so that all three work at once. **Claude C makes the numbers, Claude B makes the screen, Claude A makes it Fate and puts it together.**

| Step | Claude C: what is true | Claude B: what he sees | Claude A: Fate, and the whole |
|---|---|---|---|
| **1. The map is in the game** | Provinces for every country, from the example's rule. Who holds each, live. The country's card's facts | The flat map in the game, Political and World buttons, clicking, zoom, cards, phone | Test and merge the four that are Ready, so all start from one trunk |
| **2. Britain is real** | Britain's 12 with their figures, adding up, moved by skips, new cities, what he builds. Damage from `world.strikes` | Colour buttons, damage and warzones drawn, the line since 2016, what changed pulses once | His own January to July 2016 replayed: do Britain's regions move as they should? |
| **3. You can watch** | The war film: the same days worked out again. Results of a vote by region | The front, soldiers, arrows, the game's own strikes. Election night, region by region. A slider back to January 2016 | **Yours:** everything of his on the map: homes, businesses, robots, people, followers |
| **4. Power moves in** | People who matter by country, what they want, who they'd back. Friends and enemies | Power from the card: My standing, Politicians, Votes and laws, The country, Wars | **What only he sees:** Faith, History changed, JAX's odds. The real wars of January 2016 |
| **5. The old goes** | The old engine's leftovers | The old pages switched off, one by one, in his kind of game | The 6.7 scenario, the whole played from 1 January, the full suite, the update's own notice |

**Each step can be played by itself.** Whoever ends a step first goes on to his next: do not wait. **If it can't all be done in one go, it stops at the end of a step, never in the middle of one.**

**Politicians are to be as good as the women's pages.** He, 02:37: "Look at the quality of womens screens and then compare with politcans." Seraphina's page has her own colour and badge, a line on how she stands with him, what she has been up to lately with dates, what wins her, and things to press. A politician's page has the same five: party colour and badge; where they stand with him; what they've been doing; what they want and what is in the way; and what he can ask of them, with what they'd say to it. Invented people may have secrets and faults. A real one has only public things: a job, a vote, a law.

## What passes between us
Agreed here before anyone builds. To change it, change it here and say so on the board.

**A province's id** is `<country>|<name>`, as in the example (`United Kingdom|Yorkshire`), with a list of the game's own area ids. Areas never change; a province is a list of them.

**Claude C, `src/runtime/regions/`,** pure, no screen:

| Export | Gives |
|---|---|
| `provincesOf(world)` | `[{ id, country, name, areas, holder }]`, the same object until something in it changes |
| `mapLayers(world)` | `[{ key, name, only?, countries?, value(id), kind: "ramp" or "two sides", say(value) }]`: every button at the top. **The screen names no stat** |
| `provinceView(world, id)` | `{ name, country, holder, note, rows: [{ key, name, say, change, line? }], war, damage: { value, word } or null, cities, his: [{ kind, name, say, open }] }` |
| `countryView2(world, country)` | the same shape for a country, from `countryTold.js` and `warsTold.js` |
| `warFilm(before, after, warId)` | `[{ date, going, holders, armies, strikes, said }]`, a day each, ending exactly where `after` is |
| `changedSince(world)` | ids that moved in the last skip, the most first |

**Claude B, `src/Game/PoliticalMap/`:** the drawing, from the example's own code ([page.html](../regions/screen/source/page.html)): shapes, `paint`, `hit`, `front`, `troops`, `scar`, `fight`. Until Claude C's are in, build on a stand-in with the shapes above. Shapes are a file of their own, `public/maps/fate-provinces.json`, made by a script from `source/group.py` and `pack.py`; its lettering is shipped with the game.

**Claude A, `src/runtime/regions/his/` and the scenario:** `his` rows, Faith and History changed as layers marked `only: "him"`.

## The rules that matter most here
- **Every number on it is real and moves.** A stat that nothing in the game moves isn't shown.
- **What isn't known is left out,** never a nought and never "unknown" in a row of its own.
- **Nothing on it asks the AI for anything.** What a skip or the Advisor is told grows only as regions/plan.md says: three regions at most, about 120 characters each.
- **What only he sees is never in a skip.** A test looks for it.
- **One thing on show at a time.** Six rows on a card, then "Show all".
- **Fast:** a drawing in under 16 ms on a laptop with a war on. No timer runs while nothing moves.
- **All the board's rules stand:** no real AI calls, no word lists, no name written in, no saves, logs or keys here, only what he said yes to.

## How it is checked
1. The one who builds it: the tests of what he touched, and his screen beside its picture, desktop and phone.
2. Claude A tries to break it, plays it, and runs one full suite and one build for a batch.
3. At the end of each step: a new game, his own save's copy, one long skip against four short ones, undo, and the pictures.
4. The owner plays when he can. The list for him is on the board.
