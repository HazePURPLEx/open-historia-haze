# Hair and clothes: start here

**27 December 2026.** For whoever takes over the clothes and hair of the people in the scene maker. Everything is on branch `claude/project-thread-kl3xso`; its last code commit is named at the end of this page. The owner's rules are in [AGENTS.md](../../../AGENTS.md).

## What was built

| What | Report | State |
|---|---|---|
| 26 clothes that hang loose, besides her T-shirt | [loose-tee](../looks-130/loose-tee.md) (the steps), [1](../looks-130/loose-clothes.md), [2](../looks-130/loose-clothes-2.md), [3](../looks-130/loose-clothes-3.md), [4](../looks-130/loose-clothes-4.md) | in the test version |
| Mends of clothes faults | [clothes-faults](../looks-130/clothes-faults.md) | in the test version |
| Clothes on fuller bodies | [clothes-bodies](../looks-130/clothes-bodies.md) | in the test version |
| Thin straps lie on her | [dress](../proportions/dress.md) | in the test version |
| Rounds 1 and 2: straps on every shape, half-up hair, ten people standing | [1](round-1.md), [2](round-2.md) | in the test version |
| Round 3: sitting down in coats, jackets and shirts | [3](round-3.md) | in the test version |
| Round 4: box braids, front locks, hems under hands, cloth on the seat | [4](round-4.md) | given to Alpha (in `6aa5a0384` on `claude/project-thread-fk59se`) |
| Round 5: shorts with two legs, trainers | [5](round-5.md) | pushed, to be checked and joined |

"In the test version" was checked against `origin/try/editor` `1a9697e56`. Round 4 may be there too by now: `git merge-base --is-ancestor <commit> origin/try/editor && echo yes`.

**Waiting for the owner:** box braids hang clearly fuller since round 4. They have seen before and after pictures and were asked whether they would rather have thinner braids. No answer yet. A new look, rather than a mend, needs their yes from before and after pictures.

## How it fits together

- A piece of clothing is two files, `public/scene-maker/assets/people/<her or him>.<name>.bin` (shape, and which bones each point goes with) and `.webp` (its picture). A hairstyle is `<her or him>.hair-<name>.bin`. They are **made by the Python tools below, never by hand**.
- The game shows and fits them in `src/SceneMaker/js/people/`: `people.js` (puts things on, decides what is hidden under what), `materials.js` (how cloth and hair are drawn), `figure.js` (fits cloth to a body, lays it on a lap: `Tie`), `wear.js`, `layers.js`, `nape.js`, `drape.js` (hair).
- `src/SceneMaker/js/move/press.js` lets cloth give way to hands, legs and the seat. The same sum is there twice, for the graphics card and in plain JavaScript: **change both**.
- Text in those files that the graphics card reads stands between backticks. A backtick in a comment there stops the whole scene maker.

## Making a piece of clothing

Needs Python 3 with `tools/scene-maker-clothes/requirements.txt`. From `tools/scene-maker-clothes`:

```bash
mkdir -p /tmp/try && OUT=/tmp/try/ python3 clothes.py him.shorts   # about 15 seconds
```

`clothes.py` for most, `swim.py` for swimwear, nightwear and gowns, `shoes.py` for shoes; `build.sh` makes all of them and shows which belongs where. Each garment is a short recipe in one of those files (`def shorts(who)`), built from `wardrobe.py` (cut), `tailor.py` (shape), `garment.py` (mesh), `bones.py` (which bone each point follows). Look at it from `/tmp/try` first (below), then copy the two files into the game's folder and draw its small picture again.

Made again from the same recipe it comes out alike to the eye, not byte for byte, so only make again what you change.

Tops are cut to lie over jeans and trousers, so make those first if both change. A garment with a collar must keep its `free` bits (`nape.test.js` checks it).

## Making a hairstyle

Needs `gcc` too. From `tools/scene-maker-hair` (more in its `HANDOVER.md`):

```bash
mkdir -p x /tmp/tryhair && GAME=/tmp/tryhair/ python3 build.py her-braids   # about 10 seconds
rm -r x                                                                      # its scratch folder, never commit it
```

Long hair is in `cuts.py` (`drop` for hair let down, `_BOX` for box braids), tied and short hair in `styles.py`, `shaped.py` and `best.py`.

## Looking at it

From the top of the repository:

```bash
export PLAYWRIGHT=<folder of playwright>      # in a Claude cloud session: /opt/node-tools/node_modules/playwright
export CHROME=<path of chromium>              # there: /opt/pw-browsers/chromium
OVER=/tmp/try node tools/scene-maker-clothes/look.mjs . docs/integration/hair-and-clothes/round-5.json /tmp/sheet.png 400 440 5
```

`round-5.json` is a list of pictures to take and a good one to copy: who, clothes, body, pose, and where the camera looks (`on`: [across, up, forward] in metres, distance, from which side, from how high). `OVER` tries files from another folder; without it the game's own are used. `LIGHT=1` draws them as on a weak computer. Give another checkout in place of `.` for a "before" picture. The top of `look.mjs` tells the rest. The five pictures take about 40 seconds.

What to look at, as most faults show only there:

- ten people, not one: women 1.53 to 1.83, men 1.70 to 1.98, thin to heavy (`shape: { height, weight }`, weight from -1 to 1);
- sitting at an end of the sofa (`seat: "sofa-left"`), knees together and apart, from in front at lap height and from 35 degrees to each side;
- **after any change to how cloth or its inside is drawn: insides from a flat angle**, on a skirt, a pencil skirt, shorts, a coat and wide cuffs. A first try in round 4 looked right from everywhere else and put dark patches there;
- dark cloth from the side with the picture brightened: ragged edges hardly show on light cloth.

People stay dressed in every picture.

## Before handing it over

```bash
node tools/scene-maker-cast/tiles.mjs bottom.shorts hair.braids     # the small pictures of what was made again
node --test $(grep -rlE "SceneMaker|scene-maker" --include=*.test.js src server scripts tools)   # near tests, about a minute
node tools/scene-maker-speed/soak.mjs                               # memory over 24 people, two to three minutes
```

The four `head-shape*.test.js` files beside the people's tests are not among these. They take 3 to 4 minutes each and matter when a head or `build.js` changes; run them side by side. Then a short report here, with one picture, before above and now below. Notice lines and new words go in the report; whoever joins the work adds them.

## What is left

From the second tester, 27 December. **Not started, and not looked at again since rounds 3 to 5, which may have changed them:**

1. Her knee-length skirt, sitting, a short man with a tall woman: the hem is ragged over both knees.
2. A heavy man's loose shirt ends in ragged points when somebody sits on his lap.
3. Her blouse with crossed hands: spots of skin through the cuff.
4. A heavy woman in a turtleneck and the mini skirt: the waistband stands off in front with a dark gap. With a T-shirt it doesn't, so look at how a top is drawn in to a band (`gathered` in `wear.js`): the T-shirt is marked as a loose top in its file (`falls`), the turtleneck isn't.

Known and small:

- one white speck of collar at the nape between box braids (B-528);
- thin dark lines along a few folds of skirts and tops; they are gone from long trousers (B-529);
- a tiny nick in a skirt's or dress's hem beside her thumb, and in his long coat's edge beside his left one;
- a 3 mm nick where collar and lapel meet, and a faint step beside the fly (B-515);
- long loose waves end in a dark ragged edge behind the shoulder, by a thin strap;
- seen from below, a tall heavy man's belly shows under the hem;
- a few fingertips show through the sleeve with arms folded;
- what stands under "Still weak" in round 5, and at the end of `clothes-bodies.md` and `clothes-faults.md`.

Never checked by this thread: a real graphics card, the finished game after a build, and the full test suite.

Last code commit: `3fe39d846`.
