# Does it fit into the game? Checked 26 December 2026

Claude C, on `try/editor` `ffbb3370e`. He asked for it at 16:48, "especially the galaxy map". Nothing was built: the code was read, the drawing was timed in a trial of its own, and a test game's sums were run far ahead.

**Yes, it fits.** The galaxy map is one of the easier parts. Two things need doing first that the plan didn't have, and one part isn't proved yet.

| Part | Fits? | Why |
|---|---|---|
| **The galaxy map, drawing it** | Yes | 80,000 stars, 480 regions, 40 named fleets at 1920 by 1080: about 41 to 57 thousandths of a second a frame here **with no graphics card at all**. The stars are nearly all of that, and a card draws points like these with ease. The regions and names alone take 3 to 6 |
| **The galaxy map, its place** | Yes, as a map mode | Space today is a window over the map, and whatever he opens shuts it (`toggleBottomPanel` and the effect under it in `main.jsx`, B-110). So the galaxy and its Advisor couldn't be open together. It has to be a mode in `MapModeSelector.jsx`, beside Political. The mode is kept for each game already (`diplomaticMapSettings.js`), so "opens on the galaxy" is one more value there. The Earth's map rests while it is up |
| **Its own Advisor** | Yes | Chats are kept apart by `threadId`, each asked with only its own messages, and one kind already gets a prompt of its own that reads nothing of his (`buildAdvisorSystemPrompt`, first branch). A skip doesn't read the Advisor's chats at all. **To mind:** the checks that follow an Advisor's answer (two of them ask the AI again) mustn't run for this one |
| **A skip** | Yes | The day loop takes about 1 second a year here. Space is worked out in one go for the whole span, as today's is |
| **The save** | Yes | A very big game adds about 110 KB to some 1,350. The 12 kept turns grow alike |
| **Far years** | The sums, yes | Run to 2061: no error, no slowing, the save grew by 31 KB in 45 years, and time stops about once in five years, for Britain's elections |
| **The Earth after 2025** | **No, not as it is** | See below |
| **The colony's ground in 3D** | **Not proved** | The scene maker shows the game can do 3D, but nobody has drawn a city with thousands of trees in it. It needs a trial on his own PC before the rest |

## The Earth stands still after 2025

The dated events end on 19 October 2025, and so do the changes of leader. In a run to 2046 with no AI, America, France, Germany, Italy and Japan had the same leader for twenty years. In a real game his AI can change them, but nothing asks it to, and nobody has played past January 2021. The tree takes 3 to 7 years, so space itself comes before that. **His word, 17:31: "the game should just wing it and carry on".** So nothing is written ahead: the story makes it up as it goes (job 15). And with the faster technologies of 17:30 the galaxy can be full in some 8½ years from the first rocket, so much of it may be over before the calendar ends.

## What has changed in the jobs

- **11** is a map mode, not a bigger Space window, and comes with one trial first: the empty galaxy, dragged and zoomed, with the Advisor open beside it.
- **5** begins with a trial of the ground on his PC.
- **15** is new: after 2025 the Earth carries on.
- Claude B's Net is a map mode since 26 December, so the way in is there: `MapModeSelector.jsx`.

## Not checked

A real graphics card, his PC, his save, a real AI, and the 3D ground. The times above are from a machine with two cores and no card.
