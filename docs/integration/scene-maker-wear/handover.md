# Things to wear: handover (25 December 2026, 14:50)

> Done since: [README.md](README.md). This is as it was handed over.

Branch `maker/r1-wear`, from `dc8ad7f33`. Unfinished: it works, but several things still look wrong (below), and the little pictures in the Clothes panel are not made.

## The job, as it was given

Things to wear that the scene maker doesn't have, for her and him, in the present day (the game begins in 2016): hats (a beanie, a cap, a wide-brimmed hat, a flat cap or fedora for him), belts, gloves (leather, knitted), scarves (wound, and hanging loose), watches (a leather strap, a metal one), and a few more earrings and necklaces. Everything ordinary and tasteful, worn over ordinary clothes. No swimwear and no underwear: those are another helper's (`swim`).

- Where: `src/SceneMaker/js/people/names.js` (WARDROBE; new kinds `hat`, `belt`, `gloves`, `scarf`, `watch` beside the small ones, each with "none" and off by default, so that nobody already made changes), `extras.js`, `people.js`, `layers.js`, `src/SceneMaker/js/page/tools.js` and `page/stills` (the Clothes panel and its little pictures, made as `tools/scene-maker-clothes/stills.py` does), `tools/scene-maker-clothes`. Shapes made in code are best where that will do: small and quick.
- They follow each face, head size, build and pose: a hat with every hairstyle (hair under it pressed flat or hidden where the hat is, still falling below it; never a hat with hair standing through it), gloves on hands that bend, a watch on the wrist over or under a cuff, a belt at the waist of trousers and dresses, a scarf round the neck under or over the hair and over a jacket. Colours like the other clothes. Check on slim and heavier builds, short and long hair, front, side and back.
- Others are changing the hair, the skin, the faces and the clothes there already are, and add to the hair lists in `names.js`: keep changes there small and in rows of their own. In the report, list every new word he will read.

**Added by the owner, 13:53:** "necklaces like crucifixes would be good too." So, in `necklace`, for both her and him: a small cross on a chain, and a crucifix on a chain (a plain cross with a simple small figure, made respectfully, readable at half length), in gold and silver; plus two or three more ordinary ones (a locket, a string of pearls for her, a heavier chain for him). Pendants hang on the chest or over a top's neckline and don't sink into skin or cloth.

## Rules that hold

- Everybody is plainly a grown-up, 21 or more to look at, and always fully dressed in ordinary clothes when photographed. Nothing nude, suggestive or sexual; stay out of anything in the code that is.
- Saved people open as they were: never rename or remove a key, or change what one means. New things get new keys.
- Build what is asked and nothing on top; no rules or limits that aren't in the report.
- No AI calls. Commit on this branch only; the coordinator joins it. Leave `public/lang`, `notes.js`, `START-HERE.md`, `anybody.js`, `cast.js` and the board to the coordinator.
- Small and quick; no `npm run build` and no full test suite. Near tests: `node --test src/SceneMaker/js/people/*.test.js src/SceneMaker/js/page/*.test.js` (81 passed at the last run).
- Long lines, few comments, plain British English. Look at everything made: front, three-quarter, side and back.
- Finish: commit, a short report (what is new, files and sizes, what is weak, new words) and one sheet of pictures, front and side.

## What is done

- `people/wear.js` (new, no three.js): makes hats, belts, gloves, scarves, watches and the five new necklaces as plain arrays, at rest, from the body as it is now and from what is worn. `made(slot, key, body)`; `skullOf` and `underHat` lay hair flat and mark what is not drawn.
- `people/people.js`: `#small` puts them on, changes them and takes them off (`this.small`); it runs on every change of shape, and on a change of look when something it depends on changed. `#body` is what `wear.js` is told; `#tones` colours them; `#underHat` presses the hair after it is laid (`#drape`); the scarf is one of the things hair is laid over; `#cover` leaves out the skin inside gloves; `#cut` cuts them with a part that is taken off.
- **A belt tucks the top in** (`#tucks`), whatever top it is, or the belt could not be seen. That is a choice of mine and has to be in the report.
- A watch is on the left wrist: below a sleeve that ends just above the wrist, over a cuff that covers it.
- `people/extras.js`: small hoops, pearls and long drops. `earrings()` now gives a list of [shape, "metal" or "pearl"].
- Metal: `look.colours.necklace`, `.earrings` and `.watch2` may be `gold`, `silver` or `#rrggbb`. Left out: gold, and silver for a watch.
- The page: a tab "Hats and accessories" in Clothes, colours for each, "Metal" for jewellery and watches; pressing one with the colour tool gives it a colour (`parts/touch.js`, `page/colours.js`). `move/cover.js` leaves them out when it measures the body.
- Choices marked `late` in `names.js` are not told to an AI in `describe.js` (nothing more is sent than before, with a test for it); if one comes back in an answer it is still taken.

**For the coordinator:** `anybody.js` picks by the length of a list, so the new earrings and necklaces change people made from a name alone. To keep them as they were, its `some` has to leave out rows with `late`: `(W[k] || []).filter((r) => !r.late)`.

New words: Hats and accessories; Hat; Scarf; Gloves; Belt; Watch; Beanie; Cap; Wide-brimmed hat; Flat cap; Fedora; Scarf, wound round; Scarf, hanging loose; Leather gloves; Knitted gloves; Leather belt; Slim belt; Wide belt; Watch, leather strap; Watch, metal strap; Small cross; Crucifix; Locket; String of pearls; Heavier chain; Small hoops; Pearls; Long drops; Metal; Gold; Silver; Hat colour; Scarf colour; Gloves colour; Belt colour; Strap colour.

## What still isn't right (seen in the pictures here)

`hats-first.webp` is from before the last changes to the hats; `rest-now.webp` is as it is now.

1. **A ponytail under a cap** shrinks to a thin cord: `underHat` pulls all of it in to one line. A tail should come out under the edge with its own thickness (move the lock whole, by what its innermost point needs, not each point by its own).
2. **Chains** run too wide over the shoulders and stand off behind (cross, locket and heavier chain, most of all over a tee or a vest): the neck's radius is taken from the cloth of the shoulder. Measure the neck from the skin alone (`necklace`: `nx`, and `k.at` for the back), and let the cloth count only in front. On an open shirt the chain lies on the collar and should go under it. The heavier chain is lumpy and hangs too low.
3. **Wide belt on a dress:** the cloth comes through in one spot beside the loop; put it further out, or press the dress in under it.
4. **A tucked top** hangs in ragged points above her slim belt, and blue shows above the belt behind it: the trousers' own top edge is a little higher than the belt.
5. **Loose scarf:** sharp folds where it turns over the shoulder and a hole there; make the way over the shoulder rounder. Its ends look cut short in the picture: check the fringe.
6. **Wound scarf over a coat** is too wide, as it goes round the collar: it should sit closer.
7. **Leather gloves:** fingertips are faceted, with the nails showing; knitted ones show no knit in black: try a lighter colour.
8. **Hair through hats:** a few strands came through a cap and a wide brim over the ear in the first pictures. `underHat` was changed for it (deeper under the hat) and the hats set 6 mm lower, but only the ponytail and flat cap have been looked at since. The flat cap was made less like a beret.
9. Him, jacket over a tee: pale patches at the jacket's lower edge. Not known whether that was there before.

Not looked at yet: heavier and slim builds, tall and short, other faces, afro, braids, bun, topknot and curls under each hat, backs, sitting and raised arms, gloves on bent hands, a watch over a shirt cuff, a belt with a skirt or under a jacket, and the page itself. `time.mjs` shows no broken numbers, but its times were taken on a crowded machine and say little: measure them again, as `#small` runs on every move of a slider and twice on a change of look.

## Next

Put 1 to 7 right, look at the hats again with every hairstyle, then builds and poses. Then the little pictures: add hat, scarf, gloves, belt, watch and the new jewellery to `KEYS` and `SEE` in `tools/scene-maker-clothes/stills.py` and make them (until then the panel shows a plain icon). Then the sheet and the report.

## Tools here

- `look3.mjs <game folder> spec.json out.png [cell width] [cell height] [columns]`: photographs people. `PLAYWRIGHT` says where playwright is; needs Python with Pillow for `sheet.py`.
- `lite.mjs`: the same, plainer and lighter, and it carries on after a fall.
- `hats.py`, `rest.py`: write `/tmp/hats.json` and `/tmp/rest.json`, the specs of the pictures here.
- `time.mjs spec.json`: makes everything without a browser; times, and broken numbers.
