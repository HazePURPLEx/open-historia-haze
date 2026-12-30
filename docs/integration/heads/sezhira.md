# Heads: Sezhira, the first who isn't human

**29 December 2026 · the Worlds team's Claude · `worlds/lizard-head`.** `try/editor` is merged in.

## For the owner
There is a Kessari woman among the Editor's faces: scales from head to foot, golden eyes, a crown of spikes. With her in the list, **Skin** can be used at last: her scales go on any woman or man. Other women can also wear her eyes and nose. Her mouth and jaw stay hers, as they look bad on a human face.

## What was mended
She was the trial head of the earlier steps. Her faults came from tools and game code that took every eye and mouth for a human's.

| Fault | Now |
|---|---|
| The eyes didn't shut | Lids, make-up and looking aside go by the way an eye stands (`slant` in `heads.json`). People have none, and nothing changes for them |
| The mouth opened jagged | Its line is set by hand (`lips`) |
| Lower teeth under the chin | Teeth, tongue and the dark behind them take the room there is in a thin jaw (`people/mouth.js`) |
| Dark specks under the lip when a human wears such a mouth, or such a jaw | What lies in the mouth is kept behind the skin where two heads meet |
| A step and loose scraps at the nape, a dark band round the neck | Cut away, her neck set right, and the scales are one shade there |
| The arms of glasses climbed up her head | They lie level where there is no ear |

## For whoever adds the next one
- `slant`, `opening`, `irisesAt`, `keeps`: [the guide](../../../tools/scene-maker-heads/mixing/README.md#a-head-that-isnt-human).
- `keeps` is new in the list too: the parts of a head that nobody else is offered.
- **Don't run `many.py` with a folder on her.** She was mended in her finished files, as her Meshy file isn't on `heads/originals`: `head.py` would bring the scraps at the nape back. The steps after it (`lids.py`, `rims.py`, `sight.py`, `shared.py`, `ears.py`, `horns.py`, `skin.py`, `many.py` without a folder) can be run again.
- She has no `family`, so "Surprise me" and people made by their name never get her.
- `heads.json`: one line at the end. No other head's files and no shared file changed.

## Tests
- The scene maker, the notices, the gradients and the words: 895, none fails, and the slow head shape tests (`head-shape*.test.js`).
- New ones: her mouth and jaw are offered to nobody and everything else is; the way her eyes stand goes along with them to another face. What is worn is measured on her as she is worn (`worn.checks.js`), with room for a brow, an iris and glasses that are no human's.
- All 52 human heads: the inside of the mouth is the same to the last number as before.
- Looked at in Chromium: mouth shut, talking, wide open, laughing; eyes shut, half shut; from the front, both sides, turned and behind; glasses, cap, beanie, hair; her eyes, nose, mouth, jaw and skin on two women, and a woman's on her.
- In the Editor run from source: chosen, undone, done again; the faces sorted by Kessari; her skin on another woman; played.
- AI requests: unchanged. Nothing here touches what is sent.

## Open
- Her teeth are shaped like a human's.
- With a hairstyle, a cap or a beanie on, her spikes come through.
- Not checked: the built game and the Windows application, a real graphics card, kissing and hugging scenes with her.
