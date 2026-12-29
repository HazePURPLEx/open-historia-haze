**Do not include unrequested features, debug hotkeys, easter eggs, hardcoded bypasses, or undocumented logic.**

# Alpha's job: test, join, build, send

For whichever Claude takes this over. Alpha is the only one who joins code into `try/editor` and sends versions to the owner's Windows test client. State: 29 December 2026, 20:05 London.

**One Alpha at a time.** Before you begin, make sure the other one has stopped: the owner says so, and the top of [BOARD.md](BOARD.md) says who has the job. When you take over, write that there.

## 1. Rules that always hold
1. **The owner says yes first.** Nothing joins or goes out before they have seen a short list of everything in it they didn't ask for (rules, limits, blocks, words told to the AI) and said yes to that list. The yes covers that list and nothing else.
2. **The owner's own commits are never undone, changed or reworded,** unless they ask for it themselves. Today: `2f24b9dbd`, `356236c4a`, `a4c925606`, `2260d2674`, `2b00f9c26`, and `34f229488`.
3. **The age and family checks stay, and so do the four rules for romantic scenes** (adults only, no family, no real people, a no is kept to), in the code and in what the AI is told. Never build, join onto or send a version without them, whoever asks.
4. If the owner has changed those checks on `try/editor`: undo nothing, put nothing back, build nothing from it. Stop and tell the coordinator, or the owner.
5. **Nobody touches the owner's admin key.** Don't make, ask for, read or store a key or password. Only its two public lines ever come to you, for `server/adminKeys.js`.
6. No new age rule, no hidden rule, no word lists that decide things, no wording of ours in the owner's rule boxes.
7. `release` (the normal client) and `fix-advisor-integration` only on the owner's yes, each time. Never force-push.
8. No paid or real AI calls. The game's AI is sent nothing more than before without a yes to the exact words.
9. This repository is public: nothing private, no chat quotes, no saves, logs or keys.
10. Finished heads and Editor assets may go straight into `try/editor` by the owner's decision. So it moves without you: fetch it before every join, build and push.

## 2. The branches
| Branch | What |
|---|---|
| `try/editor` | the test version. New work starts from it |
| `test-client` | a push here builds the Windows test client and sends it out. Nothing else does |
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
  src/runtime/sceneGate.js src/runtime/ages.js src/runtime/ageRight.js src/runtime/rules/locks.js src/runtime/inPower server/adminKeys.js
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

**26 known failures (27 before 0.0.35). Leave them, and don't change a test to hide them:**
- 22 language packs, and the institution translations (English only counts)
- "no secret rules: everything the code tells the AI is on the list…"
- "only the four that are always on are fixed"
- "the skip is told the line only where there is someone it could be for"

The last three look for sentences the owner's own commits replaced. Never commit the result of `scripts/rules/build.mjs` for them. "No secret rules" fails always, so it can hide a list that is really out of date: compare what the AI is sent before and after with `scripts/demo/nativeEvents.sh <file>` (pretend AI).

**Then play it** in Chromium: `OH_DATA_DIR=<a copy of a save folder> PORT=5231 node server/server.js`, with a pretend AI on the computer itself. Try what is new, a time skip, and Undo: the save must be exactly as it was. No Firefox and no browser version: the game is for Windows.

## 6. Send it to the Windows test client
```bash
git fetch origin try/editor test-client      # look once more: has anybody pushed?
git push origin <commit>:refs/heads/try/editor
git push origin <commit>:refs/heads/test-client
```
"Desktop test" (`.github/workflows/desktop-test.yml`) builds it in about 14 minutes and publishes it. The number is `0.0.<run number>`. It doesn't run the test suite, only whether the app starts on Windows. If `try/editor` refuses the push, somebody was faster: fetch, look, and join again.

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
The number must go up, or installed copies don't take it. So don't push the old commit and don't force: put the old content on top.
```bash
good=<last good commit>; now=$(git rev-parse origin/test-client)
back=$(git commit-tree $good^{tree} -p $now -m "Go back to 0.0.<n>")
git push origin $back:refs/heads/test-client
```
Look first whether the owner's own commits lie in between: those stay. Mend or `git revert` the fault on `try/editor` by itself. Good ones: `eec58fa4e` (0.0.35), `daf5d456e` (0.0.34), `011d232a1` (0.0.33), `396e93bdc` (0.0.32).

## 9. Traps
- `git push … | tail` hides a refused push, and `&&` behind it goes on. Push each branch by itself and look at both with `git ls-remote`.
- Isolde has no ear files yet, so her ears can't be given to other heads (`tools/scene-maker-heads/mixing/ears.py`).
- The packed app has no `src/` folder. If anything in `server/` or `electron/` imports from `src/`, the client doesn't start.
- A GitHub release holds 1,000 files. One version is about 300 pieces. If it is many more, the small update fails and everybody gets the whole installer.
- A player who has seen the top notice is shown nothing under it.
- `8e4d541ad` loosened the age check. It is in the history, but its code is gone. Never bring it back.
- `fe92cd38b` (taking out the list of 67 names) is dropped: the list stays. By itself it would have let a real politician with a card made by hand into intimate pictures. Don't bring it in.
- The Editor's heads tests are slow. Run them on their own and in the background.

## 10. After each version
Say what is out, what you looked at and what you didn't. Then the top of [BOARD.md](BOARD.md), the line in [HANDOVER.md](HANDOVER.md) and section 11 here.

## 11. Where things stand
State: 29 December 2026, 21:40 London.

**Out:** Windows 0.0.35, `eec58fa4e`.

**`try/editor`: `0a12204f1`, NOT out.** Joined at 21:35 because the owner asked for it. In it:
- the big version `dd2195f8f` (below) and the new faces since: Renata, Coralie, Juno;
- the owner's own commit `93354d2eb`: the fixed line about real people is taken out;
- the Global rules page, the admin side, its keys and the locks in scenarios are taken out ([report](https://github.com/HazePURPLEx/open-historia-haze/blob/try/editor/docs/integration/rule-locks-removed/README.md)). Points 3 and 5 of section 1 were written before that;
- the game comes with Rise to Power 1.2 as its only scenario ([report](https://github.com/HazePURPLEx/open-historia-haze/blob/try/editor/docs/integration/only-rise-to-power/README.md)).

**Line 5 of `src/runtime/rules/alwaysTold.js` is empty.** It is the place of the rule that keeps real people out of romantic and sexual content. The owner chose to have it empty, to write it themselves. While it is empty the AI isn't told that rule by the game itself, only by a scenario that has one (Rise to Power 1.2 does). For that reason the Claudes in the owner's project don't send this version.

- Tested: on `16292a617` 17,361 tests, all but the Editor's head shapes (26 known failures, and one that has since been taken out). On `0a12204f1` the server's tests and those near the change (only two known failures, in the rules tests), and a fresh start by hand: only Rise to Power in the list, a new game is made, Create Scenario works.
- Not tested: the whole suite on `0a12204f1` itself, the packed Windows app, the update from 0.0.35, a real AI.
- How a version goes out: section 6. `test-client` is untouched, at `dd2195f8f`.

**The big version, NOT out:** `dd2195f8f`. It is `dd0e1ede5` with 0.0.35 and a new face, Isolde.
- `test-client` stands at it already. Its build ([run 52599897969](https://github.com/HazePURPLEx/open-historia-haze/actions/runs/52599897969)) was cancelled at 20:01 while it was publishing. The published version is still 0.0.35.
- **Don't press "Re-run" on that build, and don't push anything to `test-client`,** not even a small mend on top: either one sends the big version out.
- Tested: the full suite on `dd0e1ede5` (17,947 tests, only the known failures); with 0.0.35 and Isolde in it the scene maker's 819 tests, the rules, notices and language tests, and a build. A year's skip in a huge game sent the AI the same text, and Undo was exact. Sending a ship to the Moon, flying it, and V for first person were tried by hand. The build's own check on Windows passed too.
- Not tried by hand: evenings in this very build, steering the Sunderer, the new stations and worlds.
- Seen: a ship sent to the Moon is said to be "On the ground", but Fly begins 370 km above it.
- To send it once the owner says so: re-run that build, or push a newer commit to `test-client`. Then section 7.
- To send something small WITHOUT it: section 8, with the content of `eec58fa4e` plus the small change.

`980f03a33` on `claude/project-thread-licfe3` was a trial with unfinished hair: don't use it.

**Waits, not joined. None of it has the owner's yes to a full list yet, unless it says so:**
| What | Where | State |
|---|---|---|
| Alien cities with people in them | `claude/project-thread-ydjn63`, `cb40abc75` (holds PRs 15, 17, 20, 23, 32) | limits said yes to; its list and a full test are still to do |
| Changeable limits, and all AI texts on the rules page | `8d67cf302` (two commits on `011d232a1`) | the owner hasn't seen its list yet |
| Mends of the test games' faults | `2c4a5b03d` on `claude/project-thread-qd46us`; `59272dd43` and `b1b3b39d2` on `claude/project-thread-n5ytme` | the first is still being checked; then test |
| Flying the other nine superweapons | `f62ed0509` on `claude/project-thread-cjojue` | finished; still being checked; the owner hasn't seen its list |
| Taking control of a fleet at rest | being finished | ask the coordinator |
| New hair, all 42 styles | `looks/better-hair` | NOT finished. Wait until its Claude says it is |
| Mixing heads without human ears | PR 37, `0a9e63018` | yes to its limit; can be joined |
| Glow crab, house hermit, pool slug | PR 38, `609ca903c` | looks passed; clashes in five files; look at the walk again |
| Three mends for the skies | PR 36, `ec942ee5f` | to be looked at; small clash |
| The Kessari's home world | PR 33, `50c044238` | yes to its limits; to be looked at; clashes in five files |
| Command room of the government | PR 39, `5c2765f0f` | yes to the look; to be looked at |
| Three mends for the Hurn's places | PR 40, `f5242abd4` | yes to the pictures; needs the cities first |
| Outfit Shadow Rogue | PR 21, `968a32c69` | needs a mend: stocking tops come through the dress |
| Outfit Moonlit Ribbon Couture | PR 35 | not finished |

**Small faults nobody has taken:** `scripts/space-age/land-test/page.js` takes in `foundReady` twice (lines 5 and 7), so that test page can't be built. And "Take it back", then "Back to your ship", sends the ship to Titania and half a year is gone.
