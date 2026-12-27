# Found at once: mending what a new game hides

**2026-12-27 · the "Fix things a new game hides" thread · `claude/project-thread-dm6c58`.** Built on `try/editor` `be65550c5`, then the new heads and sizes (`claude/project-thread-fk59se` `8477f72df`) merged in: **join that one first.**

## For the owner
JAX runs three systems on the Net from the first day, so you can break in with £3,000. "Make a scene" has its own page under People. You're one man, in one set of clothes, in Things, in the scene maker and in scenes. Rise to Power 1.2 is in the game's own list. Power, Votes and laws opens the House, Europe and your web. Picture: `before-and-now.webp`.

## What changed
- **The Net:** `BY_THEMSELVES = 3` (`runtime/net/numbers.js`), counted in `serversOf` while an AI is at work on the Net; `networkOf().own`; said on `Game/Net/YourNetwork.jsx`.
- **Rise to Power:** `server/seed/bundled/rise-to-power/` is the 1.2 zip unpacked (7.8 MB in the repo, 2.4 MB zipped). A test holds the two the same, and `scripts/scenarios/rise-to-power.mjs` now writes both. On a first start it is added and selected. Whoever had imported this very version gets no second one (`alreadyHas`, `server/bundledScenarios.js`); an older or edited copy stays, with the new one beside it as before.
- **Power:** a card on Votes and laws (`web/YoursInTheHouse.jsx`) with the seats that are his, and three ways in (`web/openWeb.js`). The House and Europe on the Architect's page can be looked at before anybody of his is on the web: his own country's.
- **Make a scene:** `people/ScenesPage.jsx`, asked of his own age first (`canEditOwnLook`). New: nobody under 18 by the records can be saved as somebody in the scene maker, nor offered by name; in a scene, his family neither (`notInScenes`, `runtime/lookAlone.js`).
- **One look:** Things draws `himAsSaid` where he has saved no look. `looksHere().on` is what he has on; `ownLook` (`runtime/sceneMoves.js`) lays it over his look for scenes, small pictures and the editor. Clothes he picks in the scene maker stay until he changes in Things: they are saved with a mark of what he had on (`worn`, `page/folk.js`; `wearsNow`, `page/scene.js`). A look saved before this has no mark, so what he has on wins.
- The editor asked "Save how you look?" with nothing changed. It no longer does (`opened`, `page/page.js`).
- "The log in People" is "Lust" on the Architect's page and on Plan's days.

## Tests
- Near tests: see the hand-over message for the last run. The full suite was not run.
- Played in a new Rise to Power game (31 January 2016, £2,940) and started on an empty data folder: the list, three break-ins (the fourth is refused), the House and Europe from Power, the scene maker from People, clothes picked, saved and opened again.
- AI requests: nothing added. The Advisor's line on the Net is shorter ("0 of 3 servers busy; 3 days into an ordinary country." in place of the one about building a data centre).

## Players see
Notice `2026-12-found-at-once`, minor. `before-and-now.webp`.

## Open
- Things always shows what is on his Things page, so clothes picked only in the scene maker differ from it until he changes. That is meant.
- The old Face list on Body and looks, and the small pictures of hair and tops, are with the heads work.
- Not played: a scene of the story itself with him in it (its pictures use the same `ownLook`; tests only), a shared game, the desktop app.

## Checked by Claude F, 27 Dec 16:40
- **Tightened:** the scene maker let somebody of his life with no known age through, and left everybody in while his own age was missing. Now they wait for an age, as on their page: not offered, not saved, and not shown where a look or a scene kept before has them (`notInScenes`, `runtime/lookAlone.js`; `sound` in `page/folk.js`, `nobodyReal` in `page/page.js`). Whoever "Start a scene" or their own page has already asked about passes (`checked`, `sceneStage.jsx`).
- **Played on a new build,** in a new Rise to Power game from the game's own list: the maker closed till his date of birth is there; a child and somebody with no age refused by name, a grown-up saved; the same jumper and jeans in Things, the maker and a story scene; three systems on the Net; the House's card in Power.
- **Rise to Power:** the 1.2 zip imported by the app's own reader before the game shipped it, then two starts: one copy, no second.
