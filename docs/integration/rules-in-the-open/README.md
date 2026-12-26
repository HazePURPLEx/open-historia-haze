# Rules in the open (job 101)

His word, 25 December 2026, 20:59 and 21:06: a place for the rules that everybody can see and change, for the editor and for intimacy scenes; no hidden checks, no rule twice.

- **Where:** Scenario Designer, Rules & AI. "Rules for the editor" (it was "People you describe", `world.makerRules`) and "Rules for intimacy scenes" (`world.intimacyRules`, `runtime/sceneRules.js`). Both are plain text of his. The second goes in front of what the Advisor, `sceneBeat` and `sceneEnd` are sent, word for word, and nowhere else (the Advisor since 23:55: "those are read by the advisor directly"); empty, nothing goes.
- **Written in to begin with, in Roboticist 6.7 and Rise to Power (1.0 then, 1.1 now):** "Can not use real people" for the editor, "Nobody drunk or high" and, by his word of 23:46, "No real politicians, or anybody else real" for scenes. Other scenarios are empty.
- **Taken out of the code:** the list of real people's names (`isRealPerson`) with everything that asked it, the check for drunk or high (`soberGate`), and the check that kept his family from "Edit how they look".
- **What always holds, written out for the AI rule by rule** (`bedroom.js` `ADULTS_ONLY`; since 23:59, his word: a smaller AI needs them written in, and players shouldn't find tricks): adults only, no family, no real people, no robots, a no is kept to, and no way round them. It goes wherever the Bedroom's rules go: the Advisor, each beat of a scene, her own chat, the keepers; the page shows it word for word. The game looks at ages and family itself as well, before a scene (`sceneGate.js`).
- **Whoever adds a check writes it there first, and only with his word.**
- **Weak:** the AI in a scene isn't told whether somebody has been drinking, so the line about drunk or high holds back only what it writes itself. Games already begun have empty boxes; he imports the scenario again and starts a new game.
