# The scene screen: his move taken for what he means, and each of several women for herself

**22 December 2026 · Claude B, the fixer · `fix/scene-moves`.** Built on trunk `8b59cd6e`. Bugs B-42 and B-45 on the
board; B-43 closed with B-42, B-44 not wanted (the owner, 19:08).

## For the owner
What you type in a scene is no longer judged by one word in it. The buttons do exactly what they say; everything else is
read by the AI that writes the beat, and it says if the moment turned into talk, a rest, a no or a stop. With two women
each bar goes by what happens to her, and one can stop while the other goes on. Nothing was added about limits, and the
over-18 check is as it was. It sends your AI about 560 more characters a beat with one woman and 890 with two, on top of
about 38,500 (1.5 to 2.2%). **It has not been tried with your real AI.**

## What changed
- `sceneDrive.js` `moveKindOf`: only the screen's own commands, by their exact words, are commands. The word lists are gone,
  with the matching of her likes and limits by words in his move.
- `sceneDrive.js` `turnAsPlayed`: the beat's answer has one new field, `went` (on, talk, pause, no, stop). It can hold a beat
  back; it can never turn a no or a stop of the game's into going on. Missing or nonsense counts as on. A stop stays a stop
  for the night, as the button's does; "take back" undoes it like any beat.
- `sceneDrive.js`: an ordinary move is not "too intense" because the pace is set to intense (the screen's default). One who
  started a little cool said "slower" to every move until she lost interest. Slowed down where she asks, she warms again.
  "The same thing twice" is now the very same move, not any two moves.
- `sceneDrive.js` `groupTurn`: with several women Stop, Pause and the talk button now hold (they did nothing), and each has her
  own mood in the beat.
- `scene.js` `PARTS`: each of several women has a `part` in the beat (inside, with, other, watching, out). One who is out stays out
  for the night, is not counted as peaking, and has no night filed if nothing had passed with her (`tookPart`).
- `sceneBars.js`: each bar rises by her part. In a beat with no contact every bar stays where it was (`withBarsHeld`); an answer of 0
  used to drop them to nothing.
- `privateContinuity.js`: a night counts for both without the "both agreed" button where the beat was one of her written likes
  by its own name. It was by a word in his move.

## Tests
- `repro/scene-play.sh <checkout>` on the board: twenty whole beats through `playSceneBeat` in a 6.6 game with a stand-in AI, and
  what each sends. `repro/scene-moves.mjs`: the moves B-42 was found with.
- New tests in `sceneDrive.test.js`, `sceneBars.test.js`, `scene.test.js`. Changed: the ones that held the word reading ("Slow
  kisses" as liked, "Try choking" as a limit).
- Run: the scene, private-continuity, loose-answer, notice, gradient and catalogue tests. Not the full suite or the build: Claude A does
  those for the batch (the owner's new way of working, 22 December 19:33). A full run stopped part-way had shown one failure of mine,
  put right (`looseToolCall.test.js`, which lists every field of a beat).
- AI requests: no more calls. Per beat: +220 to +600 characters with one woman, about +890 with two.

## Players see
Notice `2026-12-scene-moves`. No visual change: the same screen, with bars that move apart.

## Open
- **Not tried with his real AI.** How often it writes `went` or a `part` wrongly is not known; a missing part counts as with him,
  and a missing `went` as on.
- Words still read, from records and not from his moves: how warm or shy her profile reads (her starting drive), whether a place
  is public, "slow" in her likes when he presses the harder buttons. Left alone.
