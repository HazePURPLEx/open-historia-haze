# Worlds that don't stand still while he plays

The same fault as in "walk-smoother" (PR 300), looked for on the special worlds and home worlds, on foot and in flight. The branch stands on PR 300. **Not finished, no pull request yet.**

## Found
- Getting out of the ship put one more lamp into the scene (the light of his shots, `arms/hold.js`). Everything there is drawn with something made for so many lamps and no other number, so it was all made again in the middle of the picture. Counted on the copper giant: 10 programs too late, 6 of them large (80,000 to 96,000 characters), and again at night.
- By reading only, not yet proven by a count: at night ten street lamps were switched on even on open ground, where there is no lamp to stand for; the lamps of glowing plants were hidden with the plants above 900 metres, so the number of lamps changed at once as he came down at night; getting in at night took ten lamps away at once.
- Flying in space and over the ground by day: nothing large is made too late on the worlds looked at.

## Done (written, syntax checked, NOT tested)
- `land/scene.js`: the light of his shots is there from the start (`handLamp`), and lamps that go out as he gets in do so once that is ready (`putsOut`).
- `arms/hold.js`, `arms/fight.js`: take that lamp where there is one.
- `talk/night.js`: no street lamps shine where there are none.
- `life/wild/scene.js`: the plants' lamps are in a group of their own that is never hidden.

## Next
1. Count again on the copper giant, by day and by night, with the world named "copper giant" (not "old copper giant"). The large ones must be gone; see what else is made too late as he gets out (what he holds, sparks).
2. "Living light", swamp, coral land, green Mars and basalt coast don't land at the check's place: find another place. Then all special worlds and home worlds, day and night.
3. Pictures before and after must be the same, by day and by night, on foot by a glowing plant and in a city with street lamps.
4. Tests of land, walk, talk, life, arms; a small test beside `races/readyBeside.test.js`; an update notice; newest `try/editor`; pull request.

## Traps
- A lamp counts only while it and all it hangs in are visible.
- `lampsReady` must not run in a scene that is thrown away: hence `gone`.
- One lamp more is drawn near the ground while he flies, though it is dark: its cost on a real graphics card isn't measured.
