# Clothes from found models, fitted to our body

Branches `worlds/clothes` (the first set), `worlds/clothes-rogue` (from it, the second) and `worlds/clothes-moonlit` (from that, the third), from `try/editor`. How it is done: `tools/scene-maker-clothes/found/README.md`. These clothes are for adults only, every one of them.

| Set | State |
| --- | --- |
| Crimson Eclipse (red top `flaretop`, jeans `flarejeans`) | finished, in a pull request into `try/editor` |
| Shadow Rogue (corset with gloves `roguetop`, belt and briefs `roguebelt`, hooded cape `roguehood`, stockings with boots `rogueboots`) | finished, in a pull request of its own |
| Moonlit Ribbon Couture (white top with ribbon `ribbontop`, pleated skirt `ribbonskirt`) | finished, in a pull request of its own |
| Denim set (jacket `denimjacket`, pleated skirt `denimskirt`) | finished, in a pull request of its own |
| Cobalt Siren (blue swimsuit `sirensuit`) | finished, in a pull request of its own |
| Evening dress (black, with silver chains, `chaindress`) | finished, in a pull request of its own |
| Riding leathers over jeans (`ridingleathers`) | finished, in a pull request of its own |
| Gothic Chainmail | needs the model with its colours |

New in the Editor's files, each switched on by a word in the garment's own file (`meta`), so that nothing else changes:
- `colours`: it brings its own colour picture.
- `belted`: trousers that keep their belt. `uneven`: a top whose hem lets the waist of the trousers be seen. In both cases the top goes out over the trousers (`overBelt`).
- `wide`: wide sleeves close in evenly before they go into a coat's (`intoCuff`).
- `lined`: the lining is pressed in and left out with the cloth before it.
- In `names.js`, `painted`: chosen by hand only. No name, no AI and no portrait of somebody else puts it on anybody, so it never lands on somebody whose age isn't certain. Every one of these garments must have it. The owner said yes to this rule on 29 December 2026, for all of these outfits. The colour and pattern choosers don't show for it.
- `hood`: a cape with its hood up. Hair is kept inside it (`underHood`, `wear.js`), no hat is drawn under it, and nothing worn beneath is pressed in: the cape is made to hang clear of that. It is thick and has a stiff clasp, so what lies near each other in it goes the same way on every body (`Tie.even`, `figure.js`); point by point it crumpled.
- `leg`: shoes with a long leg that isn't always over the trousers: narrow trousers go in, wide ones hang over, and then only the foot of the boot is drawn. Under a skirt or a dress that covers the band at their top the stockings lie close to the leg and end a little above its hem, or along it where it is narrow (`#overStockings` in people.js, `closer` in layers.js): their tops came through the cloth.
- `bends`: shoes with a heel that bend at the ball. Its joint goes down with the raised foot (`figure.js`), so the toes stay flat on the floor as the heel comes up. The game's own heels are stiff and stay as they were.
- Walking in a shoe with a heel (`rig.js`, `leg`): it lands on the heel by the same lines as a flat one, and a raised foot goes up on its ball no further than a foot can. (For a while the hips were lowered for it, `lands`; since the walk was mended on 29 December 2026 that did nothing any more and is gone.)
- `capped`: a wide sleeve that ends just below the shoulder. The skin of the arm goes on up into it. Under a cape with a hood it lies closer round the arm (`weighed`, `layers.js`), or it came out through the cape's edge.
- `lap`: how many metres further off the legs the front of a skirt lies when somebody sits (8.5 mm for the pleated one), with its pleats side by side.
- `part`: a wide skirt hangs from the waist. Standing and walking, its hem goes only that much of the way with the thighs (.65), and all the way as somebody sits (`hanging`, `layers.js`). Before, the hem jumped up over the leg in front and hung in points beside it.
- `shorts`: [red, green, blue, how high up on the thigh they end]: a short skirt with shorts sewn in. What is worn beneath and the thigh above that line are drawn in that dark cloth (`materials.js`, set in `#cover`). Without them one saw the underwear from in front when she sat. The game's own mini skirt still shows a sliver.
- `lined` tops keep the neckline they were made with: the pressing of necklines to the skin (`layDown`) tore it. They are cut 18 mm below a skirt's waistband.
- Our bodies have no skin where the underwear always is. A garment smaller than that gets a plain lining there in its own cloth (`lining`, `found/make.py`): the black panel between the cups, the band across the back and the wider briefs of Shadow Rogue are that, not the model's.

The boots' feet are not the model's: its foot is short, blunt and stands on a very high heel. Ours is longer, with an arch and a slim toe, on a heel of about 7 cm.

Still weak for Shadow Rogue:
- a hoodie's own hood shows a little beside the neck under the cape;
- not seen on a real graphics card, in the built game, or with other people's hands on it.

Moonlit's skirt is made anew as one sheet with pleats, with a nearly level hem: the model's was 7 cm longer on one side, of double cloth, and tore through itself on a chair. Two black blots in the model's picture beside the ribbon are painted over with its own tweed.

Still weak for Moonlit Ribbon Couture:
- on a much fuller bust the ribbon is a little crumpled;
- under the leather jacket a little white shows through the ribbon at its knot;
- a hand can go into the side of the skirt for a moment in the walk;
- not seen on a real graphics card, in the built game, or with other people's hands on it.

The denim set (`denimjacket`, slot over; `denimskirt`), `denim_1` to `denim_7` in `found/`:
- The model's shirt with its print is left out: the jacket goes over the Editor's own tops. Its skirt is made like Moonlit's, as one sheet with shorts sewn in, longer than the model's, so that she can sit down in it, and its hem goes .85 of the way with the thighs (`part`): it hangs closer to them.
- The jacket is a sheet too: the model's outer side, and a plain lining 3 mm behind it.
- A found jacket that stands open (`lined`, slot over) is gone by as one calm surface (`calmed`, `layers.js`): with every seam and button pressed through, the shirt under it tore. What faces across the shirt, as the front edge does, pushes nothing.
- Its sleeves end below the elbow: a long sleeve under it is left out from a little way inside the cuff, and the arm below is her own (`belowCuff`, `layers.js`).
- There is room for one collar: a shirt's own is pressed flat on the neck and shoulders under it, and stays as it is in the open front (`#underCollar`, `people.js`).
- `folded` in `make.py`: a collar turned over on itself goes with the skin straight below both its sides. Before, its edge sank into the back on a body of another shape.
- Under any jacket, the neckline of a top that goes into a skirt was ragged; it is held as it is without the jacket.

Still weak for the denim set:
- on a very short or tall woman the front edge of the jacket is a little wavy;
- on a weak computer a small dark fleck shows at a breast pocket;
- not seen on a real graphics card, in the built game, or with other people's hands on it.

The blue swimsuit (`sirensuit`, slot under), `siren_1` to `siren_4` in `found/`:
- The model is only a front, with a knot behind the neck and bows at the sides; no lettering was found on its plate. The back, the band behind, and the smooth cloth between the cups and beside the front are ours, in its own blue: our bodies have no skin there. So it covers more than the model does.
- `pieces`: the bows and the plate each hang from one place and are shown or left out whole under other clothes (`wholePieces`, `layers.js`). They came through dresses and jeans.
- Sewn-in shorts of a skirt (`shorts`) darken what is worn beneath only up to 1.04 m, not 1.10 m: a swimsuit was black above the waistband.

Still weak for the swimsuit:
- sitting, the bows stand off the hips a little;
- not seen on a real graphics card, in the built game, or with other people's hands on it.

Still weak or not looked at for Crimson Eclipse:
- not seen on a real graphics card or in the built game;
- with other people's hands on it, in dances and close poses.

How somebody walks (`src/Game/Space/arms/gait.js`) is the main team's. Still odd there: in flat shoes the back foot tips up to 113 degrees for a moment as it leaves the ground (seen in trainers with leggings). What the clothes did to it is mended: the back of the flares hangs instead of swinging out stiffly with the shin.

To go on from here: run the five `crimson_` steps, or copy them with new numbers for the next set. Look at every set standing (four builds), sitting, arms up, walking from three sides, and with other garments under and over it.

The evening dress (`chaindress`, slot onepiece), `evening_1` to `evening_3` in `found/`:
- The model is a top and a skirt. Here they are one garment: the top's chains hang down over the skirt, and the Editor cuts off a top at a skirt's waistband.
- Changed from the model: its back ended at the waist and goes up to just over where a bra lies, because our bodies have no skin there; its two straps ended in the air and are one ribbon round the back of the neck; the skirt is a little longer for its width.
- `shorts` counts for a dress too now, not only for a skirt (`#cover`, `people.js`).
- `make.py`: `sink` may be a function (the inner side of the cloth lies 6.5 mm deeper, but not the strands), and `stands` says how far off her the cloth stands before its inner side is kept away from the edges too.
- The licence is what the owner saw where it was picked (CC0); we have no picture as proof.

Still weak for the evening dress:
- on a very stout body a few strands under the bust lie half in the cloth; sitting, the strands on the thighs lie stiff;
- not seen on a real graphics card, in the built game, or with other people's hands on it.

The riding leathers (`ridingleathers`, slot bottom), `leathers_1` and `leathers_2` in `found/`:
- The model is only the leathers, open at the front, the back and along the inside of the legs. The jeans in the openings are ours: the shape of the game's leggings, cut to what can be seen, with a cloth picture made in the script (weave, fly, pockets, yoke, seams with thread, rubbed pale in places); on it the Editor uses its own denim weave (`isTrim`). All of it is one garment.
- New words in a garment's `meta`: `guards` (trousers that never go into boots, whatever the boots are: they hang over them) and `straps` (how far down from the belt a top goes out over it; .20 without the word). New in its data: `part` 1 is a second, dull cloth (`dull` in `make.py`; `isTrim` in `materials.js`).
- `make.py`: `flared` may be a height, below which the leg goes as it does at that height (the hem no longer follows the foot), and `swing` says how much the back of a flare follows the thigh. With .24, as in the flared jeans, the back of this hem went through the ankle when somebody sat; it has .06.
- The licence is what the owner saw where it was picked (CC0); we have no picture as proof.

Not looked at for the riding leathers: a real graphics card, the built game, other people's hands on them.

## All clothes gone over, 30 December 2026

Sixty outfits, hers and his, on five adult builds each, standing, walking and sitting. Branch `worlds/clothes-refined`, on top of the leathers. What was wrong and how it was mended:
- Hems of tops and short jackets were drawn down to a point by the leg in front: they go a quarter of the way with it now, and all the way when somebody sits (`HEM`, `#part`, `#hangs` in `people.js`; `hanging` with `whole`, `layers.js`).
- Knees, calves and boots came through skirts and dresses in a step: below a hem that ends under the hands, the cloth is drawn up to 7.5 cm nearer than it lies (`low`, `setLook`).
- A thigh came up through the hem that lies on it: seated, legs are drawn 3 cm further off from that hem up (`skirted`; never the arms).
- A coat shut to the chin (`#shut`): what is worn under it is left out between the waist and its collar. In the slit of a long coat the legs are drawn.
- Rags under a dressing gown on a seat: its back is left out a little further to the sides.
- Narrow skirts showed the belly and thighs under them in light and shade: a skirt's normals are evened out (`Tie.calm`, `#turned`).
- Satin and crepe looked like latex: duller, more fuzz at the edge, and satin's shine has the cloth's own colour (`silk`, `materials.js`). Garments with their own colours are as they were.

Second part, branch `worlds/clothes-refined-2` (begun): leather jackets are duller, with broad soft creases as well as grain (`worn`, `materials.js`); the top of an ankle boot no longer comes through a narrow trouser leg (`straps` and `thin` of shoes in `#cover`). Both looked at from the front and back only; no tests run on it yet, no notice written.

Still to do, worst first:
- The long brown coat opens as a square hole between the legs: its front should overlap further down, or show what is worn under it. Its bag sinks into the coat at the hip.
- A bra worn with nothing over it: one looks through her in a gap along its lower edge (the skin hidden under it reaches below its hem, `#cover`), and one strap ends short of the band behind.
- Sleeveless tops have ragged edges at the arm.
- The front hem of a shirt is a hard straight step.
- Flared jeans stick out a little over the top of long boots; the denim skirt's waistband stands off a slim waist.
- Seated: the skirt over Shadow Rogue's boots is dark and torn over the knees (tall), a dress is uneven between the thighs (short), a jagged waist seam on the slip dress (short, full), white slivers of lining at the side of tops and under the mini skirt.
- The camisole over belted briefs flares on full hips, a T-shirt over them bulges.
- The lapel of the leather jacket has a jagged edge on a tall, full build.
- Not yet photographed: underwear, swimwear, sarong, nightwear, belts, scarves. Then loading times (the evening dress has the biggest picture, 1.6 MB).
