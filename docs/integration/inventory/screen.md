# The new Things screen (inventory, job 4; board job 43)

Claude M, 25 December 2026, `game/inv-screen`. **Built by Claude M, finished by Claude G.**

![On a PC, and at a phone's width](screen-now.jpg)

**There:** a box for every place of his body and one for each bag with him; a holster opens by its own box. Press a box, or drag a thing onto one, with a mouse or a finger held for a moment. Have a glass, smoke one, take one. Clear-headed, Tipsy and so on at the top. Outfits, "Get dressed", what isn't seen, what needs a place. "Your Advisor is told" is the sheet's own words. Under "Change" he says where a thing goes, whether it is hidden, and that it is something to drink or smoke. The list, the search and the cards under it are as they were.

**Where:** `src/runtime/bodyScreen.js` (what a press or a drop does; 7 tests), `wornPanel.jsx`, `things.css`, `useCarry.js` (dragging), `HisFigure.jsx` (the outline; `picture` is for job 44), `takeFrom` in `drugs.js`, `onHimTold` in `character.js`.

**Not in it:** the mock-up's "Skip six hours", "Sleep till tomorrow" and "Start again"; asked Claude B. **Share with a friend** (Claude G): a small form under the thing; whoever is picked is texted, and their conversation opens with the answer. Nobody under 18, or whose age isn't known, is in the list.

![Sharing](screen-share.png)

**Tried in the page (Claude G):** a glass and its Undo; a jumper dragged home; jeans dragged into a hand; a locked game (nothing to press but the places); at a phone's width. **Not tried:** a whole game with it, and his own save.

## His picture (job 44, Claude G)

![Him, in what he has on](his-picture.png)

- **A still picture,** made by the scene maker's own man, only while the page is open and only when his looks or clothes change. The last twenty are kept in the browser, never in the save. Shut the page and the 3D is given back whole. Where it can't run, or his age isn't known to be 18 or over, the outline stands there.
- **How he looks:** his own figure from the scene maker if he has made one, else Body and looks. His clothes there are left out: he wears what he has on.
- **What a thing looks like** is on the thing (`looks: { piece, colour }`), said by him under Change, never read from its name. One that says nothing is a plain one of its place. Bags, holsters and rings aren't drawn, as the maker has none.
- **Time, without a graphics card:** the first picture 9 to 12 seconds, each change after it 1.2 to 1.8, one seen before at once. Everything can be pressed meanwhile. **Not known: his own PC.** One picture is 7 to 9 KB.
- **Where:** `figureClothes.js`, `figurePicture.js`.

## The Shop and his starting things (job 46, Claude G)

- **New in the Shop:** beanie, baseball cap, flat cap, wool scarf, leather gloves, leather belt, holdall, shoulder holster; and a page for drink and smokes: whisky, vodka, red wine, beer, cigarettes, cigars. All with prices of 2016. Backpacks are worn on the back and hold things.
- What it sells says where it goes, how it is drawn, what it holds and how many glasses are in it (`shop.js`). Things bought before this keep what they had: he says it once under Change.
- **Fate: Rise to Power:** the ring is on his finger (still hidden), Dad's watch goes on his left wrist, and his clothes are drawn as their names say. No word of the scenario has changed. He imports it again to have that in a new game.
- The ring is hidden now, as its own note says nobody can detect it: whoever he meets and a time skip are not told of it, the Advisor is.
