# Usability: panels that fold, and a line that says what the map shows

**27 December 2026 · "Fix usability problems in the game" · `claude/project-thread-9662sa`.** Built on `try/editor` `d3c4f3e91`.

## For the owner
You can fold the panel at the right of any map down to its name with "–", and it stays folded on every map until you open it. The Advisor folds to a tab at the edge of the screen. A line at the top left says which country you are looking at, and tells you when the one you have open is off the screen. A country's panel no longer covers the one in space.

Pictures: [on Earth](earth-before-and-after.jpg), [in space](space-before-and-after.jpg). Both parts had your yes on 27 December.

## The list for the owner
**Not asked for in so many words:**
- The words in the line at the top left can be pressed: "Space" opens space, "Earth" shows the whole world, a country or province goes to it. The pictures didn't say so.
- In space, a folded panel opens by itself when you press something that is on it, such as a fleet, a research or a faction.
- In space, the picture moves to the middle of the free room when the panel is folded.
- The five tabs on the space panel stand a little closer together, so that "–" fits beside them.
- Panels are unfolded again after the game is reloaded.
- When you are zoomed in close, the line names the province too.

**Asked for, or shown in the pictures and agreed:**
- "–" folds the panel on Political, the Atlas, the Net and in space, and it stays folded from map to map.
- The Advisor folds to a tab at the edge of the screen.
- The line says where you are, and when the open country is off the screen, with "Show it". The map keeps its colours then.
- A country's panel no longer covers the one in space.

## What changed
- **One fold for every card:** `src/Game/GameUI/window/folded.js` (whether it is folded: kept while the page is open, in no save), `Fold.jsx` (the button and the strip), `fold.css`. Used by `PoliticalMap.jsx` (Political, the Atlas), `NetCard.jsx` and `SpaceMap.jsx`.
- **In space** a page, a form or a thing he asked for opens the card again; a place alone leaves it folded. Research and Countries, which fill the screen, always have their card.
- **The Advisor's tab:** a button in `main.jsx` that does what the bar's Advisor button does. Only in a game played as one person, and not on a phone.
- **The line:** `src/Game/PoliticalMap/seenOn.js` says the open country while any of it is on the screen, and otherwise which country is in the middle of what isn't covered, once it is large enough there, its province once that fills the map, and whether the open one is off the screen. While it is off the screen the map is drawn as if nothing were open, so it isn't dimmed. The card and what he picked stay.
- **The overlap:** one rule in `spaceMap.css` hides what stands over the Earth's map as soon as space comes up.

## Tests
- New: `seenOn.test.js`. The tests near the change (the maps, the Net, space, the notices, the catalogue): 226 pass, none fail.
- Full suite: 16,820 tests, 23 fail, all of them the known ones (language packs).
- After the checks (a fleet pressed on the map with the card folded; the line naming a neighbour of the open country; the tabs on one line): 106 tests of the maps and 76 of space pass, and all three were tried in a new build at 1440x900. The full suite was not run again after these.
- Built, and played in Firefox 162 at 1920x1080: Political, the Atlas, space, People and the Timeline open beside it. The trial before it at 1366x768, and the Net.
- AI requests: nothing that writes them was touched. Not captured.

## Players see
The notice `2026-12-folding-panels`, looked at in Firefox.

## Open
- Not looked at: Windows itself. (80 and 110%, and the Events panel, were looked at by Claude F on `df03a1675`.)
- The folding is forgotten when the page is loaded again.
- "Make space look less bland" and "Make the map look better zoomed" work near the same files. They were told which parts this touches.

## Checked by Claude F, 28 December 2026
In the built game in Chromium, 1400x850, at 80, 100 and 110%, and with the Events panel and the Advisor open. After the mends: with Mali open and Mauritania in the middle the line says Mali, also with the card folded. Joined with the clearer map and religions (`b16470d82`): the line, the key of religions, "Found a religion" and its form stand under each other, and nothing lies over anything else.
