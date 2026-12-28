# The Political map: clearer when you zoom

**2026-12-27 · the thread "Make the map look better zoomed" · branch `claude/project-thread-desxrb`.** Built on `try/editor` `d3c4f3e91` (check it with `git ls-remote origin try/editor`).

## For the owner
With a country open, the rest of the world keeps its colours as you zoom out, and goes quiet only as that country fills the screen. The one you opened has a white line round it. The sea is slate blue with a paler edge along the coasts. War marks move off names where there is room. The Atlas is drawn as before.

Not named in the question he said yes to, though most of it shows in the pictures:
- With a country open, the others show their region lines when you are close, as they do with nothing open. They had none.
- An open country that is small on the screen shows its own name, not its regions' names.
- Country names are a little smaller, so that they stay inside their borders.
- A country's name moves up when the player's own dot would be on it.
- War marks are about a fifth smaller from far off.
- War stripes in other countries are no longer fainter while a country is open.
- From far off, coasts and borders are drawn with fewer points, for speed.

![With a country open](country-open.jpg)
![With nothing open](nothing-open.jpg)

## What changed
- `src/Game/PoliticalMap/paint.js`: all of the drawing. `quietOf` is how quiet the others are, `offNames` moves a mark, `inSquares` keeps lines in squares so that only those on the screen are drawn.
- `politicalMap.test.js`: three tests, one for each of those.
- The update notice, and its four strings.

## Tests
- The map's own tests, the notice, gradient and strings tests: 130 pass, 0 fail. ESLint is clean. The full suite was not run.
- AI requests: unchanged. Only drawing was touched.
- Speed, Firefox 162 on Linux with no graphics card, thousandths of a second a picture, old and new by turns in one page. The numbers jump about from round to round:

| View | Old | New |
| --- | --- | --- |
| Whole world (final code) | 29, 47, 26, 24 | 28, 26, 30, 38 |
| Continent (before the last trims, which touch only the whole world) | 26, 45, 36 | 30, 28, 28 |
| Europe (the same) | 72, 64, 64 | 61, 87, 62 |

## Players see
The notice `2026-12-clearer-map`, looked at in Firefox, and the pictures above.

## Open
- Not tried: Windows, a real graphics card, a phone's width, a war played back, gang turf.
- From the whole-world view, South Sudan's war mark still touches its name: there is no room for it.
- The Atlas was looked at once while its ground was still loading. After that its dimming was put back to the old sea colour, and it was not looked at again.
- "Fix usability problems in the game" changes the card and the title over this map; this work touches neither.

## Checked by Claude F, 28 December 2026
In the built game in Chromium, 1400x850, beside the version before it: the whole world, Afghanistan open, a war played back (France into Spain, made up for it), gang turf in London, and a 900x700 window. All right. The Atlas with a country open, near and far off, is the same as before to the pixel. Not tried: Windows, a real graphics card.
