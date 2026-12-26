# The Architect's web, as records (part 1)

`src/runtime/theWeb.js`: who is on it, what he says each is, how far he is with her, and what works for him where. The page, the texts to the AI and what each door does are the other parts, all built since ([page.md](page.md), [works.md](works.md) and the doors' own pages here). The plan is `docs/integration/the-architect/plan.md` on the branch `plan/architect`.

## For whoever builds on it

| To | Call |
|---|---|
| ask what works in a place | `doorAt(world, "police", { country, province, area, town })` gives `{ level, strength, women }`, `level` 0 where nothing does. Give as much of the place as you know: a woman at the local level works only where her own borough or town is said |
| list them | `womenOf(world)`, `womanOf(world, name or id)`: her row with `card` and `step` (1 Picked to 6 Inside) |
| put her there, or change what she is | `putOnWeb`, `classed`, `offWeb`; a class of his own: `withClass`, `withoutClass`; a place from his words: `placeFrom("Hackney", home)` |
| file what he learned, and how it went | `withLearned`, `warmed(world, her, "warmer", { date })` |
| give her something to do | `withJob(world, her, "open", { date })`: `open`, `introduce`, `rise` or `watch`. Whoever calls it has her yes |

- Each gives `{ world, problem }`; a `problem` is for him to read, and then nothing has changed. `putOnWeb` gives `needsAge` too, as the scene's gate does.
- **Every figure of it** stands at the top of that file.
- **Her step is worked out, never kept:** his when his household has them together, else by her warmth and what he has learned. No time skip calls any of it.
- **The gate** (grown, not of his family, nobody who truly lives) is asked when she is put there, each time she warms, and when she is given something to do.
- Kept in `world.web`. An Undo and going back take it along; the game shared with others leaves it out.
- **In his stats:** a door's first time is `powerReached` (Architect +6, as an affair's reach was), each level above the first `doorHigher` (+3).

## Measured

- Room for people went from 400 cards to 1,000. A card is about 1 KB with its history, so a save grows only by those he meets: 400 of them are 407 KB, 1,000 are 1,018. Reading them all takes 5.5 and 7.2 ms.
- 600 women on the web are 234 KB. Asking what works somewhere takes 14 ms the first time and 0.4 after.

## Not settled

- **A third woman** at one door in one place adds nothing more: the plan says a second makes it half as strong again, and no more than that. One figure, if the planner means otherwise.
- **An affair that was found out** counted as over when this was written; since part 5 he chooses ([at-home.md](at-home.md)).
- Whether somebody is a woman is on no record of the game, so nothing checks it: he puts there whom he likes.
