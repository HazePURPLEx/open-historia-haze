# Science, in the one look

Left is the picture he said yes to, right is the game (a made-up one). It joins tonight's `feature/science-that-counts`, so everything found says what it does for him.

| Working on | Found |
|---|---|
| ![](science/working.jpg) | ![](science/found.jpg) |

| Your AIs | Robots |
|---|---|
| ![](science/ais.jpg) | ![](science/robots.jpg) |

| Labs and rivals | On a phone |
|---|---|
| ![](science/labs.jpg) | ![](science/phone.jpg) |

## What he sees
- **Working on:** each thing with how far it is, what it will do for him, and the day it should be done. What is spent on it, in words, which lab, and Stop. Under it, **what he could start next**, the soonest first, each with how long and what it does. Choose research automatically is here.
- **Found:** what it all comes to for him, line by line, then each thing found, what it does, and Share with a country.
- **Everything there is:** the tree, a field at a time.
- **Your AIs, Robots, Workshop:** as they were, moved here from Business.
- **Labs and rivals:** labs, scientists, who is close behind, the shield, what he has shared.
- **Projects:** moved here from the Actions panel. **The Actions button is gone from the bar** in a game played as one person: its Actions are on Plan, its Projects here. A game played as a country keeps it.
- **On a phone** it opens too; it didn't at all before.

## Where it differs from the picture, and why
- Four pages more than the picture (the tree, the Workshop, Projects, Settings): they had to go somewhere, and nothing may be lost.
- The Workshop has a page of its own; in the picture it was under Robots.

## A fault put right on the way
In `feature/science-that-counts` the panel read a world with only the countries' numbers in it, so **what each thing does and Share with a country never showed**, and the days left took no account of his powers and AIs. The new screen reads the whole world.

## For the builder
- `GameUI/science/`: `ScienceScreen.jsx`, `WorkingOn.jsx`, `openScience.js`, `useDesk.js` (his sheet, changed as You and Business change it), `science.css`. `science.jsx` is only the lists and forms now.
- `spotOfTab(tab)` in `characterTabs.js`: where any page of the old sheet is now, for a link with a Back.
- `openCharacterTab("workshop" | "robots")` leads here. Coming up links to what is being researched and built.
- Nothing new is saved, and the AI is sent nothing more.
- Stands on `feature/three-lives`, `feature/one-look-plan`, `feature/one-look-events` and Claude B's `feature/one-look-you`.

## Tried
It is on **the bar of six** now (Claude B's `feature/phone-upright`, joined here), and **Projects and operations** open from it. Every page at both sizes; starting, paying for, moving and stopping research, sharing and taking back, a lab, an AI, a build, a project, and Back from Plan, in the running game. 3,254 tests around the two together.

C2 tried to break it: seven faults, all put right. The worst: links on You to the workshop opened an empty page; "Done by" was days later than a time skip when he remembers the years to come; a new record left alone was saved under another field than its form showed.
