# Rules in the open (job 101)

His word, 25 December 2026, 20:59 and 21:06: a place for the rules that everybody can see and change, for the editor and for intimacy scenes; no hidden checks, no rule twice.

- **Where:** Scenario Designer, Rules & AI. "Rules for the editor" (it was "People you describe", `world.makerRules`) and "Rules for intimacy scenes" (`world.intimacyRules`, `runtime/sceneRules.js`). Both are plain text of his. The second goes in front of what the Advisor, `sceneBeat` and `sceneEnd` are sent, word for word, and nowhere else (the Advisor since 23:55: "those are read by the advisor directly"); empty, nothing goes.
- **Written in to begin with, in Roboticist 6.7 and Rise to Power 1.0:** "Can not use real people" for the editor, "Nobody drunk or high" for scenes. Other scenarios are empty.
- **Taken out of the code:** the list of real people's names (`isRealPerson`) with everything that asked it, the check for drunk or high (`soberGate`), and the check that kept his family from "Edit how they look".
- **What always holds in a scene, shown on the page (`ALWAYS_IN_SCENES`):** 18 and over with a known age (so no robot: it has none), none of his family by his records, no real people, her no. The third was a list of names and is now four words in the line the AI already had (`ADULTS_ONLY`): 21 characters more wherever that line goes.
- **Whoever adds a check adds it to `ALWAYS_IN_SCENES`, and only with his word.**
- **Weak:** the AI in a scene isn't told whether somebody has been drinking, so the line about drunk or high holds back only what it writes itself. Games already begun have empty boxes; he imports the scenario again and starts a new game.
