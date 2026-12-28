# The 3D Globe option is gone

**28 December 2026 · Claude F · `claude/project-thread-n5ytme`, on `try/editor` `9bb245b39` (0.0.26).**

## For the owner
You asked to delete the 3D Globe option altogether. It is out of Settings, Map, and so is "Disable idle globe rotation", which did nothing without it. The scenario editor's "Disable the 3D globe" is out too. A game that had it on opens on the flat map. Space, the Moon, Mars and the other worlds are untouched.

## Why it broke the game (read in the code, not reproduced)
Switching it put the opening screen over the game until the map was drawn anew. A Fate game always has the flat map, so nothing was drawn anew, and the opening screen waited for up to a minute.

## What changed
- `App.jsx`, `main.jsx`, `settings.jsx`, `World.jsx`: no switch, no stored choice read, always the flat map.
- `ProjectionPanel.jsx`, `SuggestionReviewPanel.jsx`: the editor's switch and its words. A scenario's kept `globe: false` is read and changes nothing.
- `settingsLog.js`: its lines in a saved log. Reduce motion works as before.

## Open
- The code that drew the old globe (`GlobeEffects.jsx`, `SpaceLayer.jsx` and what they use) is still there, unused.
- In a game that isn't played as one person, satellites and stations of the story were drawn on that globe only, so the map no longer shows them.

## Players see
Notice `2026-12-no-3d-globe`.
