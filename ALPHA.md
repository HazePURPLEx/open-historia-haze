**First read [MASTER.md](MASTER.md): what the game is now, what the owner decided, who works on what, and what changed.**

**Do not include unrequested features, debug hotkeys, easter eggs, hardcoded bypasses, or undocumented logic.**

# Alpha's job: test, join, build, send

For whichever Claude takes this over. Alpha is the only one who joins code into `try/editor` and gets versions ready for the owner's Windows test client. State: 30 December 2026, just after midnight, London.

**One Alpha at a time.** Before you begin, make sure the other one has stopped: the owner says so, and the top of [BOARD.md](BOARD.md) says who has the job. When you take over, write that there.

## 1. Rules that always hold
1. **The owner says yes first to every limit and every word told to the AI.** Before something joins, look whether its rules, limits, blocks and AI words have the owner's yes: the pull request says so, or ask them with a short list. The yes covers that list and nothing else. What was checked and has nothing of the kind may join `try/editor` without its own yes.
2. **Alpha sends the update,** by merging the pull request from `try/editor` into `test-client` on GitHub, once everything in it is tested (the owner's decision, 30 December, 00:40). Nobody else does. No direct push to `test-client`.
3. **The owner's own commits are never undone, changed or reworded,** unless they ask for it. Today: `2f24b9dbd`, `356236c4a`, `a4c925606`, `2260d2674`, `2b00f9c26`, `34f229488`, `93354d2eb`, `f92e408a4`, and `10bf40d0b` on `test-client`.
4. **The age and family checks stay in the code, and so do the rules in `src/runtime/rules/alwaysTold.js`** (over 18, no incest, a no is kept to). No join loosens them, whoever asks. Its line 5, about real people, is empty: the owner writes it. Put nothing there.
5. If the owner has changed those checks on `try/editor`: undo nothing, put nothing back, join nothing on top. Stop and ask the owner.
6. No new age rule, no hidden rule, no word lists that decide things, no wording of ours where the owner writes their rules.
7. The Global rules page, its admin key and the locks are gone from the game. Don't bring them back. Never make, ask for, read or store a key or password.
8. `release` (the normal client) and `fix-advisor-integration` only on the owner's yes, each time. Never force-push.
9. No paid or real AI calls. The game's AI is sent nothing more than before without a yes to the exact words.
10. This repository is public: nothing private, no chat quotes, no saves, logs or keys. Pictures go to the owner in the chat.
11. Finished heads and Editor assets may go straight into `try/editor` by the owner's decision. So it moves without you: fetch it before every join and push.

## 2. The branches
| Branch | What |
|---|---|
| `try/editor` | the test version. New work starts from it |
| `test-client` | a push or merge here builds the Windows test client and sends it out. Nothing else does. Alpha does it, by a tested pull request |
| `agents/board` | this board, no code |
| `release` | the normal client. Leave it alone |

## 3. Look at what comes in
```bash
git fetch origin try/editor && git rev-parse FETCH_HEAD
git fetch origin <branch>
git log --oneline <try/editor>..<commit>
git diff --stat <try/editor> <commit>
# These must not change unless that is what the owner said yes to:
git diff --stat <try/editor> <commit> -- scripts/rules/fixed.mjs src/runtime/bedroom.js src/runtime/skipNights.js \
  src/runtime/sceneGate.js src/runtime/ages.js src/runtime/ageRight.js src/runtime/rules/alwaysTold.js src/runtime/inPower
```
Take the commit you were given, not the tip of its branch. Read the changes for limits and AI words that aren't in the owner's list. If you find one, stop and tell.

## 4. Join
In a worktree of its own: `git merge --no-ff <commit>`. `notes.js` and `catalog-en.json` clash most often: keep both sides.
- A new notice gets a new id, stands above every shipped one and has the day it goes out. Never add lines to a shipped notice.
- `catalog-en.json` keeps one space of indent and its sorting.

## 5. Test
Node 22, `npm ci`, then:
```bash
npm run build
find src server -name '*.test.js' | sort > /tmp/all.txt
node --test --test-concurrency=2 $(grep '^src/SceneMaker/' /tmp/all.txt)     > /tmp/a.log 2>&1 &
node --test --test-concurrency=2 $(grep -v '^src/SceneMaker/' /tmp/all.txt)  > /tmp/b.log 2>&1
wait; grep -hE '^not ok|^# (pass|fail)' /tmp/a.log /tmp/b.log
```
It takes 20 to 35 minutes. Don't change that checkout while it runs.

**26 known failures. Leave them, and don't change a test to hide them:**
- 22 language packs, and the institution translations (English only counts)
- "no secret rules: everything the code tells the AI is on the list…"
- "only the four that are always on are fixed"
- "the skip is told the line only where there is someone it could be for"

The last three look for sentences the owner's own commits replaced. Never commit the result of `scripts/rules/build.mjs` for them. "No secret rules" fails always, so it can hide a list that is really out of date: compare what the AI is sent before and after with `scripts/demo/nativeEvents.sh <file>` (pretend AI).

**Then play it** in Chromium: `OH_DATA_DIR=<a copy of a save folder> PORT=5231 node server/server.js`, with a pretend AI on the computer itself. Try what is new, a time skip, and Undo: the save must be exactly as it was. No Firefox and no browser version: the game is for Windows.

## 6. How it goes to the Windows test client
A pull request from `try/editor` into `test-client` lies ready on GitHub, and Alpha merges it when it is tested. Open a new one after each. **Whatever is joined into `try/editor` before the merge goes out with it.** So push only what is tested, and bring that pull request's text up to date with every join. A build takes the state at the merge: what is joined into `try/editor` later waits for the next one.

"Desktop test" (`.github/workflows/desktop-test.yml`) builds it in about 14 minutes and publishes it. The number is `0.0.<run number>`. It doesn't run the test suite, only whether the app starts on Windows. If `try/editor` refuses your push, somebody was faster: fetch, look, and join again.

## 7. Check the real update
The small updates lie in the release `desktop-test-chunks`, the installer in `desktop-test`. Put the version before together BEFORE the new one is published, then:
```js
// check.cjs: node check.cjs <folder of the old version's app> <its build id> <empty folder>
const [, , root, build, into] = process.argv;
const { createPayloadUpdater } = require(root + "/electron/payloadUpdate.cjs");
(async () => {
  const u = createPayloadUpdater({ feed: "https://github.com/HazePURPLEx/open-historia-haze/releases/download/desktop-test-chunks/", manifestName: "payload-win.json",
    payloadDir: into, currentRoot: root, currentBuild: build, shell: { electron: "44.1.1", protocol: 1 } });
  const c = await u.check(); console.log(c.state, c.build, c.manifest?.version);
  const d = await u.apply(c.manifest); console.log((d.fetchedBytes / 1048576).toFixed(1), "MB");
})();
```
The build id is the run's number in its GitHub address. An update is about 50 MB; the whole installer is about 540. Then start the new one: `OH_DATA_DIR=<empty folder> PORT=5240 OH_UPDATE_CHECKS=0 node <into>/<build>/server/server.js`, and `curl localhost:5240` must answer 200. This isn't a real Windows PC: say so when you report.

## 8. Go back if one goes wrong
Only when the owner asks for it: this sends a version out.

The number must go up, or installed copies don't take it. So don't push the old commit and don't force: put the old content on top.
```bash
good=<last good commit>; now=$(git rev-parse origin/test-client)
back=$(git commit-tree $good^{tree} -p $now -m "Go back to 0.0.<n>")
git push origin $back:refs/heads/test-client
```
Look first whether the owner's own commits lie in between: those stay. Mend or `git revert` the fault on `try/editor` by itself. Good ones: `10bf40d0b` (0.0.37, out now), `eec58fa4e` (0.0.35), `daf5d456e` (0.0.34), `011d232a1` (0.0.33), `396e93bdc` (0.0.32).

## 9. Traps
- `git push … | tail` hides a refused push, and `&&` behind it goes on. Push each branch by itself and look at both with `git ls-remote`.
- Isolde has no ear files yet, so her ears can't be given to other heads (`tools/scene-maker-heads/mixing/ears.py`).
- The packed app has no `src/` folder. If anything in `server/` or `electron/` imports from `src/`, the client doesn't start.
- A GitHub release holds 1,000 files. One version is about 300 pieces. If it is many more, the small update fails and everybody gets the whole installer.
- A player who has seen the top notice is shown nothing under it, and the list is sorted by day. The top one in 0.0.37 is `2027-01-press-where-it-goes`: everything newer must stand above it. Pull requests like to add pages to notices that have already gone out: move those to a new one.
- **Shaders freeze Windows, not our Linux browser.** Anything over about 1 second in Windows' own compiler (`d3dcompiler_47.dll` out of Electron's Windows zip, run by Wine; GLSL to HLSL by `glslangValidator` and `spirv-cross`) must load beside the game. How it was done: `docs/integration/space-opens-smoothly/`.
- A pull request squashed into another shows as open and as clashing although its work is in. Look at the trial merge: if only clash marks differ, all of it is in.
- London (52): `38d11ffbb` took it out. Joining `worlds/london` again would not bring it back; reverting that commit would.
- `8e4d541ad` loosened the age check. It is in the history, but its code is gone. Never bring it back.
- `fe92cd38b` (taking out the list of 67 names) is dropped: the list stays. By itself it would have let a real politician with a card made by hand into intimate pictures. Don't bring it in.
- The Editor's heads tests are slow. Run them on their own and in the background.

## 10. After each version
Say what is out, what you looked at and what you didn't. Then the top of [BOARD.md](BOARD.md), the line in [HANDOVER.md](HANDOVER.md) and section 11 here.

## 11. Where things stand
*2 January, 15:20, London. Alpha is the main team's Claude; what stands below of 1 January is kept as it was.*

**Handed over:** from Saturday 2 January, 09:00 UTC, until 6 January the main team's Claude is the only Alpha. The Alpha of "Fate worlds" stopped on 1 January, 15:55 UTC, made one more round that evening on the owner's word (425 and 426, Windows 0.0.70), and has stopped again with nothing half joined: `try/editor` and the last version are the same game. Join branches called `claude/alpha-join-…` hold nothing that is missing from it.

**Sent last:** Windows 0.0.70, `8e8af8199` on `test-client` (pull request 427, the content of `try/editor` `54d671fa1`), on 1 January at 19:46, run 53190083417. **Built and published at 20:04; an installed 0.0.69 updates itself to it (55 MB, checked).** **Every notice in it has shipped:** add no lines to them, write new ones.

**What went into each version:**
- **0.0.80** (`de08368c6`, from `f5d4b5840`, pull request 450, run 53349177374, sent 2 January, 19:50; an installed 0.0.79 updates itself to it, 65 MB, and it starts, checked): London's shops, gyms, clubs and places to buy; superweapons flown from their bridge, and a resting fleet taken over; cash in shops. Tests: 18,721 pass outside the Editor, only the 26 known failures and one chance test, mended since. Not tested: a real graphics card, a real AI, firing a superweapon in the joined version.
- **0.0.79** (`f5d4b5840`, from `10f60e24b`, pull request 449, run 53346528764, sent 2 January, 19:28; an installed 0.0.78 updates itself to it, 66 MB, and it starts, checked): the roleplay screen with 3D optional, smaller pop-ups and real events on the map, people, power and money in one place. Tests: 18,699 pass outside the Editor, only the 26 known failures (and the timing test); 72 of the Editor's 76 files pass, the four long ones on head shapes not run again. Not tested: a real graphics card, a real AI. To go back: `f42bf0b03`.
- **0.0.78** (`f42bf0b03`, from `f9d1ed322`, pull request 445, run 53342731249, sent 2 January, 18:56; an installed 0.0.77 updates itself to it, 68 MB, and it starts, checked; `latest.json` is back): the living map, plans, jobs and the first month, the Advisor as a window, old age and the will, Fate powers, research in one place. Tests: 18,674 pass, only the 26 known failures (one timing test fails on a busy machine and passes alone). Not tested: a real graphics card, a real AI. To go back: `67f6e6d08`.
- **0.0.77** (`67f6e6d08`, from `9db5f64be`, pull request 444, run 53340139372, sent 2 January, 18:35; the update itself is out and checked from 0.0.76, 133 MB, it starts; the step "Publish the installer" ended with a 500 from GitHub, so `latest.json` and `latest.yml` are missing in `desktop-test` until 0.0.78 writes them anew): rivals in space, battles, the family carries on, eighteen faces, lanes. Tests: 18,564 pass outside the Editor and 2,576 in it, only the 26 known failures. Played: a battle flown and one left to the fleet, a rival's demand, carrying on and its Undo. Not tested: a real graphics card, a real AI. To go back: `41a08c29d`.
- **0.0.76** (`41a08c29d`, from `0df7aec03`, pull request 437, run 53329935933, sent 2 January, 17:12; an installed 0.0.75 updates itself to it, 64 MB, and it starts, checked): the new map of space (436), the monthly payday with two lines for the AI (the owner's yes, 2 January), the links between systems, the empty planets and moons switched off. Tests outside the Editor: 18,462 pass, only the 26 known failures. Played: January to 23 June 2016 by months, Undo twice, the map. Not tested: a real Windows PC, a real AI. Go back to 0.0.75: `029c2cece`.
- **0.0.75** (`029c2cece`, `1465208a8`, pull request 435, run 53322553701, sent 2 January, 16:09; an installed 0.0.73 updates itself to it, 64 MB, checked): London from above, the AI's life words (the owner's yes of 1 January, and of 2 January for taking out "constant 2026 USD"), new scenarios on Fate's map, the Liss switched off, mends (434, each game's own face, leaving a people's city). Tests outside the Editor: 18,392 pass, only the 26 known failures; the Editor's 2,440 pass. Played: London and a pub, a week's skip in space, Undo, a new scenario. Not tested: a real Windows PC, a real AI. Go back to 0.0.73: `38f49435f`. **0.0.74** (pull request 433) never came out: Node ran out of its 4 GB; `desktop-test.yml` gives 6 GB now.
- Known to fail only on a busy computer: "where a great many ways are as long as one another" (`made/doings/doings.test.js`), which has 1.5 s. Run it alone.
- **0.0.73** (`38f49435f`, `ff8bc9b25`, pull request 432, run 53316493096, sent 2 January, 15:21; an installed 0.0.72 updates itself to it, 56 MB, checked, and the new version starts): the new main screen (431), and, switched off, owners in space with books of their own. Tests outside the Editor: 17,846 pass, only the 26 known failures. Played: a new game, the first form, Home, World, Solar System, an Action typed in the box, leaving in space and coming back there, a week's skip, Undo. Not tested: a real Windows PC, a real AI, a shared game. Go back to 0.0.72: `043a2297c`.
- **0.0.72** (`043a2297c`, `db6afbec4`, pull request 430, run 53312971403, sent 2 January, 14:36; an installed 0.0.71 updates itself to it, 59 MB, checked, and the new version starts): the ratings of the scenario's people (429), the shared map of space (nothing reads it yet), and six mends: an invitation that can be answered, a renamed contact's marriage (384), the phone's calendar (378, 379), the Sun's income (382), advisor groups (389), and no "How It Goes" event for a war that isn't kept. Tests outside the Editor: 17,817 pass, only the 26 known failures. Played: the invitation, the calendar, a week's skip, Undo. Not tested: a real Windows PC, a real AI. Go back to 0.0.71: `5bf5d70c4`.
- **0.0.71** (`5bf5d70c4`, `96fb05c8e`, pull request 428, run 53200142591, sent 21:10 on the owner's word of 20:52; an installed 0.0.70 updates itself to it, 56 MB, checked): traits for everybody, the calmer page of a person, 328, and the player's Looks as one number. Tests outside the Editor: 17,797 pass, only the 26 known failures; the Editor's ran an hour before on the same Editor, its slow face tests stopped after 81 faces, as no file they read has changed. Packed for Linux from the same files and played: a new game, Looks set and put back, a week without AI, closed and opened again. Not tested: a real Windows PC, a real graphics card, a real AI, governors in play.
- **0.0.70** (`8e8af8199`, `54d671fa1`): 426 (parts go anywhere in the Editor) and 425 (the alien maker's plan, documents only: nothing of it runs in the game), on the owner's word of 1 January, 18:49. A mend of our own, in `parts/on-part.js`: a wing's skin is one sheet, and a part dropped on its front stood on its back, out of sight; `to.b` keeps the side it was put on. Full tests with the mend: 17,765 and 2,199 pass, only the 26 known failures. Played with an old save: two people given parts in 0.0.69 look the same in it; parts dragged onto both sides of a wing, wings with horns on them moved to the body and the chin, pairs, Undo, a head off, an added arm on the neck, saved and opened again after a fresh start. Not tested: a real Windows PC, a real graphics card, a finger on the screen.
- **0.0.69** (`d37c890fc`, `8dfee8c20`): 417 (vehicles from afar), 418 (the other of two worlds stays in the sky), 419 (call your ship), 420 (the way into the seven cities), 421 (Escape and the kept place), 422 (the Maw in one place, creatures from afar), by the owner's order of 31 December, 23:50. 421 took `onEsc` out: the button that calls the ship and the way out of a city were put onto its `useSeat` by hand. A mend of our own: after a look at the Earth's maps, Escape didn't close the small menu or a talk, as the map of space had got on top; `useEscape(close, on, under)` keeps it at the bottom. Full tests before that mend: 17,764 and 2,192 pass, only the 26 known failures; after it the 89 tests of Escape, the seat and the map. Played: an old save in space, Escape in every place, the ship called, save and come back to the same spot, the Velune's town and back, the Earth's map and back, the twin world from the ground, the Maw from its world. Not tested: a real Windows PC, a real graphics card, flying up to the Maw, the jellyfish and the storm on Jupiter in the built game, the called ship at a colony of his own.
- **0.0.68** (`ca9c648f4`, `89472ca81`): 414 (no new colony and no filling of a region in another people's space: the owner's rule of 31 December, 22:20; the Carina Nebula stays closed too, the coordinator's choice, left to them by the owner), 415 (the news boxes go away after ten seconds and have a ✕; the map of space stops at the globe on others' home worlds) and 413 (documents). Full tests: 17,732 and 2,192 pass, only the 26 known failures. Played: a region and a free world in Liss space, free worlds elsewhere, an old colony on the Liss' home, that home from near, another world down to the ground, the boxes leaving and being closed. Not tested: a real Windows PC, a real graphics card, a real AI, an Ark already under way to such a world.
- **0.0.67** (`6d64e8f66`, `e9b388dab`): 411 ("Who are you?": face, hair and name before a life begins; the owner's yes of 31 December, 21:36) and 410 (the Fate Engine rule, a document). Full tests: 17,725 and 2,192 pass, only the 26 known failures. Played: choosing, Back, the full Editor and back, Begin, his page, a second life under the same name, an old game. Not tested: a real Windows PC, a real graphics card, a real AI. An older game whose man has the same name shows the new man.
- **0.0.66** (`775ef62f0`, `9da784b0d`): 407 (fifty cards for a life without AI; the owner's yes of 31 December, 20:05) and 408 (the owner's ship designs, documents only). A mend of our own: two examples in the update notice named things no card has. Full tests with 407: 17,718 and 2,192 pass, only the 26 known failures. Played: two new lives without AI, choices, costs, Undo, an old game a week without AI, another a month with the AI on (no card). Not tested: a real Windows PC, a real key, a shared game, every card by hand. A new life by script needs the start form filled in: the £3,000 come with it.
- **0.0.65** (`5626532b6`, `17f723cf2`): 330 (a clearer start; the owner's yes of 31 December, 17:01) and 405 (play with or without AI; 17:45). A mend of our own: from the main menu, "Set up the AI" opened its window behind the menu. Full tests: 17,703 and 2,192 pass, only the 26 known failures. Played: a new life and a month without a key, a week with a pretended AI, a week on "Go on without AI". Not tested: a real Windows PC, a real key, a shared game.
- **0.0.64** (`5e6d55b08`, `2a7650aca`): 401 (gold signs for capitals and colonies) and 403 (the Liss' ships fire beams), the owner's yes of 31 December, 14:53; documents 385, 393 to 398, 400. Full tests: 17,691 and 2,192 pass, only the 26 known failures and one mended after (`projection.test.js` takes a variable called `world` for the saved world). Played: signs at every distance and in a war over a home star, a battle beside the Hurn against the Liss, a week, load. Not tested: a real Windows PC, the sounds by ear, that battle to its end.
- **0.0.63** (`8aec78b66`, `e1c4a509b`): 387, no colonies on the home worlds of other peoples (the owner's order of 21:20). Full tests: 17,679 and 2,192 pass, only the 26 known failures. Played: the Liss' world with an old colony and without, and the world beside it.
- **0.0.62** (`afc3a077c`, `032bc8ee0`): 372, mining by hand (the owner's yes to the look and the numbers, 19:24). Full tests: 17,672 and 2,192 pass, only the 26 known failures. Played at eight times the pace: a rock on Venus on foot and an asteroid by Ceres, every piece in the save. Not played: selling mined ore, a full hold.
- **0.0.61** (`0192f4e28`, `562bb2347`): 374, 375, 376, and a mend of our own: the list of his ships names the station a docked ship is in (`send/whereTo.js`). Full tests: 17,659 and 2,192 pass, only the 26 known failures. Played: into the ship above the Earth and away.
- **0.0.60** (`22ebbeec1`, `e5c06c86d`): 360, 361 (credits), 362, 363, 364 (yes of 17:56), 366, 371, the last commits of 319, 337, 350, 353. Full tests: 17,652 and 2,192 pass, only the 26 known failures and one mended after. Played: change money, a week, Undo, on foot on Venus.
- **0.0.59** (`e293afbe9`, `bbc384472`): 319, 344, 350's last, 352, 353, 355, 357, 359, and a mend of our own: a pirates' container hung beside the ship for ever with few pictures a second (`crates.js`). Full tests: 17,637 and 2,192 pass, only the 26 known failures. Played: testing mode from the Community page, docking at the Celestial Ring, a battle, an evening, the cards.
- **0.0.58** (`e329aaa38`, `1fdecef6c`): 337, 342, 343 (weapons, market, loot), 348, 349, 350 without its last commit, 356 (testing mode on the Community page). Full tests: 17,610 and 2,187 pass, only the 26 known failures. Played: a battle lost and one won with the new weapons, a container picked up. Not tested: a real Windows PC; market and docking only by their own threads.
- **0.0.57** (`c27f0c36b`, `353817330`): 324, 332, 334, 335, 336, 338 to 341 (Fate button, Wars page, jobs and homes, worn ships). Full tests: 17,577 and 2,187 pass, only the 26 known failures; the 241 slow face tests were not run again, as no file they read has changed since 0.0.56. Played: Fate, Wars page, a job and its wages, homes, planner, Achernar. Not tested: a real Windows PC, a war's front line.
- **0.0.56** (`bbbccab13`, `b439b1f4f`): 309 to 313, 315 to 318, 320 to 323, 329, 331 (new space combat, the looks of the pirates' and alien ships, the log of freezes, solid trunks). Full tests: 17,501 and 2,428 pass, only the 26 known failures. Played: a fight at the pirates' base, an evening, the Hurn's city. Not tested: a real Windows PC, a fight to its end by hand.
- **0.0.55** (`0f29dd962`, `96892e6f0`): 208, 251, 284, 291, 297, 301, 303, 304, 305, 307, 308 (the Naiun's world, the eight story women, politics of other countries). Full tests: 17,519 and 2,428 pass, only the 26 known failures.
- **0.0.54** (`ba5238226`, `163672cf0`): 290, 292, 293, 294, 295, 296, 299, 300 (no more stops on stations and in colonies). Full tests: 17,496 and 2,428 pass, only the 26 known failures.
- **0.0.53** (`d674f8b8a`, `73599f7f3`): 273 (the later part), 278, 279, 280, 283, 285, 286, 288. Full tests: 17,490 and 2,428 pass, only the 26 known failures.
- **0.0.52** (`15faf6856`, `a49507980`): 255 (the rest), 269, 270, 272, 273 (its first part), 274, 275 (six changed sentences for the AI, the owner's yes), 276, 277. Full tests: 17,476 and 2,426 pass, only the 26 known failures. The two notices of 277 were lost in joining and put back: after a join, look whether each notice of a pull request is there.
- **0.0.51** (`9503bd651`, `2246bc9d0`): 69, 102, 106, 153, 222 with 198, 258, 259, 261, 262, 264, 265, 266, and 255 but its last commit; a tuft of a beard on the nose of two new men mended here. Full tests: 17,461 and 2,425 pass, only the 26 known failures.
- **0.0.50** (`8dce90c69`, `34e37fb5e`): the last commits of 242 and 243, 237 (Veronica, Xiulan, Rukmini; Haruka and Achara stay as 241 made them), 252, 253, 254, 255 (its first part), 256 (12 faces, the same as 268). Full tests: 17,446 and 2,180 pass, only the 26 known failures. Passed the Windows check; updates from 0.0.49 (118 MB).
- **0.0.49** (`23ad491a2`, `fec47658b`): 234, 236, 237 (four faces), 239, 241 (19 faces), 242 and 243 (but their last commits), 244, 245, 246 with the last mend of 232. Full tests: 17,444 and 2,084 pass, only the 26 known failures. Passed the Windows check; updates from 0.0.48 (154 MB).
- **0.0.48** (`34ef1e8c6`, `54119e3c1`): 224, 225, the 19 faces of 229, 231, 232 (but its last mend), 235, the later mends of 216 and 220. Full tests: only the 26 known failures. Passed the Windows check; updates from 0.0.47 (123 MB).
- **0.0.47** (`b6582d4df`, `bb257e9c2`): 167, 195 (its later count), 201, 206, 211, 213, 214, 216, 217, 218, 220, 221, 226. Full tests: only the 26 known failures. Passed the Windows check; updates from 0.0.46 (269 MB).
- **0.0.46** (`2d9d52415`, `ee539de31`): 192, 193, 197, 199, 200, 203, 207, 210, 212 and the 54 faces of 157, 159, 163. Passed the Windows check; updates from 0.0.45 (230 MB).
- **0.0.45** (`d5a8231cd`, `c8cfc00b6`): 170, 175 to 186, 188 to 191, 195, and the notices' dates put right. Passed the Windows check; updates from 0.0.44.
- **0.0.44** (`30ab2db7c`, `98799971c`): 149, 164, 165, 166, 168, 169, 171, 172, 173, and the ear for glasses found under a wide skull (`extras.js`). Passed the Windows check; updates from 0.0.43.
- **0.0.43:** 123, 125, 126, 131, 132, 135, 136, 137, 141 to 148, 150.
- **0.0.42** (`fbadd058e`, `try/editor` `711e4acb7`): 50, 65, 83, 104, 105, 108 to 114, 116, 117, 120, 122. There is no 0.0.41: it held 28 ready-made people the owner hadn't seen, and Alpha stopped its build.
- **0.0.40** (`24680246a`, `b311299ec`): 87 to 90, 92, 94 to 101, 103. **0.0.39** (`587797330`, `4a8820224`): 57, 59, 60, 62, 63, 66, 68, 70, 71, 75 to 79, 82, 84 to 86. **0.0.38** is `d90494658`.

**The owner's yes, 30 December, 11:47:** 69, 102, 106, 153, 198, 222, the six changed sentences for the AI (exactly as shown), a search in the list of heads (all of these are in), and one tested version for all players (`release`). **`release` is not sent yet:** the owner is being told first that every installed copy updates itself, that Mac and Linux were never tried, and how far the step is. Playing as a country is not part of Fate.

**Next:** 0.0.72. Nothing is in `try/editor` for it yet. Open and not joined: 424 (documents only, came at 01:57). The next work is on [SATURDAY.md](SATURDAY.md). Its notices bear 2027-01-01 or later. 402 (ship traffic, a draft) waits for the owner; 52 (London) stays out; the new worlds are joined only after the owner's yes, all together. Reports still open: 378, 379 (the calendar), 380 (star maps without a graphics card), 382, 384, 386, 388, 389, 391, 392, 399; 367 needs the owner first. The version for all players (`release`) waits until the owner has tried a new one.

**If a version for all players turned out bad:** section 8, on `release`. The version of 26 December (`7ed45791f`) opens games the new one saved, but forgets who has died, who the parents are, and the marks and dates of growing up that the age checks rest on. So mend forward; go back only as a last resort. The last three builds for all players had their Mac part cancelled.

**Faces:** with 197 a running game keeps how many heads there were when it began. So new heads go only at the end of `heads-list.js`, and `BEFORE = 68` in `people/joined.js` never changes. After joining new heads run `python3 tools/scene-maker-heads/many.py` once and commit what it changed: it takes out of each file what all of them have in common (226). A face then weighs about 2 MB.

**Good to know:**
- Compare the list of everything the AI is told (`node scripts/rules/build.mjs`) for each group: the test "no secret rules" fails anyway, so by itself it would hide something new. It has been the same (4,767 rules) from 0.0.38 on, but for one line that got shorter in 0.0.42.
- Read each pull request's text and label again just before every join and before every send.
- New blended heads need `tools/scene-maker-heads/nostrils.py` if they were made from the shared head as it was before 116; `heads.test.js` tells.
- A new uniform in `walk/air.js` needs a name nobody else has.
- A new notice bears the day it goes out, and never an earlier one than the newest notice there is. "2027-01-03" is gone from all of them.
- Not looked at in the built game: the Hrogarn's and the Ordin's worlds on foot, the Ouranth's gate, meeting the Liss, the alien cities, docking, animals close up, Talvenne, Orsithe and Sorvane.

**Decided by the owner, 29 December:**
- **The old London stays out** (`worlds/london`, 52). The new one and the opening scene are banked by the owner's decision of 31 December: `docs/design/opening-scene/` (413).
- **The Earth's ground goes** (done, in the game since 30 December). Coming near the Earth, one chooses a space port from a list and loads straight into it; one can get out and walk there and fly off again. No other ground of the Earth is drawn. The thread "Build Earth's cities and streets" in the owner's main project has this; the owner sees pictures first. Don't build it too.

**Open pull requests, 31 December, 18:30:**
| Number | What | What it needs |
|---|---|---|
| 402 | Ship traffic at the peoples' home worlds | better ships, then the owner's yes |
| 3, 4 | Rover, water terraces | old drafts |
| 2 | CLAUDE.md | waits for the owner's pick |

Pull requests that are closed but not "merged" were closed because all of their work is in `try/editor`.

**Shaders not timed on Windows yet:** landing, walking, the new home worlds and cities, the space port. Timed and slow: the special worlds seen from the ship (number 14 about 23 seconds, 4 and 6 about 6 each), a hull with plates and windows about 7 on taking off, the Editor's skin and clothes 3 to 5. Every new world needs timing too. Timed on 30 December for the nine: the Ordin's towers about 10 (being shortened), the Berrotur's globe 3.6, the rose lakes' globe 3.4, their grounds 0.6 to 1.7. On every planet on foot two materials of the colonies' glass take 6 to 7 each. All of these are made ready before they are shown, so they lengthen the loading.

**Not joined, no pull request:** flying the other nine superweapons (`f62ed0509` on `claude/project-thread-cjojue`) and taking control of a fleet at rest (`45b5dbbe9` on `claude/project-thread-7awtm1`). Both still to be checked, and the owner hasn't seen their lists. `980f03a33` was a trial: don't use it.

**Small faults nobody has taken:** "Take it back", then "Back to your ship", sends the ship to Titania and half a year is gone. A ship sent to the Moon is said to be "On the ground", but Fly begins 370 km above it.
