# Seraphina, Valeria and Sophie Sterling: looks of their own

27 December 2026. Branch `claude/project-thread-u2eij5`, for the test version (`try/editor`). The owner has said yes to the pictures here. This page needs no other to be understood.

![The three now](three.webp)

Left Seraphina Gaskell, middle Valeria Thorne, right Sophie Sterling: three people of the scenario Rise to Power. Each has a head made for her, hair and a coat nobody else has by default, and make-up of her own, after a picture the owner made of the three. Before and now: [before-and-now.webp](before-and-now.webp).

## What each has, and why

| | Seraphina | Valeria | Sophie |
|---|---|---|---|
| Described as | tall, athletic, platinum hair, piercing green eyes, black coat | snow-pale, raven hair, crimson eyes, winged liner, black | sun-kissed, honey waves with a gold clasp, hazel eyes, soft dress |
| Hair | long loose waves over both shoulders | straight, to the chest, tucked behind her right ear | full waves swept to her right, held on her left by a clasp |
| Over all | black coat, gold trim and buttons | grey and black coat, silver edges and chains | cream robe, rose panel and sleeves, gold embroidery, pendant |
| Besides | black trousers, dark gloves, gold hoops, ankle boots | black trousers, heels, silver studs | rose dress, heels, pearls |
| Face | as her head was made | slimmer and longer, finer nose, higher brows, dark red lips, darker eyes | softer jaw, lighter and straighter brows, mouth a little up, rose lips |

Sophie and Valeria were once taken for each other (same parting, same brows, same mouth). So **no two may share an outline**: keep that if you change one, and look at the three side by side.

These are only the looks they **start** with. Everything can be changed in the editor like anybody's; nothing puts a look back.

## Where it is

| What | Where |
|---|---|
| Their looks, colours, make-up and face sliders (`heads.<head>.shape`) | `src/SceneMaker/js/page/cast.js`, one line each |
| Their heads (`woman-30-white-3`, `woman-31-white-1`, `woman-28-white-4`) | `tools/scene-maker-heads/heads.json`; no `family` there, so nobody is given one by default |
| Names of the hair and coats in the editor | `src/SceneMaker/js/people/names.js`. `unsaid: true`: "Describe" doesn't tell the AI of them |
| Hair | `her_seraphina`, `her_valeria`, `her_sophie` at the end of `tools/scene-maker-hair/best.py` |
| Sophie's clasp | `clasp` in `src/SceneMaker/js/people/extras.js`, put on by `people.js` where the hair's file says (`meta.clasp`) |
| Coats and robe (`uniform`, `chaincoat`, `mantle`) | `tools/scene-maker-clothes/three.py` |
| What the game loads | `public/scene-maker/assets/people/`: `her.hair-<name>.bin`, `her.<coat>.bin` and `.webp` |
| Small pictures | `src/SceneMaker/js/page/stills/`: `cast-*.webp`, and the last cells of `hair-her` and `clothes-her` |

New in `best.py`, for any style: `sides` (one side of the head another way than the other), `hang` (hair that has passed the chest hangs straight down from it), `fore` (what hangs in front is so much shorter), `ends` and `uneven` (where hair that would lie on top of the shoulder stops), `fill`, `full` and `deep` (fuller ends), `ahead` and `close` (keep off the shoulder in front and behind). A style that names none of them comes out as it was: checked for the three older ones.

## To make them again

```bash
# hair, 20 seconds each. On a fresh machine first: pip install scipy opencv-python-headless pillow, and in tools/scene-maker-hair:
#   mkdir x; node dump.mjs; python3 heads.py; python3 strips.py
cd tools/scene-maker-hair && python3 build.py her-seraphina her-valeria her-sophie
# coats, 40 seconds each (tools/scene-maker-clothes/requirements.txt), from the top folder
OUT=public/scene-maker/assets/people python3 tools/scene-maker-clothes/three.py her.uniform her.chaincoat her.mantle
# small pictures
node tools/scene-maker-cast/tiles.mjs hair.seraphina hair.valeria hair.sophie over.uniform over.chaincoat over.mantle
# their little portraits: the commands are at the top of tools/scene-maker-cast/cast.py ("little", then "pack")
```

Keep a style under 65,536 points; these have 50,800 to 57,600.

## To look at them

In the game: start Rise to Power, open the scene editor, and pick one under People. For pictures without the game: `tools/scene-maker-clothes/look.mjs`, whose top says how; give it a look from `cast.js`. Restart it after a new build, as the page keeps the old file.

## Checked

- Seen: front, both sides and back, full length, sitting on the sofa, without the coat, Sophie with a hat.
- All tests of `src/SceneMaker/js/people`, `page` and `move` pass, with the test version of 27 December (`8ba2969c3`) joined in.
- Looked at by Claude E when joining: a hug, a kiss, the sofa and lying down, all three. The soak test was run too.
- **Not looked at:** Firefox, the built game.

## Weak

- Seraphina's hair ends in a hard edge on top of her shoulder; seen from the side and in a kiss. Tried without gain: `uneven` .085 and .10, `ends` .020 (it bunches on the shoulder or opens gaps).
- Behind, a thin gap shows between the two halves of Seraphina's hair.
- One or two dark thin strands stand off beside Sophie's chest.
- Valeria's hairline on the tucked side is a little uneven close up.
- Seraphina is described in stiletto boots: the game has none, so she has ankle boots. Sophie's pendant is a plain disc.
- When they sit, the hem of the long coats is a little ragged at the sides, as the plain long coat's is.

## Not asked for by the owner

- The three hairstyles and the three coats stand in the wardrobe, so they can be given to anybody. The owner asked for looks for these three women only.
- `unsaid: true` on them: "Describe" leaves them out of what it tells the AI, so that the AI is sent nothing new.

## Joined by Claude E

The notice line and the six new words are in `notes.js` and `catalog-en.json`.
