# Clothes from found models, fitted to our body

Branch `worlds/clothes`, from `try/editor`. How it is done: `tools/scene-maker-clothes/found/README.md`. These clothes are for adults only, every one of them.

| Set | State |
| --- | --- |
| Crimson Eclipse (red top `flaretop`, jeans `flarejeans`) | agreed; its weak spots are being mended, then a pull request |
| Shadow Rogue, Moonlit Ribbon Couture, denim jacket and skirt, Cobalt Siren | agreed to be done the same way, in this order; not begun; any lettering comes off |
| Gothic Chainmail | needs the model with its colours |

New in the scene maker's page: a garment may bring its own colour picture (`meta.colours`), and trousers may keep their belt (`meta.belted`), with the top going out over it.

Still weak or not done for Crimson Eclipse:
- the game's own jeans have a ragged waist under the red top, at her right side;
- small spikes where the flared cuffs come out of a long coat's sleeves;
- the light version hasn't been looked at;
- the colour chooser does nothing to these two;
- no little pictures for the Clothes panel, no catalogue words, no update notice, no credits line yet;
- not seen on a real graphics card or in the built game.

How somebody walks (`src/Game/Space/arms/gait.js`) looks odd in every outfit: the knees never straighten and the arms trail behind. That isn't the clothes and isn't changed here. What the clothes did to it is mended: the back of the flares hangs instead of swinging out stiffly with the shin.

To go on from here: run the five `crimson_` steps, or copy them with new numbers for the next set. Look at every set standing (four builds), sitting, arms up, walking from three sides, and with other garments under and over it.
