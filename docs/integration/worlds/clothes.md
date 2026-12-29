# Clothes from found models, fitted to our body

Branch `worlds/clothes`, from `try/editor`. How it is done: `tools/scene-maker-clothes/found/README.md`. These clothes are for adults only, every one of them.

| Set | State |
| --- | --- |
| Crimson Eclipse (red top `flaretop`, jeans `flarejeans`) | finished, in a pull request into `try/editor` |
| Shadow Rogue, Moonlit Ribbon Couture, denim jacket and skirt, Cobalt Siren | agreed to be done the same way, in this order; not begun; any lettering comes off |
| Gothic Chainmail | needs the model with its colours |

New in the Editor's files, each switched on by a word in the garment's own file (`meta`), so that nothing else changes:
- `colours`: it brings its own colour picture.
- `belted`: trousers that keep their belt. `uneven`: a top whose hem lets the waist of the trousers be seen. In both cases the top goes out over the trousers (`overBelt`).
- `wide`: wide sleeves close in evenly before they go into a coat's (`intoCuff`).
- `lined`: the lining is pressed in and left out with the cloth before it.
- In `names.js`, `painted`: chosen by hand only. No name, no AI and no portrait of somebody else puts it on anybody, so it never lands on somebody whose age isn't certain. Every one of these garments must have it. The colour and pattern choosers don't show for it.

Still weak or not looked at for Crimson Eclipse:
- not seen on a real graphics card or in the built game;
- with other people's hands on it, in dances and close poses.

How somebody walks (`src/Game/Space/arms/gait.js`) looks odd in every outfit: the knees never straighten and the arms trail behind. That isn't the clothes and isn't changed here. What the clothes did to it is mended: the back of the flares hangs instead of swinging out stiffly with the shin.

To go on from here: run the five `crimson_` steps, or copy them with new numbers for the next set. Look at every set standing (four builds), sitting, arms up, walking from three sides, and with other garments under and over it.
