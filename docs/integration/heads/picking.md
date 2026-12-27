# Picking and keeping one of his heads (job 120)

> Since 27 December 2026 the heads are under Face, a button of its own ([face-panel.md](face-panel.md)), and everybody has one ([default.md](default.md)). What is said here of "Our own" is how it was.

![Sophie picked, her clothes, in a scene, and with her file missing](picking.webp)

Top left: picked. Top right: the clothes with it on. Bottom left: saved, the game closed and opened, and in the game's own scene player. Bottom right: her file isn't there.

## What it does

- In the look editor: Body, Face, "Whose head": Our own, and the heads made for that body, each with its picture. For a man there is nothing to choose yet, so nothing shows.
- It is kept in the look (`look.head`) with everything else: Save, Your people, scenes, Undo. What was set for our own face stays there and is back with Our own.
- Hidden while it is on, with one line saying why: whatever that head can't do. For Sophie that is the face to start from, hair, skin colour, make-up, marks, beard, and the faces in Pose that it can't make; the face's sliders and eye colour work since job 122 (below). The brush under Shape passes the head by.
- If a head's file can't be had: our own face, one line saying so, and the choice is kept.
- Since 27 December 2026 everybody has one, portraits too: [default.md](default.md).
- "Generate" leaves the head on, and says so. "Surprise me" makes somebody new, so she has our own face; Undo brings the head back.

## Hazel, and what each head can do

![Hazel picked, her hair changed, saved and opened again, and Sophie after her](picking-hazel.webp)

Hazel wears our hair, so Hair stays under Clothes. What the editor shows for a head comes from its own line in `WHOLE_HEADS`: `bald` gives hair; `does: [...]` gives any of `face` (the face's sliders), `start`, `shape`, `skin`, `eyes`, `makeup`, `marks`; `not: [...]` takes single sliders of the face away again, by key. The line of words is made from what is left out. Hats go on every head ([hats.md](hats.md)).

What he sets on a head is kept by itself, for each head: `look.heads = { hazel: { shape: { noseLength: .4 }, skin, eyes } }` (job 122). Nothing there: the head as it was made. Our own face's `shape`, `look.skin` and the rest are never touched by it.

`src/SceneMaker/js/page/heads.js` holds what is hidden and the words. Another head needs only its line in `WHOLE_HEADS`.

## The sliders in the editor (job 122)

![Four women from Hazel's one head](sliders-room.webp)

![Hazel's sliders and colours, saved and opened again, and our own face as it was](sliders-editor.webp)

Played in the game with a pretend AI: Hazel's nose, mouth and chin moved, her skin and eyes changed, saved, the game closed and opened: all as it was set. Sophie untouched by it, and our own face's nose just as it was before. No page errors. Not done: the scene screen itself, a build, a graphics card.

## Thirty heads (HEADS.md, step 4), B-485 and B-486

![Nineteen heads to choose from, the same on a phone, ears like Sophie's hair, Hazel's head off, a copy of Sophie's](thirty.webp)

- With more than eight heads they have a box of their own, two rows and a bit high, which opens at the one that is on and stays where it was scrolled. The face's sliders stay right below it. A woman is offered women's heads, a man men's.
- Tried with eighteen made-up women and twelve men in the list: Face opened in 7 thousandths of a second. The small pictures (8 KB each) are fetched as they come near; no head's own file is, till it is worn.
- A head taken off or copied (Extras, Body parts) is the whole head that is on. Its ears, eyes, nose and mouth are one with it, so those aren't offered. A copy of it can't be shaped by hand.
- "Like the hair" on a head with hair of its own takes `hair` from its line in `heads-list.js` (written by `many.py` from `heads.json`).

## B-497 and B-498: black hair at the throat and the nape

![Shoulder length and the pixie, on Hazel and on our own face](black-hair.webp)

Hair that runs inside our neck, unseen, went along with another skull and came out at the throat (`seat` in `people/heads.js`): it stays in the neck now. The pixie had thirteen loose locks below its edge at the nape; they are out of `her.hair-pixie.bin`, all else in it as it was.

## Checked, and not

- The near tests pass.
- In the game, with a pretend AI: picked, saved, the game closed and opened again, still Sophie; then in the game's own scene player with him, dressed; then with her files taken away. No page errors. The notice, wide and at phone width.
- **Not done:** the scene screen itself was not played through, the game was not built, no graphics card, no Firefox (it can't be put on here).
