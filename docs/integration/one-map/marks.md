# What he owns, shown by how near he is (job 115)

Built with 40 made-up things, in Rise to Power, at 1600 by 900. The plan: "His mark on the map" in `plan.md` (branch `plan/one-map`).

| Looking at | He sees |
|---|---|
| The whole world | nothing of this (the gold edges are job 112) |
| A country | one small label a region: up to three kinds, most first, with how many. A press lists all of it |
| Close by | each thing on its own spot with its icon and its name; those too near to part are one gold number, and a press lists them |
| Down in a city | the people he knows as well |

A press on a home or a car opens Things at that very card; on a business its own page; on somebody, their page. A structure has no page: a press says what it is. While Yours is pressed, "Not on the map yet: 3" lists what has no place, and each opens where it is given one.

![The plan on the left, the game on the right: Britain above, London below](marks-beside-plan.webp)
![The list of a region's label, and what is not on the map yet](marks-lists.webp)

(The gold edges, the towns' names and the robots' badge in the plan's pictures are other jobs'.)

**B-465:** his robots are counted in the region's label, and their badge is drawn only from close by, so it can't stand in the sea. **B-462:** what a thing's name covers is told to whoever draws after it, so nothing is written over it, nor it over anything.

## How it fits

- `lifeMarks.js`: `lifeOn(things, model)` turns Claude L's list (`ownedOnMap`, job 114) into what is drawn, each with its region; `lifeAt` says what stands where; `lifeClose(view)` is true from close by. The two distances are `CLOSE` and `CITY`, in pixels to a kilometre.
- `openHis.js`: `pageOfThing` says where a thing is opened, `openLife` opens it.
- `LifeHere.jsx`: `LifeHere` the list, `NotPlaced` the button for what has no place yet.
- Where he studies and works is on the map from close by, as today, and not in the labels: he doesn't own it.

## Tried with the real list (`team/map` `82c56664`)

A Rise to Power with 16 homes, 5 vehicles, 5 businesses, a dam and three robots on their real records, at 1600 by 900.

![A country, close by, the same on the Atlas, and the home a press opened](marks-real-list.webp)

- **One press each:** a home and a car open Things at their own card, which has a gold line round it till he presses something else; a business opens its own page; the robots open Robots on Science.
- **The four distances** are as in the plan, and the same with the Atlas on. His robots' badge stands beside "London" as in the plan's picture, and nothing covers it (B-462).
- **"Not on the map yet":** a business there says "Place it", and a press asks him to click the map where he wants it. A home and a car open their card; a home's has "Place it" already.
- **Waits for job 111:** the click on the map itself. On this map nothing hears it yet, for a home either, so the business stays on the list till that is in.
- **Seen once:** a press on a label while the map was still flying there opened nothing; the next four did.

## Not tried

Firefox (it can't be had on this machine), a real graphics card, the online ground and streets.
