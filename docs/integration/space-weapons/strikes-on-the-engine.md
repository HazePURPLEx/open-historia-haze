# Explosions and strikes on the Fate Engine

What a superweapon does to a world stands in the engine now: `src/Game/Space/made/strikes/`. Any other design can take it from there.

| File | What one gets |
|---|---|
| `fireballs.js` | `blown(at, since, size, …)` and `createFireballs()`: something blows up, with the fire of the battles (`made/battle/gas.js`). By the second, so that a film can be wound forwards and back. |
| `impact.js` | `createImpacts(hits, …)`: craters with a rim and a molten floor, thrown rock, dust, a cloud and a wave over the ground. `soil`, `wet`, `cloud`, `runs` change it. |
| `effects.js` | flashes, beams, thrown sparks, cracks with fire in them, ice from the poles, a star that falls in on itself |
| `overGround.js` | a storm, waves of dust over a whole world, a burnt trench, night that spreads |
| `breaking.js`, `strike.js` | a world that comes apart, and where a beam meets its ground |
| `drawnIn.js`, `heldHole.js`, `gather.js` | what a black hole pulls in, the hole itself, light drawn together before a shot |
| `rock.js` | lumps of rock, and the stone they are made of |

All of it is measured in a frame where the world (or star) is one in size, at 0. Put the meshes in a group and place, turn and size that.

## What looks different
- The Long Stone: a ball of fire, then a true crater, thrown rock, dust and a wave over the ground. Before: a round glow, flat rings and sparks.
- Ships hit by the Flare Hook, the Mirror Shore and the Rookery burst into balls of fire. Before: a round glow.
- The same where the Core Thief opens the ground, and where the moon thrown by the Grasp comes down.
- The dust of every crater has lumps that shade one another.
- The burst of a world uses the engine's block of noise and not one of its own. It looks as it did.

## Windows
In Windows' own shader compiler: the ground of a crater 1.4 seconds (was over 5), the waves of dust 1.0 (was 2.9). The pictures are the same.

## Seen in the built game

The Long Stone thrown at Venus from its own bridge:

![Fire](pictures/strikes-on-the-engine/long-stone-fire.jpg)
![Crater](pictures/strikes-on-the-engine/long-stone-crater.jpg)

On the map, before (top) and after (bottom):

![Before and after](pictures/strikes-on-the-engine/long-stone-before-and-after.jpg)

Not measured: the speed on a real graphics card.
