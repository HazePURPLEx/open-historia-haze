# A look of their own for humans

Branch `worlds/human-look`, started from `a0467d505`. The guide is `docs/integration/space-age/next/human-look.md`.

## Done
- **Suits**, as a picture only: nothing in the game wears one yet. One shape for everybody, worn by worker, pilot and guard (`src/Game/Space/human/suits.js`). Shapes `scripts/space-age/suits/suit.py`, colours `paint.py`, made light and drawn by `bake.py`. Pictures: `suit-three`, `suit-camp`, `suit-face`, `suit-legs`, `suit-back` in `scripts/space-age/walk-test/shots.json`.

## Next
1. After the owner's yes: put the suits on people who stand outside where there is no air (`walk/afoot.js`, `needsSuit`), dust in the colour of the ground there, the suits beside doors (`human/abroad.js`), a light one for far off, the update notice.
2. Vehicles that stand about, rooms, the owner's models. Each a picture first.

## To make the suit again
`node scripts/space-age/suits/body.mjs /tmp/w`, then `python3 suit.py /tmp/w/him.json /tmp/w/p`, then `python3 bake.py /tmp/w/him.json /tmp/w/p public/space-age/suits/suit.glb`. About three minutes in all.

## Traps
- WebP throws colours away where alpha is 0: dust and glow lie in the blue of the bumps, never in alpha.
- Shade is evened out over places that look the same way only. Without that, thin straps take the shade of their own backs and get spots.
- `fast_simplification` tears holes; `lighter.mjs` (meshoptimizer) does not. It has to be in `node_modules` and is not in `package.json`.
- Caps and leg plates cast no baked shade on what lies under them: the cap slides when the arm hangs, and the pilot has no leg plates.
