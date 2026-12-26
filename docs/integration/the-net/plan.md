# The Net: a fourth map

**A design, not a job yet.** The owner asked for it on 26 December 2026 (05:31, 05:33) and changed it at 05:48 to 05:51. Nobody begins it until he says so and Alpha gives it out.

A map beside Political, Atlas and Space, for everything that runs on wires. Servers and an AI network get him into a country's six systems. Then he can control, siphon or cause chaos.

![The Net: what he holds is gold](world.webp)
![A country up close, all his](country.webp)
![The gold marks on Political](on-political.webp)

## Decided by him

1. The AI may be sent a bit more (below). He sees the size first.
2. A line goes on his Rules & AI page: until a country catches him on the Net, nobody finds out. His rule 2 would otherwise bring investigations.
3. He starts with nothing held.
4. **No rival powers.** Each country fights back, and only if it catches him.
5. **No minigame.** "It should just be effort and risk."
6. **What he controls changes colour,** or has a mark.

## Effort

- **Servers.** Each system held keeps one busy, and so does each break-in on its way. A data centre costs £20m, runs 50, and stands in a real place on his map. The game's structures already have data centres.
- **AI network.** The AIs he puts on the Net add up, by `AI_POWER` in `ais.js` (1, 10, 100, 1,000). They keep their other jobs.
- **Days** in an ordinary country: strength 1 is 60, 10 is 30, 100 is 10, 1,000 is 3, 10,000 is 1. Times defence ÷ 40 (0 to 100, 40 is ordinary), rounded up. Half beside a country that is all his. Shown before he presses, and it always works.

`ais.js` says no machine is needed to run his AIs. That stays so everywhere else: only the Net asks for servers (his word, 05:51).

## What he can do

| System | Colour | Control | Siphon | Chaos |
|---|---|---|---|---|
| Cameras | `#2de2ff` | See what they see, blank any | Secrets about people | Every camera dark |
| Phones | `#2ff28f` | What the government will do next (the calendar, `votes.js`, `wars.js` `aims`) | Secrets to use or sell | Every phone dead |
| Banks | `#d8ff3a` | Freeze a person or company | Money every month, by the country's size | A run on the banks |
| Power | `#ff9a2e` | Which cities have light | Free power for his companies | The country dark |
| News | `#3f9bff` | The headlines: Support, or a side of a vote | Readers for his companies | Nobody knows what is true |
| Military | `#ff4646` | Part of its army stands still (`warForces.js`) | Its designs, for his science | Its units can't reach each other |

One use at a time for each system, changed whenever he likes. All six held: one press does the whole country. Chaos and big siphons lower Economy, Living and Stability (`countrySums.js`).

## Risk

Each country has **Notice**, 0 to 100. Every button shows what it adds. No dice.

- Break in +5, control +10, siphon +10 a month, chaos +40.
- Times defence ÷ 40, and by the network: 1,000 or more × 1, 100 × 1.5, 10 × 2, less × 3.
- It falls 30 a month.

**At 100 they catch him.** That country alone fights back: in 14 days it takes back one system, chaos first, then siphon, then control. He is told which and when.

- **Hold it:** 10 servers, until they lose him.
- **Go quiet:** everything there stops, and he keeps it all.
- **Let it go:** they get that system and stop looking.
- **He does nothing:** JAX holds it if 10 servers are spare. If not, that one system is lost.

They lose him when Notice falls below 50. Caught, they know somebody is in, and may look for him in the story. Never JAX (his rule 7).

**All numbers are first guesses,** his to change.

## On the map

- One more button on the switch (`MapModeSelector.jsx`). Political, Atlas and the Net share one map, so place and size stay. Space stays its own screen.
- Land in points of light. A country is a ring of six coloured parts, and opens into six nodes at its cities close up.
- **Gold is his:** the city, the land round it, that part of the ring. All six, and the whole country.
- Gold squares moving home: siphoning. Orange: chaos. Red border: caught. A white box with gold bars: his servers.
- **Political and Atlas:** one small gold mark on each country he is in, with the number held. Nothing more.
- Two views: Systems, and Risk.
- No purple, no gradients, nothing flashes. Reduce motion stops every moving point.
- Expected to be lighter to draw than the Atlas. **Not measured:** job 2 measures it.

## By chat, and what the AI is sent

`[NET] take | where: France | what: banks`
`[NET] siphon | where: France | what: banks`
`[NET] chaos | where: Egypt | what: power | claimed`

`claimed`: his name is on it. An Action happens exactly as written, whatever the days and servers say.

Sent that isn't now: how to write that line, in his Advisor's messages, and one short line for each country he is in.

## Kept

One new record, `world.net`: servers, which AIs are on it, what is held and its use, what is on the way, Notice and who has caught him. Worked out from dates, so one long skip and many short ones come to the same. An old save opens with nothing held.

## Jobs

1. The record and the sums. 2. The map, and the switch. 3. A country up close, and breaking in. 4. Servers and the AI network. 5. Cameras, phones and news. 6. Banks, power and military. 7. Being caught. 8. The Advisor and Actions. 9. Gold marks on Political and Atlas, phone size, pictures and the update notice.

1 and 2 first. 4 to 8 can be shared out once 3 is in.

## Not checked

The design was read against the code by file headers and searches, not every line. Nothing was tried in the game. What is held in the pictures is made up.
