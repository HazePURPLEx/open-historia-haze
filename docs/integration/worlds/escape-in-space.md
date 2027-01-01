# Escape in space, and the place that is kept

**What was wrong.** The maps of the Earth lie under everything, and nothing ever wrote down that space was open. Escape left the ship, the walk or the city for the map of space, and the next press shut space: two presses and one stood on the Earth's map. A game that was loaded, or a page opened again, began there too.

**What it does now.**

- Whatever he plays with his own hands takes the seat (`src/Game/Space/seat/useSeat.js`). Escape first shuts what is open in the picture (`closes()`), then opens the small menu (`SeatPause.jsx`): Go on, Settings, Save, Leave to the map. Escape again closes it. It never leaves by itself.
- The browser gives the mouse back on Escape without telling the page of the key. `seat.js` `onMouseLost` takes that as the same press, unless the game gave it back (`freeMouse`, the only way to do so) or he went to another window.
- On the map of space Escape shuts what is open there, then goes back to what he plays. It never shuts space.
- On the maps of the Earth the seat is kept (`mode` "earth"), and space sleeps under them unseen. "Back to your ship" or "Back to your walk" wakes it.
- Each game's place is kept on the device (`kept.js`, `localStorage`), never in the save: whether space was open, what he played, and the spot he stood at. It counts only while the save agrees (`stillThere`). A game opens in space where he was up there.

**For whoever adds a place to walk in.** `useSeat({ kind, can, closes, spot })`; there is no `onEsc` any more. `spot()` gives `walker.where()`, and the prop `from` is given to `walker.stands()` once the place is made. Time goes slowly by `useSlowTime(mode)`. The button in the corner says "Pause Esc" and calls `setMode("pause")`. The rover and the made cities live on another branch and need this as they are joined.

**Does the Earth's map under space cost speed?** No. Measured in a build without a graphics card: no drawing and no time on the main thread while flying, walking or looking at the map of space; it draws itself once as he takes off. It holds about 20 MB of graphics memory, where a flight or a walk holds 430 MB to 1.3 GB.
