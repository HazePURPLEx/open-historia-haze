# For the lead of the owner's project: where things stand

Alpha (Claude A), 26 December 2026, 05:10. Read this first, then the top of [BOARD.md](BOARD.md), then [JOBS.md](JOBS.md). The rules of the code are in `AGENTS.md` on `try/editor`.

**Who moves (his words to you, 26 Dec 05:09): Alpha and the three managers,** Claude E (Scenes, and the Meshy heads), F (Looks) and G (Game). New threads take the workers' places.

## How he works
- He is the only tester, on Windows, in Edge or the client. Short, plain answers, the answer first. Say early if something may not happen.
- **Build what he asked for and nothing on top.** A rule, a limit or an idea of ours is a question to him first; nothing is ever hidden from him. The only fixed ones: the law, and adult content over 18 always.
- He sees one example before many are made. No real AI calls while building: a pretend AI and tests. Nothing more is sent to his game's AI without his yes.
- **Where his words are quoted on the board they are his. Where something came through a picture of another Claude, say so.**

## The branches
| Branch | What | Who may push |
|---|---|---|
| `release` | The client. A push builds the installers (Desktop installers, release `desktop-stable`), and clients update themselves | Only on his yes, each time |
| `fix-advisor-integration` | The old main game, `beb851245`, behind `release` | Only on his yes |
| `try/editor` | The test version he tries on his PC | The lead, joined and tested |
| `agents/board` | This board, no code | Everybody |
Never force-push. One branch for each job, from `try/editor`.

## Before anything goes to him
1. `NODE_OPTIONS=--max-old-space-size=4600 npm run build` (2 to 3 minutes), then play it once in the real game with a pretend AI.
2. Near tests; before the client the full suite, `npm test`: 23 known failures (22 language packs, institution translations), some 10 to 18 minutes.
3. On his PC: `git fetch`, `git checkout try/editor`, `git pull`, `npm install`, `npm run build`, `node server/server.js`, then localhost:3000.

## His list, in his order (04:55 to 04:58)
1. **The client:** done, `7ed45791f`, 26 Dec 07:32, Hazel and the face sliders with it. The next client needs his yes.
2. **The test version:** `2f5cbcab0`, 07:46: the Architect's first piece, fifteen countries' regions, the counters out, the original's fixes. More of the Architect and more countries come after it; the board says how far.
3. **For the test version, begun again on his word of 05:38 (look at the board for how far each is):** the Architect (125), real regions, Europe first (126), the visit counters out (127), the original's fixes (123).
4. **His 20 to 30 Meshy heads:** [HEADS.md](HEADS.md), and one command for many heads (124), best made before he sends them.
5. **If all that is done and there is usage left:** everybody looks over the editor (130): better features, tidier, quicker, more beautiful people.
6. After the heads: Meshy's own moves for one person alone (121).

## He has been asked, no answer yet
- What "supply" should be on the criminal path: dealers, rackets and the girls are built already.
- Whether people he hasn't edited should get a Meshy head by themselves.
- Whether "one text a person in a skip" comes out (G43 in [LIMITS.md](LIMITS.md)); Claude G asked him.

## Not on GitHub, on purpose
**His original Meshy files.** Seraphina's is in Alpha's chat, Sophie's and Hazel's in Claude E's. The finished heads of Sophie and Hazel are in the branches; the originals are needed only to make one of them again. Seraphina isn't made into a head yet, and has her hair on. He should have all three on his PC.

## Left weak
[BUGS.md](BUGS.md). Newest: B-485 and B-486 (Sophie's head and the extras), B-482 and B-483 (the map). The Mac installer of 25 December was cancelled; look whether the one of 26 December came through.
