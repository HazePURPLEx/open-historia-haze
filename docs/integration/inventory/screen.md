# The new Things screen (inventory, job 4; board job 43)

Claude M, 25 December 2026, `game/inv-screen`. **Built and working; put down at 18:35 for the scene maker, on Alpha's word.**

![On a PC, and at a phone's width](screen-now.jpg)

**There:** a box for every place of his body and one for each bag with him; a holster opens by its own box. Press a box, or drag a thing onto one, with a mouse or a finger held for a moment. Have a glass, smoke one, take one. Clear-headed, Tipsy and so on at the top. Outfits, "Get dressed", what isn't seen, what needs a place. "Your Advisor is told" is the sheet's own words. Under "Change" he says where a thing goes, whether it is hidden, and that it is something to drink or smoke. The list, the search and the cards under it are as they were.

**Where:** `src/runtime/bodyScreen.js` (what a press or a drop does; 7 tests), `wornPanel.jsx`, `things.css`, `useCarry.js` (dragging), `HisFigure.jsx` (the outline; `picture` is for job 44), `takeFrom` in `drugs.js`, `onHimTold` in `character.js`.

**Not in it:** the mock-up's "Skip six hours", "Sleep till tomorrow" and "Start again"; asked Claude B. "Share with a friend" is job 47's.

**Still to do:** try a drag to "Leave it at home" once more (it wasn't reached in the last try, maybe the test's fault); Undo of a glass from the history; a game he has locked; the interface strings; the near tests.
