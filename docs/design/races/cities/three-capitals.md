# The three capitals together

31 December 2026. For whoever builds the cities of [the Hurn](hurn.md), [the Ordin](ordin.md) and [the Ouranth](ouranth.md). Nothing here is built, and everything on this page is our suggestion unless it says otherwise.

## How they differ at a glance

| | The Hurn | The Ordin | The Ouranth |
| --- | --- | --- | --- |
| **What they remember of the player** | What he promised | Everything | They hardly noticed he was gone |
| How one feels there | Loud, hot, welcome if one is brave | Watched, and politely received | Small, and long too late |
| Light | Fire and deep blue night | Cold white lines, rain, one warm room | A burning star, pearl and gold, black sky |
| The street leads to | The Great Hold and its throne | The tree of light | The captured star |
| People on the street | A full, noisy crowd | Many, far apart, most of them standing | One or two |
| The place to begin with | The smith | The house for visitors | The avenue itself |
| What moves | Everybody | Little, and exactly | Nearly nothing, over years |

## What they share
Build each of these once, with a description for each people. They exist for the city of the Liss, on branches that are not in `try/editor` yet. Which branch is newest, and who owns which file, stands on the board: [WORLDS.md](https://github.com/HazePURPLEx/open-historia-haze/blob/agents/board/WORLDS.md).

| System | Where | What each people needs |
| --- | --- | --- |
| Ground, buildings, light, weather | `src/Game/Space/made/` | A description of its world and a kit of shapes. The rain is the Ordin's, the wet ground everybody's |
| What one can do: shops, food, trains, map | `made/doings/`, `cityGoods.js` | A `city.js` with its places. The smith, the armoury and the slow market are all shops |
| Trains | `made/doings/`, `made/inside/` | A body and an inside of its own: armoured tram, silent maglev, pearl shell |
| Walking people | `made/crowd/` | A crowd description with baked bodies. The Hurn need several ordinary bodies first: today there are one man and one woman, and a few leaders |
| Rooms and furniture | `made/inside/` | A sheet of its own wares and materials |
| Guards and law | `made/law/` | Who comes, and how. Each people reacts in its own way |

**New, and wanted by all three: one record of what a people knows about the player.** Promises and deeds with their dates, kept once in the save. The Hurn read the promises, the Ordin read all of it, the Ouranth read only the date of the last visit and the gifts. It is decided by records, never by searching the player's words. If the AI should be told any of it, the owner sees the exact words first.

## The order of building
1. **The city of the Liss is finished first.** That is the owner's decision. None of the three begins without the owner's word.
2. **One short piece of street of each capital:** the Hurn, the Ordin, the Ouranth. The owner judges how it looks, and its speed is measured on the owner's PC.
3. **Then the whole city,** one people after the other, as each street gets its yes. We suggest the Hurn first (the clearest picture), then the Ordin (the easiest crowd), and the Ouranth last (the most open questions).

If several Claudes build at the same time, each takes one people and only its own files.

How to get the look within the speed: [graphics-advice.md](../../../integration/worlds/graphics-advice.md), ChatGPT's advice on graphics and engine with our first review. Its costs are guesses, not measured.

## Before any of them counts as finished
Settled rules, from [WORLDS.md](https://github.com/HazePURPLEx/open-historia-haze/blob/agents/board/WORLDS.md):
- Picture first, then the owner's yes, then building. The same for rules, prices and words for the AI.
- Never under 90 pictures a second at the maximum setting on the owner's PC, with the crowd.
- Every big place has a reason to go there.
- What one sees from space, on the way down and on the ground fits together.
- All worlds reach the players in one update.
