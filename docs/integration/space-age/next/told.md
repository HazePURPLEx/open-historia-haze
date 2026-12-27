# What the AI would be told of the factions

Built on the one map, beside the factions (`factions.md`). **Switched off:** `TOLD.factions` in `src/runtime/space/age/dials.js` is `false`, and joining it changes nothing the AI gets. It is turned on only when the owner has seen these words and sizes and said yes.

## The exact words

1. **The line of facts** (with every skip and every message to the Advisor, once there is a faction). The first sentence is always the same. After it comes a piece for each faction: its name, how it feels, and what is going on with it. All in one, from a game in 2046:

   > People up there who speak for themselves (only the game says when they ask, strike, go or come back; they never fight): the people of Ares, ready to go, leaving on 21 April 2047 unless he wins them round; the people of the Core 12, happy with him, asking him for 360 loads of cultured food; the followers of Ada Vane in The Core 13, unhappy; the Shackleton League, content; the High Orbit Carriers, content; 2 more.

   - How it feels is one of: happy with him, content, restless, unhappy, ready to go.
   - What is going on is one of: "on strike until (day)", "leaving on (day) unless he wins them round", "asking him for (what)", or, for those who left, "on their own since (day), friendly trade" in place of how they feel.
   - Those who matter most come first; where there is no more room it ends with "2 more".
   - What has left is no longer said to be his.

2. **The galaxy Advisor's chat** (only when he writes there). One line in its count, with the money, so that it can tell him what an answer costs:

   > Factions: The people of Ares, ready to go, £74.1m a month, going on 21 April 2047 (give: they rule themselves and stay; trade: costs £1.78bn); The people of the Core 12, happy with him, £10.8bn a month, ask for 360 loads of cultured food (give: free; trade: pays him £432m); The followers of Ada Vane in The Core 13, unhappy, £9.85bn a month, present £24m; The Shackleton League, content, £27m a month, present £81m; 3 more.

   And one order more in its rules, so that "give Ares their taxes" can be done by chat. Each word does what its button does:

   > [SPACE] faction | name: <faction> | do: give, trade, refuse, present or win back

## Sizes, in characters

Measured on a game in May 2046, with "Tell me of Tau Ceti and Star Gates, and how we are doing" in the galaxy chat, without the talk before it.

| | Message to the Advisor | A skip (six months) | A message in the galaxy chat |
|---|---|---|---|
| Now, and with the switch off | 356 | 455 | 3,671 |
| On, no faction yet (some begin in the skip) | 356 | 627 | 3,670 |
| On, one faction | 562 | 713 | 3,891 |
| On, three factions | 681 | 828 | 4,088 |
| On, seven factions | 722 | 797 | 4,128 |
| On, twelve factions | 741 | 765 | 4,119 |

- **The most it can be:** the line 897, against 457 today. A galaxy message with factions in it is held to 4,500: where there is no room, the colonies, the fleets and the factions are said shorter.

## While it is off

The AI knows nothing of factions. So it is also still told that a colony which has left is his. That is the one thing that reads wrong until it is switched on.

## Checked

- Switched off, all three texts are letter for letter those of the commit before, on that game with none, one, three, seven and twelve factions.
- Tests: the limits with twelve factions with long names, nothing that has left said to be his, the goods and the forgotten governor, and each of the five orders. The space age's own 284 pass.
- Not tried on a real AI.
