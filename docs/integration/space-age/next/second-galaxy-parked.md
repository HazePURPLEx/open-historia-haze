# Parked: wonders in every region, and Andromeda

Built half by the thread "Build the galaxy map" on 27 December 2026, then taken back out. jj's word at 18:39 is that the second galaxy stays parked: **don't bring it back without a new yes.** The great works ([great-works.md](great-works.md)) took the place of the wonders.

## What it was
- **Wonders:** three to six in each region, of 24 kinds, worked out from the region's number and so not saved. Each gives 1% of something, found as the region fills or when a ship gets there.
- **Andromeda:** 960 regions, by the same code as ours. A long door to it needs A Thousand Doors, £20tn and 25 years. Its regions fill half as fast and doors cost ten times as much.

![The 24 kinds of wonder, two of each](wonders-parked.webp)

## Which commits
| Commit | What |
| --- | --- |
| `599fa2c74` | The rules and their tests: `wonders.js`, `gifts.js`, `andromeda.js`, `galaxies.js`, `galaxy.js` for two galaxies |
| `9e0c9236d` | The pages, the pictures (`wonderPicture.js`), strings |
| `f3a6845aa`, `7ffa75648` | They take the two out again |

All four are in the history of `space/one-map`.

## To bring it back
```bash
git revert --no-commit 7ffa75648      # the rules first
git revert --no-commit f3a6845aa      # then the pages
```
Tried on 27 December, for the rules only: ten files clash, all in `src/runtime/space/age/` (`aloft`, `colony`, `dials`, `farStars`, `fleets`, `galaxy`, `galaxyAdvisor`, `green`, `record`, `whatHappened`). `galaxy.js` is the hard one: it was rewritten there, and has since gained pirates, prices, factions and the great works. It would be easier to take over `andromeda.js`, `wonders.js`, `gifts.js`, `galaxies.js` and `wonderPicture.js` as they are, and to write the rest anew.

## What it still lacks
- Its pages belong to the old Space, which is gone. They must become cards on the one map, and the zoom must reach a second galaxy.
- It was seen once in the built game and never played through. No play of a hundred years, no Undo tried.
- Nothing in it knows of what came after: pirates in the regions, factions, governors of regions, the great works. The Crown and the Lanterns would need to know which galaxy they are in.
- What wonders give must go into the keys of the kept sums (`kept.js`), as the works do.
- jj has seen none of its numbers.
