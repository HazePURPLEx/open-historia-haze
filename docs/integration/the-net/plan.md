# The Net: a fourth map

**A design, not a job yet.** The owner asked for it on 26 December 2026 (05:31, 05:33) and changed it at 05:48 to 05:51. **He likes it as it is (06:00).** Nobody begins it until he tells Alpha, and Alpha gives it out.

A map beside Political, Atlas and Space, for everything that runs on wires. Servers and an AI network get him into a country's six systems. Then he can control, siphon or cause chaos.

![The Net: what he holds is gold](world.webp)
![A country up close, all his](country.webp)
![The gold marks on Political](on-political.webp)

## In the game itself

He asked to see it there (26 December, 15:49). These are the real game, `try/editor` `7b314311`, with a rough Net drawn in it in a throwaway copy, on test data. The copy is gone; nothing of it is to be joined. **Where these and the mock-up differ, these hold:** the game's own cards, buttons, lettering and gold.

![The Net in the game](in-game-1-the-net-in-your-game.webp)
![Breaking in](in-game-2-breaking-into-spain.webp)
![Spain is his](in-game-3-spain-is-yours.webp)
![Chaos, and caught](in-game-4-chaos-and-caught.webp)
![Gold marks on Political](in-game-5-gold-marks-on-political.webp)

What making them showed, for N2, N3 and N9:
- The flat map takes it well: a canvas over `PoliticalMap`'s own, drawn from `map.current.view`, `model.countries` and `landPath`. The map's own dragging, zooming and pressing go on working. `store.js` must count `net` as shown.
- `useTopRow`'s key must change with the map, or Systems and Risk stay behind the title at the top.
- A gold mark at the capital covers the country's name on Political. It needs a place clear of the names.
- The gold edges Political has now (where he is strong) and the Net's marks are both gold. He has seen them together here.
- Speed wasn't measured. N2 measures it.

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

Nine, in [jobs.md](jobs.md), in the order to build them.

## Not checked

The design was read against the code by file headers and searches, not every line. The rough version in the game drew the map and the cards only: nothing was kept in a save, no skip was run, and nothing was sent to an AI. What is held in the pictures is made up.
