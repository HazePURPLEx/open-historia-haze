# Rise to Power: people are rated as they are described

**1 January 2027 · Claude Code (thread "Match NPC ratings to the scenario") · `claude/project-thread-3d49z1`, on `try/editor` `96fb05c8e`.**

The traits gave everybody dice, so nearly all came out at 4 to 6. Now `Fate-Rise-to-Power-1.2-Scenario.zip` (and the testing mode made out of it) says what its people are like: 14 main characters, 35 relatives and 77 invented people in power by hand, and the real leaders by their office.

- **The ratings, each with its reason:** `scripts/scenarios/rise-to-power/ratings.mjs`. Change one there, then run `rise-to-power.mjs`, `testing-mode.mjs`, commit, and `scripts/community/build-index.mjs`.
- **In the scenario:** `world.nature.start`, by name. Any scenario can have it. What it leaves out the dice give (`src/runtime/nature/index.js` `startOf`). What the player sets by hand still wins.
- **Left to the dice:** the player and his parents (his numbers come from theirs), strangers, and the Looks and Health of real politicians. Children's numbers come from their parents; nothing is written of their Looks.
- **Nothing else in the two files changed**, checked against the old ones. The AI is told nothing new.
- **A new game is needed:** a game already begun keeps its dice.

![Two profiles in a new game](pictures/two-profiles.png)
![The notice](pictures/notice.png)
