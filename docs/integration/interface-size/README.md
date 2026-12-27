# Interface size: smaller or larger panels, chosen in Settings

**27 December 2026 · thread "Add an interface size setting" · `claude/project-thread-fcqbem`.** Built on `try/editor` `1a9697e56`; `try/editor` `8ba2969c3` and `6ed7ec01a` (the shorter bar inside a game) are merged in.

## For the owner
Settings > General > Display has a new line, Interface size: 80%, 90%, 100% or 110%. It changes how large the panels, buttons and letters are, the Advisor included, at once and without a restart. The maps, space and the scene editor stay as sharp as before and get the room the panels give up. 100% is the usual size and looks as it did. The game remembers your choice on that computer; it is not part of a save.

![The Advisor at 100% and at 80%](100-beside-80.jpg)
![The setting](settings.jpg)
![110% and 80% on a small laptop](at-80-and-110.jpg)

## How it works
**In a browser** the size is the font size of the page's root (`<html>`), in percent. Whatever is measured in `rem` follows it. The page's own pixels don't change, so maps, 3D scenes and presses on them are not touched. CSS `zoom` and `transform` would have moved presses, so neither is used.

About half of the screens are written in `px`, which ignores the root font. A small build step (`scripts/interface-size.mjs`, a Vite plugin) rewrites `px` in styles to the same length in `rem` while the game is built, and in `npm run dev`. The source files are not changed, and nobody has to write differently from now on. It leaves alone: lines under 3px, media queries, letters drawn on a canvas, map styles, the names on the space map, and measured positions such as `${x}px`.

**In the desktop app** the size is the window's own zoom, the one Ctrl with + and - already changed. So there is one size there: the setting shows what the keys did, the keys go on from what the setting is, and the two can't add up. The app keeps it in `interface-size.json` beside its other settings and has it again after a restart. The page asks for it at `/api/desktop/interface-size` (this machine only, and only the four sizes). The keys keep the steps they always had, about 10% up or down from whatever the size is, 58% to 207%; the setting then says, for example, "It's 91% now."

**Letters at 80% stay readable.** Letters of 10.5px or less at 100% keep their size, and larger ones never go below 10.5px. This does nothing at 100% and over.

**If you add something:** styles need nothing special. For a length worked out in JavaScript (a drawer's width, a row that measures itself), use `sized(px)` from `src/runtime/interfaceSize.js`, and `useInterfaceSize()` to work it out again when the size changes.

## What changed
- `scripts/interface-size.mjs`, `vite.config.ts`: the build step.
- `src/runtime/interfaceSize.js`, `src/main.jsx`, `src/runtime/mapSettings.js`, `src/runtime/settingsLog.js`: the setting itself.
- `src/Game/GameUI/settings.jsx`: the four buttons, under Display mode.
- `electron/zoomKeys.cjs`, `electron/main.cjs`, `server/server.js`: the desktop app's side.
- `src/Game/GameUI/main.jsx`, `hudDock.js`, `MapModeSelector.jsx`, `libraryBar.jsx`, `advisor.jsx`, `chat.jsx`, `characterScreen.jsx`, `src/Game/Selection/`, `src/Game/Space/`, `src/SceneMaker/js/page/strip.js`: lengths worked out in code now follow the size. The Advisor's own width is kept as it would be at 100%.
- `docs/conventions.md`: a short section on lengths.

## Tests
- The full suite, with `try/editor` `db093eeb0` merged in: 16,661 tests, 24 fail. 23 are the known ones (22 language packs, institution translations); the last is the catalog test below. It was not run again after merging `8ba2969c3` and `6ed7ec01a`, nor after the last small mend in `interfaceSize.js`. After the merge, 198 test files of the interface, the desktop app and the update notices: 1,205 pass, 0 fail. After the mend, its own tests: 9 pass.
- After the merge, looked at again with the shorter bar: the map and the Advisor at 100%, 80% and 110%, and the start screen at 80%. One fault found there and mended: at 110% on a 1280-wide window the search button could lie over "Political". Measured again at every size, back and forth: clear.
- New tests: `src/runtime/interfaceSize.test.js`, and more in `server/zoomKeys.test.js`: 12 pass.
- ESLint on the changed files: no errors, and the same 27 warnings as before.
- 100% against the game before this work, same save, 1366×768: the Advisor is the same to the pixel, and every button on the page has the same place and size. The main pages were compared too: they are the same but for at most 10 pixels, and for things that move on the maps.
- 80% and 110% looked at in Chromium: the Advisor, the map, the You and Power pages, Space and the scene editor, at 1280×720 and 2560×1440 (You and Power on the small one only). The Phone, People, Business, Science and Actions at 80%, 1366×768. No letters under 9.6px were found on the screens looked at.
- Presses at 100%, 80% and 110% hit the same thing at the same place: the flat map, the Atlas, and a fleet in Space. Every map and scene kept its full number of pixels.
- Firefox 162 (Linux): all three sizes draw correctly, and presses on the flat map land right.
- The desktop app (Electron 44, Linux), with the keys' old steps: Ctrl - from 100% gives 91% and 83%, Ctrl + gives 110% and 120%, Ctrl 0 gives 100%, and from 80% in the setting Ctrl + gives 88%. The setting shows the same size each time, and 83% was still there after a restart.
- After the keys got their old steps back (they had been round ones for a while, which nobody had asked for): `server/zoomKeys.test.js` and `src/runtime/interfaceSize.test.js`, 12 pass. The full suite was not run again for it.
- AI requests: unchanged. Nothing here goes near them; no requests were captured.

## Players see
Lines for the notice, not added to `notes.js` (whoever joins this adds them):
- **Interface size.** Settings has a new choice under Display: 80%, 90%, 100% or 110%. Smaller panels leave more room for the map.
- On Windows, Ctrl with + or - changes the same size, and the game remembers it.

Strings for `public/lang/catalog-en.json`, not added either. Until they are, `src/runtime/i18nCatalog.test.js` fails, naming just these five:
- `Interface size`
- `Makes the panels, buttons and text smaller or larger. Smaller leaves more room for the map.`
- `Ctrl with + or - changes the same size, and Ctrl with 0 puts it back to 100%.`
- `Your browser's own zoom, Ctrl with + or -, comes on top of this.`
- `It's {{size}}% now.`

## Beyond what was asked
The owner asked for smaller or larger panels and said yes to four sizes in Settings. These came with it:
- **The desktop app remembers a size chosen with the keys too**, also after a restart, as it is the same size as the setting's.
- **Small letters stop shrinking** at 80% and 90%, so they stay readable.
- **Two lines of help under the setting**: what it does, and how it goes with Ctrl + and -. A third line shows when the keys led to a size that is none of the four.

No rules of play, hidden switches or new keys.

## Open
- Not tried on Windows itself.
- In the desktop app the names on the map shrink and grow with the size, as they always did with Ctrl and -. In a browser they keep theirs.
- A browser's own zoom can't be read by a page, so there it comes on top; the setting says so.
- Somebody whose browser has a default letter size other than 16px will now see the parts once written in `px` follow it, as the rest already did.
- The setting isn't shown on phones and tablets, and does nothing in the Android build.

## Checked by Claude F, 27 December 2026
Built and opened in Chromium at 1280×720, at 80%, 100% and 110%, in the long test game.
- **The scenario designer**, all seven pages: right at each size. At 110% its row on the left is a little taller than the window and scrolls.
- **The map editor:** the letters and buttons followed, but the panel at the side stayed 268 px wide at every size. Mended: it is as wide as the size says, and the map gets the rest (`src/Editor/EditorSidebar.jsx`, `sidebarWidth()`).
- **In the game**, with the Advisor open: the map, Phone, You, People, Business, Power, Science, Actions, search, the Atlas and Space. Nothing runs out of the window and no button lies on another. The open search box lies over a corner of the Advisor on so narrow a window; it does at 100% too, and did before.
- The notice and the strings are in.
- Not tried: Windows itself.
