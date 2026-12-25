# The Architect: the job board

For Alpha to give out **once the owner has told him himself that he is happy with [the plan](plan.md)**. Not before.

**Holds for all:** grown women only, nobody who truly lives, nobody of his family (`sceneGate`), checked when she is picked and at every step. Her yes and no are hers. **No blackmail, on anybody. The seducing is his: no skip and no Advisor's line moves a woman who isn't his yet.** [The adult policy](../../agents/adult-content.md): sex only on the scene screen, no new explicit text. A door and a level are what a line says they are, never guessed from a job's name. No penalties, no limit on how many. New games only. Sizes to the AI measured before and after.

| # | Job | Where | After | Done when |
|---|---|---|---|---|
| **1** | **The web as records:** door, level, place and country of each; steps, what he learned, warmth; her job for him; who introduced whom; `doorsAtWork(world, { country, province, area })`; every figure in one file | new `src/runtime/theWeb.js`; `household.js`; `recordChanges.js` (Undo) | | Tests: each level works where it should and nowhere else; two in one place; sixty women in five countries; the gate at every step |
| **2** | **Seducing by hand:** the five things on her page, each opening what is there; her one word filed from the reply she gives anyway; once a day | her page in `people/`, `phoneTexts.js`, `scene.js`'s first step (with the Scenes team), `gameplay.js` | 1 | Played with a pretend AI from Picked to Tempted by text, by call and by going out; a skip of a year moves none |
| **3** | **She works for him:** open, introduce, rise, watch; the head of a place | `theWeb.js`, `countryDays.js`, `waiting.js` | 1 | One skip of a season and ninety of a day come to the same; an introduction counts among the two that may wait for him |
| **4a** | **The police door,** four levels | `standoff.js`, `turf/ground.js` | 1 | Each level against the same demand without it: warned, out the same day, no arrest, no warrant |
| **4b** | **Politics and media** | `races.js`, `votes.js`, `laws.js`, `press.js` | 1, the stats plan's 3c | each against the same game without it |
| **4c** | **Money, business and crime** | `investors.js`, `property.js`, `deals.js`, `ventureAbroad.js`, `turf/*`, `shop.js` | 1, the stats plan's 3a and 3b | the same |
| **4d** | **Fame, law, army, science** | `press.js`, `standoff.js`, `laws.js`, `hisPart.js`, `science.js` | 1 | each against the same game without it |
| **5** | **What a wife knows, and being on board** | `household.js`, `people.js`, `mirrors.js` | 1 | Four states, told by him; each part she can take does its work |
| **5b** | **Women with no post, and making one somebody:** the fifth row, choosing her door, how she gets there | `theWeb.js`, `companyDesk.js`, `workers.js` | 1, 3 | From a barmaid to Local in a season; a woman with no door is nowhere told as lacking one |
| **5c** | **Politicians:** Go after her on the Politicians page; put her up for a seat; her level from the office she holds; her side in votes | `races.js`, `votes.js`, `inPower/*` (each needs man or woman, and a birth year, on record), `PoliticiansTab.jsx` | 1, 4b | Never offered for one who truly lives; put up, elected and working for him in one played game |
| **6** | **What the AI is told and files** | `affairs.js`, `gameplay.js`, `rise-to-power/advisor.md` (3.6 says his old life was "money, blackmail and secrets": the word goes) | 1 | No longer than [told.txt](told.txt); the other two lives' affairs as today |
| **7** | **The page and the map's colour** | `shadowLedgerTab.jsx`, `LifeHead.jsx`, `pathOrders.jsx`, `lives.js`, `regions/his/layers.js` | 1, 2, 3 | Beside the drawing, at 1920 and 1366; sixty women still read well; notice with its own look, words, Reduce motion |
| **8** | **From behind:** politics and five more national doors in a country, on Take it, a woman of his in front if she holds the office; fewer counting in a demand | `takeover.js`, `TakePart.jsx`, `grip.js` | 1, 4a | Offered with those six, not without politics; no news links it to him |
| **9** | **Valeria's part, and children grown** | `mirrors.js`, `expecting.js` | 3 | Nothing from her before she's his |
| **10** | **Play it:** a year with a pretend AI, two countries | a report, and the numbers put right with the planner | all | Is every level felt? Does it stay fun past ten women? |

**Order:** 1 alone. Then 2, 3, 4a and 6 side by side; 4b, 4c, 4d, 5, 5b and 5c; 7 and 8; 9; 10.

**The room there is:** the game keeps 600 lovers and 400 people in all (`HOUSEHOLD_MOST.lovers`, `CIRCLE_MOST.people`). Women of the web must not use up everybody else's room: job 1 makes the second big enough, with the size of a save measured.

**Not checked yet, for whoever builds:** how a woman he put up comes to lead a party or a government (only he does today, in `races.js`); whether the scene screen can end at its first step as an evening out, with no more to it; what a cult's chapter does without the network's endorsement (`pathChapters.js` 36 and 80); whether sanctions have a sum to halve; whether an army's cost can take a tenth off by country; and which places outside the seven countries kept whole the map can name.
