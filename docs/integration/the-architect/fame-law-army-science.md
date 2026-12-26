# Fame, law, army and science (part 4d)

What a woman of his behind one of these four doors does for him: `src/runtime/fourDoors.js`, with every figure at its top. The plan is `docs/integration/the-architect/plan.md` on the branch `plan/architect`, part 4. A second woman at a door makes its figures half as strong again. Each level has what those below it have.

| Door | Local | Regional | National | World |
|---|---|---|---|---|
| **Fame** | His parties draw half as many people again, and he gets to know as many more | What makes him known counts 10% more | 30%, and what he launches starts 30% bigger | He's as well known in another country as at home (what he can get done there) |
| **Law** | Held where she is, he's out in half the time | What soldiers seized there comes back a week later | A contract they tear up stands: a court says no the same day | Another country's warrant falls the day after |
| **Army** | Nothing yet | Nothing yet | Soldiers never seize what's his in that country | The friends of a country he attacks come 30 days later |
| **Science** | Her lab works for him on what he researches with no lab of his own, one for each of them | Research there goes 10% faster | 15% | 20% everywhere, and going up on others' rockets costs him nothing |

**Where:** fame counts where he lives. Research counts where its lab is, or at home. What was seized counts where it stood.

**For the page:** `GIVES` in `web/WebWoman.jsx` has all four in his words. The army's first two levels say "Nothing at this level yet".

![What a woman in science gives, on the web's page](science.webp)

## How it fits

The sums stayed where they were: `standoff.js` asks `fourDoors.js` itself; `press.js`, `techAtWork.js`, `ventures.js`, `grip.js`, `wars.js`, `science.js` and `space/program.js` ask by way of `doorsSay.js`, as the web reads all of those and they can't read it back. Without a web nothing is asked and all is as it was.

New in a save: what soldiers took remembers where it stood (`at`) and the day a court had it handed back (`back`).

## Tested

`fourDoors.test.js`, 13 tests: each level against the same game without her, in her place and out of it, with a second woman, saved and opened again, and cut into two skips. 5,900 near tests pass together with part 4b; the 23 known language packs fail.

**His AI:** nothing is added to any prompt. In a skip the events say a line more when a court hands something back or a warrant falls.

## Not done, and for Claude C

- **The tenth off an army's cost** (local, regional, 30% national): as agreed, it waits for which units are meant.
- **"A law he wants is 30% nearer"** (national law): nothing in the game counts how near a law is till the House (5c) stands. It belongs in its count.
- **"Scientists come when asked"** (national science): there is no asking that can be refused today; his AI puts a scientist there when he asks. To do more would send it more.
- **Figures the plan doesn't give, mine:** half as many again at a party, 30% on a launch, her lab 25 of 50, 30 days for the friends, a week for what was seized.
- **Not played:** her page was looked at in the game, all four doors; no skip was run there, not even with a pretend AI. A phone's width was not looked at.
