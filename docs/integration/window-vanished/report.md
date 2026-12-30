# The window vanished: keys of the hidden menu, and a log that tells of it

**2026-12-30 · Worlds team · `worlds/window-vanished` · pull request 355.** Built on `try/editor` `9be289dae`.

## For the owner
Pressing Ctrl together with W, the key that flies forward, closed the whole game at once without a word in the log. It no longer does. If the game ever ends by itself, its log says so at the next start, with what was going on and how much memory was in use. Whether Ctrl+W was what closed the game that day is not proven.

## What changed
- `electron/strayKeys.cjs`: on Windows and Linux, Ctrl with W, Q, R or M no longer reaches the app's hidden menu (close, quit, load again, minimise). Alt+F4, the window's cross, F11 and Ctrl+Shift+R as before. A Mac is left alone.
- `electron/lastRun.cjs`: `running.json` beside the log while the app runs; `app.closed` and `app.vanished` in the log.
- `src/runtime/freezeLog.js`: `__ohDoing`, what the game is doing now, for the app to ask.
- `src/Game/Space/walk/air.js`: `skyBare` answers in one place; Windows' compiler no longer warns of it.

## Tests
- `server/*.test.js` and the freeze log's tests: 1178 pass. Update notices, gradients, catalog: 24 pass. The full suite was not run.
- The desktop app itself (Electron 44.1.1 on Linux, no graphics card) in flight: Ctrl+W ended it before and does nothing now; killed from outside, the next start logs it; the graphics process killed, the picture comes back.
- Windows' own shader compiler: the warning with the old sky, none with the new.
- AI requests: nothing that writes them was touched.

## Players see
Notice `2027-01-the-window-stays`. No other visual change.

## Open
- Not checked: a real Windows computer, a real graphics card, a long evening before the flight, the landing.
- If it happens again, look for `app.vanished` and `gpu.processGone` in the log.
