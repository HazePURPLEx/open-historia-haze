# Space has sound: music, techno, black holes, the hyperdrive

**28 December 2026 · Claude, "Give space sound and music" · `claude/project-thread-519i34`.** Built on `try/editor` `f104b4f3c`.

## For the owner

Space has its own music now: the exploring piece and the two techno pieces, one after the other. A black hole hums when you come close, and a fleet you send to another star is heard leaving. Settings, Sound has a volume for the sound effects. Your own ship has its engine and its guns, each of the four different, and the way to another world is heard for as long as it takes. The battle music is in the game's files too, and is heard once there are battles to fly in. Waiting for you: whether both techno pieces stay.

## What changed

- `public/audio/space`: the files, 5.2 MB, all made by `scripts/space-age/sound` (its README says how). Nothing of anybody else is in them.
- `src/runtime/spaceSound.js`: plays them. The music takes turns: Exploring twice round (2 min 25 s), a techno piece twice round (2 min 55 s), Exploring, the other techno piece, and again. Out of Space and back, it goes on where it was.
- `src/runtime/ambientMusic.js`: a new scene, `space`. While the Space screen is open the game's own music goes out, and comes back after. The loading music still runs to its end first. The war room keeps its music.
- `src/Game/Space/SpaceMap.jsx`, `zoom/holes.js`: the hum, from two light years off, louder on the way in.
- `src/Game/Space/sentToStar.js`, `useSpaceSaid.js`: the hyperdrive, when an order given on the Space screen takes a fleet to another star.
- `src/Game/GameUI/settings.jsx`, `vaultSounds.js`, `strikeSounds.js`: "Effects volume", 100 unless changed. It also covers what had sound already: strikes, the vault door and the update notices.

### For the ships to fly

**This branch lies on `claude/project-thread-0jqvrg` `a2eba714f`** (flying your own ship, itself on the Windows test client of 28 December, evening; none of the owner's three commits on `try/editor` are in it). Its first four commits are the sound of space without the ships, and can join before them; the same four on `try/editor` are `9a968b5e4`. `90dec75f9` is the ships.

- `spaceSound().flight()`: `set({ ship, burn, beam, way })` with every picture, and `shot`, `hit`, `blast`, `burst`, `bump`, `stop`. A ship with no engine of its own has the Kestrel's (for "Let me design my own ships").
- `src/Game/Space/fly/scene.js` tells `hear` of everything that happens, with where it is; `Flight.jsx` hands that on. It is still while he lands, where something needs him, and while he is in another window.
- The way between two worlds is the hyperdrive in three parts (`way-begins`, `way`, `way-ends`), because it takes as long as its days take to work out. The owner heard the whole one, not these parts.
- `spaceSound().mood("battle")` brings the battle music in on the bar, `mood("")` takes it out. **Nothing in the game calls it yet**: it waits for the battles.

## Tests

- `npm test`: 16,848 tests, 28 failures. 23 are the known ones. Four come from the owner's own commits on `try/editor` ("whether somebody is real…", "no secret rules…", "only the four that are always on are fixed", "the skip is told the line only where…"). The last, `playerAtWar.test.js`, looked for a line of the game's screen as it was before; it was put right and passes. After that run only `spaceSound.js` and `sentToStar.js` changed, and their own tests were run again and pass.
- In the built game, in Chromium, a game of 2066, by measuring what comes out: the space music starts, goes out on leaving Space and the game's comes back, and it goes on where it was on return. The hum starts at Cygnus X-1 and at the middle of the galaxy, is quieter further out, and stops at effects volume 0. The hyperdrive plays when a fleet is sent home from another star.
- With the ships (this branch): the tests of space, the runtime, the rules and the notices, 6,861 of them, 24 failures: the 23 known ones and "no secret rules…", which fails the same on `a2eba714f` without the sound. The full suite was not run again on it.
- Each ship was flown in the built game over Mars, and one trip made from the Earth. Heard, as RMS at the usual volumes: standing still -32 to -35 dB, W -29 to -30, Shift with W -27 to -29, the Anvil's gun -20, the missiles -23, the beam -26, the Kestrel's guns -15. Those were too loud beside the others, were made quieter, and gave -22 when flown again in the last build.
- AI requests: unchanged. Nothing that is sent to the AI was touched.

## Players see

The notice `2026-12-space-sound`. (The picture is from before the ships: with them it has a line more, "Fly your own ship and you hear its engine and its guns. Each of the four sounds different." Leave that line out if the sound joins before the ships.)

![Settings, Sound, with the new Effects volume](settings.jpg)
![The update notice](notice.jpg)

## Open

- Nobody but the owner has heard any of it. No Claude can hear, so loudness, notes and seams were measured.
- **A choice to check:** in Space the space music plays even where a scenario has brought music of its own for the game.
- An order given through the Advisor makes no hyperdrive sound, only one given on the Space screen.
- Not tried by hand: hitting a rock, and shooting something until it bursts. The tests cover that these sounds are there.
- Joining: with the next version (`claude/project-thread-licfe3`) only the top of `updates/notes.js` clashes; keep both entries, and give this one the date it goes out.
- The fades go by the steps of a timer, as the game's music always did. On a test machine without a graphics card a change of music can take many seconds.
- Not measured: the music on the owner's PC while a heavy picture of space is drawn.
- Later: a theme for each alien race.
# Space has sound: music, techno, black holes, the hyperdrive

**28 December 2026 · Claude, "Give space sound and music" · `claude/project-thread-519i34`.** Built on `try/editor` `f104b4f3c`.

## For the owner

Space has its own music now: the exploring piece and the two techno pieces, one after the other. A black hole hums when you come close, and a fleet you send to another star is heard leaving. Settings, Sound has a volume for the sound effects. The battle music, the four ships' engines and their guns are in the game's files too, and are heard once you can fly the ships. Waiting for you: whether both techno pieces stay.

## What changed

- `public/audio/space`: the files, 5.2 MB, all made by `scripts/space-age/sound` (its README says how). Nothing of anybody else is in them.
- `src/runtime/spaceSound.js`: plays them. The music takes turns: Exploring twice round (2 min 25 s), a techno piece twice round (2 min 55 s), Exploring, the other techno piece, and again. Out of Space and back, it goes on where it was.
- `src/runtime/ambientMusic.js`: a new scene, `space`. While the Space screen is open the game's own music goes out, and comes back after. The loading music still runs to its end first. The war room keeps its music.
- `src/Game/Space/SpaceMap.jsx`, `zoom/holes.js`: the hum, from two light years off, louder on the way in.
- `src/Game/Space/sentToStar.js`, `useSpaceSaid.js`: the hyperdrive, when an order given on the Space screen takes a fleet to another star.
- `src/Game/GameUI/settings.jsx`, `vaultSounds.js`, `strikeSounds.js`: "Effects volume", 100 unless changed. It also covers what had sound already: strikes, the vault door and the update notices.

### For the ships to fly

`spaceSound().flight()` gives `set({ ship, burn, beam })` for every picture, and `shot`, `hit`, `blast`, `burst`, `bump`, `stop`. `spaceSound().mood("battle")` brings the battle music in on the bar, `mood("")` takes it out. **Nothing in the game calls these two yet.** "Create flyable ships that shoot" was told how.

## Tests

- `npm test`: 16,848 tests, 28 failures. 23 are the known ones. Four come from the owner's own commits on `try/editor` ("whether somebody is real…", "no secret rules…", "only the four that are always on are fixed", "the skip is told the line only where…"). The last, `playerAtWar.test.js`, looked for a line of the game's screen as it was before; it was put right and passes. After that run only `spaceSound.js` and `sentToStar.js` changed, and their own tests were run again and pass.
- In the built game, in Chromium, a game of 2066, by measuring what comes out: the space music starts, goes out on leaving Space and the game's comes back, and it goes on where it was on return. The hum starts at Cygnus X-1 and at the middle of the galaxy, is quieter further out, and stops at effects volume 0. The hyperdrive plays when a fleet is sent home from another star.
- AI requests: unchanged. Nothing that is sent to the AI was touched.

## Players see

The notice `2026-12-space-sound`.

![Settings, Sound, with the new Effects volume](settings.jpg)
![The update notice](notice.jpg)

## Open

- Nobody but the owner has heard any of it. No Claude can hear, so loudness, notes and seams were measured.
- **A choice to check:** in Space the space music plays even where a scenario has brought music of its own for the game.
- An order given through the Advisor makes no hyperdrive sound, only one given on the Space screen.
- Joining: with the next version (`claude/project-thread-licfe3`) only the top of `updates/notes.js` clashes; keep both entries, and give this one the date it goes out.
- The fades go by the steps of a timer, as the game's music always did. On a test machine without a graphics card a change of music can take many seconds.
- Not measured: the music on the owner's PC while a heavy picture of space is drawn.
- Later: a theme for each alien race.
