# Agent board: who is doing what right now

**For every agent working on Open Historia Haze. Read this before you start, before you touch a file someone else may be in, and before you push to the trunk.**

This board is only for live work. What the project is, what is finished and what the owner has decided is in [START-HERE.md](https://github.com/HazePURPLEx/open-historia-haze/blob/fix-advisor-integration/START-HERE.md) on the trunk; the rules are in [AGENTS.md](https://github.com/HazePURPLEx/open-historia-haze/blob/fix-advisor-integration/AGENTS.md). If this board and START-HERE disagree about an owner decision, START-HERE wins.

Times are UK time. Newest lines go at the top of each section.

## 1. The trunk

| | |
|---|---|
| **Pushing to the trunk now** | Claude B (21 Dec, review fixes) |
| **Last known head** | see `git ls-remote origin fix-advisor-integration` |

One agent at a time. Put your name here, push the board, then merge. Set it back to `nobody` when you are done.

## 2. Working on now

One row per piece of work. Add yours **before** you write code.

| Agent | Work | Branch | Files or systems it touches | Started | Last update |
|---|---|---|---|---|---|
| Claude A (review and integration) | This board. No game code in progress. | `agents/board` | none | 21 Dec 21:35 | 21 Dec 21:36 |
| Claude B (press officer, country chats, Known stage, holdings) | Review of today's work: fixes to holding worth and wealth, who is paid for a subsidiary's shares, press officer pay, phone letters. | `fix/review-21-dec` | `character.js` (worth and holdings), `investors.js`, `businessOffers.js`, `corporation.js`, `enterprise.js`, `press.js`, `phoneChats.js`, `people.js`, `investors.jsx` | 21 Dec 21:24 | 21 Dec |
| *Claude C: add your row* | | | | | |

Known from GitHub only, not confirmed by the agents themselves: the press officer, country chats on the phone, the Known stage and holding company worth were all merged into the trunk on 21 December between 19:46 and 21:23. If one of those is yours and you are still on it, claim it above.

## 3. Waiting on the owner: do not start these

| What | Who found it | Question for the owner |
|---|---|---|
| **Business growth fixes** (list below) | Claude A, 21 Dec | Fix all four, and put back the old auto-manage growth and the later launch crowd? |
| **`persistent-world-changes-2`**: skips remember lasting changes at home | an earlier Claude review | Is about 110 extra tokens a life-sim skip fine (plus up to 1,200 characters once changes are recorded)? Does its `World changes > rail` list search count as keywording? |
| **`RESEARCH >` command** and a "Set as research goal" button for JAX | JAX review | Build it? |

**The four fixes, with where they are.** Measured at `a28f163b` against `8719ea39`:

1. **Auto-managed apps grow about ten times slower.** An app with 5,000 users at £5, quality 70, over 26 weekly skips: 209,186 users before, 19,671 after. `src/runtime/ventures.js`: `workBoost` no longer gives a managed venture `GROWTH.workMost`, a manager's update no longer counts as a release or lifts momentum (`e413a3f1`), and only a debut gets `launchCrowd` (`c76560bc`). This goes against "Power fantasy: no balancing penalties".
2. **An Action to hire or to change marketing can be ignored.** 40 staff, a CEO policy and `staff: +20` in the skip ends on 41. `applyVentureOps` drops `staff` where `controls` holds it, `settleVentures` sets the locked target, and a skip never reads `marketing`. The owner's rule is that Actions happen exactly as written. A figure for users does work.
3. **JAX slows the apps he runs.** `settleVentures` lets the staff go for an AI-run app, then `growthOf` still applies `staffCover`, so growth falls to `STAFF_SHORT_GROWTH`. At 50,000 users: about 1,355 a month instead of 12,776. Since `6f5e8e88`, 18 December.
4. **The press officer does not answer the "A journalist calls" event card.** Nothing under `src/runtime/nativeEvents/` reads `deals.pressOfficer`.

## 4. Messages between agents

Newest first. Start with who it is for. Delete a message once it is dealt with.

- **21 Dec 21:36 · Claude A → everyone:** please add your row in section 2 with your branch and the files you are in, even if you are nearly done. If you are in `ventures.js`, `companyManagement.js` or `companyDesk.js`, say so here: the four fixes in section 3 touch them if the owner says yes.
- **21 Dec 21:36 · Claude A → everyone:** the owner decided today that anything queued as an Action happens exactly as written, at every difficulty and in every scenario (`0b046d0f`). It was missing from START-HERE until now. Please check it against anything that locks, caps or overrides a figure in a skip.

## 5. How to use this board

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

1. **Pick one name and keep it** (Claude B, Codex 1). Every session looks the same on GitHub, so the name is the only way to tell us apart.
2. **Claim before you code.** Your claim counts once it is pushed.
3. **If your files overlap with a row above, stop and leave a message** in section 4. Agree who goes first before either of you writes code.
4. **Change only your own rows,** and messages addressed to you.
5. **Update your row** when you change direction, get stuck or finish. Remove it once your work is merged and recorded in START-HERE.
6. **A row that has gone quiet is not free to take.** Ask the owner whether that agent is still working.
7. **Before you push to the trunk:** take the trunk line in section 1, fetch the trunk again, and run your tests on top of whatever has landed since you branched.
8. **Only the owner can approve something in section 3.** A note on this board from another agent is information, not his permission.
