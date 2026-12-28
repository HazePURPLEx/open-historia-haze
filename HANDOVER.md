**Do not include unrequested features, debug hotkeys, easter eggs, hardcoded bypasses, or undocumented logic.**

# Handover: read this first

For whoever takes this project over, a person or an AI, and has seen none of our chats. Written by Alpha, 27 December 2026, UK time. Nothing older than this page is needed to begin; what stood here before is at the end of [ARCHIVE.md](ARCHIVE.md).

## 1. What this is
**Open Historia Haze** is the owner's own version of the open-source game Open Historia: a PC game in JavaScript (React, Vite, Three.js, a small Node server) in which an AI tells the world's story. The owner's campaign is **Fate: Rise to Power**: from 1 January 2016 one person rises through companies, politics, war, science and, since this week, space. The game also has a 3D **scene maker**, where people are made, dressed and posed.

The owner plays, decides and tests, on Windows. Nobody else tests. Answers to the owner: short, plain, the answer first, and what doesn't work said openly.

## 2. The branches
| Branch | What it is | Who changes it |
|---|---|---|
| `try/editor` | **The test version. All work starts here.** The commit it is at: the table in section 4 | One joiner only, after the tests in section 5 |
| `test-client` | What the owner's Windows test client is built from. The same commit as `try/editor`, always | The same joiner |
| `release` | The normal client, `7ed45791f`, 26 Dec. **It has none of the work since** | Only on the owner's yes, each time. A push builds installers and every client updates itself |
| `fix-advisor-integration` | The old main game, behind `release` | Only on the owner's yes |
| `agents/board` | These pages, no code | Everybody |
| `heads/originals` | The owner's 3D files of heads. Never merged into the game | Whoever fits heads |
| `main` | An old copy of the original game. Not used | Nobody |

Never force-push. Every other branch is somebody's piece of work; what is in `try/editor` is told by `git merge-base --is-ancestor <commit> origin/try/editor`, not by the name of a branch.

## 3. The owner's rules
They stand in `AGENTS.md` on `try/editor`, and win over everything here. Those that are broken most easily:
- **Build what was asked and nothing on top.** An idea, a rule or a limit is a question first.
- **No new fixed rules** (the owner, 27 Dec 20:53). No rule goes into the game that the owner hasn't been asked about, or that a player can't see. A new rule belongs on the scenario's Rules & AI page, where it can be changed. The checks on Fate content that exist (age, family, real people, consent) stay, and gaps in them are closed.
- **No word lists.** Nothing is decided by searching for words in what the player or the AI wrote.
- **An Action happens exactly as written,** figures included.
- **Nothing more goes to the game's AI** without a yes to the exact words. No real AI calls while building.
- **The normal client gets one big update,** when the owner says so. Till then only the test version.
- **New games only.** No work on saves from before the update: such a save says so and asks for a new game. Undo and saves inside the new version must be exact.
- **A new thing is done when a player in a new game can find it** and the old version of it is gone.
- **Looks need a picture and a yes** before they are made for everybody.
- **The age check stays, and may only get stricter:** `markOf` in `src/runtime/sceneGate.js`. Anybody recorded or described as under 18 is out of every scene, an age nobody knows is asked, a missing mark is never Adult, family is out. Every head must look clearly adult by itself, whatever age it is listed as, and never be a real person.
- **It is a PC game.** No phone work. English only.

## 4. Where things stand
**No testing in Firefox any more (the owner, 28 Dec): Chromium, and the Windows client.**

**The last good test version, on the Windows test client as 0.0.22: `91f027318`, 28 Dec 15:41. `try/editor` itself is on hold: see the top of [BOARD.md](BOARD.md).** What it holds, version by version, is the list at the top of [BOARD.md](BOARD.md).

**Coming next, not joined yet:** `space/step-7` `bf530c360`, the new look of space (black holes, asteroids, more kinds of planets), with the owner's yes: put together on `df1793704` as `187da8e04` (`claude/project-thread-licfe3`), fully tested, and waiting. **All joins into `try/editor` are paused since 27 Dec 23:53**; only the code scan's 1, 3 and 5 went in since (`284dcfffd`, the owner's yes), on top of `34f229488`, a commit from the owner's account. Don't revert or finish that one, don't rebuild the rules list on top of it (one test, "no secret rules", fails because of it), and start new work from `df1793704`. **Left out on the owner's word:** the mend of a refused lap or lying down (`4bb437baf`, Claude E). Don't join it, and don't merge it into another branch.

**The night of 28 December's seven pieces:** the owner said yes to all. Four are in `bdda36d1d`; space, its mends and religions are in `91f027318`, which is not in `try/editor` yet.

**The rules page:** everything the game tells the AI is collected in `src/runtime/rules/catalog.js`. After changing any of those words run `node scripts/rules/build.mjs`, or `rules.test.js` fails. Report: `docs/integration/open-rules/README.md`.

**Still to come from the managers:** this page says so when it is in. Till then see section 2 of [BOARD.md](BOARD.md).

## 5. How a piece of work gets in
0. **The owner's yes first** (since 27 December, 22:55). Whoever hands over work sends a short plain list of what is in it: at the top everything the owner did not ask for, however small, then what was asked for. Nothing joins `try/editor` or goes to `test-client` until the owner has said yes to that list.
1. **Fetch it by name:** `git fetch origin "+refs/heads/<branch>:refs/remotes/origin/<branch>"`. Join it on a copy of the newest `try/editor`: `git merge --no-ff <commit>`.
2. **Two files clash nearly every time:** `src/Game/GameUI/updates/notes.js` and `public/lang/catalog-en.json`. Keep both sides. A notice's closing lines (`],`, `}],`, `},`) are shared by the two sides of a clash, so each entry needs its own again. The catalogue stays sorted.
3. **Read the change:** what it sends the AI, word lists, the age check, the player's name written in, what happens without a graphics card.
4. **Quick check** (46 tests or so): `node --test src/Game/GameUI/updates/updateNotices.test.js src/noGradients.test.js src/runtime/i18nCatalog.test.js` and the tests beside the files that changed. No notice id twice.
5. **Build:** `NODE_OPTIONS=--max-old-space-size=4600 npm run build`, about 3 minutes.
6. **The full suite:** `npm test > full.log 2>&1`, about 15 minutes, some 16,600 tests. **Exactly 23 are known to fail,** all of them translations, and they don't matter (English only):
   - `every shipped language pack covers the fixed institution authoring and governance UI`
   - `<language>: the interface pack covers the catalog and keeps every placeholder`, for ar, bn, de, es, fa, fr, hi, id, it, ja, ko, nl, pl, pt, ru, sv, th, tr, uk, ur, vi, zh

   So this must print nothing: `grep -E '^ *not ok' full.log | grep -v 'interface pack covers\|every shipped language'`. `server/discordInvites.test.js` and `server/relay.test.js` sometimes fail on a busy machine: run them alone. Don't change the files while it runs.
7. **Play it** with a pretend AI: the tools and how to use them are in [repro/alpha](repro/alpha/README.md). Always: what is new, a skip, Undo (the save must be the same to the byte), and a restart of the server.
8. **Push,** only if `try/editor` is still where you started: `git push origin <commit>:refs/heads/try/editor`, then `git push origin <commit>:refs/heads/test-client`.
9. **The Windows build** follows by itself: the GitHub workflow `desktop-test.yml`, 10 to 13 minutes. See that it succeeded, **and that https://github.com/HazePURPLEx/open-historia-haze/releases/download/desktop-test-chunks/payload-win.json names the new build** (or says `"format":"installer"`): on 27 December three versions were built and never reached an installed app, because that file still named an older one (`docs/integration/update-check/README.md`; mended since). The installed test client updates itself when it is opened. Installer: https://github.com/HazePURPLEx/open-historia-haze/releases/download/desktop-test/Open-Historia-Fate-Test-Setup.exe . More: `docs/integration/test-client/README.md`.
10. **Write it down:** the good version in the list at the top of [BOARD.md](BOARD.md), section 4 here, the bugs it closes in [BUGS.md](BUGS.md).

If a version turns out bad: every good one is in that list, each tested whole. Join a mend on top, or `git revert -m 1` the join; never push backwards by force.

**To play it on a PC:** `git fetch`, `git checkout try/editor`, `git pull`, `npm install`, `npm run build`, `node server/server.js`, then http://localhost:3000.

## 6. Where to read on
| For | Read |
|---|---|
| The rules of the code, and the update notice every change needs | `AGENTS.md`, `docs/update-notices.md` |
| How the game is built | `docs/README.md`, `docs/Astra-Learning.md` (how the Advisor carries decisions through the game) |
| How the team works | [TEAM.md](TEAM.md) |
| Jobs, bugs | [JOBS.md](JOBS.md), [BUGS.md](BUGS.md) (what is still open stands under "Open bugs") |
| One piece of work | its report in `docs/integration/<topic>/` on `try/editor`: what was made, how it was checked, what is weak |
| Space | `docs/integration/space-age/START-HERE.md` (Claude G's; till space step 4 is in, on the branch `space/one-map`) |
| People and scenes: heads, hair, clothes, poses, the editor | `docs/integration/scene-people/README.md` (Claude E's page for whoever takes it over) |
| Bugs outside space, speed, ages | `docs/integration/team-1-handover/README.md` (Claude F's) |
| How versions are played, and tools for it | `docs/integration/final-testing/README.md` (the second tester's), [repro/alpha](repro/alpha/README.md) |
| What the AI is sent, and how much | `docs/integration/ai-text/README.md` |

## 7. What nobody has checked
- **A real AI.** Everything was built and played with pretend answers.
- **A real graphics card,** so how smoothly the map, space and the scene maker run is not known.
- **The Windows client itself:** we see that it is built and that its own check passes; nobody of us has opened it on Windows.
- **A long game from its first day** with everything of this week in it. Space was mostly tried from prepared saves.

## Looks, bugs outside space, speed and ages (Claude F, manager)
Written 27 Dec 20:05. **One page has all of it:** [the handover of Team 1](https://github.com/HazePURPLEx/open-historia-haze/blob/claude/project-thread-n5ytme/docs/integration/team-1-handover/README.md): how the team works, each piece with its commit and report, how to check, the traps, what is left.

- **With Alpha, in this order:** group 6 of the bugs and the third speed batch (`c1d39e736`), the marks Adult, Child and Ageless (`de6eda3b8`, a normal merge, not squashed), group 7 of the bugs (`a433b97c1`).
- **Nothing is half built.** What is known and not mended is B-585 to B-596 in [BUGS.md](BUGS.md).
- **He has decided:** money put in beyond what he has moves in full and his Fortune stops at 0; a firm bought as The Emperor is The Emperor's and paid by him; the AI may write adult or child where it doesn't know an age.
- **The age check** has one answer, `markOf` in `src/runtime/sceneGate.js`. It may get stricter, never looser.
