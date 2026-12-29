# Hair and beards (job 13, Claude I, 25 December 2026)

Branch `looks/hair`. Before and after: `docs/integration/better-scene-maker/hair-2.jpg`.

## To make it again
In this folder: `node dump.mjs; python3 heads.py; python3 strips.py` (3 minutes), then `GAME=<...>/public/scene-maker/assets/people/ python3 build.py her-wavy him-crop` (none named: all, 5 minutes) and `python3 beard.py`. Built from the same recipes it gives the same points every time.

## What was changed
- **Her hairline** (`LINE` in `hair.py`): up to 6 mm lower over the forehead. `babies` root short fine hairs under its edge, on hair let down and hair combed back. `falls` (`cuts.py`) are a few fine locks each side that come from the parting over the edge and down beside the face; `let_down(front=...)` says how long, 0 for none.
- **Finer locks:** `LONG`, `FULL`, `gathered`: about a quarter narrower and closer, deeper dark between them (`gap`), four corners round each lock and not five.
- **Combed back** (`COMBED` in `build.py`): the hairline has no point in front of the ear.
- **Men's short cuts** (`shaped.py`): below the crown the locks are slimmer, flatter and lit with the head; hair grows in the hollow behind the ear, and no hair colour is painted on the ear itself.
- **Curls:** slimmer, drawn out to a point, and each wanders off its line in its own way (`stray` in `curl.py`). **Black hair** (`hairMaterial`): less than half the shine.
- **Beard** (`beard.py`): finer and closer, every root frayed, a moustache combed to the sides. About a third of the old locks grew unseen inside the mouth: gone. `beard.js`: a short beard begins at .60 of its length, not .45, as it was patchy.

- **`best.py`** (Alpha, 25 December, evening): three long styles laid by hand, each side one sheet of solid locks beside one another, so none crosses another (`solid` in the pack: `hairMaterial` then moves no strand forward). `python3 build.py her-combedwaves her-softwaves her-glossy`.
- **Hairline of those three** (later the same evening): `SOFT` is lower and uneven; `down` has more and finer short hairs, fewer the further into the skin (`short` says how many and how far); `wisps` are locks that have come loose beside the face.
- **`softwaves` again** (night): `falls=True` roots every lock on the parting (`part_roots`), so the front falls over the hairline; `roam` lets each part of the head wave in its own way and run smoothly into the next, so that none cross; `strands` are single hairs in front; `even` under 1 spends more corners on the waves. **Keep a style under 65,536 points**: over it, stray lines were drawn across her face.

- **`before`** (`drop` in `cuts.py`, 27 December): another way for the locks that go in front of the shoulders, and only those. The two loose waves have it: they start forwards higher up and hang in front of the shoulder, in few sections, so that nothing bends on top of it and no two waves cross. What hangs behind is grown as it was. `beside` brings a few locks from behind them a little forward, to cover her neck from the side; on "Loose waves" that spoilt the front. Before the first build: `mkdir x`.

- **Seraphina's, Valeria's and Sophie Sterling's own hair** (27 December): the last three of `best.py`, each with a shape of her own. `docs/integration/three-women/README.md`.

## Still weak
- His textured crop: a thin bare strip in front of the ear, close up.
- Tied-up hair has about a third more points than it had, long hair about as many. For B-303 (what hair costs to paint), nothing is done here.

## Hair of many thin layers (29 December 2026, branch `looks/better-hair`)

- **`fine_strands.py`** paints `hair-fine.webp`: single hairs, not locks. **`fine.py`** lets hundreds of thin layers grow and fall, draws neighbours together and waves them. `python3 fine_strands.py`, then `python3 build.py her-loose` as before. A style in `FINE` takes the place of the old one of that name.
- Its files say `fine`: the game then fetches the picture of single hairs, with the first such style that is put on (`garment` in `people.js`).
- **At most about 49,000 points a style:** the game adds up to a quarter for round bends, and over 65,536 stray lines are drawn across the face.
- `FAST=1` before `build.py` is enough for a first look.
- **All 42 styles are made this way now** (`table()` in `fine.py`). Let down: `let_down_fine`. Combed back: `swept_fine`. Half up: `half_up` (the loose hair starts from under the tied hair). Short: `shorn`, which stands in for `shaped`. Clipped: `close_cut`. Curls: `ringlets`; afros: `springs`. Tied up and plaited: the old recipes with `layered` in place of thick locks (`in_layers_of`).
- **Waves are calmed where the hair bends over the shoulder** (`waves`): folded there they stood off as a torn edge.
- After a change draw the small pictures again: `node tools/scene-maker-cast/tiles.mjs hair-her hair-him`.
