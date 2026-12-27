# The rooms of up there

27 December 2026, thread "Build space colonies in 3D", asked for by Claude G: a scene on Mars played in a city flat with a skyline outside. Test version only.

![The six rooms](rooms.webp)

## What there is

| Room | Its name in the scene maker | Outside the window |
|---|---|---|
| `dome` | Home under a dome | the real ground of the world he is on, his colony with it, through the bars of the dome |
| `domebed` | Bedroom under a dome | the same |
| `domebar` | Bar under a dome | the same |
| `cabin` | Ship's cabin | stars, and the world he is over; a small one while he is on his way |
| `lounge` | Ship's lounge | the same |
| `bridge` | Ship's bridge | the same; two helms, three chairs, a star chart |

- **Chosen by itself.** On the ground of another world, home is `dome`, the bedroom `domebed`, the café `domebar`. Aboard a ship or a station, and on Venus (lived on high in its clouds), they are `lounge` and `cabin`. On the Earth nothing has changed. He can pick any room by hand, the Earth's too.
- **A scene he has kept** follows him to the room of where he is when it is played, unless he picked that very room by hand (`stay` in the kept scene). In the maker it opens as he kept it. Our pick.
- **The ground is the one of the map:** that world's soil, sky, light and green, the region's own hills, and his plots as they stand that day. Mars turning green shows a blue sky.
- A **call** is words only in this game and has no picture. A **photo** of a scene is the maker's own picture, so it has the same rooms.
- **Nothing new is told to the AI,** neither a room's name nor what is outside; no room's name was told to it before either.

## How it hangs together

1. `runtime/space/age/rooms.js` (pure) says from his records which kind of place he is in: `roomsOn(world, date)`, and which room is which there: `ROOMS`.
2. `Game/GameUI/sceneRooms.js` `roomsReady()` runs before a picture of a scene opens (the scene screen, its small pictures, the maker). It calls `Game/Space/roomView.js` `roomsFor`, which tells the scene maker through `SceneMaker/js/stage/away.js` `setAway({ key, there, outside, away })`. **The scene maker knows nothing of the game,** and by itself is always on the Earth.
3. `stage/stage.js` asks `outside("ground" | "space")` for one picture when a room with such a window is shown (`lookOut`), and again when `key` changes. The picture's own light colours whoever stands before the window.
4. The pictures are drawn once and kept (four at most): `roomView.js` from the map's own ground (`ground.through` in `ground/scene.js`), `spaceWindow.js` for stars and a world. `stage/glass.js` `createView` puts them behind the glass, through a wide lens, with the dome's bars.
5. The rooms are places in `stage/places.js`. `dome`/`domebed` are one shell with other furniture, as `cabin`/`lounge` are.

**A room of your own:** its walls, window and light in `ROOMS` of `tools/scene-maker-rooms/bake.py`, what is fixed to its walls in `pieces.py` `FIXED`, its furniture and where one can stand in `places.js`, a small picture in `page/stills/<id>.webp` (240x180), and a row in `rooms.js` if it is home somewhere.
`python3 tools/scene-maker-rooms/bake.py dome` works out its light again (about 2 minutes a room; `RAYS=16` for a rough look; `KEEP=1` leaves the light and makes only what is fixed to the walls). `tools/scene-maker-rooms/see.mjs` draws a room by itself; `OUTSIDE=<picture>` puts one outside.

## Checked

- 1,098 of 1,099 tests of space, scenes and the scene maker pass, with everything of `space/one-map` joined in; the one left asks for the new string. The full suite wasn't run.
- In the built game: living at Mars Base (the maker's own starts, one opened and played, the lounge, the bridge and the Earth's rooms picked by hand), on the way to Mars, and on the Earth: Chromium. On Mars also in Firefox 162 at 1366x768: closing the maker gives back every texture and buffer the rooms took.
- Drawn by themselves: Mars, the Moon, a green world and a world of another star under the dome; Mars, the Earth and Jupiter from a ship.

## Left

- **Not seen:** the scene screen itself during a scene up there, and a kept move played in it. Both ask the same way as the maker (`roomsReady`), but nobody has looked. Nor a graphics card.
- `rooms.bin` is 3.6 MB, 2.3 before. It is fetched when a scene is first opened.
- A window stays dark for a moment until its picture is there: up to some seconds in our machines, which have no graphics card. Mars from a ship is the slowest, its maps are the largest.
- A scene made for a sofa, put on the bridge by hand, sits on the floor, as it does in the Office.
- Tiny notches where the window's frame changes from its corner to its side, seen only close up.
- Under a dome it is always day outside. The Moon's fourteen days of night are not shown.
- A square under a dome was not made: the bar is the public place.
- New strings, not in the catalogue yet: see the message to Claude G, or run `node --test src/runtime/i18nCatalog.test.js`, which names the one it looks for ("The window").
