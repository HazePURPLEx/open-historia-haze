# Weapons on foot: how they feel and what they do to people and buildings

State, 1 January 2027: **every people reacts to weapons as humans do** (see "Other peoples"); **every weapon has its own feel, sound and damage**: pistol, shotgun, rifle, long rifle, coil rifle, beam rifle, rocket launcher, the steel swords, the laser sword, and a new one, the nuclear launcher. Branch `weapons/on-foot`, from `claude/project-thread-qezx2r` (`a67d6c008`). No pull request yet.

There is still one system. The weapons that were there, their prices and saves are what they were (their numbers changed on 1 January, see "Each weapon its own") (`runtime/carriedArms.js` has one more look, "Laser, an edge of light", and one more kind, `nuke`); new is what one feels, sees and hears. Both places a weapon is fired in use it: `arms/fight.js` (colonies, the land, everywhere he walks) and `made/law/gun.js` (the streets of a made city).

## What the rifle does now

| | |
| --- | --- |
| **In the hand** | A short push back and a small climb: the owner wants no heavy recoil, but weapons that sound and destroy (31 December). On its way to his eye it goes in a bow. While he loads, each thing struck home is felt. It smokes after a long burst. With Reduce motion nothing shakes and the fire is dimmer |
| **Fire and sound** | New fire at the muzzle, never the same twice. It lights walls, floor and people 20 m round. The shot is a crack, a deep blow, the works of the weapon and an echo that the street throws back |
| **Sign of a hit** | Four strokes round the middle: white; larger and golden for the head; red when it killed. A small sound with each |
| **Walls** | Holes with a pale chipped rim on stone, dents with a bright lip on metal, chips that fly, fall and lie there. **After four shots close together a piece of the wall's face comes off** in rubble and dust (the wall stands and still stops shots) |
| **Glass** | A star of cracks. With the second shot close by the pane breaks: a jagged hole over 2 m wide at most, splinters on the ground, and the next shots fly through it |
| **Lamps** | The piece that was hit flickers and stays dark, also in the signs over shops |
| **People** | They bend where it struck them (head, body, arm, leg), stagger, wince, limp after a leg. Seven ways to go down, by where and how hard they were hit, never the same twice running; with a wall at their back they slide down it. A wall stops the push of a shot; nobody hops to the side or through it (`shoved` in `struck.js`, `along` in `folk.js`, for everybody who walks, not only who is shot) |
| **Blood** | A spray the way the shot went, splashes on the wall behind and on the ground, wounds that spread through the clothes, a pool under whoever lies dead. "Full" also: more of it, it runs down walls, whoever is hurt leaves drops. Every Liss' is blue. Robots have none: their bullet holes are burnt |

**Setting:** Settings, beside Reduce motion: "Blood in fights on foot": Off, Normal (as it begins), Full. `MAP_SETTING_KEYS.gore`, kept on the device, not in the save.

## A sheet for each weapon (31 December, evening)

The owner: "the plan was to have dozens and dozens of weapons". So each of the 52 weapons (each look of `runtime/carriedArms.js`) has a row of its own in **`arms/sheets.js`**: its shot, its kick, its fire, what it does to walls and how it wounds. **What a row leaves out is as its kind has it** (`feel.js`), so a row can be empty and is filled one word at a time.

**A new weapon:** its look in `ARM_LOOKS`, who carries it in `CARRIED_BY`, its shape (`models.js`), and a row in `SHEETS`, `{}` at first. For a sound of its own: a line in `SHOTS` (or `BEAMS`) of `scripts/space-age/sound/arms.py`, then `python arms.py <the library> <folder> shot-<name>`, the files into `public/audio/arms`, and `sound: "<name>"` in its row. `sheets.test.js` says what is missing.

**Harm, speed and reach are not in a row**, and a test keeps them out: they are those of the kind, as before. Whether weapons of one kind should differ in them is the owner's to say; he has been asked.

## Sound (31 December, evening)

The owner: "they sound a bit cartooney atm and not like real weapons". The tones that slid down and the beeps are gone. The weapons and what they strike are now **147 files, 2.4 MB, in `public/audio/arms`**, made by `scripts/space-age/sound/arms.py`.

- **Shots and bursts are recordings of real guns.** The owner gave us "The Free Firearm Sound Library" (CC0, credited in `CREDITS.txt`): 22 guns, close by and from some way off. Which weapon has which gun is `SHOTS` in `arms.py`: the dark grey rifle an AR-15, the plain one an AK-47, the light grey one an SKS, the white long rifle a Tikka, the white and grey shotgun a Benelli Nova, the white and orange pistol a Walther. The weapons of other peoples have a real gun too, slower or faster, with something of their own over it. Coil rifles have a real crack with lightning in it; a rocket's burst is a shotgun and a rifle slowed to less than half.
- **Not recordings:** beams, the laser sword, blades, the metal of a weapon that moves, and what a shot meets (stone, metal, glass, a body). The library has none of those.
- The library itself (330 MB) is not in the repository. To make the files again one needs it: `python arms.py <the library> <folder> [names…]`.
- Each weapon has two or three of its own shot, never the same twice running. Farther off it is quieter, duller and later.
- Fetched when he takes a weapon in his hands: some 60 files that every weapon needs, and the few of that one.
- **New: they obey Settings, "Sound effects" and its volume.** Until now sounds on foot ignored both.
- Steps, wind, the alarm and the animals are as they were.

## The others

| | |
| --- | --- |
| **Pistol** | A short dry crack. Small holes; five close together break a piece off the wall |
| **Shotgun** | A heavy blow with a long echo, then the pump. One shot up close takes a piece out of a wall or a whole pane, and throws people back |
| **Long rifle** | The loudest crack, rolling away between the houses. One shot leaves a crater over a metre wide |
| **Coil rifle** | The coils, the crack, and lightning in it. A molten hole that glows and cools; the wound is burnt. Still goes through everybody in its way |
| **Beam rifle** | Melts a glowing line into whatever it is drawn along, and a hole where it rests. A pane breaks after a sixth of a second. **Whoever dies of it is cut through where it was**, as by the laser sword |
| **Rocket launcher** | A crater and soot, rubble, panes and lamps that break all round, people thrown |
| **Steel swords** | Cut through whoever dies of them, as the laser sword does, but they bleed. A scratch in walls, sparks and a ring on metal |

**Torn off:** with blood on "Full", whoever dies of a shot in the head, an arm or a leg from the shotgun (within 4.5 m) or the long rifle (at any distance; in a made city only within about 5 m, where people are whole models) loses it, and up to three (rocket) or five (nuclear) of those nearest to a burst are torn apart.

## The nuclear launcher

A new kind, `nuke`, our own design: a short fat tube with a glowing round warhead in four claws. A white flash, a fireball that climbs into a mushroom cloud about 34 m high and hangs there for some 20 seconds, a ring of dust, panes and lamps that break up to 46 m off, burnt ground, a long roar that rolls away for ten seconds. **Buildings stand.** Everybody within about 20 m dies who has no wall before them; of those within 7.5 m only ash is left (not with blood off). He himself is never hurt by it, as with the rocket.

**How he gets it:** a colony's garrison sells every kind, so it sells this one: 250,000 (the owner was told; one number in `runtime/shop.js`). In the panel of any of his things, "As a weapon it is", it is on the list as well. The Liss' shop doesn't sell it. In a colony it breaks the dome: the air goes, as it does whenever enough panes go.

With Reduce motion the flash is a quarter as bright and nothing shakes.

## The laser sword

**How he gets it:** any sword he owns can look like it: open the sword among his things, "Which one it is", "Laser, an edge of light". It does 150 of harm, twice a second, as far as 2.8 metres, and no shop sells it (shops were not to be changed). The other swords are as they were.

| | |
| --- | --- |
| **In the hand** | A dark spine that carries a flat sheet of white-hot light, our own design. It crackles low like a torch, louder in a stroke, lights the street round him, and leaves a sheet of light behind it |
| **People** | Whoever dies of it is cut through **where he looks**: the head, the body, an arm, or both legs. The parts slide apart along the stroke, fall with their weight and stay there. The cut is burnt black, with embers that go out in a few seconds. Whoever outlives it keeps a burnt cut |
| **Walls and metal** | A long cut that glows white, orange, red, and stays black. Sparks |
| **Glass** | The pane breaks at once |
| **The law** | As with every sword: quiet, only who stands near sees it |

**With the blood setting:** Off: nobody comes apart and nothing is burnt into them, they fall as from any sword. Normal: they come apart, the cut is burnt shut and doesn't bleed. Full: also flesh and bone in the cut, and some blood on the wall.

**How it works** (`cleave.js`): the parts are drawn with the person's own shapes and materials. Each has bones of its own, and the texture those are handed to the graphics card in also says where the cut goes, so nothing new has to be made ready when it happens. The part that stood falls as `struck.js` has it, the others are stiff things that tumble. `laser.js` is the sword, `EDGE` in `feel.js` how it feels, `marks.js` kind `slash` the cut in a wall, `impact.js` `slices`.

**Not cut through:** the hunters of the hive. High people in the city are not either: their body belongs to `made/law/high.js`. They die of it as before, with sparks.

## Other peoples (1 January)

The owner: "Yes do it" to flinching, wounds, falls and cutting for all the other species, and blue blood for every Liss. These are the 51 bodies out of a file (`races/found.js`, `public/space-age/races`): Hurn, Kessari, Orrukai, Naiun, Othraun, Ouranth, Ennu, Velune, Ordin, Thrum, the Liss with faces of their own, the police, Jiro Ash and the guard robots. Nothing in the files was changed.

| | |
| --- | --- |
| **Hit** | They bend where it struck them, stagger and limp, with their feet on the ground |
| **Fall** | The same falls as humans, put on their own bones, then set on the ground by their own shape: horns, tails, capes, wings and gowns lie where they can. Whoever wears a long gown doesn't kneel. A snake sinks over her coils. The Thrum's worker folds its six legs or rolls over |
| **Where a shot meets them** | Their real surface, by some 6,000 points spread over it. It flies through capes, wings and hair, and past a thin waist. A tail or a further arm counts half, as limbs do. A gown counts as legs |
| **Wounds** | On their own skin and clothes, where they were hit, on the fine body and on the one seen from afar |
| **Cut and torn off** | As humans: head, body, arm, legs. The cut is as wide as they are there. Capes and wings go with the upper half, tails and skirts with the lower. A gown is cut at the waist, a snake above her coils, the Thrum's worker across the body. Robots glow inside and don't bleed |
| **Blood** | Blue: every Liss (`bloodFor` in `gore.js`). None: the guard robot, the Ordin soldier, the Orrukai breaker. Red: all others. A new body of a Liss with a name of its own, or of a machine, goes on the two lists there |

**How it works:** `races/stricken.js`. Our own rig (`scene-maker/assets/skeleton.json`, fetched once when the first of them is seen) is posed by the same falls, and each of their bones turns as ours does, from how they stood. A body whose bones have the names the others have needs nothing else.

**Small things left:** cut in two, the Kessari queen's guard leaves the end of her spear in the air and the cup bearer a splinter of her cup, because those points hang on the wrong bone in the file. Some long gowns sink a little into the ground.

**Where they can be shot in the game today:** wherever weapons work and they walk about. That is a colony on foot, and a city of the Fate Engine once its crowd has such bodies (now only the common Liss). On stations and in the older cities of other peoples he has no weapon in his hand, as before.

**Also mended:** the flesh in the cut of whoever wears loose clothes was missing. A sword or a shot no longer stops the picture: see Speed. In the Liss' city the hair of some people could not be drawn after the cut was added.

## Each weapon its own (1 January)

The owner said yes to weapons of one kind differing in damage, speed and range. What each does stands in `OWN` in `runtime/carriedArms.js`, over the numbers of its kind (`ARMS`); ask `armWith(kind, look)`, never `ARMS`, for what is in his hand. "Plain" is the kind itself. **None does less in a second or reaches less far than its kind did** (a test), so nothing he owned got worse. Also different where it fits: how wide it spreads, how hard it kicks, how near the scope brings, how many go in. Prices are as they were.

| Kind | Which | Harm | Reach | Shots or blows |
| --- | --- | --- | --- | --- |
| Pistol | White and orange, with a screen | 36 | 260 m | 7.7 a second |
| Pistol | Rusty, patched with tape | 52 | 200 m | 5 a second |
| Pistol | Plain | 34 | 200 m | 7.1 a second |
| Pistol | Black iron thorns and an eye of fire | 100 | 240 m | 2.6 a second |
| Shotgun | White and grey | 9 × 15 | 70 m | 1.6 a second |
| Shotgun | Plain | 9 × 15 | 70 m | 1.2 a second |
| Shotgun | Olive green | 9 × 17 | 110 m | 1.3 a second |
| Shotgun | Black iron and fire | 9 × 24 | 70 m | 1 a second |
| Rifle | Dark grey | 32 | 600 m | 13.3 a second |
| Rifle | Light grey | 44 | 750 m | 10 a second |
| Rifle | Plain | 32 | 500 m | 12.5 a second |
| Rifle | Pearl | 25 | 500 m | 20 a second |
| Rifle | Black iron and fire | 68 | 500 m | 6.7 a second |
| Rifle | Bare metal | 52 | 650 m | 8.7 a second |
| Rifle | Brass and blue enamel | 36 | 550 m | 11.8 a second |
| Rifle | Rust, yellow paint and three barrels | 30 | 500 m | 18.2 a second |
| Rifle | Black thorns and a violet moon | 38 | 900 m | 12.5 a second |
| Long rifle | White and steel | 260 | 2500 m | 0.8 a second |
| Long rifle | Plain | 260 | 1500 m | 0.7 a second |
| Long rifle | Wood and leaves | 200 | 1500 m | 1.2 a second |
| Long rifle | Silver vines and a violet rose | 340 | 2000 m | 0.7 a second |
| Coil rifle | Steel plates and blue light | 200 | 2000 m | 1.2 a second |
| Coil rifle | Plain | 170 | 1500 m | 1.2 a second |
| Coil rifle | Dark steel and green tanks | 130 | 1500 m | 2 a second |
| Coil rifle | Dark glass and violet light | 300 | 1500 m | 0.8 a second |
| Coil rifle | Pearl | 110 | 1500 m | 2.5 a second |
| Coil rifle | Bare metal | 380 | 1500 m | 0.7 a second |
| Coil rifle | Brass and blue enamel | 150 | 1500 m | 1.7 a second |
| Coil rifle | Black and red lacquer | 220 | 1800 m | 1.1 a second |
| Beam rifle | Black, with an open tube of light | 260 a second | 900 m | held |
| Beam rifle | Plain | 240 a second | 800 m | held |
| Beam rifle | Violet crystal and silver edges | 300 a second | 800 m | held |
| Beam rifle | Black iron and molten glass | 360 a second | 800 m | held |
| Beam rifle | Lightning in glass | 280 a second | 1000 m | held |
| Beam rifle | Pearl | 250 a second | 1400 m | held |
| Beam rifle | Black iron and fire | 330 a second | 800 m | held |
| Beam rifle | Dark glass | 250 a second | 1200 m | held |
| Beam rifle | Cream and lavender | 265 a second | 1100 m | held |
| Sword | Plain | 100 | 2.5 m | 1.8 a second |
| Sword | Short, broad and grey | 100 | 2.5 m | 3.3 a second |
| Sword | Laser, an edge of light | 150 | 2.8 m | 2 a second |
| Sword | Violet crystal | 120 | 2.7 m | 2 a second |
| Sword | Black steel with violet signs | 160 | 3 m | 1.4 a second |
| Sword | Pearl and golden wings | 100 | 2.6 m | 2.6 a second |
| Sword | Green stone and bronze | 140 | 2.6 m | 1.7 a second |
| Sword | Blue, curved like a wave | 110 | 2.9 m | 2.2 a second |
| Sword | Bronze thorns and fire | 200 | 2.9 m | 1.3 a second |
| Sword | From dusk to pale light | 100 | 2.8 m | 2.4 a second |
| Sword | Bronze with a white edge | 130 | 2.6 m | 1.8 a second |
| Sword | Old steel and brass | 115 | 2.7 m | 2.1 a second |

Somebody has 100 of health. The launcher and the nuclear launcher have one of each. The sword's number on the Rules & AI page is a plain sword's now, and the others are more in the same measure; the city never asked for that number and still doesn't.

**Where he reads them:** on a weapon in his equipment ("Change", then "Which one it is"), and on the card of a weapon that lies in a shop of a city. Choosing another one there changes what it does at once, also in his hand.

**Aiming in the city:** he can shoot while he aims. The page heard only the first of two mouse buttons (`CityWalk.jsx`).

**Found on the way:** choosing a weapon's kind or look in the equipment did nothing in the save, because what was chosen was read too late. Both are mended. "Looks like", "Colour" and "Hidden" in the same box (`wornPanel.jsx`) have the same fault: for whoever works on the inventory.

## Files (all in `src/Game/Space/arms/`)

- `sheets.js`: a row for each weapon over what its kind has. Ask there (`feelOf`, `edgeOf`), not in `feel.js`.
- `feel.js`: how each kind feels. **A kind that is not in `FEEL` is as it was before**, so each of the others is switched on by its row there.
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
| Ways a burst is followed to panes, lamps and walls | 44 a rocket, 150 a nuclear warhead | A thousandth of a second a picture is spent on them, so they break one after the other |
| Puffs of fire and smoke | 560 (460 before) | The oldest go |
| Broken panes one can shoot through | 40 | The oldest close again |

## Speed

Measured here without a graphics card, in the Liss' street at `graphics=high`, steady fire while turning: the weapon's own work takes 1.0 to 1.4 ms a picture, before it was 0.6 to 0.8 ms, on a slow machine with two cores. Six more drawings among 627. **Pictures a second on a real graphics card are not measured.** Only the owner's PC can say whether it stays above 90. (Measured before chips went to 260 and walls got craters.) Cutting somebody through takes 3 to 8 ms once, on the same slow machine, and 0.02 ms a picture once the parts lie still; each part is drawn as a person is.

**1 January:** each shot and each stroke looked at every triangle of the town for a wall: 45 ms a shot and 110 ms a stroke here, in Mars Base. It asks by boxes now (`wallsOf` in `surface.js`, the same answer as three.js's, checked by a test): 3 to 11 ms with everything else that a shot does, and 2 to 9 ms for a stroke that cuts somebody in two. Following a shot to a body out of a file takes 0.02 ms.

## Needed from other teams (nothing of theirs was changed)

0. **City page, first of all** (`made/doings/CityWalk.jsx`): **in the city one can't shoot while aiming.** It listens to `pointerdown` and `pointerup`, and a browser sends those only for the first button that goes down and the last that comes up; with the right one held, the left one is never told. It was so before this branch. Mend: `mousedown` and `mouseup` in their place, with the same functions, as `walk/useFoot.js` has it.
1. **Crowd** (`made/crowd/alarm.js`, `moves.js`): within 5 m the people of the city are whole models and jerk and bleed as everywhere. Farther off they only have the two falls of the crowd. Wanted: `down(one, push, how)` with three or four more baked falls, and a short movement for a hit that doesn't kill.
2. **Crowd**: also within 5 m the fall itself is the crowd's own; only the jerk is laid over it.
3. **Builder** (`made/look.js`): a lamp that is shot goes dark, its light on the ground stays, as that is painted into one picture for the whole city.
4. **High people** (`made/law/law.js` `near`): with their body in what it gives (`body: shown.get(one)?.body`), the laser sword could cut them through as well.
5. **Furniture of the older places** (`human/things.js`) lets go of its points once drawn, so shots fly through it, as they did before.

## Not tested

Tried here: every weapon in Mars Base and in the Liss' city (which runs on the Fate Engine). With the laser sword: Mars Base and the Liss' city by night on "low" (the law, being caught, the dead taken away, somebody cut seen from 5 to 14 m). Not tried with it: a colony in the game itself, robots, somebody who sits, a shielded high person.

A real graphics card, the Windows app, Windows' shader compiler, sound by ear (it was measured and looked at as pictures; nobody but the owner has heard it), a phone, the game itself (only its two trial pages), worlds other than Mars Base and the Liss' city. Other peoples were tried in Mars Base (12 of them with every kind of weapon) and all 51 on a bare stage, each felled and cut at the head, the body and the legs, half of them shot in the leg and half in the head; not in the game itself.

## NEXT

The update notice, together with the pull request.

Build and look: `scripts/space-age/arms-test/build.mjs <folder>` (Mars Base) and `scripts/space-age/city-life/build.mjs <folder>` (the city, the rifle is key 2).
