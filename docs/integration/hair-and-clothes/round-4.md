# Hair and clothes, round 4: braids, front locks, dark slivers, hems, cloth on the seat

On `claude/project-thread-kl3xso`, with `0e187c383` taken in. Mends only. Before above, now below: `round-4.webp`.

## What was wrong, and what is mended

- **Box braids (B-528).** The white specks at the nape were a small part of it. The braids lay on her shoulders as a flat shelf, and in front all of them hung in one place and squashed into a ribbon. Now each is settled where it grows, to hang before the shoulder or behind it, and has a lane of its own from the neck down (`sides`, `lanes` in `tools/scene-maker-hair/cuts.py`). It is the same style, but it hangs fuller. One small speck of a white collar is left at the nape.
- **Half-up hair, long loose waves, plain waves.** The front locks broke off raggedly at the collarbone. Which lock lies on top changed there from its layer to how far forward it hangs, and in front they all hang equally far. Now they keep their layers down to the ends (`layered` in `lying`, `fan` and `deep` in `drop`). Half-up hair lost its two short wisps, which ended in the middle of the front locks.
- **One dark band in the front braids, between collarbone and chest.** The shape was right, the shine was not: braids were lit as if their strands ran straight down, so all of them shone from one height on. The strands of a plait now lie at a slant, left and right, as they do in the picture of it (`hairT` in `materials.js`, only where a plait is drawn).
- **Dark slivers (B-529).** Along the edge of a fold, a hair of cloth that is just past the eye was painted as its dark inside. The legs of long trousers now allow for that, from a hand above the hem up (`folds`). Nowhere else: a first try did it for tops, shorts and skirts too, and put dark patches on real insides seen at a flat angle. Looked at again on a skirt, a pencil skirt, shorts, a coat and wide cuffs: clean.
- **The sofa seen inside a pencil skirt and his shorts.** The cloth under the thighs hung into the seat. While somebody sits it is held up to just under the thighs (`onSeat` in `press.js`, in both the card's sum and the plain one, with a test).
- **Underwear through the lighter shorts.** Its triangles are bigger there and came through the cloth. One needs two corners in sight to be drawn now, and corners under cloth are drawn in (`#cover` in `people.js`, only with `light`).
- **Hem of a dress or skirt under her own hands.** Each finger pressed down a patch too small. The cloth on top of the lap goes down with them over 9 cm instead of 5, and sags less between the knees (`press.js`, in both the card's sum and the plain one).

## Checked

Near tests: all 470. New ones for the braids, which hung 21 mm wide in front before and 51 mm now, and for cloth on the seat. Soak test: nothing grew after 10 people. The small pictures of the four hairstyles are drawn anew. Not run: the full suite, Firefox. Seen only without a real graphics card.

## Still weak

- Shorts tear at the fold with a knee up on the sofa. Next.
- Skirts and tops still have a thin dark line along a few folds, and there is one tiny nick in a skirt's hem beside her thumb.
- In the lighter version ankles look a little knobbly: that is the body, not clothes.

**Added when joined (Claude E):** with legs crossed, or lying on one's side, the cloth was held up at the middle between both thighs, which is inside the lower leg: a slit in the jeans, a tear in the skirt. Now the lower thigh counts (`onSeat` in `press.js`, with a test). Looked at: jeans and a skirt, legs crossed, on one side and on the back.

## Lines for the update notice

- Box braids hang as separate braids, in front of the shoulders and behind them.
- Half-up hair and long waves fall smoothly over the collarbone.
- No more thin dark lines along the folds of long trousers.
- When somebody sits, the sofa no longer shows inside a skirt or shorts.

No new strings.
