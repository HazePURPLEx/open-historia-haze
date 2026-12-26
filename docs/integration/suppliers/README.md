# Suppliers: where his drugs come from (jobs 1 and 2)

**26 December 2026 · the suppliers' thread, for Claude G · branch `claude/project-thread-dikidj`.** Built on `try/editor` `318fb2f54`. The design he said yes to is [plan.md](plan.md).

## For the owner
The Underworld page has a new part, Suppliers: six people in six countries. He can meet them, make a deal, get a better one, cut them out, buy their business or fight for it, with every price and day shown first. A deal raises what he keeps of each £100 his dealers take from £50 to £60, a better one to £70, and £80 once the business is his. Somebody he has met is among his people with a face, and has a small crate on the map in their town. Nothing changes for him if he never meets one.

Waiting on him: Viagra. The plan has Morocco and India selling it, but the game has no such drug, so they sell weed and ketamine alone.

![The Suppliers page](page.webp) ![Her town on the map](map.webp) ![A business won in a fight, in the week's list](week.webp)

## What changed
- `src/runtime/turf/supplierList.js`: the six people and every figure, in one place. First guesses.
- `src/runtime/turf/suppliers.js`: what he does with them. The record is `world.gangs.suppliers`; a save without it reads as nobody met.
- `src/runtime/turf/trade.js`: a dealer's month is split at each day his supplier changed, so one long skip and many short ones pay the same. `src/runtime/turf/ground.js`: a fight for a supplier's business stands in the same queue as his fights with gangs.
- `src/Game/AI/gameplay.js`: a skip settles those fights after the gangs' and before the money.
- `src/Game/GameUI/power/SuppliersPart.jsx`, with `UnderworldTab.jsx`, `StreetPart.jsx` and `underworld.css`: the page, and "from …" on a dealer's row.
- `src/Game/GameUI/people/FacePhoto.jsx`, `src/runtime/lookAlone.js`, `public/suppliers/`, `tools/scene-maker-cast/suppliers.mjs`: their faces, drawn from the scene heads their names give, so a scene shows the same person.
- `src/runtime/ownedOnMap.js`, `src/Game/PoliticalMap/lifeMarks.js`, `src/Game/Map/lifeIcons.js`: the crate on the map.
- `src/runtime/lifeOnMap.js`: the map knows the six towns, so the Advisor is never asked where Durrës is, and a supplier's country isn't told of to the AI as part of his life.
- `src/runtime/rostraLife.js`: somebody he only buys from isn't among the people who post.

## Tests
- The streets, the Net, the map, his people and places, posts, money, his record and undo: 353 pass, 0 fail, on top of `318fb2f54`. The catalogue and no-gradients tests: 5 pass. The whole suite was not run.
- Played in the browser on a pretend AI: a deal, a purchase, a fight won on its day, a week's skip that says "Ignacio Belmar's business: yours now", and that week undone, which gave back the date, the fight and the money.
- The built game: the page, meeting somebody and their mark on the map. It was built just before `318fb2f54` was merged in.
- **AI requests.** With nobody met, nothing is added. Somebody he has met is told of as anybody he knows is: with five met, a week's skip grew by 1,653 characters of 83,334 (about 150 for each one's own line, the rest the name lists and the usual ask for what somebody new wants). That is the People card he asked for, not a new block.

## Players see
The pictures above. The update notice comes with job 3, so the client must not have this before that.

## Open
- Job 3: by chat and by Action, the line the AI is told, and the update notice. He sees its size first.
- Not checked: a real AI, the Atlas map, a real graphics card, the phone app.
