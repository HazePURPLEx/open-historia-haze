# The guard robot, the battle suit, the silver soldier, Jiro Ash and the space police

LOOKS ONLY. WHO EACH ONE BELONGS TO IS OPEN (the owner, 28 Dec 22:09): "Design alien races to meet" looks at all finds together and decides. None of them carries a people's sign, name or colours, so the owner can change without touching the model. Nothing here is in the game, and no rules or numbers are made.
All five come from the owner, all CC0 (proof: `/mnt/project-files/licences/meshy/`).

`light-models/`: each one light, with bones and moves, opened and tried in three.js, the game's own engine.

| File | Who | Triangles | Size | Tall | Moves |
|---|---|---|---|---|---|
| `aurora.glb` | guard robot (its 07 is off; the number is a small sheet of its own, the mesh `aurora-number`, on the bone `chest`: another number is only another picture) | 90,234 | 8.8 MB | 2.10 m | walk, stand, blow (stops somebody with the flat of its hand) |
| `suit.glb` | the battle suit | 90,000 | 6.7 MB | 2.00 m | walk, carry (walks with a rifle in both hands), stand, blow (aims and fires) |
| `soldier.glb` | the silver one, an Ordin (`aliens/WHO-HAS-WHAT.md`): its red light is ice white since 29 Dec, by `graphics-check/COLOURS.md`; as the owner sent it: `soldier-red.glb` | 89,998 | 7.9 MB | 2.50 m | walk, stand, blow |
| `jiro.glb` | Jiro Ash; the sword is the mesh `jiro-held`, on the bone `handR` | 108,020 (sword 8,020) | 9.4 MB | 1.95 m | walk, stand, blow |
| `enforcer.glb` | space police, black armour | 21,945 | 2.4 MB | 1.85 m | walk, stand, blow (aims a pistol), search |
| `officer.glb` | space police, the second officer (the owner's Cyber_Sentinel_20261210): cape and ear points off, blue light made green | 93,187 | 7.9 MB | 1.90 m | walk, stand, blow (aims a pistol), search |

- Metres, feet on 0, facing +z in three.js. The moves are done on the spot; the number in a walk's name is its metres a second ("walk 0.76").
- The weapons are not in the files: they are the game's own (`src/Game/Space/arms/models.js`). Where they lie in the hands: `held` in `film/robot_moves.py`.
- Two colour pictures a body are 2048 wide. No finger bones in the first five: their hands keep the shape they were sculpted in. `officer.glb` has them (`fingR`, `nailR`, `thumbR` and the same for L): four fingers bend together, the thumb by itself.
- `blender/`: the same bodies for Blender, for pictures and films.
- How it was made: branch `claude/project-thread-hskus3`, `scripts/space-age/alien-looks/` (`models/own-body.py`, `own-bones.py`, `lights.py`; `film/robot_moves.py`, `robots.py`, `light-model.py`).
- Pictures: `five-standing-and-fighting.jpg`, `three-guards-with-numbers.jpg`. Films: `five-moving.mp4` (all five, 67 seconds), `clips/` (one each).
- Standing is a loop of 6 seconds: the weight goes from leg to leg, the head looks round, each body begins somewhere else in the loop. Start copies of one body at different times too.
- The crates in the search are from `space-age/shared-props`: "Wooden Military Crate" by Prabhjinder Singh, "Old Military Crate" by Jack Mavar and "Ammo Box", Poly Haven (CC0). They are in the film only, not in `enforcer.glb`.
- Graphics check (28 Dec 22:42): all five pass by the film. Still to send once they stand in the built game: a usual view, a close-up and ten seconds.
- The officer: `models/own-cut.py` takes the cape and the points off first. Picture `two-police-officers.jpg`, film `clips/officer.mp4`.
- Both police officers carry the same signs: a band of squares on the shoulders, a badge on the chest, POLICE on the back. Each sign is a thin mesh of its own (`<who>-sign-<number>-<what>`): hide it and the body is bare, change its picture and it belongs to somebody else. Made by `models/signs.py`. The films were drawn before the signs and before the small lamps on the second officer's lower legs were taken off; the pictures and the .glb files have both changes.
- The films still show the silver one with red light; `silver-robot-ice-white.jpg` shows it as it is now.
