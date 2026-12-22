# He puts his property on the map

**22 December 2026 · Claude C · `feature/place-property`**, from trunk `074f2fc8`. Bugs B-37 to B-40. The owner agreed the plan and said "begin" (16:43).

## For the owner
- Buy a warehouse, tower or island and click the map where you want it, land or sea. "Buy it and move in" or "Just buy it".
- Property bought any other way says "Not on the map yet" with "Place it". "Move" shifts one you have already. No AI picks a spot, and it is asked nothing.
- Pick who lives at each property from your people. They show there.
- Owning an island no longer stops the game.

![Before: all of it round him. After: each where he clicked](before-after.png)
![The Properties tab](properties-tab.png)

(The orange ground is a stand-in for map pictures the test could not reach.)

## How it works
| What | Where |
|---|---|
| Its spot: `lng`, `lat` on the property, and `near` (the town) where it is at sea. A line of an AI's has these left out | `character.js` `spotFields`, `HIS_SPOT` |
| Buying it there and moving it, its town, the nearest town | `src/runtime/placeProperty.js` |
| The click | `src/Game/Map/placingProperty.js`, `Nations.jsx`, the banner in `forces.jsx` |
| What the map draws, and who lives where | `lifeOnMap.js` |
| The Properties tab | `characterScreen.jsx` `HomeRise`, `NextHome`; the picker in `character.jsx` `RecordForm` |

- **Until it is placed** a property is not drawn, and the Advisor is no longer asked for it. The country its town is in still counts as one his life touches (`towns`).
- **Moved in before placing it** (an Advisor's line, an Action): `stay` keeps where he lived, and his marker waits there, unless the new home is said to be in another town.
- **A pinned name still counts:** the Hackney room is placed by the 6.6 file's `character.places`, and its `location` stays "London" for the council rules (`domesticFacts.js`).
- **Out at sea** a home goes by its own name in his diary, and what happens to him is found by the town it is off (`ownPlace.js`). His country is read from the spot (`lifeFocus.js`), so the sea moves him nowhere and land abroad does, at the next skip, as before.
- **The crash:** the price of the next home was read where there was no next home. The source had a guard, which the built game did not keep, so the test that matters is opening the tab in the built game.

## What the AI is sent
A quiet week with five properties, an island home and somebody living there: 128,590 characters against 128,355 with the Hackney room alone. No new request.

## Checked
In a real 6.6 game in Chrome, with no real AI: all three kinds bought by clicking, on land and at sea, each paid once; the Properties tab open with an island; an unplaced property placed; Clemency moved in and shown on the island; Find me; one skip at sea (still the United Kingdom) and one from a tower in Germany (Germany).

## Not done
- Two properties at one price and name are numbered ("Haze Tower 2") only when bought from the card.
- The nearest town is the nearest the game's own list has, so a spot near Bonn reads "Dusseldorf".
