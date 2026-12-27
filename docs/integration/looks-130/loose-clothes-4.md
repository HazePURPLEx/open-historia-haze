# Looks: the last group of clothes that hang (27 December 2026)

Branch `claude/project-thread-kl3xso`. Before: [the first six](loose-clothes.md), [the second group](loose-clothes-2.md), [the third](loose-clothes-3.md).

![Before (top row) and after: standing](loose-clothes-4.webp)

![Before and after: sitting](loose-clothes-4-sitting.webp)

![Only the new ones, straight from the front at lap height, usual and heavy](loose-clothes-4-front.webp)

## For the owner

Her jumpsuit, pyjama trousers and robe, and his pyjamas and robe, now fall like cloth too. That was the last group: 26 clothes hang now, besides her T-shirt. The legs of her jumpsuit also no longer tear open when she sits.

## What changed

- **Trouser legs:** `let_hang` in `wardrobe.py`, for the pyjamas and the jumpsuit's legs. They fall from the seat, with about a tenth more cloth round them.
- **The robes** (`robe_falls` in `swim.py`): the chest falls to the belt, and from the belt down the skirt swings. His is kept smooth in front, where one side lies over the other: over a big belly the folds there grew deep and opened. The belt's ends hang in front of the folds.
- **Her jumpsuit, sitting.** Its legs were laid over the lap as if they were the front of a top, and tore open along the shins. It is treated as trousers now (`lap` in `people.js`). It has 14,900 triangles, 2,000 more than the first version made for this group.
- **Thin dark scratches in folded cloth.** Where cloth bends sharply, a sliver of it can end up turned round, and was drawn as its dark inside. The rule loose tops and skirts already had for that now holds for all cloth (`outer` in `materials.js`).

## Looked at

Before and after: standing and sitting. Only the new ones: standing, a heavy build from the front and a thin one from behind (both robes were remade after that, and looked at again on usual and heavy builds, his from one side too); the robes with arms up, before they were remade; straight from the front at lap height, usual and heavy. The robes were always worn closed, over pyjamas and a top. For the rule about slivers: a blazer, a leather jacket, a long coat, a shirt's collar, a hood and the off-shoulder top, standing, from in front.

## Tests

People, other Scene Maker, notice, gradient and catalogue tests, with `try/editor` `ac6175960` joined in: 434 pass, none fail. There is no test of its own for the jumpsuit's legs or the slivers: they show only in a drawn picture. The full suite and a build were not run.

## Players see

The notice `2026-12-loose-tshirt`, its line now naming the jumpsuit, pyjamas and robes. It has not reached players yet.

## Weak

- Sitting in the robe, a heavy man shows a small corner of his T-shirt between the thighs, under the robe's hem.
- His robe's hem lies nearly straight over his thighs, with the robe's back to be seen under it from straight in front, as before.
- The robes' belt stands off a little at the hips, as before.
- Not mended, for the board: on a heavy man sitting in a loose top, a little skin comes through the hem beside his thumb; and patches of cushion show through the back of a skirt between her knees (B-516). Neither was a quick one.

## What still isn't loose, and why

- **Cut close on purpose:** jeans, trousers, chinos, joggers, shorts, leggings; the turtlenecks; her crop top, cocktail dress, pencil skirt and miniskirt.
- **Stiff, made to keep their shape:** blazer, suit jacket, waistcoat, bomber, leather jackets, long coats.
- **Worn on the skin:** underwear and swimwear, his swim shorts and rash vest among them.
- **Her sarong skirt:** tied at the hip, with folds of its own made for the knot. It could be made to hang, but its edge by the knot would need its own work first.
