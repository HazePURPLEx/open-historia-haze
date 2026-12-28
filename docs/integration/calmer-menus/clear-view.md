# Calmer menus: the clear view

**28 December 2026 · thread "Make the menus calmer and smaller" · `claude/project-thread-u3wyh5`.** Built on the joined branch `claude/project-thread-smw9wf` at `6bcd3334f`, with the two commits of "Command fleets on the map" picked on top.

## For the owner
The picture has the whole screen. One Menu button at the bottom left (or Tab) holds every page, every map, Settings and the way out. What you press opens a small card beside it, and More shows the rest a row at a time. Everything is an eighth smaller. No feature is gone.

![Mars](mars.jpg)
![The menu](menu.jpg)
![Business](business.jpg)
![A fleet](fleet.jpg)

## Not asked for, or decided by us
- It is there on a computer in a game played as one person. A phone, and a game played as a country, keep the old bars, with the smaller letters on the computer.
- Tab opens the menu everywhere but in a box you type in and in a window that asks you something. Shift and Tab, and the arrows inside the menu, still go from button to button.
- A page pressed in the menu while it is open stays open; its × shuts it. A map or a page of Space pressed there shuts the page that is open.
- The game's name, yours and the date stood twice at the top: only the date is left. Pressing it opens the Events.
- 100% in Interface size is now 14 pixels where it was 16, also for somebody who chose another size before. Letters stop shrinking at 11.5 pixels.
- Business lists eight companies at most on its small card; More has them all. Money stands short there (£73bn); the books have every pound.
- The path at the top left names the place and the one above it, no further.
- Your own ship stands right under your fleets on the Fleets page, not at its end.

## What changed
- `src/Game/GameUI/menu/`: `Menu.jsx` the button and its list, `clear.js` whether it applies (`useClear`, and the class `oh-clear` on the page), `offers.js` how the maps' switch, the phone, Search and the way out tell the menu what they have, `icons.jsx`, `menu.css` (also the windows and the Political map while it is clear).
- `src/Game/Space/near/`: `nearSaid.js` what a card says and its few buttons, `NearCard.jsx`, `FleetNear.jsx`, `useBeside.js` where it stands, `near.css`.
- `src/Game/GameUI/window/rows.js`: a long card as rows. It reads the card's own parts, so a new part is a row without doing anything.
- `src/Game/Space/waiting.js`: how many things wait on each page of Space, for the menu and the tabs.
- `src/Game/GameUI/business/BusinessNear.jsx`: Business small; the window itself is as it was.
- `src/runtime/interfaceSize.js`: `USUAL_SCALE`.

**To add something to the small card in Space:** one more in `acts` of `nearSaid.js`, opening a part of the full card by its `data-form`. To add a page to the menu: `PAGES` or `SPACE` in `Menu.jsx`.

## Tests
See the end of this page for what was run. AI requests: unchanged; nothing in the prompts or in what is sent was touched.

## Players see
`2027-01-clear-view`, with a look of its own.

## Open
- A star's name can stand under the date on the map of the stars.
- Games played as a country still have the old frame.
- Phones: not touched.
