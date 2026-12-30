# Life on Earth: a full life without stops

**2026-12-30 · Claude Code · `worlds/life-mends-2`.** Built on `try/editor` `b311299ec`.

## For the owner
A game was filled up to see what gets slow: 150 people, 40 businesses, 1,500 events, 4,200 texts. Four things came out of it and are mended. Memories, on the phone and in Love life, stopped the game for almost 7 seconds; it opens at once now. With Places open on the map every skip stopped for up to 3 seconds more; that is gone. A skip with thousands of texts does about a quarter less work. And the Games page, opened from Settings, showed an old day for the game you are in.

## What changed
- `phoneLife.js`: `memoriesIn(world)` reads the world once and answers for everybody; it was read anew for each person. The phone's Memories and the one in Love life use it, and keep the answer while the world stays the same.
- `townPlaces.js`: `thereOf` works out where he is once for all the places of a town; it was worked out for each of them, at every change of the world.
- `rostraPeople.js`: each text is tidied once and remembered. One skip asked for the same texts hundreds of times.
- `libraryBar.jsx`: the Games page asks for its list anew when it is opened from Settings, as Exit game does already.
- Settings, Tools: a line written for the makers ("High-frequency in-game tools should stay one click away") now says what is there. The day at the top of Settings is said in words, as everywhere else.

## Measured (without a graphics card, on a slow machine)
| | before | after |
|---|---|---|
| Memories, first opening, 151 people | 6,751 ms | 154 ms |
| The same in Love life, the sums alone | 6,024 ms | 197 ms |
| Where he is, among 1,500 places | 1,092 ms | 14 ms |
| One week's skip, the sums alone | 5,788 ms | 4,189 ms |

## Tests
- New: everybody's memories at once are each one's own, and the world is read once; the same for the places of a town.
- AI requests: unchanged. A week's skip of the full life was caught before and after: the requests are the same to the letter, and so is the world saved after it.
- The full suite: 26 failures, all of them known on `try/editor` (22 language packs, institution translations, "no secret rules", "only the four that are always on are fixed", "the skip is told the line only where there is someone it could be for").

## Players see
Update notice `2026-12-full-life-no-stops`. Two lines of words in Settings; no other visual change.

## Open
- A skip of so full a life still takes some seconds; what is left is spread thin over many parts.
