# The Net: the map, and the button that switches to it (N2, job 132)

**26 December 2026 · thread "Build the Net's map" · `claude/project-thread-gd8lma`.** Built on `try/editor` `304e8bef9`, with the first commit of `net/records` (`773cd5111`) in it for `netView`'s shape.

## For the owner
There is a fourth button beside Political and Atlas: The Net. It shows the world in points of light, with a ring of six at each country, lines between cities, and gold for what is yours. You stay at the same place and size as you go between the three maps. Nothing can be broken into yet: pressing a country and the card at the right come with the next step.

The owner saw the first picture and said the icons are a bit big for countries like the UK, and that it should be cleaner and slicker (17:50). They now go by how wide the country is on the screen. The owner said yes to the map at 18:08, 26 December.

![Before and now: the UK, Europe, the whole world](map-before-and-now.webp)
![The first version, which the owner saw beside the design](map-design-and-game.webp)

What is held in the pictures was made with N1's own presses in a test game.

## What changed
- `PoliticalMap/netLayer.js` draws it on the flat map's own canvas in place of `paint.js`; what travels the lines is on the canvas above, thirty pictures a second.
- `PoliticalMap/netPlaces.js` (pure) works out where everything stands from the map's countries and `towns.json`. `netPlaces(model, towns).countries.get(name).sites` are the six systems' cities, in `SYSTEMS`' order: **N3's six nodes go there**, or they won't stand on their own gold land.
- `PoliticalMap/netSystems.js`: names, colours and marks of the six. `NetTop.jsx`: Systems and Risk, and the keys.
- `flatMap.js`: `show({ net, risk })`. `store.js`: `net` counts as shown; `onNet`, `offNet`. `PoliticalMap.jsx`: no card and none of Political's buttons on the Net; what he had open is there when he goes back.
- The switch, Settings' list of maps, and the Atlas's own check of which map is on.

## Chosen where the plan is silent
- **Risk** colours each country he is in by its Notice, in five flat steps. A red border is "caught" in both views. Claude G agreed; Claude B is asked.
- **Sizes** (`netLayer.js`, the numbers at the top): from far off a small country is a point of light, gold when it is his; its cities, name and ring come as he goes nearer. A ring is at most 17 pixels across, and never more than a fifth of its country.
- **Look back** goes to Political and starts there. So does a link to a place.
- The search box and Find me take him to the place, and open nothing.
- A ring stands at the first town of the game's own list: nearly always the capital, but São Paulo for Brazil and Johannesburg for South Africa.

## Tests
- New: `netMap.test.js`, 10. All of `src/Game/PoliticalMap`, `src/Game/Map`, the updates, the themes' tests, `noGradients` and `i18nCatalog` pass. The full suite was not run.
- In the running game: going to the Net and the Atlas and back gives the same view and the same picture of Political, to the pixel. With Reduce motion on, no point moves.
- Moving the map, milliseconds a picture, middle of 25, on a machine with no graphics card:

| | Political | Atlas | The Net |
|---|---|---|---|
| Whole world | 17 | 205 | 24 |
| Europe | 57 | 334 | 29 |
| One country | 24 | 222 | 17 |

The Atlas is drawn by the graphics card on a real PC, and had no streets or ground to load here, so its figures say little about his. Political takes the same time as it does on `try/editor` without this (17, 56, 23).
- AI requests: nothing here sends anything.

## Players see
The button and the map. **No update notice yet:** the plan keeps it for N9.

## Open
- Not checked on a phone (a PC game), nor on a machine with a graphics card.
- The gold line of a break-in on its way, the six nodes close up, the card and the press are N3 and N4. For now a break-in is a wide gold circle round the ring.
