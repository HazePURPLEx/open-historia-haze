# Looks: the first six other clothes that hang (26 December 2026)

Branch `claude/project-thread-kl3xso`, built on `try/editor` `427e0ae7d`. Her T-shirt came first: [loose-tee.md](loose-tee.md).

![Before (top row) and after: standing](loose-clothes.webp)

![Before and after: sitting](loose-clothes-sitting.webp)

![Before and after: under a jacket](loose-clothes-jackets.webp)

## For the owner

Her shirt, jumper, camisole and dress, and his T-shirt and hoodie, now fall like cloth, as her T-shirt does. Sitting down, the tops lie across the lap, on him too. Under a jacket they stay neat. The owner said yes to these six (26 December, 23:06), and to making the rest the same way.

## What changed

- **The fall:** `let_fall` (tops) and `let_swing` (the skirt of a dress) in `wardrobe.py`. Each garment says how much more cloth it has, how stiff it is and where the fall begins; a knitted band or cuff holds the cloth in. `flat` keeps the cloth smooth under his pocket.
- **The hem at the front goes with the thighs** (`follow(hangs=True)` in `bones.py`), for whatever has `falls=1`.
- **The lap works for him:** it was made for her build. It now takes the angle of the thigh from the length of the shin (`seatOf` in `figure.js`), never lies lower than the legs, and hangs a knitted band as one line.
- **Under a jacket** (`easeOut`, `movesWith` in `layers.js`): loose cloth stands further out than the old did, and came through the jacket at the hem. It now goes in with the jacket, level, less and less below its hem, and moves with the bones the jacket has. This is worked out once for each pair of garments.
- **On a lap under a jacket** (`laidWith`): the top goes where the jacket goes, all its layers alike, so a knitted band and the cloth over it stay together.
- **The dress's hem over the knees** (`pleat` in `Tie.onLap`): a deep pleat's two sides lay in one place, and looked torn there. They are laid out beside each other now. Skirts without deep pleats are as they were.
- **Tucked in to a skirt** (`#tuckIn`, `#waist` in `people.js`): a loose top was cut off at the skirt's waistband and stood out round it, and once she sat one looked in through the gap. It is drawn in to the waistband now, as under a belt (`gathered`), and goes on down inside it.
- **Thin straps** (`strapsUp` in `nape.js`) went into the skin on top of the shoulder. They lie on it now.
- **Small:** the strip inside a hem no longer comes through where the hem curves (`garment.py`); her camisole's straps lie on her back; `look.mjs` can photograph two people together (`with`).

| Garment | Before, KB (shape and cloth) | Now |
|---|---|---|
| Her shirt | 123 + 39 | 122 + 44 |
| Her jumper | 109 + 48 | 108 + 65 |
| Her camisole | 85 + 6 | 92 + 8 |
| Her dress | 135 + 34 | 134 + 44 |
| His T-shirt | 114 + 28 | 113 + 34 |
| His hoodie | 132 + 45 | 138 + 53 |

About 60 KB more in all. The AI gets nothing more than before.

## Looked at

Before and after, side by side: standing from the front and behind, on the sofa, arms up, on thin and heavy builds, and under the leather jacket, blazer, bomber and long coat. Also, only the new ones: hands on hips, arms folded, and a hug with somebody.

## Tests

The people (120), move and page (115) and notice (23) tests all pass, and the game builds. `layers.test.js` has a new one for tops under a jacket. The full suite was not run.

## Players see

The notice of her T-shirt, `2026-12-loose-tshirt`, now tells of all of them; it has not reached players yet.

## Weak

- The folds go with the body. They don't fall anew when somebody moves.
- The front has fewer folds than the back.
- From before, and not changed: a small slit at the front of his hood's edge, a little of what is worn beneath her dress beside its neckline, a few fingertips through a sleeve with the arms folded.
- Under a jacket a top is held in, so it doesn't lie across the lap there.
- A bit of the dress looks out at the armpit of the long coat, as before. With her hands laid right on the dress's hem, the edge is still crumpled under the fingers, and two fingertips go in under it (what is left of B-206: how cloth gives way under a hand, `move/press.js`, not how the dress is made).
- **The glasses' dark lens**, asked about on the way, is no fault: seen from the side the far lens reaches past the cheek, and the night outside shows through it.
- **The slip's straps** still have one thin gap on the collarbone. It is made anew with the second group.
- Not looked at: a real graphics card, and the thinned version for small devices.

## Next

His shirt, polo and dress shirt, her blouse and pyjama top; then the rest. When the neck work (`heads/neck-join`) is joined, these six need another look with an arm lifted, since it changes how necklines lie.
