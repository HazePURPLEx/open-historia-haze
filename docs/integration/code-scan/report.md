# Code scan: taking out what the owner named

**27 December 2026 · branch `claude/project-thread-w4bkon`.** Built on `try/editor` `d3c4f3e91`.

## For the owner
The game no longer tells Discord anything. The hidden switch on the map of space is gone. A real politician's card has the same choices of height, build, eyes and hair as anybody's. Nothing joins the test version before his yes.

## What changed
- **Discord (5):** the server's Discord connection, its three addresses, the page's reports, the setting, the line in the log file, the Windows link handler and its box in the installer, and the words about it in the privacy policy and the docs.
- **Space (3):** `window.ohSpaceTest` and `window.ohSpace` are out of `SpaceMap.jsx`. `?spaceTrial=ground` was gone from the test version already. The test scripts find the map themselves now (`scripts/space-age/find-map.js`), outside the game.
- **Real politicians (1):** the card's "Their figure" is no longer hidden for them (`circleForm.jsx`), and what is chosen there is used in their portrait (`LookWindow.jsx`).

## Added, which he did not ask for by name
- An update notice, two lines (`2026-12-less-behind-the-scenes`).
- One shorter line under Privacy in Settings: "What the game tells other services about you."
- The installer says "does the thing below" where it said "things".
- `find-map.js`, for test scripts only; it isn't in the game.

## Left as it is
- What keeps real people out of intimate scenes: the scene checks, Lust, the web, the portrait editor in place of the whole editor, and dressed, standing or sitting poses in ordinary scenes.
- "Your story so far", at his word. Numbers 4, 6 and 7, which he did not name.

## Tests
- `npm test`: 16,780 tests, 24 failed. 23 are the known ones (22 language packs, institution translations). The other, `gameEntry.test.js`, still asked for the Discord line; that check was taken out, and the file passes.
- Played in the built game: Settings, Space (Mars), a politician's card and portrait. The page asked for no Discord address, and `/api/presence` answers 404.
- AI requests: no text sent to the AI was touched; `scripts/rules/build.mjs` reports no change.

- After taking in `df1793704`: 8,577 tests of the parts touched, 23 failed, the known ones. The game was not built again after that.

## Players see
Notice `2026-12-less-behind-the-scenes`. Pictures in `pictures/`.

## Open
- The Windows installer was not built or run here.
- A PC where the normal client registered the Discord link keeps that dead entry in Windows. The test client never registered one.
- `scripts/space-age/firefox` was not run again after its change.
