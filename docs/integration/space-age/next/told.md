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

What the AI gets in all, without the talk before it. In the galaxy chat he asks "Tell me of Tau Ceti and Star Gates, and how we are doing".

| Game | | Message to the Advisor | A skip (six months) | A message in the galaxy chat |
|---|---|---|---|---|
| Small, 2034: Mars and the Moon, one fleet | now, and with the switch off | 249 | 249 | 3,679 |
| | on, one faction | 444 | 473 | 3,894 |
| | on, three factions | 545 | 544 | 4,069 |
| Middle, 2046: three colonies, four regions of the galaxy | now, and with the switch off | 356 | 455 | 3,671 |
| | on, seven factions | 722 | 797 | 4,128 |
| Large, 2134: 60 colonies, 24 fleets, 300 regions | now, and with the switch off | 394 | 394 | 4,142 |
| | on, three factions | 712 | 745 | 4,370 |
| | on, twelve factions | 765 | 810 | 4,471 |

In the small game with three factions, the piece in the line reads:

> People up there who speak for themselves (only the game says when they ask, strike, go or come back; they never fight): the people of Ares, content, asking him for a council of their own; the High Orbit Carriers, content, asking him for 120 loads of fusion fuel; the Shackleton League, restless.

And in the large one with twelve:

> People up there who speak for themselves (only the game says when they ask, strike, go or come back; they never fight): the people of Ares, ready to go, leaving on 21 February 2135 unless he wins them round; the followers of Ada Vane in The Core 13, unhappy, on strike until 20 May 2134; the people of the Gap 7, restless, asking him for a journey to the Earth; 9 more.

- With no faction yet, nothing is added to a message. A skip in which the first ones begin is about 150 longer.
- **The most it can be:** the line 897, against 457 today. A galaxy message with factions in it is held to 4,500: where there is no room, the colonies, the fleets and the factions are said shorter.

## While it is off

The AI knows nothing of factions. So it is also still told that a colony which has left is his. That is the one thing that reads wrong until it is switched on.

## Checked

- Switched off, all three texts are letter for letter those of `space/one-map` `e654399fc`, on all three games, with and without factions.
- Tests: the limits with twelve factions with long names, nothing that has left said to be his, the goods and the forgotten governor, and each of the five orders. The space age's own 291 pass.
- Not tried on a real AI.
