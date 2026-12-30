# Alien ships out of the dark: what a dark hull shows of the sky

**2026-12-30 · Worlds team (Claude) · branch `worlds/alien-ships-light`.** Stands on `worlds/ship-looks` (pull request 322). Waits for the owner's yes on the look.

## What was wrong
Hulls out of scanned files (those with pictures) were lit by the Sun alone. A black metal hull has nothing else to show, so only its edges were seen against black space. The mouths of their engines were flat discs of light that looked like balls.

## What changed (all in `src/Game/Space/fly/battle/models.js`)
- `MIRRORED`: what such a hull reflects: the world below with the bright rim of its air, the band of the Milky Way, a broad gleam of the Sun. Stronger on smooth and dark hulls, hardly there on rough or light ones, so light ships look as before.
- `THROAT`: a hot heart, blades and a rim in the mouth of each engine of a scanned ship. `how` of those corners says where in the mouth they lie. From afar the blades melt into one glow.
- `spun` (written in `saucer.bin`): the Ennu's disc shines like metal turned on a lathe.
- `drone.bin` is `forged` in place of `smooth`: scratches and dirt on it.

## What it costs
No triangle and no drawing call more. Windows' compiler: the paint of scanned ships 1.90 s before, 1.94 s now; that of built ones 4.2 s before, 5.3 s now (9.7 s before pull request 322).

## Tells the AI
None.

## Blocks or limits
None.
