# The animation maker

*Claude B, 24 December 2026. A page of its own, made with him the night before; nothing of the game uses it yet. He says when it goes in ("you can put into game later").*

![Saving somebody, putting them back to default, and somebody of his own in the close dance](people.webp)

**What it is:** two dressed shadows on a candlelit wall that he poses and plays. He takes hold of any part and puts it somewhere, adds that as a pose, adds the next, and presses Play.
**To open it:** `page/index.html` through any small web server (`python3 -m http.server`, in `page/`). His own copy is a private page on claude.ai, "Candlelight".

| In it | Where |
|---|---|
| Poses, Play, Undo, saving, the panels | `page/js/page.js` |
| Taking hold: what is dragged goes exactly where it is put, the rest follows; hands stay stuck to whatever they are dropped on | `page/js/drag.js` |
| How a body moves: bones, arms, legs, feet on the bed, the sliders (height to bum) | `page/js/body.js` |
| Making way: trunks push each other, legs and arms go round in depth, heads tilt for a kiss | `page/js/apart.js` |
| From poses to movement | `page/js/play.js` |
| The ten to start from | `page/js/starts.js` |
| Shapes he draws, paints, carves and sticks on, with joints of their own | `page/js/clay.js`, `page/js/make.js` |
| His NPCs: a body, clothes, hair and parts under a name; reset | `page/js/folk.js`, `page/js/keep.js` |
| The room, the shadows, her ponytail | `page/js/room.js`, `page/js/figures.js`, `page/js/hair.js` |
| The two people themselves (made, never edited by hand) | `page/js/people.js`, from `making/bake.py` |

**The people** are made from MakeHuman's body, clothes and hair ([CC0](https://github.com/makehumancommunity/makehuman/blob/master/LICENSE.ASSETS.md)). `bake.py` keeps only what shows outside a T-shirt and shorts: there is no body under the clothes, and T-shirt and shorts is the least they wear. He knows; he asked for less and was told no.

**What holds:** nobody is undressed and nothing explicit is drawn; what players pose is theirs. It has no words, no AI and no saves of the game.

**Known faults:** what he makes himself can pass through the other person; hands and forearms clip a little in a tight hug; in "She sits in front of you" her knee moves suddenly; his place is always a man's body and hers a woman's; about one drag in sixty stops short (a head pulled right down to the bed).

**To put it in the game:** it needs WebGL 2 and nothing else. `people.js` is 4.2 MB, so load it only when the maker or a scene opens. `keep.js` is the one file that knows it is a page: in the game, his people and animations go in his save or beside it, which is his to decide.

**Checked with:** `node making/try-every-drag.mjs` (9,072 drags of every part from every start, and how far anything jumps while each plays), and by using every button in a browser at 1280 by 800 and 390 by 844. Not seen on his own computer.
