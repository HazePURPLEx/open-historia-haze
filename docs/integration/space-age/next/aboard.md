# Aboard: the crew, the rooms and Vesper

The inside of the ships he flies himself, and who is in it. Every number of the crew is on the Rules & AI page (`SHIP_CREW` in `src/runtime/rules/numbers.js`).

- **Who works there** and what becomes of them: `src/runtime/space/age/crew.js` (the sums) and `crewed.js` (the save). **Vesper**, the ship's computer: `vesper.js` there.
- **What is drawn:** `src/Game/Space/aboard/`. `plan.js` has the rooms, where everybody can be, and `things`: each model with its place and size. `hull.js` builds the walls, `things.js` puts the models in, `vesper.js` draws her, `screens.js` and `shown.js` are the console's six screens, `Aboard.jsx` is the walk.
- **Another ship with rooms** needs a row in `INSIDES`, under its key in `OWN_SHIPS`. The Orionis has the Bastion's.
- **For whoever builds on it:** `ForHire` in `Crew.jsx` is the list of people for hire at any place, a station too. The crew judge a job he did by its `marks` (`crewed.js`). His conversation with the computer is marked `SHIP_COMPUTER` (`robotPeople.js`), so she never becomes somebody he knows.
- **Signs:** a white cross on green for first aid, never a red one on white, which is protected by law.

## Vesper

What she says when he comes onto the bridge is `reportOf`: the save put into sentences, no request. When he talks to her it is the same request as with anybody else, face to face or by text, and `computerTold` and `computerSpeaks` are all that is said of her. She can change nothing: no plans, no feelings, no records. He names her on the Crew page.

## The models

All are the owner's own finds on Meshy, CC0. Made light with meshoptimizer's `simplifyWithAttributes` and kept in `public/space-age/aboard/`: a `.bin` (how it is laid out is in `things.js`, `readThing`) and pictures.

| File | What it was | Triangles | Now | Changed |
|---|---|---|---|---|
| `console` | Sci Fi Bridge Console | several million | 70,000 | the six screens show the game |
| `vesper` | Nexus Awakening | several million | 100,000 | NEXUS taken off her brow |
| `core` | Rng Machine | 3.6 million | 78,000 | crystal, rings and stones are parts that turn |
| `lab` | Retro Futurist Laboratory Console | 2.3 million | 70,000 | |
| `cell` | LIFE Cell Imaging Console | 340,000 | 50,000 | the LIFE marks taken off |
| `jelly` | Cosmic Jelly | 107,000 | 9,000 | |
| `wall` | Futuristic Sci Fi Room | 740,000 | 22,000 | one panel of its wall, set along the walls of the Orionis |
| `arms` | Neon Armory Console | 4.9 million | 75,000 | the armoury's bench; its rifle taken off, the game's own six weapons on its screen (`bench.js`); a fifth less deep |
| `aura` | Aura Core | 1.9 million | 90,000 | where Vesper's mind sits, on the wall beside her; the lettering taken off |

## What the windows show
- **In space** (`outside.js` `createOutside`): the world he is at, as flying shows it, going by slowly. On a way between worlds only the stars.
- **On the ground** (`ground.js`, `outside.js` `createStood`): where the save has the ship standing (`pilot.at.landed`), the landing's own ground (`land/`) is made once on a renderer of its own, drawn in six directions from the middle of the ship (`land/scene.js` `round`) and given back. The windows look into those six pictures. The hour is the game's clock, which stands still aboard. People and cars are not in them. If the ground can't be made within 45 seconds, the windows show the world from space.
- **On the Earth** there is no landing on open ground yet, so `onEarth` gives `land/` the Earth's own maps, with open land and no launch site on it. Docked at a station he is in space.

`fly/craft.js` `craftFor` is the ship he flies with what its crew adds, for flying and for this. Sharpness is `sharpness.js`, as when flying.
