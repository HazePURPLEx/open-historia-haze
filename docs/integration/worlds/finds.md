# Something to do on an empty planet

State, 2 January 2027, evening: one planet, the red desert TRAPPIST-1 b. There is a trial page, and it is built into the game on the branch `claude/project-thread-087n1t`, switched off like all the new worlds (`VITE_MADE_WORLDS=1` opens it). Nothing of it is in `try/editor`. The owner played the first trial and likes it, but not a storm by the clock that comes because one is there. So the storms are weather now, and where things lie is fixed before anybody comes. The rules below wait for the owner's yes.

## The idea

**On every planet the danger is also the key.** What makes a planet hard to walk on is what opens its secret. So one learns a planet instead of collecting things off it, and no two kinds play the same. What one finds points to another planet.

On the red desert it is the dust storm. It blinds the scanner and wears the suit, and it is the only time three old pillars wake. Whoever touches all three in one storm raises a hall from under the sand. Inside are a clock with eleven hours and a map of the stars with one marked: Ross 154.

## The rules, in exact words

They stand on the Rules & AI page under "Something to find on an empty planet", and each can be changed or taken out there (`SPACE_FINDS` in `src/runtime/rules/numbers.js`):

1. On a desert planet with old pillars, storms rise, move and die by themselves, most of them along one belt of the planet. In a stormy region the next one comes after about 6 hours, and takes about 2 hours to pass. On foot or flying, an hour there takes one minute.
2. In a storm your scanner shows nothing.
3. In the open, on foot or driving, your suit lasts 45 seconds in a storm.
4. Behind a rock, a wreck, your ship, your parked rover or beside a pillar it recovers in 9 seconds. If it gives out, you wake up beside your rover, or beside your ship if the rover isn't out. You keep everything you have found.
5. The pillars can only be touched while a storm blows over them, and all three in the same storm.
6. The wind pushes you slowly when you stand in the open.

There is no death, no air that runs out, and nothing is lost.

Tells the AI: none. Blocks or limits: rules 2, 3 and 5. Saves: `age.outings` (see below). Not asked for by the owner, and to be said: the clock, which can be sold or put on show as any relic; the bones a storm uncovers; the lead to Ross 154, where nothing lies yet; the "Unknown signal" that marks the place from orbit as soon as he is by the planet; that his scanner says in how many hours the next storm reaches it, up to a week ahead.

## The weather

`src/runtime/space/age/weather.js`, pure. It goes on whether anybody is there or not, and nothing of it runs or is kept: where every storm of a planet is at some hour is worked out from the planet, the dice of this game and that hour alone, when somebody is there and asks. A planet nobody is at costs nothing, and neither does a skip of a thousand years.

- **Regions**, 160 to 820 km from their middle, live 40 to 220 hours and drift. Most rise along one belt (its latitude is another in each game), about one in fourteen anywhere. There are quiet weeks with a handful and wild ones with more than a hundred. They can be seen from orbit (`finds/fromOrbit.js`, drawn into the picture of the planet by `fly/planet.js`).
- **Walls of dust** run over the ground inside a region: 3 to 16 km wide, 16 to 87 metres a second, each with its own depth, strength and way. The rover does 24 at the most, so only the slow ones, roughly one in six, can be outrun; any of them can be driven round if one starts early enough.
- Another planet gets weather by a row in `WEATHER` (whiteouts, ash). So far what it is drawn as is dust only.
- `finds/outside.js` is the weather round whoever is there: the walls, the wind, the suit. It knows nothing of finds, and goes on everywhere on the planet.

Sums: 0.1 ms for all walls near a place, up to 6 ms to look a week ahead (every four seconds), about 20 ms for the map from orbit (every 15 seconds).

## Where things lie

`src/runtime/space/age/fixedPlaces.js`, pure, for everything that stands, lies or lives somewhere on a planet: `spotsOn` for a few large things far apart, `spreadOn` for many of a kind. A place comes from the planet, the thing and the dice of the game (`world.nature.seed`, thrown once for each new game), never from where he lands. The swamp's animals use it too.

## How each other kind could play (ideas, not built)

| Ground | The danger | What it opens |
| --- | --- | --- |
| Ice | Cracks open under you as the day warms | The same cracks are the way down to what is frozen in |
| Lava | The level rises and falls | At its lowest it bares a causeway for a few minutes |
| One side always day | Burning day, freezing night, a narrow strip between | Things that only shine on the dark side |
| Salt flats | Mirages: what you see isn't where it is | Sounds are true, so you go by ear |
| Acid clouds | Rain that eats the suit | It washes the rock off old metal |
| Great swamp | Animals (a thread of its own makes this) | |

## The ice planet, Ross 154 IV (a trial page; not in the game yet)

A hall stands in a cavern under clear ice, and its light shows through. A geyser under the ice breaks it from below, and one can jump in after it until it has grown over again. Inside are a lamp that never went out, a map of the stars, and the bones of something that swam. The way out is the same geyser: whoever stands where it comes up is thrown out. Four more geysers blow round about and throw whoever stands in them, or drives into them.

The rules, in words that wait for the owner (they aren't on the Rules & AI page yet, as it isn't in the game):

1. On an ice planet geysers break out by themselves. Each one blows again after about 2 and a half hours, and for about 40 minutes. On foot or flying, an hour there takes one minute.
2. A geyser under the ice breaks it open. About 35 minutes after it stops, the ice has grown over again.
3. A geyser throws whoever stands or drives where it comes up high into the air. You land unhurt.

Not asked for: the lamp, the bones, the camp and what its recorder tells. Where the lamp's map of the stars leads isn't said, as nothing lies anywhere else yet.

- `src/runtime/space/age/geysers.js`: when they blow, from planet, dice and hour alone, like the weather. Nothing runs or is kept.
- `finds/iceLay.js` (where things lie), `iceOuting.js` (what there is to do), `ice.js` (the words), `onIce.js` (joins them, throws him), `geyser.js` and `plates.js` (spray and ice), `glows.js` (lights, now also the storm's).
- In the engine: `pit` in a planet's `land`, a hole with steep walls, and where one may paint it (`where: [n, "pit"]`).
- `public/space-age/finds/ice.webp`: ambientCG Ice003 and Ice004, CC0.
- `node scripts/space-age/made-worlds/findsBuild.mjs <folder> "" ice` builds the page, `icePlay.mjs` plays it.
- Open: into the game (the hole has to be dug in the round ground of `land/scene.js`, and its place fixed by `fixedPlaces.js`), the rules on the Rules & AI page, its notice. If the rover is left in the hole it waits there until a geyser throws it out or he drives it into one.

## How it is built

`src/Game/Space/made/finds/`, on the Fate Engine:

- `outing.js`: what there is to do, without a picture. `outside.js`: the storms round him. `suit.js`: the one place where a planet wears on somebody, for weather and for blows; other planets use it too.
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

Checked: the whole way played through by script, on the trial page (low and maximum graphics, several dice) and on the round ground of the game, without errors; the signal, its arrow and the storms from orbit in the built game; the tests of `finds/`, weather, fixed places, outings, catalog and notices pass. Not checked: speed on a real graphics card with the new walls, a person playing it with the mouse, a storm on foot inside the built game, the full suite.

"Create a first-person interface" added `falls()` to `outing.js` and `onMade.js` on its branch (`claude/project-thread-w93320`): keep it when the two are joined.

## In the game

- `finds/inGame.js`: the same finds on the round world of the game. They lie at one fixed place in the belt of the storms, another one in each new game (`outings.js placeOfFinds`); where the ground is too rough, the next piece of it within a few kilometres that has room. Everything is counted from a point that goes along with him (`land/way.js`), so they are placed anew each time that changes. They are made a little with every picture once he is near, also while he still flies.
- The storm is laid over the game's own sky and light (`skyOf`), and taken off again without a trace, also where the sun has moved on meanwhile.
- `runtime/space/age/outings.js`: which planets have something (`WHERE`), and the save: `age.outings["p:trappist-1:1"] = { lng, lat, turn, found, open, home }`. Once the clock is aboard the rover or the ship it is a relic like any other (`relics.js`), once.
- `finds/FindsHere.jsx`: what is written over the picture. It stands on its own until the shared first-person interface (`claude/project-thread-w93320`) has the owner's yes; then marks, offer, meter and cards go over to that.
- Hooks: `land/scene.js`, `land/inGame.js`, `land/over.js`, `land/rover.js`, `fly/Flight.jsx`.
- A planet somebody has made greener has nothing to find: it isn't that desert any more.
- To play it through on the game's ground: `VITE_MADE_WORLDS=1 node scripts/space-age/land-test/build.mjs <folder>`, then `node scripts/space-age/made-worlds/findsLand.mjs <folder> <folder for pictures>`.
- Players see: a section in the notice that waits for all new worlds (`notesLiss.js`).
- Open: Ross 154's hall, so that the lead leads somewhere.
