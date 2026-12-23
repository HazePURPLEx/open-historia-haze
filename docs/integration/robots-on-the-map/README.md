# Robots, second half: on the map, with voices and minds

**23 December 2026 · Claude B · `feature/robots-second-half`.** From the plan he said yes to (`docs/integration/robots/plan.md` on `plan/rise-to-power`): the second half of step 1, and the first part of step 2. The first half is `docs/integration/robots-built/README.md`.

## For the owner
Every squad of yours has a small badge on the Political map, where it works, with how many there are. Open a province to see what they're doing there, or press **Send robots here** and they go, their job with them.

Give a robot a voice, in your own words, and it's in your phone's contacts. Text it or ring it. Tell it to do something and that's its job. Give it a mind too: minor, medium, advanced, core, or one of the AIs you've built.

**It has not been tried with your real AI.**

![The world](1-the-world.webp)
![A province](2-a-province.webp)
![A voice and a mind](3-a-voice-and-a-mind.webp)
![Texting Bolt](4-texting-bolt.webp)
![On a phone](5-on-a-phone.webp)

(The words in the texts are mine, to show the screen. His AI writes the real ones.)

## What changed
**On the map**
- `src/runtime/regions/his/robots.js`: where each one is. It's worked out from its job each time and never kept. A place is read by name: something of his or somebody he knows, a town, a province, a country, or a town of his own country named in it ("Liverpool docks"). With no place, it's with him. Those at a war are the war's.
- **A place the map doesn't know leaves it off the map,** and its card on the Robots page says so. Before, it was shown at his home, which wasn't true.
- `src/Game/PoliticalMap/squads.js` draws them, in the style of the counters he picked. More than a province has room for are one badge. From far off each country has one, and a small country has the icon alone. They keep off names, buttons and him.
- `RobotsHere.jsx`: Send robots here. It costs nothing, asks the AI for nothing, and can be undone.

**Voices**
- `[CHARACTER] worker voice | name | how`. The Robots page writes the same line. A time skip's own story can't.
- **A text is one request, when he sends one,** as with anybody. The robot is told what it is, how it talks, its job and the last things it did.
- **The one thing its answer can file is a job he gave it,** for itself.
- **A robot is never a person.** Texting one makes no card, no contact and no "talking". A real person of the same name always comes first.
- **Nothing romantic or sexual with a robot, ever.** This is a rule of mine and he hasn't been asked: some will have a voice like a child's.

**Minds**
- `[CHARACTER] worker brain | name | tier, or ai`. A mind is one of his AIs with the robot as its body (`on`), so it's kept once. It needs nobody above it to run, and takes no room from those that do.
- Renamed, its mind and its texts go with it. Some sent away have a mind as good.

## Tests
- 19 new, in `workerMinds.test.js`, `squads.test.js` and `his.test.js`. One sends a squad to each of the 1,923 provinces and finds it there.
- 4,378 in the 406 files near it, all passing. The full suite was not run.
- A whole text with a stand-in AI: he tells Bolt to look after the docks in Liverpool, and that's its job.
- On the page, computer and phone.

## What the AI is sent
Characters, on a made-up game with nine squads, against trunk `34822152`:

| | Trunk | Now |
|---|---|---|
| A skip | 277,224 | 277,224 (0) |
| An Advisor message | 202,742 | 202,747 (+5) |
| A skip, two with voices and two with minds | 278,774 | 278,198 (−576) |
| An Advisor message, the same | 204,549 | 203,553 (−996) |

(The trunk had such a mind told among his AIs. Now it's told once, with its robot.) No request more, except when he texts one.

## Money, saves
- **Money:** none.
- **Saves:** `voice` and `was` (names it had) on a build, and `robot` on a conversation on his phone. An older version of the game drops them.

## Not built
Parts, androids and a new body for the little one are the rest of step 2. The plan says he plays each step before the next starts.
