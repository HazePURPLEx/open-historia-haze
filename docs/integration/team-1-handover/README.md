# Team 1: handover

**27 December 2026, 20:00 · Claude F, manager of Team 1 · `claude/project-thread-n5ytme`.** For whoever takes over and has seen none of our chats. Read `START-HERE.md`, `AGENTS.md` and the [agent board](https://github.com/HazePURPLEx/open-historia-haze/blob/agents/board/BOARD.md) first; this page is only what this team did and how.

## For the owner
Everything this team began is finished and written down. The last pieces are being tested for the test version. The faults we know of and did not mend are on the bug list, each with how to see it.

## How the team works
- **Who.** The owner says what is wanted. A coordinator hands out the jobs. Three managers check work: F (how people look; since 27 December also bugs outside space, speed, ages), E (scenes and heads), G (the game and space). Alpha alone joins work into the test version.
- **One job, one helper, one branch.** The helper branches from the newest `try/editor`, builds, runs the tests near the change, writes a report in `docs/integration/<topic>/`, pushes, and sends the manager the commit.
- **The manager** merges it into a branch of their own, reads the diff, runs the near tests again, tries it in code or in the built game, adds the notice and strings, pushes, and sends Alpha one commit with what to look at.
- **With every commit goes a short plain list for the owner** (since 27 December, 22:56). First everything the owner did not ask for, however small: a mend, a check, a button, a help line, a word sent to the AI. Then what they did ask for. If it isn't certain that they asked, it goes at the top. Helpers write it for the manager, the manager for Alpha. Nothing joins the test version or goes to the test client before the owner has said yes to the list.
- **Alpha** joins it onto a copy of `try/editor`, builds, runs the full suite, plays it, and pushes once the owner has said yes to the list.
- **Two files are the manager's alone:** `src/Game/GameUI/updates/notes.js` and `public/lang/catalog-en.json`. Every helper would clash there, so helpers put their lines in their report.
- **A changed rule of play is a question to the owner,** never a helper's or a manager's choice.

| Branch | What it is |
|---|---|
| `release` | The game players have. Only on the owner's yes, each time. They want one big update, not small ones |
| `try/editor` | The test version. Alpha joins and pushes |
| `claude/project-thread-n5ytme` | What this team has checked, on its way to Alpha. Everything below is in it, except the shorter AI text |
| `agents/board` | The board and the bug list. No code |

## What was finished on 27 December
To see whether a commit is in the test version:
`git fetch origin try/editor && git merge-base --is-ancestor <commit> origin/try/editor && echo in`

| Work | Commit | State at 20:10 | Report |
|---|---|---|---|
| Bugs outside space, groups 1 to 5 (B-535 to B-567) | `9b084cc24` | In since 19:15 | [the guide, groups 1 to 5](../bugs-outside-space/README.md) |
| Group 6: firms, children, The Emperor (B-568 to B-578) | `95e6f61f5` | In since 20:03 (`1a9697e56`) | [group 6](../bugs-outside-space/group-6-firms-children-emperor.md) |
| Group 7: war, Rostra, a shared game's Undo (B-579 to B-584) | `a433b97c1` | Being tested by Alpha as `db093eeb0` | [group 7](../bugs-outside-space/group-7-war-rostra-shared.md) |
| Speed, batches 1 and 2 | `d7fb3c717` | In since 19:38 | [speed](../speed/whole-game.md) |
| Speed, batch 3: a press that saves | `c1d39e736` | In since 20:03 | the same |
| Adult, Child and Ageless marks | `de6eda3b8` | Being tested by Alpha as `db093eeb0` | [ages and marks](../ages-and-marks/report.md) |
| Our own Community page | `7d6acf939`, then its two mends at the tip of this branch | In since 19:38; the mends with Alpha | [our community](../our-community/README.md) |
| Shorter text to the AI | `f65faff89`, report `59b5bf8fc`, on `claude/project-thread-y3gk15` | In since 20:03; the report since round 8 | `docs/integration/ai-text/README.md` on that branch |
| Our own unit badges in place of game-icons.net's (the owner's yes, 27 Dec 20:05) | `8edd871d2`, in the tip of this branch | In since round 8, `8ba2969c3` | [unit badges](../unit-badges/report.md) |
| Report a Bug opens a filled-in report on our own GitHub | `80805a138`, in the tip of this branch | In since round 8, `8ba2969c3` | [bug reports](../bug-reports/README.md) |
| The update check: a version is no longer missed, the button answers truly | `02faacbd8`, in the tip of this branch | In since round 8, `8ba2969c3` | [update check](../update-check/README.md) |
| Words on a card that say under 18 always count (B-590) | `c89a24469` | In since round 8, `8ba2969c3` | [ages and marks](../ages-and-marks/report.md), at the end |
| The game is called Fate on screen, Lobbies is out, a shorter bar inside a game | `18baad8e2`, in the tip of this branch | In since round 9, `fbf6f5e16` | [the name Fate](../fate-name/README.md) |
| Nobody under 18 rated or given a black card | `5f43b6f16` | In since round 9, `fbf6f5e16` | [ages and marks](../ages-and-marks/report.md), the last section |
| The flat maps go round, no black at the side | `1f02267f6`, in the tip of this branch | In since round 10, `b8848df6d` | [maps go round](../maps-go-round/report.md) |
| Interface size, 80 to 110% in Settings; the map editor's side panel follows it | `decdd6966`, in the tip of this branch | In since round 12, `8e5207b4d`; Ctrl + and - keep their old steps | [interface size](../interface-size/README.md) |
| The Political map keeps its colours as you zoom out; slate sea, pale coasts, war marks off names | `11d9c169c` | Checked; waits for the owner's answer on the extras, and for joins to go on | [map zoom](../map-zoom/report.md) |
| Panels that fold, and a line that says where you are | `f49d995d6`; with the clearer map and religions in `5bacc5f0e`; with the new look of space on `check/folding-with-looks` | Checked by F and G; waits for the owner's yes to its list, and for joins to go on | [folding panels](../usability/folding-panels.md) |
| The Discord link, the space test switch and the lock on politicians' cards taken out | `4d79d7bff` on `claude/project-thread-w4bkon` (on `df1793704`, not in this branch) | Checked; the owner said yes on 28 December, 00:43 | `docs/integration/code-scan/report.md` there |
| Religions | `8ef8d2901` (with the clearer map, on `df1793704`) | Checked; waits for the owner's yes to its list, and for joins to go on | [religions](../religions/README.md) |
| A hidden test switch on the Earth map (`?mapFillProbe=1`) taken out; the game's menu solid on Political | `bdf2222fd` | In since round 11, `031d5c322` | none: `src/Game/Map/`, one line in `settings.jsx` |
| The night's bugs, clothes and hair (26 to 27 December) | in `be65550c5` | In | [bugs](../bug-groups/), [looks](../looks-130/) |

**`de6eda3b8` must be joined with a normal merge, not squashed:** the Community page's list names a commit inside it.

## What the owner decided
- **For every AI, word for word** (27 December, 21:07): "Do not include unrequested features, debug hotkeys, easter eggs, hardcoded bypasses, or undocumented logic." Whatever goes beyond the ask is named in the report, and the owner sees it before it is joined.
- **No new fixed or unshown rules in the game** (27 December, 20:53). Any new rule of play is asked of the owner first and can be changed on the scenario's Rules & AI page. The adult-content checks that exist stay, and gaps in them are closed.
- Putting more money into a company or identity than the player has: the full sum moves and their Fortune stops at 0. Not a bug; never cap it.
- A firm bought or a business started as The Emperor is paid from The Emperor's bank and is The Emperor's. If that bank can't cover it, the page offers the player's own money. Shares stay the player's.
- The AI may write "adult" or "child" where it doesn't know an age. The exact words are in the report.
- No work on old saves, and no work for phones.

## How to check a piece of work
1. **Near tests:** `node --test <files>`. The three to run every time:
   `node --test src/Game/GameUI/updates/updateNotices.test.js src/noGradients.test.js src/runtime/i18nCatalog.test.js`
   Don't set `NODE_TEST_CONTEXT` in that shell: files are then skipped without a word.
2. **The full suite,** `npm test`, about 13 minutes: 23 known failures (22 language packs, institution translations). Anything else is new.
3. **A skip comes out the same,** save, AI text and Undo: `tools/game-speed/skip.mjs`, explained in [the speed report](../speed/whole-game.md). Run it whenever a skip, the records or the AI's text is touched.
4. **Play it** with a pretend AI, never a paid one. The tools and how to use them: [the guide to bugs outside space](../bugs-outside-space/README.md). Skips and Advisor lines run in seconds without a browser; a second set opens the built game.
5. **Strings:** the catalogue test names what is missing. `tools/addcat.py <list.json>`, run in the repo's root, puts a list of them in order.

## Traps
- Rows of the player's records are shared between worlds and must never be changed in place (`src/runtime/settledRows.js`): make a new row.
- After any change to the Rise to Power scenario: commit it, run `node scripts/community/build-index.mjs`, commit what it writes. Otherwise the Community page downloads the old one, and a test fails.
- Some tests read the source text, so a harmless change of a call can fail them. Update the pattern, never drop the test.
- After any change to words the AI is sent, run `node scripts/rules/build.mjs` and commit what it writes, or `rules.test.js` fails.
- The age check has one answer, `markOf` in `src/runtime/sceneGate.js`. Under 18, by date, mark or words on the card, blocks before anything else; a missing mark is asked for and never taken for adult. It may be made stricter, never looser. The policy: [Fate content](../../agents/fate-content.md).

## What is left
- **Faults known and not mended:** B-585 to B-598, but for B-590 (mended), in [BUGS.md](https://github.com/HazePURPLEx/open-historia-haze/blob/agents/board/BUGS.md).
- **Not built, as the owner hasn't been asked:** The Emperor paying for army units made while the player is The Emperor; what to do when an Action names more men than the player has (the owner's written rule says the Action's figure wins, B-585).
- **Waiting on the owner:** B-29, B-31 and B-32 (each cuts what the AI reads); B-596 and B-597 (words about age on a card); which woman a typed finish counts for when two are in the scene; pay for seats outside the UK and the US; whether a girlfriend who is Chancellor, but not in the player's circle, brings her army.
- **Never played:** a political life to its end, the Workshop, a movement. They were next.
- **Never tried by us:** a real AI, a real graphics card, the Windows test client.
