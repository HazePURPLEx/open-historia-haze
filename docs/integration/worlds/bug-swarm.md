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

## How hard it is

`LEVELS` in `battle.js`. The page begins on easy. Either way he can begin with the first wave or with the big one at once.

| | Easy | Normal |
| --- | --- | --- |
| What a bite does | an eighth | all of it |
| Health comes back | after 1 s without a bite, 30 a second | after 2.5 s, 14 a second |
| Before the first wave | 10 s | 4 s |
| Holes near him open | after 14 s | at once |
| A turret's shot | 60, through 4, every 0.08 s | 34, through 2, every 0.12 s |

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

On a real computer with a graphics card the owner found it very smooth. No number was given.

**Not measured or tested:** pictures a second on a real graphics card, a real phone, Windows' shader compiler. Nobody has listened to the sound.

Whole battles by a clumsy test hand (stands still, turns slowly, aims degrees beside them, rifle only):

| Chosen, easy | Won | Lowest health | Most alive at once |
| --- | --- | --- | ---: |
| 1,000, all three waves | 2 of 2 | 61, 61 | 1,000 |
| 1,000, the big wave at once | 4 of 4 | 31 to 79 | 1,000 |
| 1,500, the big wave at once | 15 of 15 | 27 to 76 | 1,499 |

(Three of the four at 1,000 were before stuck ones could climb out.) On normal, a better hand that also stands still won at 300 with 62 as its lowest health. That hand is no measure of what a person can do.

## What a real battle mode in the game would need

Nothing of this is built. The first four are the owner's to decide.

1. **Where and why.** The simplest beginning is a nest on an ordinary empty planet: he lands, sees the holes and may leave them alone. Defending his own colony is larger, because walls, people and domes can be hit.
2. **What comes of it.** Winning could clear the nest for good. Being beaten on foot costs nothing in the game today (`onFoot.js`), and that should hold here.
3. **How hard, and how many.** Easy and normal, the number of bugs, their harm and the turrets go on the Rules & AI page, where he can read and change them. No penalties for balance.
4. **What the AI is told.** A cleared nest is written into the save and shown in the game without a word to the AI. For the main Advisor to know of it, it needs a line, and new words for the AI need the owner's yes.
5. **His own weapons.** Here he is given three. In the game he has what he carries (`carriedArms.js`), swords too, with his own numbers for rockets and blades. `battle.js` has a health of its own; it must become the one of `arms/fight.js`.
6. **Which ground.** On made worlds it works as it is. The game's walks end in light (`walk/finish.js`), made worlds in colours: for a walk `look.js` needs the walk's air (`SKY`, `FAR`) and last step, and `shown.js` is not needed. It is less work after the worlds have changed over. The renderer needs a stencil for the shadows.
7. **Houses and people.** `field.js` takes any `height(x, z)` and stones. Houses must be put in as stones or marked, and the bugs know only him: allies and people of a colony would have to be things they can go for.
8. **More kinds.** Two animals and a larger one of the first are here. A further kind needs a model with bones, one row in `KINDS` and its moves baked at loading. One that flies or spits needs new behaviour.
9. **One system.** The hive's hunters (`arms/foes.js`) do the same for a few; they should move over to this one.
10. **Saving.** A battle is not saved in the middle: a load puts him before it. What came of it is one change with one Undo, as in `withFoughtOn`.
11. **Before players get it.** Windows' shader compiler timed, a phone, the sound listened to, a long evening of battles for memory, an update notice, the strings, pictures in the pull request.

Suggested first piece: one nest on one empty made world, his own weapons, easy and normal, cleared for good, nothing told to the AI.

## Traps

- Whoever dies between two steps (a shot) is told of by the next `step`; `clear` forgets it.
- A turret stands inside its own stone: a line of sight that begins in a stone doesn't meet it.
- One caught between two stones climbs over them after a moment (`held`, `climbs` in `swarm.js`), and nobody is born inside a stone. Without that a wave can wait for ever for its last one.
- Down a cliff they need a pace of their own, or a wave never ends for the last few still climbing.
- The page draws everything once behind the first screen, so that the first shot doesn't stop the picture.
- Weapons do more here than in the game: balls go through three, rockets burst 1.45 times as wide (`battle.js`).
