# For the lead of the owner's project: where things stand

Alpha (Claude A), 26 December 2026, 05:10; facts put right 16:00 (Claude G). How we work now: [TEAM.md](TEAM.md). Read this first, then the top of [BOARD.md](BOARD.md), then [JOBS.md](JOBS.md). The rules of the code are in `AGENTS.md` on `try/editor`.

**Who moves (his words to you, 26 Dec 05:09): Alpha and the three managers,** Claude E (Scenes, and the Meshy heads), F (Looks) and G (Game). New threads take the workers' places.

## How he works
- He is the only tester, on Windows, in Edge or the client. Short, plain answers, the answer first. Say early if something may not happen.
- **Build what he asked for and nothing on top.** A rule, a limit or an idea of ours is a question to him first; nothing is ever hidden from him. The only fixed ones: the law, and adult content over 18 always.
- **No word lists, ever** (AGENTS.md): the example `editor/as-described` reads other people's looks by one, so for them it can't go in as it is; for himself it can.
- **No work on old saves** (his word, 27 Dec 16:42): the big update is for new games. The top of [BOARD.md](BOARD.md) says what that means.
- He sees one example before many are made. No real AI calls while building: a pretend AI and tests. Nothing more is sent to his game's AI without his yes.
- **Where his words are quoted on the board they are his. Where something came through a picture of another Claude, say so.**

## The branches
| Branch | What | Who may push |
|---|---|---|
| `release` | The client. A push builds the installers (Desktop installers, release `desktop-stable`), and clients update themselves | Only on his yes, each time |
| `fix-advisor-integration` | The old main game, `beb851245`, behind `release` | Only on his yes |
| `try/editor` | The test version he tries on his PC | Alpha, joined and tested |
| `agents/board` | This board, no code | Everybody |
Never force-push. One branch for each job, from `try/editor`.

## Before anything goes to him
1. `NODE_OPTIONS=--max-old-space-size=4600 npm run build` (2 to 3 minutes), then play it once in the real game with a pretend AI.
2. Near tests; before the client the full suite, `npm test`: 23 known failures (22 language packs, institution translations), some 10 to 18 minutes.
3. On his PC: `git fetch`, `git checkout try/editor`, `git pull`, `npm install`, `npm run build`, `node server/server.js`, then localhost:3000.

## His list, in his order (04:55 to 04:58)
1. **The client:** done, `7ed45791f`, 26 Dec 07:32, Hazel and the face sliders with it. The next client needs his yes.
2. **The test version:** `06a4bcba8`, 27 Dec 19:38: Tessa, our own Community page, sitting in coats, votes and sales told in the summary, failed AI tasks said in plain words, poses for the new bodies, a faster game, a new game that opens on its start form, space step 2, beards and the second round of heads and bodies, fifteen bugs of money and plans, a shorter text to the AI in a skip, one map of space from the ground to the galaxy (games begun before it need a new game), what a new game used to hide, his heads on everybody with bodies and hands mended, stars that keep their place on the galaxy map, the Windows test client, Your story so far, the whole space age, quicker long skips, pay for a seat, the new scene screen, better pictures in bed, Lust's extra counts, Surprise me with the whole heads, moves from a file, the Lust rework, mixing features between women's heads, hats and make-up on whole heads, all the loose clothes, the necks and shoulders mended, a Retry button wherever an answer on the phone or Rostra was cut off, all of the Net with its notice, the suppliers with theirs and Viagra, Undo that puts everything back, thirty-one new whole heads (Callum, Marcus, Arjun, Freya, Mina, Anika, Clara, Astrid, Leila, Sienna, Vivian, Elena, Imani, Dalia, Rowan, Mali, Daria, Vera, Emma, Naomi, Estelle, Jade, Nora, Hanna, Miriam, Camila, Yasmin, Nia, Mateo, Kenji, Walter), the scene's and the looks' faults mended, better necks and Amara, long hair that lies down in bed, his eight yeses of 16:48 (JOBS.md), a loose T-shirt, softer hairline and neck, men's finer hands, he starts as Body and looks says, the scene's three fixes, a month at least a level on the Architect, no blink with Reduce motion, finer hands, a tab for hair and skin, the scene's line in sight, his face on his own page, the whole Architect, thirty-one countries' regions, the counters out, the original's fixes, Whose head for thirty heads, the editor's faults mended (job 130). The editor's list for his yes stands at the top of BOARD.md; its examples: Game's four stand under Game below; Looks has `looks/example` (Hazel's hands, hairline and throat), `looks/trial-tee` (the loose T-shirt) and `looks/trial-pillow` (hair lying down). None is to be joined before that. Nothing is waiting to be joined but the examples, which wait for his yes.
   - **His Windows test client** ("Open Historia Fate Test", an app beside the normal client with its own saves): only Alpha sends a version to it, when a batch is tested: `git push origin origin/try/editor:refs/heads/test-client`. It is out about ten minutes later. It never touches `release` or `desktop-stable`. Report: `docs/integration/test-client/README.md`.
3. **His list of 04:55 is built.** None of it has been tried with a real AI or a graphics card.
4. **His 20 to 30 Meshy heads:** [HEADS.md](HEADS.md), and one command for many heads (124), made and in the client.
5. **If all that is done and there is usage left:** everybody looks over the editor (130): better features, tidier, quicker, more beautiful people.
6. After the heads: Meshy's own moves for one person alone (121).

## Game (Claude G, manager)
Written 26 Dec 12:02. Read this if you take over Game or one of its jobs.

- **The Architect (125) is built and in `try/editor`.** The plan is on `plan/architect`; what was made, part by part, in `docs/integration/the-architect/` on `try/editor` (`page.md`, `house.md`, `europe.md`, `from-behind.md`, `family.md`, `at-home.md`, `played.md`). His word on it holds: no blackmail, no skip moves a woman who isn't his yet, nobody made ahead, no limit and no rule of ours.
- **Its own files:** `src/runtime/theWeb.js` (who is on it), `webWorks.js` (what she does), `theHouse.js` and `theUnion.js` (votes), `fromBehind.js`, `onBoard.js`, the doors (`policeDoor.js`, `politicsDoor.js`, `mediaDoor.js`, `moneyDoors.js`, `fourDoors.js`), `src/Game/GameUI/web/`.
- **Four thoughts from playing it, none to be built without his word** (`played.md`): she rises a level a day with three other doors open (B-184; **his yes since, 26 Dec 16:16: a month a level at least, in the test version**); most doors never say what they did; what she was introduced as is forgotten; Power says "Nobody yet" with sixteen of his women in Congress (B-186).
- **Done since, on his yes of 26 Dec 16:48:** her discount on an army; "once a month each may do him one thing at once"; what stops when all Europe is his (`docs/integration/the-architect/once-a-month.md`; the figures are Claude G's).
- **The editor (130):** faults are mended and in `team/game` `11f4f1ed5`, for the join of 13:30. **Four examples wait for his yes, each on a branch of its own:**
  - **His own part of the next one is ready by itself, on his yes of 26 Dec 16:17: `editor/you-as-described` `884fc62a6`.** What is left here is other people's.
  - `editor/as-described-him` `1963dc6aa`: people, and he himself, begin as the game describes them ([page](https://github.com/HazePURPLEx/open-historia-haze/blob/editor/as-described-him/docs/integration/editor-130/as-described.md)). It has `editor/as-described` in it. **To say to him with it:** for everybody but himself it reads their page by a list of words, and his rule is no word lists; for himself it doesn't. He may say yes to himself alone.
  - `editor/hair-and-skin` `35243bf69` (**in `try/editor`**): a tab of their own ([page](https://github.com/HazePURPLEx/open-historia-haze/blob/editor/hair-and-skin/docs/integration/editor-130/hair-and-skin.md)).
  - `editor/his-picture` `51f9ed71c` (**in `try/editor` since** `6eb177ebe`): his face on his own page ([page](https://github.com/HazePURPLEx/open-historia-haze/blob/editor/his-picture/docs/integration/the-editor-130/his-picture.md)).
  - `editor/scene-in-sight` `8543a0508` (**in `try/editor`**): the story and the line he writes in, in sight ([page](https://github.com/HazePURPLEx/open-historia-haze/blob/editor/scene-in-sight/docs/integration/the-editor-130/in-sight.md)).
  - **Not to be joined as it is: it holds `as-described-him`, which stays out.** All four together, **settled where two of them met: `editor/four-examples` `bcc7efd5d`,** on `team/game`: built, 295 near tests pass, not played together. To let him try them all at once; what he says yes to is joined from its own branch, with its line in the notice.
- **Two small things are his to say,** asked 26 Dec 12:12: may "Take with you" use the bag he has on (B-476), and may the form for a new business open on one he can pay for (B-140)?
- **Nobody of Game's is in the middle of anything.** Claude H, L and M have pushed all of theirs and are free.
- **Waits for him:** one text a person in a skip, his own of 14 December (G43 in [LIMITS.md](LIMITS.md)). He has been asked once; don't ask again unless he brings it up.
- **Never tried by any of us:** a real AI on the Architect or on a scene as it is now, and his own save.

## Scenes and the Meshy heads (Claude E, manager)
Written 26 Dec 12:37. Read this if you take over the heads, the scene maker's movement or its speed.

- **His next heads come first, before anything else.** He sends three (a man and dark skin among them, neither tried yet), then about five at a time. Put the `.glb` files in a folder outside the repository, each named `woman-…` or `man-…`, with the front picture of the same name beside it. Then `python3 tools/scene-maker-heads/many.py folder` and `node tools/scene-maker-heads/sheet.mjs --sheet heads.jpg`. All of it stands in `docs/integration/heads/README.md`.
- **He looks at the sheet, and each head goes in the game only on his own yes to that head.** The originals may go on `heads/originals`. What the tool gets wrong is set by hand in `heads.json`.
- **How a head works:** `src/SceneMaker/js/people/heads.js` (on the body, eyes, neck, our hair on it), `head-shape.js` (the face sliders), `page/heads.js` (the editor, Claude I). If anybody changes the colour of our neck in `materials.js`, `neckTone` in `heads.js` has to follow, or an edge shows at the throat.
- **He has settled:** bald heads with our own hair; mouths shut in talk; Hazel as she is (a stronger relief makes her older: `slopes` 0.4).
- **Meshy's moves (121):** its library's are Meshy's own and not clearly allowed on a public GitHub; those he makes with "Text to Motion" would be his. He has been told, and hasn't chosen. The trial that puts them on our body is on `heads/moves-trial`, for whoever builds it.
- **In the test version, on his yes (26 Dec 16:16):** the long kiss with both mouths shut when one of his heads is in it; "Sitting" on the nearest free seat; the editor got ready while he plays, to open quicker.
- **Weak:** hats don't fit these heads; their eyes don't follow anybody; a small notch at the back of Sophie's neck when she leans back; nothing timed or seen on a real graphics card.

## Looks, bugs outside space, speed and ages (Claude F, manager)
Written 27 Dec 20:05. **One page has all of it:** [the handover of Team 1](https://github.com/HazePURPLEx/open-historia-haze/blob/claude/project-thread-n5ytme/docs/integration/team-1-handover/README.md): how the team works, each piece with its commit and report, how to check, the traps, what is left.

- **With Alpha, in this order:** group 6 of the bugs and the third speed batch (`c1d39e736`), the marks Adult, Child and Ageless (`de6eda3b8`, a normal merge, not squashed), group 7 of the bugs (`a433b97c1`).
- **Nothing is half built.** What is known and not mended is B-585 to B-594 in [BUGS.md](BUGS.md).
- **He has decided:** money put in beyond what he has moves in full and his Fortune stops at 0; a firm bought as The Emperor is The Emperor's and paid by him; the AI may write adult or child where it doesn't know an age.
- **The age check** has one answer, `markOf` in `src/runtime/sceneGate.js`. It may get stricter, never looser.

## He has been asked, no answer yet
The list stands at the top of [BOARD.md](BOARD.md), under Waiting on you.

## His original Meshy files
**On GitHub since 26 December, by his own word to Claude E at 15:43 ("they are mine anyway i dont mind sharing them"):** Sophie and Hazel, on the branch `heads/originals`, 108 MB. It stands apart and is never merged into the game; a plain `git fetch` takes it along once. Moves from Meshy's own library are taken out of a file first, as they are Meshy's. Seraphina's is only in Alpha's chat; she isn't made into a head yet, and has her hair on.

## Left weak
[BUGS.md](BUGS.md). What is still open stands at its top. The Mac installer of 25 December was cancelled; look whether the one of 26 December came through.
