# Suppliers: where his drugs come from

**26 December 2026 · the suppliers' thread, for Claude G · branch `claude/project-thread-dikidj`.** Jobs 1 and 2 end at `0dd64ab85`, on `try/editor` `318fb2f54`; job 3 and Viagra are after it, with the Net's last step, `246f106e1`, merged in. He saw the size of the AI text and said yes to it, told from when he holds streets (26 December, 21:39). The design he said yes to is [plan.md](plan.md).

## For the owner
The Underworld page has a new part, Suppliers: six people in six countries. He can meet them, make a deal, get a better one, cut them out, buy their business or fight for it, with every price and day shown first. A deal raises what he keeps of each £100 his dealers take from £50 to £60, a better one to £70, and £80 once the business is his. Somebody he has met is among his people with a face, and has a small crate on the map in their town. Nothing changes for him if he never meets one.

He can do all of it by telling his Advisor, and as an Action, which happens as he wrote it, with his own figure if he names one. Viagra is on the black market too, on his word of 26 December, and his dealers, Morocco and India sell it.

![The Suppliers page](page.webp) ![Her town on the map](map.webp)

## What changed
- `src/runtime/turf/supplierList.js`: the six people and every figure, in one place. First guesses.
- `src/runtime/turf/suppliers.js`: what he does with them. The record is `world.gangs.suppliers`; a save without it reads as nobody met.
- `src/runtime/turf/trade.js`: a dealer's month is split at each day his supplier changed, so one long skip and many short ones pay the same. `src/runtime/turf/ground.js`: a fight for a supplier's business stands in the same queue as his fights with gangs.
- `src/Game/AI/gameplay.js`: a skip settles those fights after the gangs' and before the money.
- `src/Game/GameUI/power/SuppliersPart.jsx`, with `UnderworldTab.jsx`, `StreetPart.jsx` and `underworld.css`: the page, and "from …" on a dealer's row.
- `src/Game/GameUI/people/FacePhoto.jsx`, `src/runtime/lookAlone.js`, `public/suppliers/`, `tools/scene-maker-cast/suppliers.mjs`: their faces, drawn from the scene heads their names give, so a scene shows the same person.
- `src/runtime/turf/suppliersTold.js` (job 3): what the AI is told, the Advisor's line (the streets' own, with a supplier for its place) and an Action's line. `told.js`, `powerLines.js` and `gameplay.js` use it. An Action's order is done on the day of its event; a deal it ends still pays for that period.
- `src/runtime/taking.js` and those that name a drug: Viagra. Nobody is ever "high" on it, and no scene is told of it, as of no other drug.
- `src/runtime/ownedOnMap.js`, `src/Game/PoliticalMap/lifeMarks.js`, `src/Game/Map/lifeIcons.js`: the crate on the map.
- `src/runtime/lifeOnMap.js`: the map knows the six towns, so the Advisor is never asked where Durrës is, and a supplier's country isn't told of to the AI as part of his life.
- `src/runtime/rostraLife.js`: somebody he only buys from isn't among the people who post.

## Tests
- The streets, the Net, the map, his people and places, posts, money, his record and undo: 353 pass, 0 fail, on top of `318fb2f54`. The catalogue and no-gradients tests: 5 pass. The whole suite was not run.
- Played in the browser on a pretend AI: a deal, a purchase, a fight won on its day, a week's skip that says "Ignacio Belmar's business: yours now", and that week undone, which gave back the date, the fight and the money.
- Job 3: 426 near tests ran with one failure, a sentence of the new tests that Viagra had changed; put right and run again. In the browser on a pretend AI: a chat that gave him a better deal and a new one, with Undo under it, and an Action that bought a business for the £200,000 it named on the day of its event.
- The built game (jobs 1 and 2): the page, meeting somebody and their mark on the map. It was built just before `318fb2f54` was merged in.
- **AI requests.** With nobody met, nothing is added. Somebody he has met is told of as anybody he knows is: with five met, a week's skip grew by 1,653 characters of 83,334 (about 150 for each one's own line, the rest the name lists and the usual ask for what somebody new wants). That is the People card he asked for, not a new block.

- After that merge: 312 near tests and 473 of the skip, turn and Advisor tests, no failures.
- **Job 3's text,** counted from the text itself and seen in the requests: 

| | Characters added | Out of about |
|---|---|---|
| Anything, while he holds no streets and has met none of them | 0 | |
| A message to his Advisor | 660 to 675 | 138,000 |
| A skip | 64 with one deal, 201 with all six | 83,000 |
| A skip with an Action queued | 500 to 630 | 107,000 |
| A chat with a supplier | about 200 | |

The plan said nothing would be told till he has met one. On his choice of 26 December it is told from when he holds streets, so that he can ask his Advisor for the first one.

## Players see
The update notice `2026-12-suppliers`, seen at desktop and phone width, and the pictures above.

## Open
- Not checked: a real AI, the whole suite, the Atlas map, a real graphics card, the phone app. The game was built with job 3 in it, and a text to Ilir there was sent with his own lines; that build was made before the Net's last step was merged in.
