# Clothes from found models, fitted to our body

Branches `worlds/clothes` (the first set) and `worlds/clothes-rogue` (from it, the second), from `try/editor`. How it is done: `tools/scene-maker-clothes/found/README.md`. These clothes are for adults only, every one of them.

| Set | State |
| --- | --- |
| Crimson Eclipse (red top `flaretop`, jeans `flarejeans`) | finished, in a pull request into `try/editor` |
| Shadow Rogue (corset with gloves `roguetop`, belt and briefs `roguebelt`, hooded cape `roguehood`, stockings with boots `rogueboots`) | finished, in a pull request of its own |
| Moonlit Ribbon Couture, denim jacket and skirt, Cobalt Siren | agreed to be done the same way, in this order; not begun; any lettering comes off |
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
- Our bodies have no skin where the underwear always is. A garment smaller than that gets a plain lining there in its own cloth (`lining`, `found/make.py`): the black panel between the cups, the band across the back and the wider briefs of Shadow Rogue are that, not the model's.

The boots' feet are not the model's: its foot is short, blunt and stands on a very high heel. Ours is longer, with an arch and a slim toe, on a heel of about 7 cm.

Still weak for Shadow Rogue:
- a hoodie's own hood shows a little beside the neck under the cape;
- not seen on a real graphics card, in the built game, or with other people's hands on it.

Still weak or not looked at for Crimson Eclipse:
- not seen on a real graphics card or in the built game;
- with other people's hands on it, in dances and close poses.

How somebody walks (`src/Game/Space/arms/gait.js`) is the main team's. Still odd there: in flat shoes the back foot tips up to 113 degrees for a moment as it leaves the ground (seen in trainers with leggings). What the clothes did to it is mended: the back of the flares hangs instead of swinging out stiffly with the shin.

To go on from here: run the five `crimson_` steps, or copy them with new numbers for the next set. Look at every set standing (four builds), sitting, arms up, walking from three sides, and with other garments under and over it.
