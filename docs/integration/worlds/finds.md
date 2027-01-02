# Something to do on an empty planet

State, 2 January 2027: a trial page for one planet, the red desert TRAPPIST-1 b. Nothing of it is in the game. The owner has played it and likes it (2 January), but found the surfaces of the things to press weak; those are redone. The rules below still wait for the owner's yes.

## The idea

**On every planet the danger is also the key.** What makes a planet hard to walk on is what opens its secret. So one learns a planet instead of collecting things off it, and no two kinds play the same. What one finds points to another planet.

On the red desert it is the dust storm. It blinds the scanner and wears the suit, and it is the only time three old pillars wake. Whoever touches all three in one storm raises a hall from under the sand. Inside are a clock with eleven hours and a map of the stars with one marked: Ross 154.

## The rules, in exact words

1. A dust storm comes about every two minutes. You see it on the horizon 34 seconds before, and it blows for 90 seconds.
2. In a storm your scanner shows nothing.
3. In the open, on foot or driving, your suit lasts 45 seconds in a storm. Behind a rock, a wreck, your parked rover or beside a pillar it recovers in 9 seconds.
4. If your suit gives out, you wake up beside your rover. You keep everything you have found. Pillars you had touched go dark.
5. The pillars can only be touched while a storm blows, and all three in the same storm.
6. The wind pushes you slowly when you stand in the open.

There is no death, no air that runs out, and nothing is lost.

Tells the AI: none. Blocks or limits: rules 2, 3 and 5. Saves: nothing is written. Not asked for by the owner, and to be said: the clock, the bones a storm uncovers, and the lead to Ross 154.

## How each other kind could play (ideas, not built)

| Ground | The danger | What it opens |
| --- | --- | --- |
| Ice | Cracks open under you as the day warms | The same cracks are the way down to what is frozen in |
| Lava | The level rises and falls | At its lowest it bares a causeway for a few minutes |
| One side always day | Burning day, freezing night, a narrow strip between | Things that only shine on the dark side |
| Salt flats | Mirages: what you see isn't where it is | Sounds are true, so you go by ear |
| Acid clouds | Rain that eats the suit | It washes the rock off old metal |
| Great swamp | Animals (a thread of its own makes this) | |

## How it is built

`src/Game/Space/made/finds/`, on the Fate Engine:

- `outing.js`: the rules, without a picture. `suit.js`: the one place where a planet wears on somebody, for weather and for blows; other planets use it too.
- `layOut.js`: where things stand, worked out from the ground itself. `desert.js`: every word a player reads.
- `shapes.js`, `storm.js`, `sound.js`: what one sees and hears.
- `matter.js`: the surfaces of what one can press. The engine's own are made to cover metres of ground and are blurred from close by, so every find has its own: photographs of stone, paint, steel, iron, bone and brass, with carvings baked over them. One picture for a planet and one for its carvings (`public/space-age/finds/`, 3.7 MB for the desert), made by `scripts/space-age/finds/matter.py <folder of photographs> public/space-age/finds`. `things.js` draws them, each in three finenesses by distance.
- The photographs are all CC0. Poly Haven: `dark_rock_02`, `tiger_rock`, `marble_cliff_04`. ambientCG: `PaintedMetal004`, `Metal021`, `Metal038`. `onMade.js`: joins them to a planet the engine has made.
- In the engine itself: `bare` in a planet's description (`spread.js`) keeps rocks and plants off a place.
- `src/Game/Space/drive/model.js`: the rover and its driver weren't drawn (a mend of its own, `951b6947f`).

## The trial

```bash
node scripts/space-age/made-worlds/findsBuild.mjs <folder> [picture of the planet.png]
GRAPHICS=maximum SCALE=2 node scripts/space-age/made-worlds/findsPlay.mjs <folder> <folder for pictures> [names]
```

The second plays it from landing to the way home and photographs it.

## Checked, and not checked

Checked: the whole way played through by script at low and at maximum graphics, without errors, also with the new surfaces; the tests of `made/`, `drive/` and `finds/` pass (302). Not checked: speed on a real graphics card, a person playing it with the mouse, the full suite, the built client.

## When it goes into the game

A find should become one of the relics there are (`src/runtime/space/age/relics.js`), not a second list. Then: an update notice, strings in the catalog, and Ross 154's hall, so the lead leads somewhere.
