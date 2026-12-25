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

## The men's bones (job 88)
`bones.py` gives every man proportions of his own: `AIM` says what each head measures (face, jaw, chin, eyes, brow, nose, mouth), `BONES` holds the millimetres found for it. After changing an `AIM`: `python3 bones.py white` (or `mideast`, `eastasian`, `african`, `plain`) prints the new lines for `BONES`; then `python3 family.py white him`, and `node alike.mjs him white` must list no pair. **The plain men (Classic, Square and so on) stay exactly as they were: he has saved people with them.** Their AIMs are only worked out, and used nowhere (`build.py` doesn't read them); the picture shows how they would look. `bones_points.json` holds the places `alike.mjs` measures. Picture: `docs/integration/better-scene-maker/mens-heads.jpg`.
`alike.mjs`: its corner of the mouth lay inside the cheek and its chin was a point of the throat on seven men; both put right.
