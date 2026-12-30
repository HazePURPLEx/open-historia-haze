# The families of the scenario's own people

**30 December 2026 · `claude/project-thread-diim0j`, from `try/editor` `29c335abc`.**

Everybody human in Fate: Rise to Power has a family on the tree. The three Mirrors have only whom they are with (and Sophie her stepdaughter); JAX has nobody. Mira Dragović has no card and so no family.

- **Who:** `scripts/scenarios/rise-to-power/families.mjs`, true to the notes on the cards. Build with `node scripts/scenarios/rise-to-power.mjs`.
- **How they are kept:** `relatives` on a card, a row each (`src/runtime/family/relatives.js`). They have no card, so they are on no list of people. If the story gives one of them a card, the tree uses it.
- **Drawn** by `family/tree.js`. A stepchild hangs on a dashed line for as long as the couple is together. "Another family" lists only people with a card and whom they are with.
- **Told to the AI** with the card (`circle.js` `personLine`): `their family: mother Philippa Ashworth (51, Edits a national Sunday paper), ...`.
- **Age check:** one line in `sceneGate.js` `markOf` reads the birth dates in these rows (`bornUnder`): by whole name, first name, or "her daughter". It can only add "under 18", never "adult".
- **`until`** ends a school or a university on its day, so nobody is a student for good. Nobody here dies by the game itself, like everybody else on a card.
- **Old saves** keep the cards they have: no families, nothing changed.

Tests: `src/runtime/family/relatives.test.js`.
