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
*30 December, 03:59, London. Alpha rests until the usage comes back at 06:20.*

**Sent last:** Windows 0.0.42, `fbadd058e` on `test-client` (pull request 152, the content of `try/editor` `711e4acb7`), at 03:58. Its build is run 52675174221; **look first whether it went through**, and whether it updates from 0.0.40. All its notices have shipped then. 0.0.41 was never built.

**What comes next:** 1. full tests of group D on `claude/alpha-join-9`. 2. Play it: walk in long coats and leather (146), meet Talvenne, Orsithe and Sorvane (137), fly off and land (131), the maps at phone width (142), Save in the Editor (143). 3. Send it. 4. Group E.

**Out before it:** Windows 0.0.40, `24680246a` on `test-client` (pull request 121, the content of `try/editor` `b311299ec`), sent at 03:01. Its Windows build is run 52667576855: it installs and opens on GitHub's own Windows machine, and here it updates from 0.0.39. **Every notice in it has shipped:** add no lines to them. The versions before it: 0.0.39 is `587797330` (`try/editor` `4a8820224`), 0.0.38 is `d90494658`.

**In 0.0.40 (group B):** 87, 88, 89, 90, 92, 94, 95, 96, 97, 98, 99, 100, 101, 103, and the newer commit of 78. Full tests on exactly this commit: 18,251 passed, only the 26 known failures.
**In 0.0.39 (group A):** 57, 59, 60, 62, 63, 66, 68, 70, 71, 75, 76, 77, 78, 79, 82, 84, 85, 86. Installed and opened by GitHub's own check on Windows; here it updates from 0.0.38.

- The list of everything the AI is told (`node scripts/rules/build.mjs`) comes out the same for 0.0.38, 0.0.39 and 0.0.40. Compare it for each group: the test "no secret rules" fails anyway, so by itself it would hide something new.
- Not looked at in the built game: walking on the Hrogarn's and the Ordin's worlds, the Ouranth's gate, meeting the Liss, walking in the alien cities, docking.
- A new uniform in `walk/air.js` needs a name nobody else has. A new notice must have the day 2027-01-03 or later, or nobody is shown it.

**Group C, on `claude/alpha-join-8` (`711e4acb7`):** 50, 65, 83, 90's last line, 104, 105, 108 to 114, 116, 117, 120, 122, the newer 78, and Alpha's mends (the bar of his ship lay over Exit game; Harper's mouth). It went into `try/editor` at 03:35 as `f2b170efc`, together with 115, 118 and 119. **That was a mistake of Alpha's:** those three had lost their label at 03:14 and wait for the owner. Their Windows build (0.0.41) was stopped at its first step, so nobody got it. `711e4acb7` takes the 28 people out again; its full tests passed as well (18,303, only the 26 known failures), and it is in `try/editor` and in 0.0.42. `f2b170efc` itself passed: 18,303, only the 26 known failures. **To join those three again later, first undo `711e4acb7`,** or git thinks they are in already.
What it changes in what the AI is told: one line leaves out the business income of somebody without a business.

**Group D, on `claude/alpha-join-9` (`ba1a08165`), built, NOT tested or played yet:** 79's last line, 83's notes, 123, 125, 126, 131, 132, 135, 136, 137, 141, 142, 143, 144, 145, 146. The AI is told nothing new (compared before 142 to 146 were joined: compare again).

**Group E, on `claude/alpha-join-10` (`ff78f4086`, on top of D):** 147 and 148 are joined, nothing is built or tested. 150 (five testers' reports) comes next. 149 waits until its thread says that the Moon on foot looks the same as before.

**Waiting for the owner's look:** the ready-made people of 115, 118, 119, 130, 133 and 138. Read each pull request's text and label again just before every join.

**After them:** what comes in. The owner wants everything that passes sent out through the night of 30 December, until about 13:30, and wants the list of open pull requests looked at before each group.

**106 (families) waits for the owner:** it puts new facts about people on the cards the AI reads, word for word at the top of the pull request, and one line that makes the age check read the birth dates of relatives too (it can only add "under 18").

**102 waits for the owner:** its limit is "In the towns of the green Liss and the Velune one can no longer jump over the rails at the edge."

**Left out:** 69 (the Kessari woman), until the owner has read one line of its text about who never gets her face by chance.

**Decided by the owner, 29 December:**
- **London stays out** until they ask for it. The work is on `worlds/london`.
- **The Earth's ground goes.** Coming near the Earth, one chooses a space port from a list and loads straight into it; one can get out and walk there and fly off again. No other ground of the Earth is drawn. The thread "Build Earth's cities and streets" in the owner's main project has this; the owner sees pictures first. Don't build it too.

**Open pull requests** (trial merges against `29c335abc`):
| Number | What | What it needs |
|---|---|---|
| 69 | A Kessari woman and her skin | the owner's answer to one line. Small clash with 70 in the two head lists: keep both |
| 3, 4 | Rover, water terraces | drafts |
| 2 | CLAUDE.md | waits for the owner's pick |

Pull requests that are closed but not "merged" were closed because all of their work is in `try/editor`.

**Shaders not timed on Windows yet:** landing, walking, the new home worlds and cities, the space port. Timed and slow: the special worlds seen from the ship (number 14 about 23 seconds, 4 and 6 about 6 each), a hull with plates and windows about 7 on taking off, the Editor's skin and clothes 3 to 5. Every new world needs timing too. Timed on 30 December for the nine: the Ordin's towers about 10 (being shortened), the Berrotur's globe 3.6, the rose lakes' globe 3.4, their grounds 0.6 to 1.7. On every planet on foot two materials of the colonies' glass take 6 to 7 each. All of these are made ready before they are shown, so they lengthen the loading.

**Not joined, no pull request:** flying the other nine superweapons (`f62ed0509` on `claude/project-thread-cjojue`) and taking control of a fleet at rest (`45b5dbbe9` on `claude/project-thread-7awtm1`). Both still to be checked, and the owner hasn't seen their lists. `980f03a33` was a trial: don't use it.

**Small faults nobody has taken:** "Take it back", then "Back to your ship", sends the ship to Titania and half a year is gone. A ship sent to the Moon is said to be "On the ground", but Fly begins 370 km above it.
