**Do not include unrequested features, debug hotkeys, easter eggs, hardcoded bypasses, or undocumented logic.**

# Alpha's job: test, join, build, send

For whichever Claude takes this over. Alpha is the only one who joins code into `try/editor` and gets versions ready for the owner's Windows test client. State: 30 December 2026, just after midnight, London.

**One Alpha at a time.** Before you begin, make sure the other one has stopped: the owner says so, and the top of [BOARD.md](BOARD.md) says who has the job. When you take over, write that there.

## 1. Rules that always hold
1. **The owner says yes first to every limit and every word told to the AI.** Before something joins, look whether its rules, limits, blocks and AI words have the owner's yes: the pull request says so, or ask them with a short list. The yes covers that list and nothing else. What was checked and has nothing of the kind may join `try/editor` without its own yes.
2. **The owner sends the update themselves,** by merging `try/editor` into `test-client` on GitHub. Don't push to `test-client`.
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
| `test-client` | a push or merge here builds the Windows test client and sends it out. Nothing else does. The owner does it |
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
A pull request from `try/editor` into `test-client` lies ready on GitHub, and the owner merges it: 72 now. Open a new one after each. **Whatever is joined into `try/editor` before they press Merge goes out with it.** So push only what is tested, and bring that pull request's text up to date with every join.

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
*30 December, just after midnight, London.*

**Out:** Windows 0.0.37, `10bf40d0b` on `test-client`, sent by the owner. It updates from 0.0.35 and its server starts; not tried on a real PC by us.

**`try/editor` is `29c335abc`. Not in a Windows version yet: it waits in pull request 72 for the owner to merge.** New in it since 0.0.37:
- **Two freezes mended:** zooming out to space (64), and taking off in the ship (67: the planet's shader from 56 seconds to about 4 in Windows' compiler).
- **People and clothes:** the new hair, 42 styles and sixteen more (41, 53); outfits (21, 35, 47, 55); real horns (43); heads without human ears and skins that can be given to others (37, 49); the faces Roxy and Jia.
- **Worlds:** the Kessari's and the Velune's home worlds (33, 45), the sulphur moon (46), animals of the lily shore (38), skies (36), hills (51), great towers (54).
- **Cities:** the Hurn's, the Ouranth's, the Ordin's, the Kessari's and the green Liss's to walk in (15, 17, 20, 40, with 23 and 32), the command room (39).
- **Six superweapons** (42), **the space port and the launch site on the Earth** (44).
- Model files of Talvenne, Orsithe and Sorvane (48, 56, 61): nothing places them in the game yet.

**Tested:** the full suite on 67 (18,134 tests, only the 26 known failures). The face Jia came in after that; with her in, 185 tests of the parts she and 67 touch. What the AI is sent was the same as before on `3507fec90`; nothing joined since has words for the AI.
**Seen in the built game:** the zoom from the Earth to the galaxy, flying the ship, the new hair, the new clothes and horns in the lists, the superweapons on the map.
**Not seen:** landing on the space port and the launch site, the new home worlds, walking in the new cities, a real Windows PC.

**Decided by the owner, 29 December:**
- **London stays out** until they ask for it. The work is on `worlds/london`.
- **The Earth's ground goes.** Coming near the Earth, one chooses a space port from a list and loads straight into it; one can get out and walk there and fly off again. No other ground of the Earth is drawn. The thread "Build Earth's cities and streets" in the owner's main project has this; the owner sees pictures first. Don't build it too.

**Open pull requests** (trial merges against `29c335abc`):
| Number | What | What it needs |
|---|---|---|
| 72 | The next Windows test version | the owner's press. Nobody else merges it |
| 60, then 62 | Evening dress; riding leathers | no clash. Look and limits have the owner's yes. Join in this order |
| 57, then 66 | The Ordin's and the Berrotur's home worlds | no clash. Limits have the owner's yes. Join in this order |
| 59, then 65 | Salt lakes; black basalt coast | 59 clashes with 67 in `src/Game/Space/fly/planet.js`: keep 67's loops as they are, or the freeze is back. 59 changes what the AI is told of Ross 154 III; its text says the owner said yes |
| 68 | The gate of the Ouranth's city | no clash. The owner's yes to both parts |
| 69 | A Kessari woman and her skin | no clash. Look at her in the Editor |
| 70 | Zadie, a new face | no clash |
| 71 | A lighter space port | no clash. Ask first whether the space port plan above still wants it |
| 63 | Scripts that made five characters | no clash, tools only |
| 50 | People move like people | the owner's yes to all five moves. Clashes with 21 in `src/SceneMaker/js/move/rig.js`: heels, and rolling over the toes. Merge the two, then look at people walking in heels |
| 3, 4 | Rover, water terraces | drafts |
| 2 | CLAUDE.md | waits for the owner's pick |

Pull requests that are closed but not "merged" were closed because all of their work is in `try/editor`.

**Shaders not timed on Windows yet:** landing, walking, the new home worlds and cities, the space port. Timed and slow: the special worlds seen from the ship (number 14 about 23 seconds, 4 and 6 about 6 each), a hull with plates and windows about 7 on taking off, the Editor's skin and clothes 3 to 5. Every new world in the list above needs timing too.

**Not joined, no pull request:** flying the other nine superweapons (`f62ed0509` on `claude/project-thread-cjojue`) and taking control of a fleet at rest (`45b5dbbe9` on `claude/project-thread-7awtm1`). Both still to be checked, and the owner hasn't seen their lists. `980f03a33` was a trial: don't use it.

**Small faults nobody has taken:** "Take it back", then "Back to your ship", sends the ship to Titania and half a year is gone. A ship sent to the Moon is said to be "On the ground", but Fly begins 370 km above it.
