# What the AI would be told of the factions

Branch `space/next-told`, on top of `space/next-4`. **Switched off:** `TOLD.factions` in `src/runtime/space/age/dials.js` is `false`, and joining the branch changes nothing the AI gets. It is turned on only when the owner has seen these sizes and said yes.

## What is added when it is on

1. **The line of facts** (every skip, every message to the Advisor, once there is a faction). Who they are, how they feel, what they ask, who is on strike, who is leaving and when, who has left. A colony that has left is no longer said to be his. An example of the piece:

   > People up there who speak for themselves (only the game says when they ask, strike, go or come back; they never fight): the people of Peary, ready to go, leaving on 21 June 2017 unless he wins them round; the Shackleton League, unhappy, on strike until 20 December 2017; the people of Ares, content, asking him for taxes of their own; 5 more.

2. **The galaxy Advisor's chat.** The same with the money, and one order, so that he can say "give Ares their taxes": `[SPACE] faction | name: <faction> | do: give, trade, refuse, present or win back`. Each does what its button does.

## Sizes, in characters

Measured on a made-up big game at 1 January 2016. The galaxy message is the rules, the count and what he named (Tau Ceti and Star Gates), without the talk before it.

| | Message to the Advisor | A skip (six months) | A message in the galaxy chat |
|---|---|---|---|
| Now, and with the switch off | 401 | 425 | 4,259 |
| On, one faction | 562 | 620 | 4,423 |
| On, three factions | 692 | 762 | 4,440 |
| On, eight factions | 816 | 829 | 4,397 |

- **The most it can be:** the line 897 (the plan's limit: 900). A galaxy message with factions in it is held to 4,500: where there is no room, the count of colonies and fleets and the factions are said shorter.
- For scale: the whole request of a skip in that game was 102,556 characters, so this is under half a percent more.

## Checked

- Switched off, all three texts are letter for letter those of `space/next-4`, on two big games.
- Tests: the limits with twelve factions with long names, no colony that has left said to be his, and each of the five orders. The space age's own 184 pass.
- Not tried on a real AI.

## Left

- The new facts of the other jobs (the Earth stopped, new research, wonders, Andromeda) are not here. They get their own lines under `TOLD`, and their own sizes. The line has almost no room left beside twelve factions, so those would have to share it.
