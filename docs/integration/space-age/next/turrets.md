# Turrets and guard drones
Thread "Build space battles", 28 and 29 December 2026.

## What they do
Turrets and guard drones stand at the pirates' base. They turn, aim and shoot by themselves, only at whoever fights those who own them, never at a guest. A turret doesn't move and has no shield; both can be shot to pieces. They count in how strong the base is, with the pirates' ships so much fewer: a base isn't harder to take than before. A battle nobody flies counts them too.

## Their eight numbers
Rules & AI, "Battles in space": `b-turrets` 4, `b-turret-reach` 4 km, `b-turret-harm` 6 a shot, `b-turret-holds` 300, `b-drones` 4, `b-drone-far` 2.5 km, `b-drone-harm` 0.95 a shot, `b-drone-holds` 26.

## Where it is
- `src/runtime/space/battleKinds.js` "turret" and "drone"; `age/battles.js` `guardsOf`; `age/bands.js` `foeOf`.
- `src/Game/Space/fly/battle/battle.js` how they aim; `lair.js` where they stand on the rock.
- `src/Game/Space/guns/looks.js` whose look how. `lightOf(party)`: the one light of a people, which its shots have too (`graphics-check/COLOURS.md`).
- `scripts/space-age/parts/guns.mjs` makes them out of jj's models: cut where they turn, letters and signs painted over.

## Out of which models
All from Meshy, CC0, sent by jj on 28 December: gatling: "Sentinel Gatling Turret" (pirates, green Liss); arc: "Arc Cannon" (Earth, Ordin); siege: "Neon Siege Turret" (Liss, violet Liss, Hurn); clock: "Turm" (Kessari); drone: "SciFi Defender Droid". Only those of the pirates are in the game; the others wait until somebody of theirs is fought.

## Stations
Nobody attacks a station in the game, so none has turrets. Whoever adds that gives the side `ships: { ...ships, ...guardsOf(world) }` and the places they stand on, as `lair.js` does.
