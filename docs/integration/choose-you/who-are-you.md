# Who are you?: the player chooses his face, hair and name before a life begins

**31 December 2026 · the Worlds team's Claude · `claude/project-thread-1j64tq`.** Built on `try/editor` `17f723cf2`, joined with `9da784b0d`.

## For the owner
New Game for Fate: Rise to Power now ends on the screen you said yes to: you stand there in 3D, and choose one of sixteen faces, twelve haircuts and eleven hair colours, and write your name. The full Editor opens from there. Begin starts the game, and you look like that everywhere in it. It is a man for now; women come with scenarios of their own.

## What changed
- `src/Game/GameUI/choose/ChooseYou.jsx`, `choose.css`: the screen. `stand.js`: the man in it, the Editor's own figure without its room. `lifeToChoose.js`: whether New Game shows the screen.
- `src/runtime/chooseYou.js`: the faces, haircuts and colours on offer, and how the choice is kept. Pure, with tests.
- `src/Game/GameUI/libraryBar.jsx`: New Game for a person is now the form, the difficulty, and then this screen. The form (`FactionCreator.jsx`) leaves the name out there and its button says Next.
- `src/Game/GameUI/sceneStage.jsx`: the Editor's window can be told of a life that hasn't begun (`life`), so it doesn't ask the game that happens to be open.
- `public/choose-you/`: the small pictures (1.1 MB), drawn by `tools/choose-you/pictures.mjs`. Draw them again when the faces, haircuts or the Editor's heads or hair change.
- `street.webp`: the street behind him is a picture of the London scene's own window, blurred until nothing can be told apart in it.

## How it is kept
He is one of the Editor's people (the server's list `people`), under his name in the game, as "Edit how you look" keeps him. So scenes, his You page and the Editor show the same man without anything new. That list is shared by all games: a man of an earlier game with the same name stays in it as "<name>, before", and that earlier game then shows the new man, as it already did when his look was changed in the Editor.

Nothing is written into the game itself, so nothing about his looks is told to the AI.

## Where the screen isn't shown, and New Game is the form it was
- Where looks can't be kept: the website and the Android app, which have no server.
- Where his age isn't known to be 18 or over. This is the check "Edit how you look" already has (`runtime/lookAlone.js` `canEditOwnLook`), unchanged. Rise to Power asks for the date of birth only after the start, so the latest date its form takes (1 January 1998, which is 18) is what counts.
- For a country, a faction or a group.

## Tests
On top of `try/editor` `9da784b0d`: everything in `src/runtime`, `src/Game/GameUI`, `server` and the tests beside them. 26 fail, none of them by this branch: the 23 known ones (22 language packs, institution translations), and three that already fail on `try/editor` since the owner's own words of 28 December (two in `rules.test.js`, one in `skipNights.test.js`); this branch changes nothing they read. A full run before that join showed more than 9,000 results with no failure; its three slowest files (one check for each of the Editor's heads, half a minute each) were not waited for. This branch touches no head.

AI requests: unchanged. Nothing was asked of an AI from New Game to the first day (the page's requests were watched), and no prompt was touched.

Played in Chromium at 1920 × 1080, 1366 × 768, and as a phone upright and on its side: choosing, no name, Back and forward again, a save that fails, the full Editor and back, Begin, playing without AI, "Edit how you look" in the game, and a second game under the same name.

## Players see
Notice `2026-12-who-are-you`. The pictures are in the project's thread.

## Open
- Not checked: a real graphics card, a real phone, a screen without 3D, the Windows app, and playing on with a real AI.
- The London opening scene takes this man over once it is in the game. It isn't in this branch.
- The date under Begin is the scenario's start, 1 January 2016. The picture had "London, 31 December 2015", which is the opening scene's.
