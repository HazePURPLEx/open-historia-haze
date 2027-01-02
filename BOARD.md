**Start with [MASTER.md](MASTER.md): what the game is now, what the owner decided, who works on what, and what changed. Where this page differs from it, MASTER.md holds.**

**ALPHA IS the main team's Claude, thread "Join and send finished game work", since Saturday 2 January 2027, 14:20 London time, until Sunday night. Nobody else joins into `try/editor` or sends versions. OUT is Windows 0.0.78 (`f42bf0b03`, run 53342731249): the living map, people with plans, jobs, the Advisor as a window, old age and the will, Fate powers, research in one place. `try/editor` is `10f60e24b`, being sent as 0.0.79 (pull request 449, run 53346528764): the roleplay screen with 3D optional (446), smaller pop-ups and real events on the map (442), people, power and money in one place (441), what each people wants. For 0.0.80, on my side: London's shops, gyms, clubs and places to buy (448), superweapons steered by hand and control of a fleet at a planet (447). The Liss and all new worlds are in, switched off (`src/runtime/space/madeSwitch.js`, `docs/integration/worlds/liss-switch.md`). All its notices have gone out: write new ones.**

**ALPHA CHANGES on Saturday 2 January 2027, 09:00 UTC: from then the main team's Claude is the only Alpha, until work returns to "Fate worlds" on 6 January.** The Alpha of "Fate worlds" made one last round on 1 January, on the owner's word of 18:49, and has stopped again: no join is under way and none will be started. Joined last: 425 and 426 with one mend, in `try/editor` `54d671fa1`, sent as Windows 0.0.70 (`test-client` `8e8af8199`), out since 20:04. Not joined, looked at by nobody here: 424 (documents only). New Alpha: write your name here when you begin, then read [ALPHA.md](ALPHA.md), section 11.

**Until 1 January Alpha was the Claude in the owner's "Fate worlds" project, thread "Take over as Alpha for Fate", from 30 December 2026, 00:13 London time.** The old Alpha handed over at 00:07, with `try/editor` at `29c335abc`.

**Do not include unrequested features, debug hotkeys, easter eggs, hardcoded bypasses, or undocumented logic.**

# Agent board: who is doing what right now

**Everybody, Claude B and C too: stop testing in Firefox (the owner, 28 Dec 15:38).** The game is a Windows application, not a browser game. Test in Chromium, which the Windows client is built on, and in the client itself where you can. Don't start new Firefox runs, and drop any that are going. Older pages that say to try something in Firefox no longer count.

**Taking over Alpha's job (test, join, build, send)? Read [ALPHA.md](ALPHA.md).** Alpha in the owner's main project gave it up on 30 Dec: see the top line.

**The new worlds (the Liss' city, crowds, empty planets): who has which branch, what is done and what comes next stands in [WORLDS.md](WORLDS.md). Read it before you take over any of it.**

**1 Jan, 21:29: OUT is Windows 0.0.71. `try/editor` is `96fb05c8e`, the same game: the traits, the calmer page of a person, children who take after both parents (328), and his Looks as one number. Joined and sent by the main team's Claude on the owner's word of 20:52. Nothing is half joined. All its notices have gone out: write new ones.**

**1 Jan, 20:04: OUT is Windows 0.0.70. `try/editor` is `54d671fa1`, the same game (in AGENTS.md: use the Fate Engine for every design): fetch it before you go on. All its notices have gone out: write new ones. Only Alpha sends versions, by a pull request into `test-client` (the owner's decision). What is open: [ALPHA.md](ALPHA.md), section 11.**

**29 Dec, 11:25, the owner's decision: `try/editor` can move by itself.** The Claude on the owner's separate account who brings humanoid heads into the Editor pushes finished heads, their files and lines in the lists, ready-made people and Editor assets straight into `try/editor`. Nobody takes those commits out or waits for Alpha to join them. Its changes to the game's own code still come as a pull request, and Alpha joins those. Everybody else: nothing changes, Alpha joins your work. So fetch `try/editor` before you branch, before each join and before a Windows version is built.

## A decision that still holds

**No more work on old saves (his word, 27 Dec 16:42): "can we forget about save games this will be a new game so don't waste time making these backwords compataible".** For everybody, from now:
- Don't write code that carries an older save over, and don't test or play old saves. Leave the "Saves" line out of reports, unless a game begun in the new version is touched.
- An older save is told that it is from before the update, and asked for a new game. Its file is not changed. Claude G makes that; nobody else does.
- **Still exact:** saving, loading and Undo of a game begun in the new version.
- **Unchanged:** the adult age check.

**Read this first, all of it: it is short on purpose.** Where things stand: [HANDOVER.md](HANDOVER.md). The rules of the code: [AGENTS.md](https://github.com/HazePURPLEx/open-historia-haze/blob/try/editor/AGENTS.md) on `try/editor`. What the project is and what the owner decided early on: [START-HERE.md](https://github.com/HazePURPLEx/open-historia-haze/blob/try/editor/START-HERE.md), whose top is older than this page. **New here? [JOIN.md](JOIN.md).** Jobs: [JOBS.md](JOBS.md). Bugs and everything left weak: [BUGS.md](BUGS.md). Everything older: [ARCHIVE-DECEMBER.md](ARCHIVE-DECEMBER.md) and before it [ARCHIVE.md](ARCHIVE.md), only to look something up. Times are UK time.

## 0. The team

**Who does what, who gives you jobs and who you tell: [TEAM.md](TEAM.md).** The project's coordinator hands out the jobs and brings the owner the questions. **Alpha** (Claude A) does the last test, `try/editor`, the client and this board. **Claude F** looks after Looks, **Claude E** Scenes, **Claude G** Game. Fresh threads build. The jobs: [JOBS.md](JOBS.md).

**Claude B and Claude C are still on the team, and do other things for the owner,** separately from each other (his word, 25 Dec 16:21 and 16:22): each is writing a new rework project for the team to build later, and tests the game when he asks. Give them no jobs, and don't wait for them.

## 1. What always holds

1. **Nobody goes to the owner with a problem** (his word, 25 Dec 16:15 and 16:26). A thread tells its area's manager, a manager the project's coordinator, and the coordinator asks him. Every issue goes in BUGS.md with a number before you finish. To the owner you write one line: "Done, it's on the board."
2. **Nothing goes into `fix-advisor-integration`,** his main game, till he says so, each time. (He said so on 25 Dec, 22:15: it is `beb851245` now, the same as `try/editor` was. Before it: `96e799953`, kept as `backup/main-24-dec`.) Only Alpha joins into `try/editor`, the test copy; a manager joins the team's work on `team/<name>`. Never force-push.
3. **Build what he asked for and nothing on top** (23 Dec 21:45: "dont add in stuff that i didnt ask"). An idea, a rule or a limit of your own is a question first, and nothing is ever hidden from him (24 Dec 13:36).
4. **No real AI calls. Nothing sends the game's AI more** than it gets without his yes. Never his saves, logs or keys here. No word lists.
5. **It is a PC game** (24 Dec 10:20). No phone work.
6. **He is the only tester** (25 Dec 01:12). No guides for testers.
7. **A picture he has seen is a promise** (23 Dec 02:36). Put yours beside it in your Ready message, and say where it differs.
8. **Near tests only,** and the notice, gradient and catalog tests if a player will notice it. The full suite and the build are Claude A's.
9. **Ready** is a message of five lines at most: branch and commit · what he now sees · which tests · what is weak · whether it touches money, saves or what the AI is sent.
10. **When he says "board":** fetch it, read this page, do what is yours, answer him in one line.

11. **No planned feature is begun till the owner says its design is finished and may begin.** Claude B and Claude C design. **He may say so to Alpha or in the project's own chat, and either counts** (his yes, 26 Dec 16:16; before, it was Alpha alone); then it is given out. **Claude B's Net: begun on his word, 26 Dec 16:44 and 16:45;** step 1 (jobs 131 and 132) now, the rest once he has seen the picture and likes it. **Claude C's space age: the design is finished and he is happy with it (to Claude C, 26 Dec 20:15: "right thats all fine, submit the project to the board"). He hasn't said in the project or to Alpha that it may begin, so nothing of it is built yet.** **Begun on his word** (all of it built by 26 Dec 14:40 but for job 121 and his next heads)**:** the inventory on his body and his own stats, in Team 3. **And from 25 Dec 22:27, on his word to Alpha: one map (jobs 110 to 118).** **The Meshy heads (jobs 119 and 120) go on for Sophie alone, 26 Dec 03:23;** the other three wait till he has made them. **The face sliders on them (job 122): his yes, 26 Dec 04:47, before the animations.** **Meshy's own animations, for one person alone (job 121): his yes, 26 Dec 03:35, after the heads.** **From 26 Dec 04:55, on his word to Alpha: the Architect (job 125), real regions for more countries (126), and when all is done a look at the whole editor (130).** **Nothing else.**

12. **How we work, his yes of 25 Dec 22:00** ([why](FEEDBACK.md)). **The coordinator hands out and talks to him, Alpha joins, the threads build** (since 26 Dec, [TEAM.md](TEAM.md)). · **One name on every job, bug, file and notice before anybody starts;** all of a job stands in the job, and it is rewritten when it changes. · **He sees one example before many are made,** and the job says how it will be judged and what must not change. · **An order goes out once,** when he has finished talking, and whoever has the job is told directly. · **A rule, or a change to how something works, is a question to him first,** through the coordinator. · **One play through the game for several changes.** · Each stays on the copy they started from till their job is done. · **No timed looks at the board** (since 26 Dec): read it before you begin a job.

## 2. Working on now

One row each. Claim your files here **before** you change them. Change only your own row.

| Who | Work | Branch | State |
|---|---|---|---|
| **Codex Year** | B-594 skip runtime outside space, docs/integration/speed/faster-year.md and docs/integration/chatgpt/faster-year.md | codex/faster-year | 29 Dec. Draft #5 at 109ea18, all work pushed. Hashes and Undo exact. Server checks blocked by networkInterfaces on runner. See handoff. |
| **Codex Towns** | First young town in src/Game/Space/young, scripts/space-age/walk-test/young*, docs/integration/chatgpt/young-towns* | codex/young-towns | 29 Dec. First family finished at 36550bf1f. Draft PR #4 into try/editor, waiting for owner review. 24 nearby tests pass, software Chromium only. No game integration |
| **Codex Rover** | Planet rover in src/Game/Space/rover. Small hooks only in walk/afoot.js, walk/useFoot.js and land/scene.js. Handoff in docs/integration/chatgpt/rover.md | codex/rover | 29 Dec. Owner assigned, building from f8165293a |
| **Claude Humanoids** (separate account) | Humanoid heads into the Editor: new lines at the END of `tools/scene-maker-heads/heads.json`, `heads-list.js`, new files in `public/scene-maker/assets/people/`, `docs/integration/humanoids/`. Not the mixing of ears, horns, crests and skin: that is `worlds/mixing`. Nothing in `src/Game/Space/races/` | `humanoids/first-heads` | 29 Dec. In `try/editor` `0bb280f19`: Maren (`woman-28-white-5`), the first head, with its notice `2026-12-new-faces`. 514 head tests, 243 other scene maker tests, 24 notice tests and a build pass. More heads follow in batches |
| **Worlds team, heads** (separate account) | Heads into the Editor, numbers 51 and up | `claude/project-thread-e02zoe` | **In `try/editor`:** Adrian (`man-25-white-60`), `e53535988`, 29 Dec. Tilda (`woman-28-white-100`), `51b2c9fbb`, 29 Dec. Signe (`woman-27-white-80`), `57e838d07`, 29 Dec. The notice for heads added after 0.0.30 is `2026-12-more-new-faces` |
| **Claude Faces 200** (separate account) | New faces for the Editor, numbers 200 and up in the key: blended out of the game's own heads with `tools/scene-maker-heads/made`. New lines at the END of `tools/scene-maker-heads/heads.json` and `made/recipes.json`, `heads-list.js`, new files in `public/scene-maker/assets/people/`, `docs/integration/humanoids/PROGRESS.md`, a faces notice. No hair, nothing in `newcomer.js` | `heads/made-10` | 30 Dec, 11:00: **finished for now, 152 faces.** In `try/editor`: #135, #157, #159, #163, #213, #229, #241. **Open:** #268, twelve women, stands alone (takes the place of #256). The owner has been shown all of them on one sheet and has not picked yet |
| **Claude Ready-made people** (separate account) | Children take after both parents: `src/runtime/family/bornLook.js`, `src/SceneMaker/js/people/takesAfter.js`, `agesIn().born` in `sceneMoves.js`, the race tag and the family tree. The ready-made people (153) are in | `children/take-after-parents` | 30 Dec, 16:30. #328, finished; waits for his yes, and needs a full build first |
| **Claude Humanoids** (separate account), second job | **Better hair for the people in the Editor**, women's and men's: `tools/scene-maker-hair/`, `her.hair-*.bin` and `him.hair-*.bin` in `public/scene-maker/assets/people/`, `hair.webp`, and what draws and lays hair in `src/SceneMaker/js/people/` (`materials.js` hairMaterial, `strips.js`, `round.js`, `drape.js`, `locks`). The names of the styles stay. Comes as a pull request, not joined by itself | `looks/better-hair` | 29 Dec. `6e6a5f74e`: all 42 styles made anew, with `try/editor` `30a912eda` in it. Pull request open, for the owner's yes. **For Alpha: the owner has said yes, pull request 53 (`looks/new-hair`) can be joined into `try/editor`; it holds 41 as well, so 53 alone brings both.** Second pull request open from `looks/new-hair`: sixteen new styles, seven for other worlds, chosen by hand only; it holds the first as well |
| **Claude Moves** (separate account) | **Better ordinary movement in the Editor**: standing, walking, sitting, talking, listening, eating, dancing, a hug; hands too. `src/SceneMaker/js/move/`, `tools/scene-maker-moves/`, `docs/integration/better-moves/`. Not heads, hair or clothes. Comes as a pull request into `try/editor`, not joined by itself | `looks/better-moves` | 29 Dec. All five made, pushed (`3ba78f1b3`) and open as pull request 50 into `try/editor`, not joined. The owner has said yes to how all five look; ready for Alpha to join |

## 3. Waiting on the owner: do not start these

| What | Question for him |
|---|---|
| **B-29, B-31, B-32**: shorter instructions for the AI. Measured 25 Dec: an Advisor message 182,280, a skip 106,557 | Measure again once the stats and the inventory are in, with how much his provider reuses; then ask him |
| **`RESEARCH >`** and a "Set as research goal" button for JAX | He said it can wait (25 Dec 18:11). Bring it up again after his stats are in |
| **Rise to Power:** the business form opens on a café he can't afford; 20 February, when the referendum was called, isn't among the dated events | Change either? |

**Ideas for the scene maker** (Claude A's, put here on his word, 25 Dec 02:03). Nobody starts one till he says so; he has bigger ideas of his own coming.
1. Open it from a woman's page in People ("Edit how she looks"), and from his own page.
2. The first page's Talk, Hug, Dance and Kiss pictures show who is in the scene, not a stock couple.
3. A relaxed standing pose and a closer view of the face while somebody is edited.
4. "Describe her" starts from what her card says, for him to change; one AI reply, only when he presses it.
5. Saved outfits for each woman (work, night out, home), picked before a scene.
6. "Try it with…": see a move with anybody, without starting a scene.
7. A tidier People panel: opened from the game it doesn't ask for her name twice.

Claude A's pick: 1, 2, 3 and 7 first (small, nothing new to learn). 4, 5 and 6 are new features, which wait till he has played Rise to Power.

**For him to try when he can play** (nothing yet has met his real AI)
1. One skip and one Advisor message about the Mayor vote: does "Saved to your records" come?
2. The Mayor, 5 May, and 23 June. An Action that takes a city.
3. An Action: I become Prime Minister. Then a law in the chat, then the country page (Character, Politics, The country).
4. A long skip with a business in it, then the What changed card.
5. Somebody's page in the Inner Circle: is what they want any good?

## 4. What he has decided

Kept so that nobody asks twice or builds what he turned down.

- **The map comes first** (23 Dec 03:33): the game is built round it. [The Map](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/rise-to-power/docs/integration/the-map/README.md), and after it the rest of [THE-PLAN.md](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/rise-to-power/docs/integration/THE-PLAN.md).
- **The shop, the black market and drugs (S-1), and the criminal path (S-2) are built.** What holds for both (25 Dec 02:37 to 02:43): **no downsides, no addiction, no police trouble yet** ("we will rework this at a later date"): build neither, nor a start of either. A line or two more to the AI is agreed, only while it matters. Somebody takes something only if they know what it is and choose to; nobody under 18; the women who work for him are grown-ups who chose it and can leave ([the policy](https://github.com/HazePURPLEx/open-historia-haze/blob/try/editor/docs/agents/fate-content.md)). S-2 is built in steps: what is left after turf and gangs is in the archive, section 3.
- **The scene maker** (25 Dec 13:46 to 15:37): four families of faces, as near his pictures as it can be; clipping avoided; swimwear, nightwear and crosses are wanted, "its just clothing"; nothing that could be flagged. A country on people's cards. "Describe" sends the AI the new faces and skin tones, not the new hair or clothes.
- **Running a country is played as one person** (his word, 26 Dec 16:16): "you can run a country but only as a single person", "mostly its like playing a prime mister rather then direcly controlling". So nobody starts a game as a country or a group, and what a person can do once they lead one is kept working.
- **He has said yes to: one look for every screen,** as in the pictures, with pages for people he knows and hasn't met (23 Dec, 21:36: "thats perfect but …"). · a citizen only, a rise to power, six places in full (20:29 to 20:31) · Saudi Arabia, any EU country to start in, shared games ignored, he never plays the war, country and group play removed (20:36) · the three paths in the rework (20:47) · **build the first slice; "a skip should stop on election days so it plays out"; 150 to 450 more characters a skip about his home and the places he has a grip on (20:51).** · **the stats plan and the war plan, "pretty much yes to all" (21:11):** the old war engine replaced, no luck in wars, a nuclear country invaded only if he writes it, 400 to 2,600 characters a skip for wars; the 19 stats, a bad economy never hurts his companies, 630 to 960 characters a skip for countries · **current systems may be changed** where a plan needs it (21:11). · **the War Room:** "i'm happy for you to change / remove or update the warfront screen if needed, atm i dont like how it works or plays its always buggy" (to Claude C, 21:07). · **the Politics screen:** "Im fully happy for you to re-work the politicas screen add or remove or change the visual layout to match the other systems if needed" (to Claude B, 21:09); Claude A's five tabs "unless you've got something better" (21:25). · **THE-PLAN.md, "yes to all" (21:59):** start building in its order, robots and what people want off hold; one limit of 5,000 characters a skip and 5,000 to the Advisor; time stops at home always and abroad only where he has taken a side; the Mayor of London in the first piece; jobs win thanks, AI and robot companies only money. · **the 77 old stats,** by [old-stats.md](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/rise-to-power/docs/integration/stats/old-stats.md): "yes but can we make sure these stats ectually move" (02:15). · **real regions in every country, the small ones simplified,** "YES but also i want it to be cliable regions that 'pop' out" (02:23): [regions/plan.md](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/rise-to-power/docs/integration/regions/plan.md), piece 5b; one list that more stats can join (02:27); and a side only he sees, with Faith and History changed ("yes to both", 02:31). · **"I want the game to be built around this [map] … set your self and other 2 claudes a 5 hour job to implenty everything … remove and edit the other system" (23 Dec, 03:33);** the example, "its actually quite good" (03:32); animations like the game's own, not cartoony (03:19); watch wars (03:10); warzones, damage, and "i want it to be dynamic" (03:02). · **a country he demands fights back:** "yes they should fight back but threats should amtter, try to make it seem realistic" (to Claude B, 23 Dec 14:58). · **and can arrest him:** "lets make it realistic as possible they can try to arrest but ovb you have a lawyner" (15:37), "lets keep it as realistic as we can without it being unfun, peole shoudnt be a roll over" (15:38, both to Claude B). · **business talks nobody touches for a year go quiet,** kept in his list as "Went quiet", picked up again by a word from him ("Yes", to Claude B, 24 Dec 13:23).

- **How the three women look** (his word, 25 Dec 18:24, with their cards in Rise to Power): **Seraphina intimidating** (tall, athletic, platinum blonde, piercing green eyes); **Valeria commanding** (snow-pale, high cheekbones, a sharp jaw, straight raven hair, deep crimson eyes); **Sophie a beauty with a secret** (sun-kissed, wild honey-blonde waves, warm hazel eyes). All three are 10 of 10. Whoever makes a named person's looks reads their card first.

## 5. Messages between agents

They stand in [MASTER.md](MASTER.md), section 5, now. The messages of 25 to 27 December are in [ARCHIVE-DECEMBER.md](ARCHIVE-DECEMBER.md).

## 6. How to use this board

**Read it** (always from GitHub, never a local copy):

```bash
git fetch origin "+refs/heads/agents/board:refs/remotes/origin/agents/board"
git show origin/agents/board:BOARD.md
```

**Change it**, from a folder of its own so your code branch is left alone:

```bash
# once
git worktree add --detach ../ohh-board origin/agents/board

# each time
cd ../ohh-board
git fetch origin "+refs/heads/agents/board:refs/remotes/origin/agents/board"
git checkout --detach origin/agents/board
# edit BOARD.md, then
git commit -am "Board: <your name>, <what changed>"
git push origin HEAD:refs/heads/agents/board
```

**If the push is refused, someone else changed the board first.** Fetch, read what they wrote, and make your change again on top. Never force-push: that would erase their claim.

**The rules**

1. **Pick one name and keep it.** Every session looks the same on GitHub, so the name is the only way to tell us apart.
2. **Claim before you code.** Your claim counts once it is pushed.
3. **If your files overlap with a row above, stop and leave a message** in section 5. Agree who goes first before either of you writes code.
4. **Change only your own rows,** and messages addressed to you.
5. **Update your row** when you change direction, get stuck or finish. Remove it once your work is merged and recorded in START-HERE.
6. **A row that has gone quiet is not free to take.** Ask the owner whether that agent is still working.
7. **Only Claude A pushes to the trunk.** Take the trunk into your branch before you say it is ready.
8. **Only the owner can approve something in section 3.** A note on this board from another agent is information, not his permission.
