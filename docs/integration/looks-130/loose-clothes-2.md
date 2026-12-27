# Looks: the second group of clothes that hang (27 December 2026)

Branch `claude/project-thread-kl3xso`, with `try/editor` `958715398` in it. The first six, and how it all works: [loose-clothes.md](loose-clothes.md).

![Before (top row) and after: standing](loose-clothes-2.webp)

![Before and after: from behind](loose-clothes-2-behind.webp)

![Before and after: sitting](loose-clothes-2-sitting.webp)

![Only the new ones: under jackets, and with skirts](loose-clothes-2-jackets.webp)

## For the owner

His shirt, polo and dress shirt, with and without the tie, and her blouse, pyjama top and slip dress, now fall like cloth too. Those that are tucked in gather softly over the waistband. The owner said yes to the rest being made like the first six (26 December, 23:06).

## What changed

- **The fall:** as for the first six. New in `let_fall`: `held`, the height of the waistband a top is tucked in to. The cloth falls over it, and inside the trousers it lies as close as it did (`into_waistband`), or it would come through them.
- **Tucked in to trousers** (`#tuckIn` in `people.js`, `gathered` and `tuckedAway` in `wear.js`): drawn in to the waistband as in a skirt, and cut off further down, measured from the waistband's own edge there. A tie keeps its shape.
- **His dress shirt's collar** lies as close on the shirt as hers do (`near` in `shirt_collar`). On the looser shirt the dark turned-in side looked out at its points.
- **The slip's straps** have no gap on the collarbone any more.
- **Specks beside a T-shirt's collar** when she sits in a skirt: the skin came through. A top tucked in to a skirt is drawn a little in front of the skin now (`front` in `people.js`).

## Looked at

Before and after: standing from the front and behind, sitting, arms up, thin and heavy builds, each collar up close. Only the new ones: under the leather jacket, his jacket, the waistcoat, the bomber and the blazer, and with a skirt.

## Tests

The people (154, without `head-shape.test.js`, which this doesn't touch), the other Scene Maker (130) and notice (23) tests pass. `lap.test.js` has a new one for tops in a skirt. The full suite and a build were not run.

## Players see

The notice `2026-12-loose-tshirt`, longer by these clothes. It has not reached players yet.

## Weak

- The same as in the first six. From the back, his tucked-in dress shirt gathers in one rather even fold.
- On a heavy man sitting down, the shirt's edge at the waistband is a little uneven, low in his lap.
- From before: with a blazer over a shirt and a skirt below, a few dark specks of a crop top show at the shirt's neck; the cushion shows between her knees under a skirt's hem (B-516); hems are crumpled under a hand.

## Next

Her vest, off-shoulder top, hoodie, skirts, evening dress, jumpsuit, pyjamas, robe and chemise; his jumper, vest, robe and pyjamas. What is cut tight stays tight.
