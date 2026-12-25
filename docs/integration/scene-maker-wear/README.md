# Hats, scarves, gloves, belts, watches and jewellery in the scene maker

His word, 25 December 13:53 and 14:33. Begun by a helper of Claude A, put right and finished by Claude C. Branch `maker/r1-wear`.

**He sees**: Clothes has a tab "Hats and accessories", and more under "Glasses and jewellery". Every one has a little picture. All are off till he puts one on, so nobody already made changes.

- Hats: beanie and cap for both, a wide-brimmed one for her, a flat cap and a fedora for him.
- A scarf, wound round or hanging loose. Leather and knitted gloves. Leather, slim and (hers) wide belts. A watch on a leather or a metal strap.
- Necklaces: a small cross, a crucifix, a locket, pearls (hers), a heavier chain (his). Small hoops, pearls and long drops for the ears.
- Colours for each; gold, silver or a colour for metal.

![Front and side](front-and-side.webp)

![In the game](panel.webp)

## Put right since the handover

- A ponytail comes out from under a hat as thick as it is. Every hairstyle was looked at under a hat.
- Belts run true round the waist. What is worn is drawn in under them: a top in to trousers or a skirt, a dress or a skirt round itself. No torn edges, and no cloth through a wide belt. No buckle comes through a coat that is done up.
- Chains lie on the neck and go under a shirt's collar. In a shirt done up to the top a necklace is inside, and not seen.
- The wound scarf sits close over a coat; the loose one goes round the shoulder without a fold or a hole.
- Gloves: no nails, and three seams on the back of a leather one.
- A slider moves as quickly as before with one thing on (30 to 80 ms a step here), and in 140 to 190 ms with all of them on. It was over a second.

## To know

- **With a belt on, any top is tucked in,** or the belt could not be seen.
- **Nothing more goes to an AI.** What is marked `late` in `names.js` is not told to it, with a test.
- **For whoever joins it:** `anybody.js` has to leave out rows marked `late` (`(W[k] || []).filter((r) => !r.late)`), or people made from a name alone change. The little pictures are sheets of their own (`things-her.webp`, `things-him.webp`, 54 KB), so they don't meet the clothes' sheets. `people.js` is changed in `#tuckIn`, `#small`, `#cover` and `#underHat`. The notice, the catalogue and START-HERE are left to Claude A.
- The files: `people/wear.js`, all made in code, no models to fetch.

New words: Hats and accessories; Hat; Scarf; Gloves; Belt; Watch; Beanie; Cap; Wide-brimmed hat; Flat cap; Fedora; Scarf, wound round; Scarf, hanging loose; Leather gloves; Knitted gloves; Leather belt; Slim belt; Wide belt; Watch, leather strap; Watch, metal strap; Small cross; Crucifix; Locket; String of pearls; Heavier chain; Small hoops; Pearls; Long drops; Metal; Gold; Silver; Hat colour; Scarf colour; Gloves colour; Belt colour; Strap colour.

## Tried

Near tests: 81 pass. Pictures of each, front, side and back; heavy, slim, tall and short; arms up, bending, sitting, a closed hand; with skirts, dresses, jackets and coats. In the built game, on his own figure from the You screen. **Not tried:** his save, his real AI, the new faces and hair being made on the other branches.

## Weak

- Under a hat an afro shows less hair over the ear than it would.
- A belt stands off a heavy waist at the sides, because his jeans do.
- Sitting, his belt is mostly hidden in his lap.
