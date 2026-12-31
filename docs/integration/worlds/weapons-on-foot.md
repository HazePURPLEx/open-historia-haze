# Weapons on foot: how they feel and what they do to people and buildings

State, 31 December 2026: **the rifle is finished as the example, and the laser sword the owner asked for next. The other weapons are as they were** and wait for his yes. Branch `weapons/on-foot`, from `claude/project-thread-qezx2r` (`a67d6c008`). No pull request.

There is still one system. The weapons, their numbers, prices and saves are what they were (`runtime/carriedArms.js` only has one more look, "Laser, an edge of light"); new is what one feels, sees and hears. Both places a weapon is fired in use it: `arms/fight.js` (colonies, the land, everywhere he walks) and `made/law/gun.js` (the streets of a made city).

## What the rifle does now

| | |
| --- | --- |
| **In the hand** | A short push back and a small climb: the owner wants no heavy recoil, but weapons that sound and destroy (31 December). On its way to his eye it goes in a bow. While he loads, each thing struck home is felt. It smokes after a long burst. With Reduce motion nothing shakes and the fire is dimmer |
| **Fire and sound** | New fire at the muzzle, never the same twice. It lights walls, floor and people 20 m round. The shot is a crack, a deep blow, the works of the weapon and an echo that the street throws back |
| **Sign of a hit** | Four strokes round the middle: white; larger and golden for the head; red when it killed. A small sound with each |
| **Walls** | Holes with a pale chipped rim on stone, dents with a bright lip on metal, chips that fly, fall and lie there. **After four shots close together a piece of the wall's face comes off** in rubble and dust (the wall stands and still stops shots) |
| **Glass** | A star of cracks. With the second shot close by the pane breaks: a jagged hole over 2 m wide at most, splinters on the ground, and the next shots fly through it |
| **Lamps** | The piece that was hit flickers and stays dark, also in the signs over shops |
| **People** | They bend where it struck them (head, body, arm, leg), stagger, wince, limp after a leg. Seven ways to go down, by where and how hard they were hit, never the same twice running; with a wall at their back they slide down it |
| **Blood** | A spray the way the shot went, splashes on the wall behind and on the ground, wounds that spread through the clothes, a pool under whoever lies dead. "Full" also: more of it, it runs down walls, whoever is hurt leaves drops. The Liss' is blue. Robots have none |

**Setting:** Settings, beside Reduce motion: "Blood in fights on foot": Off, Normal (as it begins), Full. `MAP_SETTING_KEYS.gore`, kept on the device, not in the save.

## The laser sword

**How he gets it:** any sword he owns can look like it: open the sword among his things, "How it looks in your hand", "Laser, an edge of light". It is a look like the others: harm, reach and speed are those of every sword, and no shop sells it (shops were not to be changed). The other swords are as they were.

| | |
| --- | --- |
| **In the hand** | A dark spine that carries a flat sheet of white-hot light, our own design. It hums, louder and higher in a stroke, lights the street round him, and leaves a sheet of light behind it |
| **People** | Whoever dies of it is cut through **where he looks**: the head, the body, an arm, or both legs. The parts slide apart along the stroke, fall with their weight and stay there. The cut is burnt black, with embers that go out in a few seconds. Whoever outlives it keeps a burnt cut |
| **Walls and metal** | A long cut that glows white, orange, red, and stays black. Sparks |
| **Glass** | The pane breaks at once |
| **The law** | As with every sword: quiet, only who stands near sees it |

**With the blood setting:** Off: nobody comes apart and nothing is burnt into them, they fall as from any sword. Normal: they come apart, the cut is burnt shut and doesn't bleed. Full: also flesh and bone in the cut, and some blood on the wall.

**How it works** (`cleave.js`): the parts are drawn with the person's own shapes and materials. Each has bones of its own, and the texture those are handed to the graphics card in also says where the cut goes, so nothing new has to be made ready when it happens. The part that stood falls as `struck.js` has it, the others are stiff things that tumble. `laser.js` is the sword, `EDGE` in `feel.js` how it feels, `marks.js` kind `slash` the cut in a wall, `impact.js` `slices`.

**Not cut through:** the hunters of the hive, and bodies out of a file (Hurn, robots of the hive's kind): they have no bones we know. High people in the city are not either: their body belongs to `made/law/high.js`. They die of it as before, with sparks.

## Files (all in `src/Game/Space/arms/`)

- `feel.js`: how each weapon feels. **A kind that is not in `FEEL` is as it was before**, so each of the others is switched on by its row there.
- `surface.js`: follows a shot to the very triangle it meets and says what that is made of. Reads the shapes as they are drawn and changes nothing in them.
- `marks.js`: holes, cracks, broken panes, dead lamps, blood. Cut out of the triangles they lie on, so they bend round corners. They only darken or lighten what is there, so they are lit as their wall is, in every place.
- `debris.js` chips; `gore.js` blood and the setting; `wounds.js` wounds on a body; `struck.js` (pure) how somebody takes a hit and falls; `impact.js` puts them together for both places.
- `impact.test.js` checks all of it.
- Changed: `hold.js`, `sounds.js`, `sparks.js`, `people.js`, `fight.js`, `made/law/gun.js`; one line in `walk/scene.js` (a town keeps four bytes a triangle, so that a shot still knows glass from stone after the shape's own numbers are let go of).

## What the owner said about the example

"We don't need heavy recoil, just weapons to feel like weapons when they shoot, sound and cause devastation." So for every weapon that follows: little kick, a full sound, and damage one sees. `FEEL.rifle.climb` went from 1.25 to 0.4 and what his eyes feel to a third.

## Limits

| What | At most | What happens then |
| --- | --- | --- |
| Marks, blood included | 260, 9,000 triangles | The oldest quarter fades, the newest take their room |
| Marks laid in one picture | 3 | The rest come in the next pictures |
| Chips and splinters | 260, 9 seconds each | The newest replace the oldest |
| Sparks, dust, drops of blood | 900 (as before) | The same |
| Wounds on one body | 6 | The same |
| Parts cut off that lie about | 8 | The oldest body melts away |
| Cuts through one body | 1 | Whoever lies there is not cut again |
| Broken panes one can shoot through | 40 | The oldest close again |

## Speed

Measured here without a graphics card, in the Liss' street at `graphics=high`, steady fire while turning: the weapon's own work takes 1.0 to 1.4 ms a picture, before it was 0.6 to 0.8 ms, on a slow machine with two cores. Six more drawings among 627. **Pictures a second on a real graphics card are not measured.** Only the owner's PC can say whether it stays above 90. (Measured before chips went to 260 and walls got craters.) Cutting somebody through takes 3 to 8 ms once, on the same slow machine, and 0.02 ms a picture once the parts lie still; each part is drawn as a person is.

## Needed from other teams (nothing of theirs was changed)

0. **City page, first of all** (`made/doings/CityWalk.jsx`): **in the city one can't shoot while aiming.** It listens to `pointerdown` and `pointerup`, and a browser sends those only for the first button that goes down and the last that comes up; with the right one held, the left one is never told. It was so before this branch. Mend: `mousedown` and `mouseup` in their place, with the same functions, as `walk/useFoot.js` has it.
1. **Crowd** (`made/crowd/alarm.js`, `moves.js`): within 5 m the people of the city are whole models and jerk and bleed as everywhere. Farther off they only have the two falls of the crowd. Wanted: `down(one, push, how)` with three or four more baked falls, and a short movement for a hit that doesn't kill.
2. **Crowd**: also within 5 m the fall itself is the crowd's own; only the jerk is laid over it.
3. **Builder** (`made/look.js`): a lamp that is shot goes dark, its light on the ground stays, as that is painted into one picture for the whole city.
4. **High people** (`made/law/law.js` `near`): with their body in what it gives (`body: shown.get(one)?.body`), the laser sword could cut them through as well.
5. **Furniture of the older places** (`human/things.js`) lets go of its points once drawn, so shots fly through it, as they did before.

## Not tested

Tried here with the laser sword: Mars Base and the Liss' city by night on "low" (the law, being caught, the dead taken away, somebody cut seen from 5 to 14 m). Not tried with it: a colony in the game itself, robots, somebody who sits, a shielded high person.

A real graphics card, the Windows app, Windows' shader compiler, sound by ear, a phone, the game itself (only its two trial pages), worlds other than Mars Base and the Liss' city, bodies out of a file (Hurn, robots: they bleed or spark, but don't jerk).

## NEXT, after the owner's yes

One weapon at a time, each pushed: a row in `FEEL`, its own fire and sound, its own marks.

1. Shotgun, pistol, long rifle: the same marks, larger or smaller; the shotgun throws people back.
2. Beam and coil rifle: melted, glowing edges, burnt lines, wounds that are burnt shut.
3. The steel swords, if he wants it: the same cuts, with blood instead of embers. Rocket launcher: soot, a ring of broken windows, people thrown.
4. The update notice, together with the pull request.

Build and look: `scripts/space-age/arms-test/build.mjs <folder>` (Mars Base) and `scripts/space-age/city-life/build.mjs <folder>` (the city, the rifle is key 2).
