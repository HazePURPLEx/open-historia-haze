# Race tags: a race on everybody's name, and the Editor's faces sorted by it

**29 December 2026 · thread "Add race tags to characters" · branch `claude/project-thread-0jofso`.** Built on `try/editor` `2b00f9c26`. For a version after 0.0.30.

## For the owner
Everybody has a tag with their race, beside Adult, Child or Ageless: Human, Liss, Hurn, the thirty young peoples, and any race you make yourself with a name and a colour. You choose it on somebody's form, under "Not human". In the Editor, under Face, buttons sort the faces by race, and you say which faces are in a race of your own. Any face still goes on anybody.

**What you didn't ask for, all of it:**
- Two races can't have the same name.
- A race's name has at most 40 letters, and can't be changed afterwards (delete it and make it again).
- Somebody who isn't human and of whom nothing says what they are, like JAX, has no race tag until you choose one.
- If you delete a race of your own, whoever was of it keeps the word, on a grey tag.

## What changed
- `src/runtime/raceTags.js`: the one list of races, read from `POWERS` (`space/age/others.js`) and `peoples()`. A people added there has its tag with nothing to do: the other ten great peoples come by themselves when "Bring the alien races into the game" joins.
- `src/runtime/ownRaces.js`: races of his own, kept by the server with what he makes in the Editor (`server/makerStore.js`, the list `races`), so every game has them.
- `src/Game/GameUI/raceTag.jsx`: the tag and the choice. On `PersonPage.jsx`, `StrangerPage.jsx`, the phone's contact card and `circleForm.jsx`.
- `src/SceneMaker/js/page/faceRaces.js`: sorting in the Editor. The buttons are there once there are faces of two races, or a race of his own.
- `tools/scene-maker-heads/many.py`: takes `race` from `heads.json` into `heads-list.js`. How to write it: `docs/integration/heads/add-a-head.md`. No head has one yet.

Somebody's race is the "Species" already on their card. No new record in a save.

## Tests
- New: `raceTags.test.js` (one of its tests holds every race against every mark: none changes Adult, Child or Ageless), `faceRaces.test.js`, a line in `makerStore.test.js`.
- The full suite, once: 17536 pass, 28 fail. 27 of those are the known ones (language packs, institution translations, the four that follow the owner's own rule texts). The one of ours, a browser colour box where the game's own picker belongs, is mended; its test and every test of this work were run again and pass. The whole suite wasn't run a second time after that mend.
- AI requests: no new words and no new field. A card with a species was sent as `species: ...` before, and still is: choosing Kessari for somebody sends `species: Kessari`. Nothing is sent for humans, nor the list, the colours or the faces.
- Played in the built game, with the pretend AI: the tags of six people, races made on the form (with the game's own colour picker) and in the Editor, the phone's contact card, the update notice, a name that is taken, faces put in and taken out, sorting, mixing, deleting and bringing back.

## Players see
The update notice `2027-01-race-tags`. It says "every other people": right once the ten other peoples are in, and true of the thirty young ones today.

## Open
- The Editor's buttons for Liss, Kessari and so on were only tried in tests, as no such face is in the Editor yet.
- Not tried at phone width: the owner wants no phone work.

## For whoever adds a head
A face that is no human's gets `race` in `tools/scene-maker-heads/heads.json`, such as `"race": "kessari"`: one of `liss`, `green`, `violet`, `hurn`, `kessari`, `naiun`, `velune`, `ennu`, `ordin`, `thrum`, `orrukai`, `ouranth`, a young people as `young-1` to `young-30`, or `other`. It only sorts. A human's has none.
