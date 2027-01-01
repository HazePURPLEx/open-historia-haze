# The one main screen

1 January 2027. Checked against `try/editor` at `07161d6e9`, by reading the code and by drawing over pictures of the real star map.

**State: drawings only. Nothing is built.** It is stage 2 of the owner's order of work: after the week already planned (stage 1), before the systems (stage 3: space combat first, then [owners in space](../space/owners-in-space.md)). The owner likes the first drawing and has seen the newest ones (pictures 4 to 6), but hasn't answered on them yet. **Ask for that yes before building.**

What the owner decided is marked **decided**. Everything else is a proposal.

## The goal
One game on one map. **Decided:** space should work like a strategy map one reads from above, in 2D, and the 3D view is there to jump into the action. Today Earth and space feel like two games: with a ship, the bar at the bottom has 17 buttons, and five of them are maps.

**Decided: it is a total sandbox.** No story is fixed in place, and the screen has no people or names from Rise to Power. All names in the pictures are made up.

## The frame, the same on Earth and among the stars
Only the map and the card change.

| Where | What |
|---|---|
| Top middle | Money and what comes in a month, the date, and the speed |
| Left | What is the player's: people, companies, countries and worlds, ships. It folds away |
| Right | One card for whatever is picked, with its few buttons |
| Bottom, three cards | "Today": the three things that wait for the player |
| Bottom left | Plans, folded to one line until it is pressed. It holds only This year and Lifetime |
| Under that | Map, You, People, Business, Power, Messages. The big pages open large over the map |
| Bottom middle | A box where one can type anything, **always there (decided)** |
| Bottom right | The zoom: Europe, World, Solar System, Stars |

![On Earth, 2016](pictures/main-screen-1-earth.jpg)
![Among the stars, 2058, with a battle](pictures/main-screen-2-stars.jpg)
![The Solar System](pictures/main-screen-3-solar-system.jpg)

**Pictures 2 and 3 are older in one point:** they still show whole countries' worth of space in gold, as the player's. Pictures 4 to 6 win there.

## Decided by the owner
- The box for typing anything is always there.
- Real faces for the people: made-up adults from the game's own sheets, never a real person.
- A living map: ships and trade move.
- The player's own ship is on the map. **Left click picks, right click sends,** and there is a Stop.
- **The star map looks straight down** (1 January), not at a slant as now.
- The Solar System is a step of its own in the zoom.
- Plans are folded.
- Fights are clear to see, and some stars are worth defending.
- **No glowing cities and no darker map at night.** Big cities are small plain dots with a name, and more of them show when one zooms in.
- **The player and humanity are two different things.** Human space has several owners, each with a colour and a name. It must also work for somebody who owns nothing.
- Every star is linked by lanes, and fleets follow them. (That is stage 3, see below.)

## The player and humanity
Gold is only what the one person owns, never a country's colour. Whoever owns nothing up there can still travel, find work or join a crew.

![Near stars, for somebody who owns a few things](pictures/main-screen-4-near-stars-owners.jpg)
![The same for somebody who owns nothing in space](pictures/main-screen-5-own-nothing.jpg)
![Human space with its owners, and the peoples beside it](pictures/main-screen-6-human-space-owners.jpg)

## What can be built now, and what waits for owners
Until stage 3 the game counts every human colony and fleet as the player's.

| Can be built in stage 2 | Waits for stage 3 |
|---|---|
| The frame: top row, one card at the right, Today and Plans | A colour and a name for each country and company in space |
| The pages: Map, You, People, Business, Power, Messages | Gold only for what the player owns |
| The box for typing anything | Human space that is busy while the player owns nothing in it |
| The flat map with the peoples' borders, and the zoom from Earth to the stars | Fleets of other countries and companies |
| Left click picks, right click sends, and Stop | Commanding something because of one's job |
| The list of one's own worlds and fleets | Dealing with other owners up there; lanes and defended stars |

**Two rules, so that nothing is built twice:**
1. Everything on the screen asks in **one place** whose something is. Later only that answer changes.
2. The screen shows no owner and no button that has nothing behind it yet.

## The steps of this stage
One branch and one pull request each, and the game stays playable after every one. Pictures of the changed screens go into the pull request, and a notice for players into `notes.js`.

1. **The old map sleeps.** The old map (`src/Game/Map/World.jsx`, mounted by `App.jsx`) starts with every game and is needed only as the ground of the Atlas (`GroundUnder.jsx`). Let it start when the Atlas is first opened. First move out what hangs on it: `streetTiles`, `StrikeLayers.jsx`, `MapRecords.jsx`, and `onInitialIdle` in `App.jsx`. Search and strikes must still work.
2. **Simple control of ships and fleets.** See the next table. It works on today's map and moves over to the flat one.
3. **The flat map of space.** Stars and galaxy seen from straight above, with borders, names, fleets and colonies. Today the view is always at a slant of 44 degrees (`zoom/levels.js`, `galaxy/view.js`).
4. **Worlds and fleets always in view.** The list at the left and the money at the top. It shows what is there and changes no price.
5. **One set of pages.** Science, People, Power and Ships each become one page with Earth and space in it. One pair at a time, Ships and Fleets first. Every old link must lead to the new place.
6. **Earth as a world on the map.** Scrolling in from space leads to the globe and then the flat map, and Political and Globe share one button.

### Control today, and how it should work
In `zoomView.js` (`down`, `up`, `mark`) and `send/ownShip.js`.

| The player wants to | Today | Then |
|---|---|---|
| Pick a ship | Hit the small ship or its name; a planet under the pointer wins | Left click on or near it, on its name, or in the list |
| Send it | A second press with the same button. Pressing a planet just to look at it sends the ship there | Right click sends; left click never does |
| Let it go | Escape, or close its card | Left click on empty space |
| Change course | Between two stars it can only turn back | Right click somewhere new at any time |
| Stop | There is none | A Stop button |
| Send it far | From the whole galaxy one can only open a region | Right click a region: it goes to the nearest star there |
| See the way | Only while pointing | The line stays until it arrives, with the day at its end |
| Know why not | A line at the top of the screen | The same words where one clicked |

## On the real star map
Tried with pictures from the running game: the near stars, one's own part, and the whole galaxy.
- **Fits already:** the pictures of stars and clouds, and a colour and regions for every people.
- **Must change:** stars show from further off; far fewer names and bars at once; lanes, when they come, are hidden on the whole galaxy, where only borders show.
- The map's pictures also work from straight above. That was tried by changing the angle alone.

## Open for the owner
| Question | Our pick |
|---|---|
| Is the newest drawing right (pictures 4 to 6)? | |
| May the player's own ship fly off the lanes, when they come? | Yes |

## Rules for whoever builds it
- What the map draws is built on the Fate Engine. It has no flat map of stars yet, so that is added to it, never built beside it.
- **Speed is measured on the owner's PC** before and after the flat map.
- Tell the AI nothing new, and add no limit, before the owner has seen the exact words.
- The trial with the Liss changes `SpaceMap.jsx` and `WorldCard.jsx` too. It goes in with all the new worlds in one update, so agree on these two files with whoever keeps `sd66se` before you begin.
- Seen on the way and not mended: the list of cities (`server/seed/default/cities.geojson`) gives the Maldives 12 million people, in the wrong place.

## Not checked
Nothing was built or measured, and the steps' names of files come from reading the code. Go through the newest `try/editor` again before you begin.
