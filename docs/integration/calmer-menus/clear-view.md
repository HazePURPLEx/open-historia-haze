# Calmer menus: the clear view

**28 December 2026 · thread "Make the menus calmer and smaller" · `claude/project-thread-u3wyh5`.** Built on the joined branch `claude/project-thread-smw9wf` and merged with `f54d5f18c` (the crew, space for whoever plays a country, the new ships and the open Solar System). `git merge` of this branch into it goes without a conflict.

## For the owner
The picture has the whole screen. One Menu button at the bottom left (or Tab) holds every page, every map, Settings and the way out. What you press opens a small card beside it, and More shows the rest a row at a time. Everything is an eighth smaller. No feature is gone.

![Mars](mars.jpg)
![The menu](menu.jpg)
![Business](business.jpg)
![A fleet](fleet.jpg)
![The Atlas](atlas.jpg)

## Not asked for, or decided by us
- It is there on a computer in a game played as one person. A phone, and a game played as a country, keep the old bars, with the smaller letters on the computer.
- Tab opens the menu everywhere but in a box you type in and in a window that asks you something. Shift and Tab, and the arrows inside the menu, still go from button to button.
- A page pressed in the menu while it is open stays open; its × shuts it. A map or a page of Space pressed there shuts the page that is open.
- The game's name, yours and the date stood twice at the top: only the date is left. Pressing it opens the Events.
- 100% in Interface size is now 14 pixels where it was 16, also for somebody who chose another size before. Letters stop shrinking at 11.5 pixels.
- In the list of companies money stands short (£73bn); the books have every pound.
- The path at the top left names the place and the one above it, no further.
- What a map does for space is one line on it, and all of it under the mouse.
- On the Atlas, which is light, the date, the path, Menu and the zoom buttons stand on dark plates.
- A page or a map pressed in the menu shuts Settings too.
- Your own ship stands right under your fleets on the Fleets page, not at its end.
- Pressing "Your ship" on the map opens the ship's own small card (Fly, Walk aboard where the ship has rooms, Crew, Another ship). Before, it began the flight at once. Where the ship is, "Fly" is one of the first two buttons on the world's card and the place's.
- Near a world the ship's name stands above it on the map, so it never lies on a base's name.
- While flying, the bar of keys along the bottom goes after twenty seconds and leaves the word "Keys", which brings it back. It is also there again after the map or the menus. On foot the keys stay as they were.

### 29 December: buttons back, large pages, moved by hand

The owner: some of the buttons belong along the bottom, the Advisor and the maps at the right; the pages were better when they opened large; and one should be able to move them.

- Along the bottom: Menu, Phone, People and Actions at the left; Political, Atlas, Space and the Advisor at the right. The Menu's own list is as it was. A new map joins the row by its key in `MAPS` (`menu/Menu.jsx`).
- You, People, Business, Power, Science and Actions open as before the clear view. Business no longer has a small card of its own.

Decided by us:

- A page pressed again in the row shuts, as on the old bar. A map pressed there shuts the page over it.
- Where the names have no room (a narrow window with the Advisor open) the row shows pictures only.
- The Political map's zoom buttons, and whose maps the Atlas has, stand over the row. So does the War room's button, at the left.
- On a window up to 1720 pixels wide a page begins under the date, so that its × is free.
- A country's card on the Political map ends over the zoom buttons.
- With the menus open over a flight or a walk, a page begins under "Back to your ship". A press in the row shuts the Menu's list.
- Each page keeps its own place, on that computer. The family tree, which is wider, has one of its own. A page moved down gets lower, so that all of it can still be read; some of its bar always stays on the screen. This holds in country games too. Not on a phone.

## What changed
- `src/Game/GameUI/menu/`: `Menu.jsx` the button and its list, `clear.js` whether it applies (`useClear`, and the class `oh-clear` on the page), `offers.js` how the maps' switch, the phone, Search and the way out tell the menu what they have, `icons.jsx`, `menu.css` (also the windows and the Political map while it is clear).
- `src/Game/Space/near/`: `nearSaid.js` what a card says and its few buttons, `NearCard.jsx`, `FleetNear.jsx`, `ShipNear.jsx` (his own ship), `useBeside.js` where it stands, `near.css`.
- `src/Game/GameUI/window/rows.js`: a long card as rows. It reads the card's own parts, so a new part is a row without doing anything.
- `src/Game/Space/waiting.js`: how many things wait on each page of Space, and whether there is a Crew page, for the menu and the tabs.
- `src/Game/GameUI/window/place.js`: moving a window by its bar.
- `src/runtime/interfaceSize.js`: `USUAL_SCALE`.

**To add something to the small card in Space:** one more in `acts` of `nearSaid.js`, opening a part of the full card by its `data-form`. To add a page to the menu: `PAGES` or `SPACE` in `Menu.jsx`.

## Tests
317 test files, 2,149 tests, on the merged branch: none fails (all of space, the menus, windows, the update notices, the catalog, the maps and the interface size). ESLint: no errors. The full `npm test` was not run. The last mends (where a fleet's card stands, the Atlas's plates, Settings) were followed by the tests of those parts only: none fails. The production build of the merged branch works, and in it were seen: the new ships beside the small card, Fleets, Crew, going to Mars from its card, the map of the Sun, 16 months of live time. In the dev build: the Crew page and hiring as one person, and Space in a game as a country, which keeps the old bars and tabs. Played in Chromium at 1920 × 1080 on a late game with colonies and fleets. AI requests: unchanged; nothing in the prompts or in what is sent was touched.

## Players see
`2027-01-clear-view`, with a look of its own.

## Open
- Not tried: his own ship's card half way between two worlds, Exit game from the menu, Tab while walking on foot, the Windows client, a real graphics card.
- A star's name can stand under the date on the map of the stars.
- Games played as a country still have the old frame.
- Phones: not touched.
