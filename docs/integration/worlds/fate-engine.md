# The Fate Engine: what it has

One engine for everything one sees, hears and plays away from the Earth's map. **Look here before you make anything.** If a part is there, use it. If it lacks something, add that to the part. A new part goes into the engine first, and a trial page only calls it (the owner, 2 January 2027).

**Where it is:** `src/Game/Space/made/`, with `arms/` (hand weapons), `first/` (hands, display, bag) and the sums of `fly/battle/`. Paths below start at `src/Game/Space/`.

**In `try/editor`:** everything marked "in". Parts marked "waits" are on `claude/project-thread-d86w2p`, all joined together, and go into `try/editor` after the owner's yes. Build on that branch if you need one of them.

**Who keeps this list:** the thread "Keep everyone on one Fate Engine". Tell it when a part is finished: branch, commit, files, what it connects to.

## What each kind of thing has to use

So that all of it looks and sounds as if it came from one game:

| You make | Surface, light and shadow | Sound | Hits and effects |
| --- | --- | --- | --- |
| **Anything that stands on a made world** | A shape of `made/kit.js`, drawn by `thingLook` of `made/look.js`. A material of your own goes through `fitted(material, made.all)` from there, or it has no share in the world's sun, shade and air | `arms/sounds.js` if something strikes it | `made/breaks/kinds.js`: a row that says what it is inside, so that it breaks as what it is |
| **Animals** | Body from `made/creatures/` (`kindOf`, `createKind` with `fitted`), one family for each world. No body of another make beside them | `made/beasts/voices.js` | Behaviour from `made/beasts/life.js` by temper; shots through `arms/impact.js` |
| **Hand weapons** | `arms/models.js` and `arms/kit.js` (`createArm`), held by `arms/hold.js` with the hands of `arms/hands.js` | A `sound` in its row of `arms/sheets.js`, files from `scripts/space-age/sound/arms.py` | A row in `arms/sheets.js`; fired by `made/law/gun.js`, which asks `arms/impact.js` |
| **Ship weapons and explosions** | `made/battle/`: `fire.js`, `gas.js`, `lines.js`, `holes.js`, `rays.js`, `heavy.js` | The battle's own | The same; no second explosion |
| **Ships** | `made/ships/` (`isShip`, `shipNow`) | | `made/battle/hulls.js`, `halves.js` |
| **Powers** | `made/powers/` | `arms/sounds.js` (`readies`, `strikes`, `arcs`) | `impact.strikes` for whatever lands |
| **Rooms and decks** | `made/boarding/kit*.js` with `deckSkin.js` for steel, `made/inside/` for shops and homes | | `arms/impact.js` |
| **Streets with light laid on** | `made/street/street.js`; photographed surfaces from `made/street/real.js` | | |
| **People** | `arms/people.js`, in crowds `made/crowd/` | | `arms/struck.js` through `arms/impact.js` |

**Scale:** 1 is one metre, for everything one stands beside. The eye is 1.68 m up (`EYE` in `walk/walker.js`). Battles and flying use lengths of 6.4 m: say so where you hand something from one to the other.

**Loudness:** every sound follows Settings, "Sound effects" (`effectsVolume` in `runtime/vaultSounds.js`). Whatever is heard while walking takes `takeOutput` of `arms/output.js`, one output for all (weapons, animals, finds and water do): it follows the volume by itself, and a shot presses the rest down instead of both running over.

**Light:** ask the world (`made.all.toSun`, `made.all.sunTint`); never bring a sun of your own. **Reduce motion:** every effect takes `calm`.

## The parts

### Worlds and ground

| Part | What it does | How to call it | Kept by | |
| --- | --- | --- | --- | --- |
| `made/scene.js` | A whole world from one description: land, sea, sky, things, shadows, picture | `createMade({ canvas, say, hour, graphics … })` | Get the Liss city playable | in |
| `made/look.js` | The one way things, land, sea and sky are drawn | `thingLook`, `landLook`, `fitted` | the same | in |
| `made/kinds/`, `made/join/` | 27 kinds of empty planets and moons, and made worlds on the game's own ground | `madeOn(place, bars)` in `made/join/which.js` | Add the new planets and moons | in, switched off |
| `made/join/underfoot.js` | Photographed ground close to one's feet | by itself, from the description's `skins` | the same | in with step 2, switched off |
| `made/special/` | The 18 special planets, real glass and diamond, water at landing places | `specialOf(place)` | Design the 18 special planets | in, switched off |
| `runtime/space/age/fixedPlaces.js` | Where things lie or live on a planet: fixed for each game, never near the player because he is there | `spotsOn`, `spreadOn` | Make empty planets worth visiting | in |
| `runtime/space/age/weather.js` | Weather worked out from planet, game and hour | a row in `WEATHER` | the same | newest on its own branch |
| `made/finds/` | Storms, the suit, things one finds | `createFinds`, `createStorm`, `createSuit` | the same | waits |
| `made/breaks/` | Rocks, trees and walls that break, pieces that fall, craters | `createBreaks({ made })`, handed to `createFirst` or `createGun` as `breaks` | Make the world destroyable | waits |
| `made/water/` | Wading, swimming, ripples, spray, wet things | `createInWater({ made, walker })`, and `wades: true` for `createWalker` | Let me walk into water | waits |
| `made/ends/` | A moon or planet that ends, seen from the ground | `createSkyWorld({ made, body, world, end })`; another way to end is one file and a line in `ENDS` | Create a planet-destroying weapon | waits |

### Streets, cities and rooms

| Part | What it does | How to call it | Kept by | |
| --- | --- | --- | --- | --- |
| `made/street/street.js` | A street whose light was worked out beforehand, with a floor that mirrors | `createStreet`, through a world with `street` | Build the Hurn street | in |
| `made/street/real.js` | Sixteen photographed surfaces: forged, bronze, cliff, concrete, wool … | `surfaces: { real: [names] }` of a street, or `createReal` in any shader | the same | in with step 1 |
| `made/street/ordin.js` | The Ordin's street, its people, wet stone, glass and the tree of light | `openOrdin` | Build the Ordin street | in with step 1, not connected |
| `made/street/ordinCorner.js`, `ordinSoldiers.js` | A street corner in full detail with its light worked out in Blender (`scripts/space-age/ordin/corner/`), and the black Steel Sentinel with its walk | through `openOrdin` | Build the Ordin street | waits for jj's look |
| `made/street/walkers.js` | People who walk routes, rest, talk, work, stop for the player and look at him; `hurnFolk.js` is the example of who stands where. Their figures and things: `folk.py`, `things.py`, `works.py` in `scripts/space-age/made-worlds/hurn/` | `createWalkers({ made, rows, folder, fires })` | Build the Hurn street | waits for jj's look; more people being made |
| `made/street/drifters.js` | Large figures that float, stop, turn to one and give way | `createDrifters({ made, kinds, rows })` | Build the Ouranth street | in with step 1, not connected |
| `made/crowd/`, `made/doings/`, `made/law/` | Crowds, shops, rides, homes, the police | `createCrowd`, `createGun` … | Get the Liss city playable | in, switched off |
| `made/boarding/` | A ship's deck and rooms, those who fight there, docking | `createBoarding`, `docksAt`; rooms from `kitSteel.js`, `kitRooms.js`, `kitThings.js`, `kitBridge.js` | Board and capture enemy ships | waits |

### Going there without waiting

| Part | What it does | How to call it | Kept by | |
| --- | --- | --- | --- | --- |
| `runtime/quiet.js` | Makes something large in small pieces beside a game that goes on. Every place that is made before he comes there uses it | `quietly()` while it has to go unseen; `await breathe()` between two steps, `inBreaths(work)` for an iterator; `early(key, work)` and `taken(key)` | Get the Liss city playable | waits for the numbers of its trial |
| `made/join/cityAhead.js` | A whole city made while he still flies, and handed over as it is | `cityAhead(under, now)`, `takesCity`, `leavesCity`. Anything new a walk needs goes through `made/doings/walkFor.js`, which both ways share | the same | waits, as above |
| `made/travel/` | The way down: dive, glow, clouds, landing; `ownShade.js`: the sharp shadow of a ship that moves | `comes` of `createCityWalk` | the same | in, switched off; the shadow waits |
| `boat/` | Boats one steers | `createBoats` | the same | in, switched off |
| `made/planet/ring/` | The Liss world and its ring seen from space | `ring.js` | the same | in, switched off |

### Living things

| Part | What it does | How to call it | Kept by | |
| --- | --- | --- | --- | --- |
| `made/creatures/` | Bodies: a family for each world, any number of kinds, the same number always the same animal | `kindOf(world, seed)`, `createKind(kind, shared, { fitted })` | Create hundreds of alien creatures (looks being made anew) | in, switched off |
| `made/beasts/` | Behaviour: flees, calm, hunts, curious; homes, voices, bonds | `createBeasts({ made, life })`, `lifeOf`, `fromCreature` | Bring life to the great swamp | in, switched off |
| `made/wildlife/` | Fish, flocks and plants of the Liss sea | `wildlife.js` | Get the Liss city playable | in, switched off |

### On foot

| Part | What it does | How to call it | Kept by | |
| --- | --- | --- | --- | --- |
| `walk/walker.js` | Walking, running, jumping | `createWalker` | shared, tell this list before changing it | in |
| `first/` | Hands, wheel, bag, compass, scanner, scope; health, shield, stamina, food; rounds | `createFirst`, `createBody`, `createCarried` | Create a first-person interface (hands being made anew) | waits |
| `arms/` | Over 50 weapons with their own feel and sound; holes, broken glass, wounds, blood | `createGun` in `made/law/gun.js`; a new weapon is a row in `arms/sheets.js` | Create a first-person interface | plain weapons in, the rest waits |
| `made/powers/` | Shield and Lightning for ships and people; Lightning, Shield, Slow Time and flying on foot | `createBubble`, `createLightning`; `createAfoot({ made, walker })` | Use Fate powers in space | the two looks in, on foot waits |

### Battles and ships

| Part | What it does | How to call it | Kept by | |
| --- | --- | --- | --- | --- |
| `made/battle/` | Fire, burning gas, shots, sparks, shields, hulls that break | `createFlames`, `createBursts`, `createPlumes`, `createBeams`, `createHulls` … | Build space battles | in |
| `made/battle/heavy.js`, `lines.js`, `holes.js`, `armShapes.js` | Eight heavy weapons: how they look | `createHeavyLook`, or `HEAVY_VIEW` for a whole battle | Build 2D space battles | in with step 1, not connected |
| `made/battle/fromAbove.js`, `fly/battle/above/` | The same battle on one level, seen from above | `createKit({ arms, flat })` | the same | in with step 1, not connected |
| `made/ships/` | Ships of the Hurn and the three Liss peoples | `isShip`, `shipNow`, `shipsReady` | Build space battles | in |
| `seat/` | Which place one is in, and the keys that belong to it | `useSeat`, `takeSeat` | Get rid of loading screens (no loading between places: on its branch) | in |

## Known to differ still

- The superweapons' explosions and strikes are not on `made/battle/` yet.
- The colonies' new houses and roads are in their trial folder (`scripts/space-age/made-worlds/colony/`), not in `made/`.

## Traps

- Nothing long in one go while he flies or walks: a piece of more than about 4 ms is seen as a stop. Make it with `runtime/quiet.js`.
- Any new place must wait for `sceneReady(...)` and `finish.ready()` before its first picture, or it stops while shaders are made.
- A shape whose buffer grows must `dispose()` first, or only the first 64 are ever drawn.
- A shape whose farthest distance is 700 m or less is left out of the mirror.
- Every file in `made/worlds/` counts as a world in the tests: helpers go elsewhere.
- Hand every page `Math.max(0, …)` for the time that went by: it can run backwards after a long load.
