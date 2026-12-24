# The three lives, and the years to come

His words, 24 December, 03:48 (as Claude A passed them on): "we also need to improve the whole time travel aspect, warlord paragon architect systems … each is linked to a mirror".

The three ledgers kept a great deal and never said what each life was for, or how far he was in it. Now each has a page of its own under **You, Your three lives**, and each begins the same way: what he is by now, one count, what comes next, the deeds that are that life's alone, and its woman. The ledger itself is below, whole.

| The Warlord | The Architect |
|---|---|
| ![](warlord.jpg) | ![](architect.jpg) |

| The Paragon | Years to come |
|---|---|
| ![](paragon.jpg) | ![](years.jpg) |

![On a phone](phone.jpg)

## Each life
| | Its one count | Its deeds | In it with him |
|---|---|---|---|
| **Warlord** | Nations his (taken by an army of his own, led, or with somebody in front) | Take a nation (opens Take it, on Power) · Break an enemy · Go to somebody | Seraphina |
| **Architect** | Kinds of power his affairs reach, of six: money, politics, police, media, business, crime | Open a door · Place a child · Help her up | Valeria |
| **Paragon** | Countries that have taken up a gift or a movement of his | Give something to the world · Be seen doing good · Bury it | Sophie |

Beside the count: nights and women from the log; houses, children there and those on their way somewhere; gifts, movements and **what is hidden** (what he told somebody and then did, an affair her husband knows nothing of, a child brought up as another man's, a secret group, Sophie's money).

**A deed writes his words into the Actions box on Plan.** He changes them and adds them himself: nothing happens by itself, and an Action happens exactly as written. Once the woman of that life is his again, she is in the words.

## Years to come
He has lived them once. Every event the calendar has ahead, years on, with **Use it** (it begins an Action for him to finish) and the votes among them leading to Power. Under it, **what he has changed**: each country that has left the history he knows, and how. Only for a man whose scenario says he remembers the future.

## What holds
- **Nothing is saved and the AI is sent nothing more.** It is all counted from what the records keep. No luck, no penalty, no number that changes anything.
- **Whom he can choose:** a grown woman whose age is on record, and nobody who truly lives (`sceneGate.js`). Claude A's note speaks of ministers and royals: the real ones have only their public life, so they are never offered. Those he makes or meets in the story are.
- No group or cult begins by itself; her answer is hers, in the story, as ever.
- A skip is never told that he remembers another way.

## For the builder
- `runtime/lives.js`: `lifeOf`, `deedsOf`, `yearsAhead`, `changedSoFar`. `GameUI/lives/`: `LifeHead.jsx` at the top of each ledger, `YearsTab.jsx`, `lives.css`.
- `plan.js draftAction(words)` puts words in the Actions box from anywhere. `openPower({ place, tab: "standing", way: "take" })` opens one of the four ways.
- Stands on Plan (`feature/one-look-plan`, the same branch now), the event window, and Claude B's You and Business and Dick's book as they are Ready.

## Found in the trunk, not put right
An appearance or work set to "yearly" comes round every week (`scheduleOf` in `household.js`). One line beside `month` would do it: `if (/year|annual/.test(said)) return { interval: 365 };`. It changes what a skip plays, so it waits for Claude A.

## Tried
C2 tried every deed, picker, link and Back at three sizes, on lives made up to catch it out: 14 faults, all put right. The worst: two deeds offered a woman under 18, one of no known age and a real politician. No deed does now, and a test holds it.

Every deed, link and Back in the running game at both sizes, on made-up records; 8 tests of its own, 472 around it.
