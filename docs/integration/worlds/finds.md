# Something to do on an empty planet

State, 2 January 2027: one planet, the red desert TRAPPIST-1 b. There is a trial page, and it is built into the game on the branch `claude/project-thread-087n1t`, switched off like all the new worlds (`VITE_MADE_WORLDS=1` opens it). Nothing of it is in `try/editor`. The owner has played it and likes it (2 January), but found the surfaces of the things to press weak; those are redone. The rules below still wait for the owner's yes.

## The idea

**On every planet the danger is also the key.** What makes a planet hard to walk on is what opens its secret. So one learns a planet instead of collecting things off it, and no two kinds play the same. What one finds points to another planet.

On the red desert it is the dust storm. It blinds the scanner and wears the suit, and it is the only time three old pillars wake. Whoever touches all three in one storm raises a hall from under the sand. Inside are a clock with eleven hours and a map of the stars with one marked: Ross 154.

## The rules, in exact words

They stand on the Rules & AI page under "Something to find on an empty planet", and each can be changed or taken out there (`SPACE_FINDS` in `src/runtime/rules/numbers.js`):

1. On a desert planet with old pillars a dust storm comes again and again: you see the next one 95 seconds after the last has passed.
2. You see it on the horizon 34 seconds before it reaches you, and it blows for 90 seconds.
3. In a storm your scanner shows nothing.
4. In the open, on foot or driving, your suit lasts 45 seconds in a storm.
5. Behind a rock, a wreck, your ship, your parked rover or beside a pillar it recovers in 9 seconds. If it gives out, you wake up beside your rover, or beside your ship if the rover isn't out. You keep everything you have found. Pillars you had touched go dark.
6. The pillars can only be touched while a storm blows, and all three in the same storm.
7. The wind pushes you slowly when you stand in the open.

These are the six rules of the trial. What is new in the words: the ship counts as shelter and as a place to wake up, because in the game he comes with his ship.

There is no death, no air that runs out, and nothing is lost.

Tells the AI: none. Blocks or limits: rules 3, 4 and 6. Saves: `age.outings` (see below). Not asked for by the owner, and to be said: the clock, which can be sold or put on show as any relic; the bones a storm uncovers; the lead to Ross 154, where nothing lies yet; that the finds lie near the place where he first lands; that the storm is only there within 2.5 km of them, and not while his ship is in the air.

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

## In the game

- `finds/inGame.js`: the same finds on the round world of the game. They lie near the spot where his ship first stands on open ground, and always there afterwards. Everything is counted from a point that goes along with him (`land/way.js`), so they are placed anew each time that changes. They are made a little with every picture once he has landed. Where the land has no room, nothing is there, and the next landing tries again.
- The storm is laid over the game's own sky and light (`skyOf`), and taken off again without a trace, also where the sun has moved on meanwhile.
- `runtime/space/age/outings.js`: which planets have something (`WHERE`), and the save: `age.outings["p:trappist-1:1"] = { lng, lat, turn, found, open, home }`. Once the clock is aboard the rover or the ship it is a relic like any other (`relics.js`), once.
- `finds/FindsHere.jsx`: what is written over the picture. It stands on its own until the shared first-person interface (`claude/project-thread-w93320`) has the owner's yes; then marks, offer, meter and cards go over to that.
- Hooks: `land/scene.js`, `land/inGame.js`, `land/over.js`, `land/rover.js`, `fly/Flight.jsx`.
- A planet somebody has made greener has nothing to find: it isn't that desert any more.
- To play it through on the game's ground: `VITE_MADE_WORLDS=1 node scripts/space-age/land-test/build.mjs <folder>`, then `node scripts/space-age/made-worlds/findsLand.mjs <folder> <folder for pictures>`.
- Players see: a section in the notice that waits for all new worlds (`notesLiss.js`).
- Open: Ross 154's hall, so that the lead leads somewhere.
