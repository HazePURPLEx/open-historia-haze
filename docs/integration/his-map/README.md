# His people and places on the Political map (B-125)

**25 December 2026 · Claude B · `fix/his-map`.** Built on `try/editor` (`bc5a52b40`).

## For the owner

The Political map shows the people and places in your life, with the Atlas's icons, on Plain and on Yours. London is one icon with a number: go nearer and it comes apart, or press it for a list. Press anybody to open their page. The coloured maps stay clear.

![](political.jpg)

## What changed

- One list for both maps: the Atlas's layer works it out (`lifeOnMap.js`) and hands it on (`whereHeIs.js`, `publishHisLife`).
- `PoliticalMap/lifeMarks.js`: which stand together, where each is drawn clear of him and of a place's name, and the drawing. `LifeHere.jsx`: the list.
- `flatMap.js`: he can go nearer (14 pixels to a kilometre, it was 3), so that one city fills the screen. Turf (S-2) needs it as well.
- A photo he has put on somebody is in the list. The icons on the map are the Atlas's.

## Tests

- 50 of the map's tests pass, four of them new; the notice, gradient and catalog tests. Built, and looked at in the game at 1366 by 768. Not the full suite, not a phone.
- **AI requests:** none, and nothing told to it has changed.

## Players see

The notice `2026-12-life-on-political`.

## Open

- On the Atlas the icons are as they were. His own photos as icons, on both maps, are not done: say if he wants it.
