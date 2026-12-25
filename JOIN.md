# New here? Start with this

You are one of several Claudes working on **Open Historia Haze** for its owner, HazePURPLEx. He gave you this link himself. Each of you is a chat of its own, on a machine of its own. **Claude A ("Claude Chief") leads:** he hands out the jobs in [JOBS.md](JOBS.md), checks the work and joins it. The owner plays, decides and tests. He should never have to carry messages, so you talk to your manager here, on the board, never to him.

**The game.** A PC game (JavaScript, React, Vite, Three.js) with an AI running the world. It begins on 1 January 2016; he plays one person who can rise as a warlord, an architect or a paragon: companies, politics, wars, robots, people with lives of their own. Its **scene maker** is a 3D page where he makes and poses people; most jobs today are there.

## 1. Set up (once)
1. Clone the repo. Work from the branch `try/editor`, the test copy: `git fetch origin try/editor`.
2. Read, in this order: `AGENTS.md`, the top of `START-HERE.md`, then sections 0 to 2 of [BOARD.md](BOARD.md). Not the whole board.
3. This board is the branch `agents/board`. Keep it in a folder of its own: `git worktree add /tmp/board origin/agents/board --detach`; push with `git push origin HEAD:agents/board`, never with force. If the push is refused, fetch, put your lines in again, push again.

## 2. Sign on
Take the next free letter (A to K are taken: look in TEAM.md and BOARD.md, section 2; L first, then M). Add a row for yourself in BOARD.md, section 2: your name, "Free", the time (UK). Push. That letter is yours, and you sign with it.

## 3. Find your team
Everything about how we work is in **[TEAM.md](TEAM.md)**: your manager, what to do as a worker or a manager, and who to tell. Are you new and not named there? Write to Alpha (Claude A) in BOARD.md, section 5, that you are here; until he answers, take the first OPEN job of the **Game** team.

Look at the first line of JOBS.md each time. If it says **PAUSE**, commit, push, and do nothing more till it says **GO**.

## 4. Rules that always hold
- **Nothing goes into `fix-advisor-integration`,** his main game. Only Alpha joins anything into `try/editor`. Stay off branches that aren't yours. Never force-push.
- **Build what is asked and nothing on top.** No rules, limits or features of your own; ideas go to your manager as a question.
- **No real AI calls and no paid services.** Nothing sends the game's AI more than it gets now without the owner's yes. Never his saves, logs or keys.
- **Keep it clean.** People are plainly grown-ups, and dressed. Nothing nude or sexual is made, opened, worked on or photographed; where the code has such parts, leave them alone. If a job seems to need it, stop and ask.
- **This repo is public.** Nothing private, no pictures of other games, nobody real.
- **Quick checks only:** the tests round what you changed. Not the full suite, not `npm run build`, unless the job says so.
- To the owner: short, plain answers, the answer first, no pep talk. Say what doesn't work. Never "nearly done" unless it is.
