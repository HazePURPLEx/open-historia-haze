# Hair and clothes, round 4: braids, front locks, dark slivers, a hem under her hands

On `claude/project-thread-kl3xso`, with `087844609` taken in. Mends only. Before above, now below: `round-4.webp`.

## What was wrong, and what is mended

- **Box braids (B-528).** The white specks at the nape were a small part of it. The braids lay on her shoulders as a flat shelf, and in front all of them hung in one place and squashed into a ribbon. Now each is settled where it grows, to hang before the shoulder or behind it, and has a lane of its own from the neck down (`sides`, `lanes` in `tools/scene-maker-hair/cuts.py`). It is the same style, but it hangs fuller. One small speck of a white collar is left at the nape.
- **Half-up hair, long loose waves, plain waves.** The front locks broke off raggedly at the collarbone. Which lock lies on top changed there from its layer to how far forward it hangs, and in front they all hang equally far. Now they keep their layers down to the ends (`layered` in `lying`, `fan` and `deep` in `drop`). Half-up hair lost its two short wisps, which ended in the middle of the front locks.
- **Dark slivers (B-529).** Not only in the lighter clothes: along the edge of a fold, a hair of cloth that is just past the eye was painted as its dark inside. Trousers and tops now allow for that; skirts and coats much less, as one sees their real inside and it got light streaks (`outer` in `materials.js`).
- **Underwear through the lighter shorts.** Its triangles are bigger there and came through the cloth. One needs two corners in sight to be drawn now, and corners under cloth are drawn in (`#cover` in `people.js`, only with `light`).
- **Hem of a dress or skirt under her own hands.** Each finger pressed down a patch too small. The cloth on top of the lap goes down with them over 9 cm instead of 5, and sags less between the knees (`press.js`, in both the card's sum and the plain one).

## Checked

Near tests: 459 of 459, and a new one for the braids, which hung 21 mm wide in front before and 51 mm now. Soak test: nothing grew after 10 people, clean over 24. The small pictures of the four hairstyles are drawn anew. Not run: the full suite, Firefox. Seen only without a real graphics card.

## Still weak

- The sofa shows as dark holes inside a pencil skirt and inside his shorts. The cloth hangs a little into the seat. Letting the cushion give way further only shows what is under it (tried, taken back): the cloth has to lie flat on the seat. Next.
- Shorts tear at the fold with a knee up on the sofa. Next.
- Skirts still have a thin dark line along a few folds, and one tiny nick at the hem beside her thumb.
- In the lighter version ankles look a little knobbly: that is the body, not clothes.

## Lines for the update notice

- Box braids hang as separate braids, in front of the shoulders and behind them.
- Half-up hair and long waves fall smoothly over the collarbone.
- No more thin dark lines along the folds of trousers and tops.

No new strings.
