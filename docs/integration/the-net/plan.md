# The Net: a fourth map

**A design, not a job yet.** The owner asked for it on 26 December 2026 (05:31 and 05:33). Nobody begins it until he says so and Alpha gives it out.

A map beside Political, Atlas and Space, for everything that runs on wires. He breaks into a country's six systems, holds them and uses them.

![The Net: every country a ring of six coloured parts](world.webp)
![A country up close: six nodes at its cities](country.webp)
![Who holds what](who-holds-what.webp)

## The rules, all of them

1. **It always works.** No dice and no failing. The day it will be done is shown before he presses.
2. **Days** = the AI's own (Core 3, Advanced 10, Medium 30, Minor 60) × the country's defence ÷ 40, rounded up, never under one. Defence is 0 to 100, and 40 is ordinary. First guesses, his to change.
3. **Joined up:** a country with a line to one that is all his takes half the time.
4. **One at a time:** each AI does one break-in at a time. A Core AI, such as JAX, has no limit.
5. **What he holds stays his** until he lets it go. All six, and the country turns gold.
6. **Quiet unless he says loud.** Quiet: nobody finds out. Loud: his name is on it, never JAX's.
7. **An Action happens exactly as written,** whatever the days would have said.

## The six systems

| System | Colour | What holding it does | Uses |
|---|---|---|---|
| Cameras | `#2de2ff` | Where its leaders and well-known people are, and who they meet | People on the map |
| Phones | `#2ff28f` | What its government will do before it does it | The calendar's coming events, how a vote stands (`votes.js`), what it wants from a war (`wars.js` `aims`) |
| Banks | `#d8ff3a` | Take a sum he names, or freeze a company or person | His money; the country's Economy (`countrySums.js`) |
| Power | `#ff9a2e` | A city or country dark, and lit again | Living and Stability, by the day |
| News | `#3f9bff` | What the country hears | Support, or a side of a vote (its pushes) |
| Military | `#ff4646` | Its army in numbers; some or all of it stopped; no nuclear launch while held | `warForces.js`, `space/seen.js`, `wars.js` |

His gold is `#ffc62e`. No purple, no gradients, nothing flashes. Reduce motion stops every moving point.

## The map

- One more button on the switch (`MapModeSelector.jsx`). Political, Atlas and the Net share one map, so the place and size stay. Space stays its own screen.
- **Land** in points of light, borders thin, lines between cities, neighbours and the big sea cables. The cables are drawn simply, not surveyed.
- **From far off**, a country is a ring of six coloured parts at its capital. Where rings would overlap, his own and the largest are drawn first.
- **Closer**, the ring opens into six nodes at its real cities.
- **Two views:** Systems, and Who holds what.
- **A break-in** is a gold line going country by country from his nearest to the target, as far along as the days are.
- It should be lighter to draw than the Atlas, having no ground pictures to fetch. **Expected, not measured:** job 2 measures it.

## Rivals

The United States, Russia and China, in blue, red and green. They take countries from each other by the day, with no chance in it. When one comes for something of his he is told, with the day. JAX holds it if he does nothing. He can also hit back, or let it go.

## By chat, and what the AI is sent

`[NET] take | where: France | what: banks | by: JAX`
`[NET] use | where: France | what: power | do: dark | place: Paris | loud`

Two things would be sent that aren't now: how to write that line, in his Advisor's messages, and one short line for each country he is in, once he holds something. **Both need his yes, with the size measured first.** The buttons need neither.

## Kept

One new record, `world.net`: who holds what, what is on the way and its dates, and what is in force (dark, frozen, stopped). Worked out from its dates, so one long skip and many short ones come to the same. An old save opens with nothing held.

The old Spy tab is off in his scenario and stays off.

## Jobs

1. The record and the sums. 2. The map, and the switch. 3. A country up close, and breaking in. 4. Cameras and phones. 5. Banks and power. 6. News and military. 7. The Advisor and Actions. 8. The three rivals. 9. Phone size, pictures and the update notice.

1 and 2 first. 4 to 8 can be shared out once 3 is in.

## For him to decide

1. **May the AI be sent the two things above?** Recommended: yes, once measured.
2. **May a line go on his Rules & AI page for Quiet?** His rule 2 says crimes bring investigations. Without a line of his, the story may still have him found out. Recommended: yes. Nobody adds it without him.
3. **Start with nothing held?** Recommended: yes.
4. **Three rivals?** Recommended: yes, to begin with.

## Not checked

The design was read against the code by its file headers and searches, not every line. Nothing was tried in the game. Who holds what in the pictures is made up.
