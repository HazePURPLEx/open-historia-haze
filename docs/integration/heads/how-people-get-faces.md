# How people get their faces

Start here if you take over the faces and have seen none of the talk about them. Written 27 December 2026. Paths without a folder are in `src/SceneMaker/js/people/`.

**In one paragraph.** Everybody in the game wears a "whole head": a face the owner made in Meshy, fitted to our own bodies. There are 37. Whoever has no saved look gets one by their name, with features of other heads mixed in, so that few heads make many people. The player can choose and change all of it in the scene editor. No AI is asked for any of this.

![Twelve white men by their names, before and now](white-men.webp)

To add a head: [add-a-head.md](add-a-head.md). The heads one by one: [README.md](README.md).

## Rules the owner has set

- **Every head must look over 18** 
- **No face of a real person.**
- The heads and their skins are the base of the whole game. The older faces are deleted and don't come back.
- No time goes into old saves or old looks: the next big update is for new games.
- Looks go to the owner as pictures, before and after. Thirty sliders moved at once were turned down ("deformed"): mix heads, and move few sliders a little.
- Heads and bodies need to go together care for neck and fingers and arms.

## Where a look is kept

`look.head` is the key of the head. `look.heads[key]` is what was changed on it, and nothing else holds it:

| Field | What |
| --- | --- |
| `mix` | `{ eyes, nose, mouth, jaw }`: whose they are |
| `skin`, `eyes` | colours; without them the head's own |
| `brows` | 0 as they were made, 1 the colour of the hair |
| `beard` | 0 to 1: stubble to .55, then tufts, longer up to 1 |
| `makeup`, `paint` | how much; single colours |
| `shape` | the face's sliders |

What a head is and can do stands in `tools/scene-maker-heads/heads.json`. `many.py` writes `heads-list.js` from it: don't edit that one by hand. `family` and `skins` let a head be given to people, `mixes` lets it be mixed, `also` lets it stand for another family, `lends` says which parts may go to another family.

## The parts

| What | Where | Check | Report |
| --- | --- | --- | --- |
| **A head by the name** | `newcomer.js` (`newcomer`, `newcomers` for people seen together, `headed` for an older look, `STARTING` for the two of an empty scene); body, hair and clothes: `anybody.js` | `newcomer.test.js`; `named.mjs` below | [default.md](default.md) |
| **Mixing** | `mixes.js` (what may be mixed), `mixed.js`, `mixing.js`; files `<key>.mix.*` and `shared.her/him.bin` from `tools/scene-maker-heads/mixing/` | `mixed.test.js` | [mixing.md](mixing.md) |
| **"Surprise me"** | `anyhead.js`; the button: `page/folk.js` one folder up | `anyhead.test.js`; `node tools/scene-maker-heads/anyheads.mjs --sheet a.jpg` | [surprise.md](surprise.md) |
| **Beards** | `beard.js`; who has one without choosing: `beardFor` in `newcomer.js`; the hair itself: `him.beard.bin` | `beard.test.js` tries every man | [beards.md](beards.md) |
| **Eyes that look at each other** | shader in `heads.js`, where to look: `../move/pair.js`; the picture: `tools/scene-maker-heads/sight.py` | `sight.py --look out.jpg <key>` | [eyes.md](eyes.md) |
| **Mouths** | `mouth.js`; the line of the lips: `rims.py`, or `lips` in `heads.json` | `mouth.test.js` tries every head | [mouths.md](mouths.md) |
| **Glasses** | `extras.js` (`faceOf`, `glasses`) | `extras.test.js` tries every head | [glasses.md](glasses.md) |
| **Necks, brows, make-up** | `heads.js` (`fitHead`, `underHead`, `BROWS`, `MADE`), width of her neck: `nape.js` | `heads.test.js`, `necks.test.js` | [make-up.md](make-up.md), end of [mixing.md](mixing.md) |
| **Hats and necklaces** | `wear.js`; `hatOn` and `slimOn` in `heads.js` | `wear.test.js` | [hats.md](hats.md), [beards.md](beards.md) |
| **The editor's Face page** | `../page/tools.js`, `../page/heads.js` | `../page/heads.test.js` | [face-panel.md](face-panel.md) |
| **Small pictures in the editor** | `../page/stills/`, drawn by `tools/scene-maker-cast/tiles.mjs` | look at them | [beards.md](beards.md) |

## How a name becomes a face

1. The country on the card gives the family of faces, the name picks within it, and the age decides between younger and older heads.
2. Every head has a number of its own with each name; the highest is theirs. So a head added later moves only the people who go to it. And in a running game it moves nobody who is there already (`joined.js`): the game's record keeps how many heads there were when it began (`faces`), and the card of somebody whom the story adds later how many there were by then. A game that says nothing is from before this and counts as 68 (`BEFORE`, the heads of version 0.0.43): never change that number, and only ever add heads at the end of the list. Faces chosen in the Editor are not touched by it.
3. For eyes, nose, mouth and jaw, seven times in ten another head gives the part. The first 36 heads give and take (`FIRST`). A later one only takes, or everybody would change with each new head. Raise `FIRST` only before a version has reached players.
4. Men also get their own build of face (`linesOf`), as there are only seven of their heads.
5. About one man in three from 25 up has stubble or a beard. Fair and red-haired people get brows to match.
6. **Seraphina's head is hers alone** (`woman-30-white-3`): it has no `family` and can't be mixed. That is how to keep a head for one person. It can still be chosen by hand.

## Checking after a change

```
node tools/scene-maker-heads/named.mjs him --bare "Tom Ashby:32:GBR" "Ivan Tanaka:26:JPN" > /tmp/named.json
PLAYWRIGHT=playwright node tools/scene-maker-clothes/look.mjs . /tmp/named.json /tmp/named.jpg 480 480 4
node --test src/SceneMaker/js/people/*.test.js src/SceneMaker/js/page/*.test.js src/runtime/figureMatch.test.js src/runtime/firstLook.test.js
node tools/scene-maker-speed/soak.mjs        # memory: must end with "All right"
```

The first two draw people as their names make them; about ten seconds a picture. Look from the front, turned and from the side: most faults were seen only from the side. A new texture must be let go with its material (`spare.test.js`).

## What is left

- **Few men, few older people.** Seven men. Marcus and Kenji are the only heads of their families, and Black and East Asian men differ least. Women over 44 are Vivian, Naomi or Estelle. More such heads would help more than any code.
- Somebody who grows older in a long game changes to an older head at once, at 44, 49 or 56 (men by their own heads' ages). Ageing step by step was begun in a thread of its own.
- "Surprise me" for a man doesn't give beards, brows to match or a build of face yet; only people made by name have them.
- Dark brows under grey hair are left as they are on women.
- Everybody has the same teeth. Green on eyes that were nearly black glows.
- In a deep hood a chain still stands off the neck a little at the sides. A wide brim goes into the other's forehead in a kiss.
- A short beard on fair skin shows skin between the tufts; there is no moustache or goatee by itself.
- **Not looked at:** the faces in the built game, at phone width, or on a real graphics card since the beards came. Every picture here was drawn without one.
