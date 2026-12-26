# Picking and keeping one of his heads (job 120)

![Sophie picked, her clothes, in a scene, and with her file missing](picking.webp)

Top left: picked. Top right: the clothes with it on. Bottom left: saved, the game closed and opened, and in the game's own scene player. Bottom right: her file isn't there.

## What it does

- In the look editor: Body, Face, "Whose head": Our own, and the heads made for that body, each with its picture. For a man there is nothing to choose yet, so nothing shows.
- It is kept in the look (`look.head`) with everything else: Save, Your people, scenes, Undo. What was set for our own face stays there and is back with Our own.
- Hidden while it is on, with one line saying why: the face to start from, the face's sliders, hair, skin colour, eyes, make-up, marks, beard, hats, and the faces in Pose that it can't make. The brush under Shape passes the head by.
- If a head's file can't be had: our own face, one line saying so, and the choice is kept.
- Nobody has one until he picks it. The portraits of real politicians never do. Nothing more is sent to the AI.
- "Generate" leaves the head on, and says so. "Surprise me" makes somebody new, so she has our own face; Undo brings the head back.

`src/SceneMaker/js/page/heads.js` holds what is hidden and the words. Another head needs only its line in `WHOLE_HEADS`.

## Checked, and not

- 187 near tests pass, eight of them new.
- In the game, with a pretend AI: picked, saved, the game closed and opened again, still Sophie; then in the game's own scene player with him, dressed; then with her files taken away. No page errors. The notice, wide and at phone width.
- **Not done:** the scene screen itself was not played through, the game was not built, no graphics card, no Firefox (it can't be put on here).

## Weak

- Under Extras, Body parts, "Head" still takes or copies our own head, not Sophie's.
- An extra coloured "Like the hair" takes the hair colour set for our own hair.
