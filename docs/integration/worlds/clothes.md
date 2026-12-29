# Clothes from found models, fitted to our body

Branches `worlds/clothes` (the first set), `worlds/clothes-rogue` (from it, the second) and `worlds/clothes-moonlit` (from that, the third), from `try/editor`. How it is done: `tools/scene-maker-clothes/found/README.md`. These clothes are for adults only, every one of them.

| Set | State |
| --- | --- |
| Crimson Eclipse (red top `flaretop`, jeans `flarejeans`) | finished, in a pull request into `try/editor` |
| Shadow Rogue (corset with gloves `roguetop`, belt and briefs `roguebelt`, hooded cape `roguehood`, stockings with boots `rogueboots`) | finished, in a pull request of its own |
| Moonlit Ribbon Couture (white top with ribbon `ribbontop`, pleated skirt `ribbonskirt`) | finished, in a pull request of its own |
| Denim jacket and skirt, Cobalt Siren | agreed to be done the same way, in this order; not begun; any lettering comes off |
| Gothic Chainmail | needs the model with its colours |

New in the Editor's files, each switched on by a word in the garment's own file (`meta`), so that nothing else changes:
- `colours`: it brings its own colour picture.
- `belted`: trousers that keep their belt. `uneven`: a top whose hem lets the waist of the trousers be seen. In both cases the top goes out over the trousers (`overBelt`).
- `wide`: wide sleeves close in evenly before they go into a coat's (`intoCuff`).
- `lined`: the lining is pressed in and left out with the cloth before it.
- In `names.js`, `painted`: chosen by hand only. No name, no AI and no portrait of somebody else puts it on anybody, so it never lands on somebody whose age isn't certain. Every one of these garments must have it. The owner said yes to this rule on 29 December 2026, for all of these outfits. The colour and pattern choosers don't show for it.
- `hood`: a cape with its hood up. Hair is kept inside it (`underHood`, `wear.js`), no hat is drawn under it, and nothing worn beneath is pressed in: the cape is made to hang clear of that. It is thick and has a stiff clasp, so what lies near each other in it goes the same way on every body (`Tie.even`, `figure.js`); point by point it crumpled.
- `leg`: shoes with a long leg that isn't always over the trousers: narrow trousers go in, wide ones hang over, and then only the foot of the boot is drawn.
- `bends`: shoes with a heel that bend at the ball. Its joint goes down with the raised foot (`figure.js`), so the toes stay flat on the floor as the heel comes up. The game's own heels are stiff and stay as they were.
- Walking in a shoe with a heel (`rig.js`, `leg`): it lands on the heel by the same lines as a flat one, and a raised foot goes up on its ball no further than a foot can. (For a while the hips were lowered for it, `lands`; since the walk was mended on 29 December 2026 that did nothing any more and is gone.)
- `capped`: a wide sleeve that ends just below the shoulder. The skin of the arm goes on up into it. Under a cape with a hood it lies closer round the arm (`weighed`, `layers.js`), or it came out through the cape's edge.
- `lap`: how many metres further off the legs the front of a skirt lies when somebody sits (8.5 mm for the pleated one), with its pleats side by side.
- `part`: a wide skirt hangs from the waist. Standing and walking, its hem goes only that much of the way with the thighs (.45), and all the way as somebody sits (`hanging`, `layers.js`). Before, the hem jumped up over the leg in front and hung in points beside it.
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

The denim set (branch `worlds/clothes-denim`), under way, 29 December 2026, 18:33:
- the jacket is told apart from the printed shirt, fitted, and made into `her.denimjacket` (`denim_1` to `denim_5` in `found/`); not yet tried on in the page, not in `names.js`, no notice;
- the shirt with its print is left out: the jacket goes over the Editor's own T-shirt;
- the skirt isn't begun. It is made like Moonlit's, as one sheet (`ribbon_5_sheet.py`), under a key with "skirt" in it.

Still weak or not looked at for Crimson Eclipse:
- not seen on a real graphics card or in the built game;
- with other people's hands on it, in dances and close poses.

How somebody walks (`src/Game/Space/arms/gait.js`) is the main team's. Still odd there: in flat shoes the back foot tips up to 113 degrees for a moment as it leaves the ground (seen in trainers with leggings). What the clothes did to it is mended: the back of the flares hangs instead of swinging out stiffly with the shin.

To go on from here: run the five `crimson_` steps, or copy them with new numbers for the next set. Look at every set standing (four builds), sitting, arms up, walking from three sides, and with other garments under and over it.
