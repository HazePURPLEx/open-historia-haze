# A battle on foot against a swarm (trial)

State: a trial on a page of its own. Nothing of it is joined to the game, nothing is told to the AI, and there is no update notice, because players don't get it yet. It waits for the owner's yes.

It stands on the made worlds (`made-worlds.md`), on `redland`, and changes none of their files.

## What is there

| File in `src/Game/Space/swarm/` | What it does |
| --- | --- |
| `swarm.js` | What each of them does. Pure: long rows of numbers, one place for each animal. Kinds, health, harm and pace are at the top (`KINDS`). |
| `field.js` | The ground's heights kept once, the stones, and one way to him for all of them, worked out a piece at a time. |
| `bake.js` | Goes through an animal's steps, strike and death once (with `life/wild/gait.js`) and keeps every bone in a small picture. |
| `look.js` | Draws all of them at once in three finenesses, their shadows on the ground, and the pieces of those that are torn. |
| `battle.js` | The game's own weapons (`arms/`) against them, the waves, his health. |
| `turret.js` | Two of the game's gatling turrets that fight beside him. |
| `ground.js`, `skitter.js`, `shown.js` | The holes and the dust; the sound of the swarm (made, no recordings); fire and smoke in the colours of a made world. |

The page is in `scripts/space-age/swarm-trial/`:

```bash
node scripts/space-age/swarm-trial/build.mjs <folder>                 # the page; serve the folder to play it
node scripts/space-age/swarm-trial/play.mjs <folder for pictures>     # keys, mouse, pause (and: 100 5 phone)
node scripts/space-age/swarm-trial/shoot.mjs <folder> '<scenes>'      # pictures; {"measure":600}; {"whole":1,"many":300}
node --test src/Game/Space/swarm/swarm.test.js
```

`public/space-age/{made,wild,parts}` must be checked out. The animals are the game's `reaper` and `beetle` (their makers: `scripts/space-age/life/wild/README.md`).

## Measured

In Chromium on a computer without a graphics card. Thinking is one step of 1/60 s with everything but the drawing: swarm, ways, weapons, turrets, sparks, and laying out what is drawn. Triangles are the most of six directions.

| Chosen | Alive then | Thinking, middle / worst of a hundred | Triangles of the swarm | Whole picture |
| ---: | ---: | ---: | ---: | ---: |
| 100 | 74 | 0.4 / 1.1 ms | 0.9 million | 1.9 million |
| 300 | 233 | 0.5 / 1.3 ms | 1.1 million | 2.0 million |
| 600 | 500 | 0.7 / 1.3 ms | 1.6 million | 2.5 million |
| 1,000 | 873 | 1.8 / 3.3 ms | 1.9 million | 2.8 million |
| 1,500 | 1,354 | 2.0 / 2.8 ms | 2.2 million | 3.4 million |

The swarm is about 115 pieces for the graphics card however many there are, most of them the kinds of torn parts. At most 40 of each kind are drawn in full.

**Not measured or tested:** a real graphics card, Windows, a real phone, Windows' shader compiler. Nobody has listened to the sound.

A simple hand that stands still and shoots at the nearest wins at 100, falls in the last wave at 300 and 600, and in the second at 1,000.

## To bring it into the game

1. A yes to the look and the feeling, and pictures a second from a real computer.
2. Decide where such battles happen and what comes of them. Whatever is a rule (how many come, what they do to him, what winning brings) goes on the Rules & AI page.
3. The outcome must be kept in the save, and the main Advisor must know of it. New words for the AI need the owner's yes.
4. Drawing: the game's walks end in `walk/finish.js` as light, made worlds in colours. `look.js` takes the air and the last step of a made world; for a walk it needs the walk's (`SKY`, `FAR`), and `shown.js` is not needed there. The renderer needs a stencil for the shadows.
5. `field.js` takes any `height(x, z)` and stones, so other grounds work. Houses would have to be put in as stones or marked.
6. The hunters of the hive (`arms/hive.js`) could be moved over to it.

## Traps

- Whoever dies between two steps (a shot) is told of by the next `step`; `clear` forgets it.
- A turret stands inside its own stone: a line of sight that begins in a stone doesn't meet it.
- Down a cliff they need a pace of their own, or a wave never ends for the last few still climbing.
- The page draws everything once behind the first screen, so that the first shot doesn't stop the picture.
- Weapons do more here than in the game: balls go through three, rockets burst 1.45 times as wide (`battle.js`).
