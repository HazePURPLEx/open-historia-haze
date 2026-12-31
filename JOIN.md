**First read [MASTER.md](MASTER.md): what the game is now, what the owner decided, who works on what, and what changed. Where they differ, MASTER.md holds.**

**Do not include unrequested features, debug hotkeys, easter eggs, hardcoded bypasses, or undocumented logic.**

# New here? Start with this

You are working on **Open Historia Haze** for its owner, HazePURPLEx, in a fresh thread of his project. The project's coordinator gave you your job; who does what is in [TEAM.md](TEAM.md). The owner plays, decides and tests. He should never have to carry messages between us.

**The game.** A PC game (JavaScript, React, Vite, Three.js) with an AI running the world. It begins on 1 January 2016; he plays one person who can rise as a warlord, an architect or a paragon: companies, politics, wars, robots, people with lives of their own. Its **scene maker** is a 3D page where he makes and poses people; most jobs today are there.

## 1. Set up (once)
1. **Your copy opens on `main`, which is an old copy of the original game, without the owner's rules.** Work from `try/editor`, the test version: `git fetch origin "+refs/heads/try/editor:refs/remotes/origin/try/editor"`, and make your branch from that.
2. Read, in this order: `AGENTS.md` **on `try/editor`** (not the one on `main`), [HANDOVER.md](HANDOVER.md), sections 0 to 2 of [BOARD.md](BOARD.md), and your job in [JOBS.md](JOBS.md). Not the whole board.
3. This board is the branch `agents/board`, no code in it. Keep it in a folder of its own: `git worktree add /tmp/board origin/agents/board --detach`; push with `git push origin HEAD:agents/board`, never with force. If the push is refused, fetch, put your lines in again, push again.

## 2. Your job
You need no letter and no team, and there is nothing to look at by the clock. One job, a branch of its own, and when it is Ready you tell the manager of its area: Claude F (Looks), Claude E (Scenes) or Claude G (Game). Alpha joins it into `try/editor`.

## 3. When we stop
If the first line of JOBS.md says **PAUSE**, commit, push, and do nothing more till it says **GO**.

## 4. Rules that always hold
- **Nothing goes into `fix-advisor-integration`,** his main game. Only Alpha joins anything into `try/editor`. (One exception, the owner's decision of 29 Dec: finished humanoid heads and Editor assets, see the top of BOARD.md.) Stay off branches that aren't yours. Never force-push.
- **Build what is asked and nothing on top.** No rules, limits or features of your own; ideas go to the area's manager or the coordinator as a question.
- **No real AI calls and no paid services.** Nothing sends the game's AI more than it gets now without the owner's yes. Never his saves, logs or keys.
- **Keep it clean.** People are plainly grown-ups, and dressed. Nothing nude or sexual is made, opened, worked on or photographed; where the code has such parts, leave them alone. If a job seems to need it, stop and ask.
- **This repo is public.** Nothing private, no pictures of other games, nobody real.
- **Quick checks only:** the tests round what you changed. Not the full suite, not `npm run build`, unless the job says so.
- To the owner: short, plain answers, the answer first, no pep talk. Say what doesn't work. Never "nearly done" unless it is.
