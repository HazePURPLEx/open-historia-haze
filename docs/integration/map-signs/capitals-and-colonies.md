# Map signs: capitals and colonies on the map of space

**31 December 2026 · Claude (Worlds team) · `claude/project-thread-rvrlcw` · pull request 401.** Built on `try/editor` `7fe70fa7d`.

## For the owner
On the map of space every capital world now has a star of cut gold, and every colony a small gold diamond. The stone in the middle has the colour of whoever the world belongs to. They are seen from the whole galaxy down to a single world. The home of a people you haven't met yet has no sign. Nothing waits on you.

## What changed
- Which worlds have a sign, and whose they are: `src/runtime/space/age/seats.js`, new. `homes.js` lets it ask on which day a people was met.
- How a sign looks and where it stands: `src/Game/Space/zoom/seatsOn.js`, new. Where two would lie on each other the greater stands for both, and a sign moves up a little to keep words free.
- Names on the map move aside for a sign: `label()` in `src/Game/Space/zoom/zoomView.js`.
- The map is given the signs in `src/Game/Space/SpaceMap.jsx`; their size is in `spaceMap.css`.

## Tests
- The whole suite was run in parts on `52c6068f9`, the state before the last mend. Two parts ran out of time: some files, and the slow checks of the Editor's heads. All that finished passed, but for the known 23. Alpha's own full run of the same state found one new failure, `projection.test.js`, because of the name of a variable. It is mended.
- After that mend: `projection.test.js`, all tests of the zoom, the signs, the notices, the gradients and the catalog pass.
- `vite build` works (on `52c6068f9`).
- AI requests: unchanged. Nothing here writes to the saved world or to what the AI is told.

## Players see
The update notice `2027-01-capitals-and-colonies`. Pictures are with the pull request's thread, not in the repository.

## Open
- Colonies of the other peoples: there are none in the game yet. `seatsSeen(world, date, theirs)` takes them as `[{ place, owner: "other:liss", name, since }]`, and the map draws them without a change.
- On a phone, where it is crowded, a name can still be squeezed out.
- Not checked: Windows, a real graphics card, a real phone, Android.
