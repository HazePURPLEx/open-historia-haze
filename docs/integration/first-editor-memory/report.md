# The first Editor stayed in memory for good

**State:** done, waits for joining. Branch `worlds/editor-let-go`, from `try/editor` at 54119e3c1.

## What it was
The first time the Editor (or the scene maker) was opened, a whole one stayed in memory until the game was closed, also in the main menu: its skins, hair, clothes and room. Later ones were let go of, so it never grew.

The window asked for its three files itself, one of them a stylesheet (`src/SceneMaker/style.css`). For a stylesheet the build puts a `<link>` into the page with two listeners on it, and never takes them away. They hold whoever asked, with everything in reach there: the maker of that window.

## What was done
`src/Game/GameUI/sceneStage.jsx`: the files are asked for by `makerFiles`, at the top of the file, where nothing large is in reach. The test beside it goes through all of `src` and lets a stylesheet be asked for only there.

No other stylesheet that comes later is asked for from a place that holds something large (looked at in the built files: all others come with `lazy(...)` at the top of a file, or are on the page already).

## Measured
In the built game with the save of 2069, held by the program after the browser has cleaned up:

| | in the game | Editor closed 1 | 2 | 3 times | then the main menu |
|---|---|---|---|---|---|
| before | 219 | 403 | 404 | 404 | 405 MB |
| after | 220 | 243 | 243 | 244 | 244 MB |

Sometimes the last Editor is still held a few seconds after it closed (about 190 MB, before and after the mend). It is always gone at the next look.

## Looked at as well, and in order
Opened and closed many times in the built game or, for the cities, on a test page:

- the phone and its 13 apps (7 times each), The Net (10), the map's ten colours (5 each), Atlas, Globe and zooming (8 each)
- 33 skips of a day and 13 of a month: settles
- the Editor 14 times; "Surprise me" 28 times, about 40 heads; tops, jackets, bottoms, his hair: at most about 750 MB while it is open, all back on closing
- eight changes from one game to another by the main menu
- the seven alien cities, three or four visits each. 144 MB of wall and room pictures (`human/surfaces.js`, `human/homeRooms.js`) and 38 MB of rock and iron (`walk/hold/marks.js` and others) are kept on purpose for the next street, once.

## Not tested
A real graphics card, the Windows program, the game played by hand.
