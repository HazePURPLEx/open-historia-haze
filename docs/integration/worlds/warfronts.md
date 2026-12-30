# Warfronts on Earth: clearer and easier to steer

**2026-12-30, Worlds team (Claude), branch `worlds/warfronts`.** The owner has seen the pictures and said yes. Enemies and all figures of a war are as they were: wars.js decides as before.

## Where a newcomer was lost (one war played from its start to peace)
- The map did not show the front, and nothing on it led to the war's page.
- "Nobody is winning" stood there without why. The leader of the attacked country was not told that his army only holds, though it was four times as strong.
- Orders were hidden behind "Tell an army", and none said what it does.
- A month's skip in which no place changed hands said nothing of his war.
- Nine other wars stood between him and his own army, and his own war fell to the end of the list once it was over.

## Done
- `runtime/warGlance.js` (new, pure): who is stronger, what each side does and what comes of it, the one order that helps most (as rows for `withWarOrder`), and what the last skip brought. It asks `strengthOf` and `landLost` of wars.js, so it says what the war itself will do.
- `GameUI/power/WarGlance.jsx`, `WarsTab.jsx`, `WarPart.jsx`, `war.css`: the page. His wars first, then those of his that ended within a year, his army, the rest.
- `runtime/warsTold.js`: `isHisWar`, `warEnd`; `warsChanged` takes the player, and tells of his war also when no ground changed hands.
- `PoliticalMap/warScene.js`: the front as one line, over borders and through places half taken, with teeth where somebody attacks.
- `PoliticalMap/WarBox.jsx`: what each side holds of the other's land, and the way to the war's page.
- Tests: `runtime/warGlance.test.js`.

## Next
Nothing is open.

## Traps
- `warGlance` needs the ground the war is fought over (`warLandOf` in `AI/gameplayLazy.js`). In a shared game there is none: the page then gives no figures and no advice.
- "Nothing of this goes to the AI" holds for `warsChanged` and the page. `skipWarsBlock` and `advisorWarsBlock` in warsTold.js do go to it and were not touched.
- A country's nuclear weapons come from the game's own list by name, not from the save.
- Don't run `scripts/i18n/build-catalog.mjs` for a few strings: it drops those of other branches. Add them by hand, sorted.
