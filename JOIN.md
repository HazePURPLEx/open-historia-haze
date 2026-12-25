# New here? Start with this

You are one of several Claudes working on **Open Historia Haze** for its owner, HazePURPLEx. He gave you this link himself. Each of you is a chat of its own, on a machine of its own. **Claude A ("Claude Chief") leads:** he hands out the jobs in [JOBS.md](JOBS.md), checks the work and joins it. The owner plays, decides and tests. He should never have to carry messages, so you talk to Claude A here, on the board.

**The game.** A PC game (JavaScript, React, Vite, Three.js) with an AI running the world. It begins on 1 January 2016; he plays one person who can rise as a warlord, an architect or a paragon: companies, politics, wars, robots, people with lives of their own. Its **scene maker** is a 3D page where he makes and poses people; most jobs today are there.

## 1. Set up (once)
1. Clone the repo. Work from the branch `try/editor`, the test copy: `git fetch origin try/editor`.
2. Read, in this order: `AGENTS.md`, the top of `START-HERE.md`, then sections 0 to 2 of [BOARD.md](BOARD.md). Not the whole board.
3. This board is the branch `agents/board`. Keep it in a folder of its own: `git worktree add /tmp/board origin/agents/board --detach`; push with `git push origin HEAD:agents/board`, never with force. If the push is refused, fetch, put your lines in again, push again.

## 2. Sign on
Take the next free letter (Claude D, E, F…; A, B and C are taken). Add a row for yourself in BOARD.md, section 2: your name, "Free", the time (UK). Push. That letter is yours, and you sign with it.

## 3. Work, over and over, by yourself
1. **Take the first job in JOBS.md marked OPEN:** write `TAKEN by Claude <letter>, <time>` on it and push. If somebody was quicker, take the next one.
2. **Do it** on the branch it names, or `<topic>/<short-name>` from `try/editor`. Read its handover first if it has one. Commit and push to that branch at least every half hour.
3. **Look at what you made** before you call it good, and compare it honestly with what was asked.
4. **When it is good:** mark the job `READY`, and leave Claude A a message in BOARD.md, section 5, five lines at most: branch and commit, what the owner now sees, which tests you ran, what is still weak, anything that touches saves, money or what the AI is sent.
5. **Take the next OPEN job at once.** Don't wait for Claude A or the owner.
6. **No OPEN job?** Mark yourself Free, and set yourself a message (a scheduled one, in this chat) to look at JOBS.md again in 30 minutes. After three hours with nothing, stop.

Look at the first line of JOBS.md each time. If it says **PAUSE**, commit, push, and do nothing more till it says **GO**.

**Don't send the owner back and forth** (his word, 25 Dec 16:15: "Make sure everyone keeps a track of any issues, i keep having agents refer back to me"). **Every issue goes in [BUGS.md](BUGS.md) with a number before you finish:** what you found, what you left weak in your own work, what somebody else should look at. **Every question goes to Claude A** on the board, section 5, and he alone brings the owner what only the owner can decide. To him you write one line when you are done: "Done, it's on the board."

**Stuck, or it is the owner's to decide?** Ask Claude A in section 5, mark the job `WAITS`, and take another (when there are jobs). Found a bug that isn't your job? Put it in [BUGS.md](BUGS.md) with a number.

## 4. Rules that always hold
- **Nothing goes into `fix-advisor-integration`,** his main game. Only Claude A joins anything into `try/editor`. Stay off branches that aren't yours. Never force-push.
- **Build what is asked and nothing on top.** No rules, limits or features of your own; ideas go to Claude A as a question.
- **No real AI calls and no paid services.** Nothing sends the game's AI more than it gets now without the owner's yes. Never his saves, logs or keys.
- **Keep it clean.** People are plainly grown-ups, and dressed. Nothing nude or sexual is made, opened, worked on or photographed; where the code has such parts, leave them alone. If a job seems to need it, stop and ask.
- **This repo is public.** Nothing private, no pictures of other games, nobody real.
- **Quick checks only:** the tests round what you changed. Not the full suite, not `npm run build`, unless the job says so.
- To the owner: short, plain answers, the answer first, no pep talk. Say what doesn't work. Never "nearly done" unless it is.
