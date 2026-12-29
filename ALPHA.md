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
*29 December, 22:45.*

**Out:** Windows 0.0.37, `10bf40d0b` on `test-client`. The owner sent it themselves: pull request 58, `try/editor` `997cc051c` merged into `test-client`. The one before it is 0.0.35, `eec58fa4e`; build 36 was cancelled and never came out. In it:

- the big version `dd2195f8f` and the new faces since: Renata, Coralie, Juno, Lenora;
- the owner's own commit `93354d2eb`: the fixed line about real people is taken out;
- the Global rules page, the admin side, its keys and the locks in scenarios are taken out ([report](https://github.com/HazePURPLEx/open-historia-haze/blob/try/editor/docs/integration/rule-locks-removed/README.md)). Points 3 and 5 of section 1 were written before that;
- the game comes with Rise to Power 1.2 as its only scenario ([report](https://github.com/HazePURPLEx/open-historia-haze/blob/try/editor/docs/integration/only-rise-to-power/README.md)).

**Line 5 of `src/runtime/rules/alwaysTold.js` is empty,** in 0.0.37 too. It is the place of the rule that keeps real people out of romantic and sexual content. The owner chose to have it empty, to write it themselves. While it is empty the AI isn't told that rule by the game itself, only by a scenario that has one (Rise to Power 1.2 does). For that reason the Claudes in the owner's project don't send a version themselves.

- Tested: the full suite but the Editor's heads on `0a12204f1` (17,360 tests, 26 known failures: 22 language packs, institution translations, two in the rules tests, one on what a skip is told). On `997cc051c` the notice, language and bundled-scenario tests. By hand, before the last new faces: a fresh start shows only Rise to Power, a new game is made, Create Scenario works. The build's own check on Windows passed.
- Not tested: the update from 0.0.35 on a real PC, a real AI. Not tried by hand: evenings, steering the Sunderer, the new stations and worlds.
- Seen in the big version: a ship sent to the Moon is said to be "On the ground", but Fly begins 370 km above it.
- `try/editor` has gone on since, with the new face Roxy (`682c45eb0`). That isn't out, and neither is what follows here.

**The hold is lifted for reviewing pull requests and joining them into `try/editor`.** Don't push to `test-client` without the owner's word.

**`try/editor` is `38d11ffbb`.** London (52) is OUT again on the owner's word, 29 December, 23:31: `38d11ffbb` takes it out, and it stays out until the owner asks for it. To bring it back, revert that commit; joining `worlds/london` again would not bring it. Before that it was `94874a0cc`. It holds pull requests 21, 33, 35 to 49, 51 to 56, 61 and 64, and with 40 also 15, 17, 20, 23 and 32. The full suite ran on `3507fec90` (18,133 tests, only the 26 known failures). After it came: the update notices put in order, the gems of a hairstyle kept inside a hood, and 64 (the freeze on zooming out), with 144 tests of the parts they touch. What the AI is sent was unchanged on `3507fec90`. Seen: the zoom from the Earth to the galaxy in a young game, the new hair in the Editor, London on the test page, the new superweapons. Not seen: landing on the port, the new home worlds, walking in the new cities. **Not in a Windows version yet: the owner sends it themselves.**

**A freeze that is still there:** the ground of a planet as one flies to it (`src/Game/Space/fly/planet.js`) takes 56 seconds in Windows' own shader compiler. It is older than these pull requests. Smaller ones: about 7, 6 and 4 seconds, also on taking off.

**A notice that has reached players is never added to.** Pages that came into `2027-01-glass-world` and two others after 0.0.37 went out were moved to `2027-01-cities-and-home-worlds`.

**Closed pull requests:** those that GitHub doesn't call "merged" were closed because all of their work is in `try/editor`, not because it was turned down.

**Open pull requests:**
| Number | What | State |
|---|---|---|
| 50 | People move like people | yes to all five moves; clashes with 21 in `move/rig.js` (heels, and rolling over the toes): merge the two and look at people walking in heels |
| 57, 59 | The Ordin's home world, salt lakes | clash with `try/editor` in ten files each: merge the newest `try/editor` in first |
| 3, 4, 60, 62 | Rover, water terraces, evening dress, riding leathers | drafts |
| 2 | CLAUDE.md | waits for the owner's pick |

**Also not joined:** flying the other nine superweapons (`f62ed0509`) and taking control of a fleet at rest (`45b5dbbe9` on `claude/project-thread-7awtm1`): still to be checked, and the owner hasn't seen their lists. `980f03a33` on `claude/project-thread-licfe3` was a trial: don't use it.

**Small faults nobody has taken:** `scripts/space-age/land-test/page.js` takes in `foundReady` twice (lines 5 and 7), so that test page can't be built. And "Take it back", then "Back to your ship", sends the ship to Titania and half a year is gone.
