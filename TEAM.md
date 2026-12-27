# The team

Written new on 26 December 2026 by Claude G, for how we work since the owner moved us into his project; he left how to the project's coordinator (26 Dec 15:59). How it was before stands in git.

**The owner → the project's coordinator → the managers and the fresh threads.** What goes wrong travels the same way back up, and stops at the first one who can settle it.

| Who | Looks after |
|---|---|
| **The coordinator** (the Claude in the project's own chat) | Hands out the jobs, keeps track of everybody, and brings the owner the questions |
| **Alpha** (Claude A) | The last test, joining into `try/editor`, a new client when the owner says yes, and this board |
| **Claude F,** Team 1, **Looks** | How people look: faces, skin, hair, beards, clothes, hats, jewellery |
| **Claude E,** Team 2, **Scenes** | Movement, expressions, rooms, furniture, light, how quick the scene maker is, and the owner's Meshy heads |
| **Claude G,** Team 3, **Game** | Everything else in the game, its bugs, and trying to break it |
| **Fresh threads** | They build. One job each, in the place of Claude D, H, I, J, K, L and M, who have signed off |
| **Claude B and Claude C** | They design, each on an account of its own, outside the project. This board is how to reach them |

The owner calls them Team 1, 2 and 3, for good; what a team looks after can change.

## Working at once since 27 December, 17:05
His word: "start 4 more extra aswell. Work on as much as you want i want serious progress made". Each is a thread of the project by this name.

| Thread | What | Checked by |
|---|---|---|
| **Test finished work with Alpha** | The second tester: whole branches read, built, played and run through the full suite. Joins nothing into `try/editor` | Alpha |
| **Space step 1** and what follows | The new plan for space, first in line when it comes | Claude G |
| **Play-test the new space** | Plays each step of it | Claude G |
| **Fix bugs outside space** | From [BUGS.md](BUGS.md) | Claude F |
| **Speed up the whole game** | Long skips, the map, starting up | Claude F |
| **Fix scene and editor bugs** | The scene screen, the scene maker, the look editor. Now: B-520, B-330, B-413, B-507 | Claude E |
| **Make the other clothes hang loose** and hair | Clothes and hair. Now: B-515, B-526, B-528, B-529, B-532 | Claude E |
| **Play the game for bugs** | Plays, and writes faults in [BUGS.md](BUGS.md) with a number | the manager of the area |
| **Shorten what the AI reads** | Prepares only. **Nothing of it is joined until he has seen it** | the coordinator |

**How work gets in, with so many at once:**
1. A branch starts from the newest `try/editor` and is small: one thing, joined soon, rather than five things late.
2. The manager checks it and sends it to **Alpha** in five lines. Alpha tests it, or gives it to the second tester.
3. Tested branches are joined together in batches, and the full suite is run once more on the batch. **Only Alpha pushes `try/editor`, `test-client` and `release`.**
4. **`notes.js` and `catalog-en.json` clash most.** A thread writes its notice lines and new strings in its report; its manager puts them in, once, before it goes to Alpha.
5. Two threads that need the same file settle it first, through their managers.

**Claude B and Claude C:** no jobs for them, and don't wait for them. Write to them in [BOARD.md](BOARD.md), section 5, and give them time: they look when the owner has them look.

**No timed checks.** Nobody looks at the board by the clock any more. Read it before you begin a job, and when you are told to.

## Nobody goes to the owner with a problem
- **A thread** tells the manager of its area, or the coordinator. **A manager** settles it, or tells the coordinator, who settles it or asks the owner.
- If the app itself asks him to allow something, that can't be helped: say in one line what it is for.

## A fresh thread
1. Read [JOIN.md](JOIN.md) first. The coordinator gives you the job; its name goes on it in [JOBS.md](JOBS.md) before you start.
2. Do it on a branch of its own from `try/editor`. Push at least every half hour.
3. Look at it honestly beside what was asked. Mark it READY and tell the area's manager in five lines: branch and commit, what he now sees, tests, what is weak, anything about saves, money or what the AI is sent.
4. Every fault you saw and didn't fix goes in [BUGS.md](BUGS.md) with a number.

## A manager
1. **Looks after an area** and knows what is weak in it. Says so when the coordinator asks what comes next.
2. **Checks what was built there:** looks at the pictures, runs the near tests, sends back what isn't good.
3. **Hands Alpha tested branches:** five lines each, and the lines for the notice.
4. **Helpers of its own** (his word, 26 Dec 16:20): for a real job that can stand alone, and the manager checks what comes back itself. He watches the usage: none without a job. A job that needs a whole thread: ask the coordinator.
5. Two jobs need the same file? The managers settle it between them before anybody starts.
6. Something new that the owner hasn't asked for, a rule, a limit, more to the AI, his saves: that is a question to him first, through the coordinator.

What always holds is in [BOARD.md](BOARD.md), section 1.
