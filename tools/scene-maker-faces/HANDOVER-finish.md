# Lips, necks and the plainest faces (job 9, Claude I, 25 December 2026)

Branch `maker/r2-faces`, from `maker/r1-join` at `7c5004b1`. Before and after: `docs/integration/better-scene-maker/lips-necks.jpg`.

- `finish.py` is new and runs last on every family face (`family.py`): the lips' edge is a turn in the skin and not a rim, `LIPS` gives each of the 39 faces a mouth of its own, the shelf under his nostrils is smoothed out (`nostrils_round`), and her neck is 7% slimmer under these heads (`neck`; the older faces keep theirs).
- The men reworked, in their `family_*.py`: `eastasianBroad`, `eastasianLean`, `africanSharp`, `mideastSouthInd`. Shorter, straighter noses, firmer jaws and chins, lower brows.
- `family.py` crashed for the White and East Asian families once the branches were joined; put right, and all 39 came out exactly as packed before anything was changed.
- `scene-maker-skin/skin.py`, one line: no black painted in the crease under his nostrils. `him.face.webp` is made again by it, from the pictures at `dc8ad7f33`, as `scene-maker-skin/HANDOVER.md` says.

## To run it
1. MB-Lab's `data` (AGPL-3.0, github.com/animate1978/MB-Lab: vertices, morphs, joints, expressions_morphs, phenotypes) at `/home/claude/w/facework/data`; `work/a1/mb` and `work/a1/pack.py` of the branch `maker/people` under `/home/claude/w/src-people/`; the game at `/home/claude/w/faces` (a link will do).
2. `gcc -O3 -march=native -shared -fPIC ras.c -o /home/claude/w/facework/ras.so -lm`
3. `python3 family.py eastasian him` (seconds).

## The men's eyes and noses (job 20)
`EYES` in `finish.py` gives each of the 17 men brows and lids of his own (`eyes_own`; the painted hairs of the brow go with the skin), and `wing_round` makes the wing of the nose one round line. Shape only: no picture is changed. Before and after: `docs/integration/better-scene-maker/mens-eyes.jpg`.

## The last faults (job 53)
In `skinMaterial`: the dark inside his nostrils thins out by its distance from their middle; skin cut bare under a fade is lit as skin, not as the shaded skin under hair. Men weaker by the four measures (eyes apart, brows low, nose not shortened, mouth narrow with its corners up) were put right: the eyes of `mideastLevant`, `mideastPersian`, `mideastArabian` and `whiteLean` further apart, the mouths of `whiteStraight`, `whiteBroad`, `whiteLean`, `mideastPersian` and `mideastArabian`, the brows of `whiteGentle`, `eastasianOpen` and `africanBroad` lower, the narrowest eyes a little more open. Picture: `docs/integration/better-scene-maker/last-faults.jpg`.

## Still weak
- "Shaved": the shadow of his hair ends in a straight line at the nape (B-223).
- On the widest noses the wing still has a corner or two right up close.

## The three women's faces from a scan (Alpha's helper, 25 December, evening)
`bestFine`, `bestWarm` and `bestDark` are no longer MB-Lab's heads: they are mixes of the identity shapes of USC ICT-FaceKit (MIT), laid on our own points.
1. The kit's `FaceXModel` (`generic_neutral_mesh.obj`, `identity000-039.obj`; 100 MB, not in the repo) at `ICT`, a folder to work in at `ICTWORK` (paths at the top of `scan.py`).
2. `python3 scan.py`, once: finds which place of the scan each of our points lies on (lids, crease, painted lip edge, nose and chin first, then the nearest surface) and writes `scan.npz`. Ten seconds.
3. `python3 scan_mix.py`: how much of each shape. `BASE` is a grown European woman's proportions, `W` each one's own, `FIRST` what she is known by, `SEED` who in the scans she begins from. Its lines go into `family_best.py`, which also has the small touches (`bones`, `puff`, `eyes`, `lips`, `lids`, `fold`).
4. `python3 family.py best her`. Then `node alike.mjs her best --all`.

Above the hairline, from the ears back and on the neck the head is ours, only rounder on top (`rounder`: inwards only, so every hairstyle still covers it). The painted brows, lashes, lids, expressions and pictures are ours too. `sculpt_best.py` is gone.

### Which shapes lean which way (for the four families)
The kit says nothing about where its people come from. This is measured: how each identity shape changes the proportions, in the direction given for more of it (minus: for less of it). They are averages, not types: look at every face.

| Leaning | Shapes, strongest first |
|---|---|
| High narrow bridge, deep-set level eyes, narrower flatter-sided cheeks, more nose (European) | -1, +2, +4, -13, -12, +6, +16, +7, -18, -11 |
| The other way: low bridge, eyes further forward and apart, tilted up, fuller cheeks (what made the first mixes look East Asian) | +1, -2, -4, +13, +12, -6, -16, -7, +18, +11 |
| Broader nose, fuller lips that stand forward | -2, -4, +1, +12, +7, +3, +13 |
| Longer face and nose, smaller eyes, stronger chin (grown) | -5, -0, +8, +21, -12, +2, +6 |

- **Everybody from the same start comes out a sister.** The smallest mix that meets a set of proportions always leans on the same few shapes. Begin each from a different `SEED` and choose by eye from a grid of sixteen.
- **Too young is easy to do by accident.** Wide-open eyes, a short turned-up nose, a small or pointed chin and a short lower face together read as a child, whatever the numbers say. Such mixes were thrown away here. Keep `face`, `nose` and `chin` long and `open` at .08 or less, and look at it without hair.
- Pushing one face hard towards its targets (all of them `FIRST`) makes lumps along the jaw. Few and firm is better.
