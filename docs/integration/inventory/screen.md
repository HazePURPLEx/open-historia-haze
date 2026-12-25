# The new Things screen (inventory, job 4; board job 43)

Claude M, 25 December 2026, `game/inv-screen`. **Built by Claude M, finished by Claude G.**

![On a PC, and at a phone's width](screen-now.jpg)

**There:** a box for every place of his body and one for each bag with him; a holster opens by its own box. Press a box, or drag a thing onto one, with a mouse or a finger held for a moment. Have a glass, smoke one, take one. Clear-headed, Tipsy and so on at the top. Outfits, "Get dressed", what isn't seen, what needs a place. "Your Advisor is told" is the sheet's own words. Under "Change" he says where a thing goes, whether it is hidden, and that it is something to drink or smoke. The list, the search and the cards under it are as they were.

**Where:** `src/runtime/bodyScreen.js` (what a press or a drop does; 7 tests), `wornPanel.jsx`, `things.css`, `useCarry.js` (dragging), `HisFigure.jsx` (the outline; `picture` is for job 44), `takeFrom` in `drugs.js`, `onHimTold` in `character.js`.

**Not in it:** the mock-up's "Skip six hours", "Sleep till tomorrow" and "Start again"; asked Claude B. **Share with a friend** (Claude G): a small form under the thing; whoever is picked is texted, and their conversation opens with the answer. Nobody under 18, or whose age isn't known, is in the list.

![Sharing](screen-share.png)

**Tried in the page (Claude G):** a glass and its Undo; a jumper dragged home; jeans dragged into a hand; a locked game (nothing to press but the places); at a phone's width. **Not tried:** a whole game with it, and his own save.
