# Looks: the third group of clothes that hang (27 December 2026)

Branch `claude/project-thread-kl3xso`, with `try/editor` `ed552e2ce` in it. Before: [loose-clothes.md](loose-clothes.md), [loose-clothes-2.md](loose-clothes-2.md).

![Before and after: standing](loose-clothes-3.webp)

![Before and after: sitting](loose-clothes-3-sitting.webp)

![Straight from the front at lap height, before and after, usual and heavy (taken before his hem was let down, see below): his six tops, her vest and off-shoulder top](loose-clothes-3-front.webp)

![His hem as it lies now, usual and heavy; the last two are her T-shirt, which stays as it was](loose-clothes-3-hem.webp)

![Her tops with the skirt, sitting and standing, usual, heavy and thin; the last row with her hands off it](loose-clothes-3-skirt.webp)

![Thin straps now: slip on a thin woman, camisole on a fuller one, chemise on a heavy one](loose-clothes-3-straps.webp)

## For the owner

Her vest, off-shoulder top, hoodie, skirt, chemise and long evening dress, and his jumper and vest, now fall like cloth too. Two things that looked wrong are mended with them: the gap at his waist when he sat in jeans and an untucked top, and her thin straps, which stood off the shoulder in a little flap.

## What changed

- **The fall:** tops with `let_fall`, the skirt, chemise and evening dress with `let_swing` (`wardrobe.py`, `clothes.py`, `swim.py`).
- **The gap at his waist (B-517).** Sitting in trousers and an untucked top, one saw through him between the hem and the trousers. The skin and trousers under a loose top were cut away as if its hem hung down, but on a lap it lies higher. Where the hem lies across the lap they stay drawn now (`#cover` in `people.js`).
- **His bare belly under the hem.** With the hole gone, a strip of skin showed there from in front, on all his loose tops (Claude F). His hem now sinks about 5 cm between his thighs, where it was spanned almost straight across (`DIP` in `figure.js`); hers stays straight. A thin edge of skin can still show at his usual build, from straight in front at lap height.
- **Thin straps** (`liftStraps` in `nape.js`; camisole, slip, chemise). Each point of a strap was lifted off the skin by itself, so on a fuller woman the strap spread to as much as three and a half times its width at the top of the shoulder. Now each stretch of it moves as a whole, and it is measured from the skin's surface, not from the nearest point of the body, which is up to 1.5 cm off on the ridge of the shoulder. The strap keeps its width to within a third on any build. The first time a strapped garment is put on costs about 85 ms once, and each change of build about 12 ms (measured in Node, not in the browser).
- **Folds in a skirt on a lap** had dark slits in them; they are shallower where the cloth turns (`onLap` in `figure.js`).
- **His vest's neckline** is 3 mm narrower, so that it stays on the skin on a thin man.

## Looked at

Before and after: standing from the front and behind, sitting, arms up, thin and heavy builds, straight from the front at lap height. Only the new ones: under jackets, and her tops with skirts, sitting and standing, on usual, heavy and thin builds, with her hands on the skirt and off it. (The first version of the skirt picture showed a tear by her thumb: it was taken with an earlier make of the skirt.) The straps: front, side and back, standing on thin, fuller and heavy builds, and sitting on a thin one.

## Tests

People, other Scene Maker, notice, gradient and catalogue tests, with that test version joined in: 394 pass, none fail; after the mend of his hem the people tests again: 244 pass, three of them new for it. The four `head-shape` files: 25 pass (run just before joining it). New: the straps keep their width on four builds and have no step in them (`nape.test.js`), and a loose top moves as the skirt it goes in to (`lap.test.js`). The full suite and a build were not run.

## Players see

The notice `2026-12-loose-tshirt`, its line now naming these clothes too. It has not reached players yet.

## Weak

- His vest's armhole stands off at the back with his arms up, a little more than before.
- A strap still looks thin for a centimetre in the hollow by the collarbone, where it turns on its edge.
- As before: hems are crumpled under a hand; the hoodie's hood lies outside the long coat; the sarong skirt's edge is uneven by the knot; blue window light on the long dress; the cushion shows between her knees (B-516). The dress's green shows at the armpit of a coat.

## Next

Her jumpsuit, pyjama trousers and robe; his pyjamas and robe. What is cut tight stays tight.
