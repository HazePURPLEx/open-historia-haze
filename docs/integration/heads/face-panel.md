# Face has a button of its own

27 December 2026, the owner: "its hard to find where faces are."

![Before, and the Face panel now](face-panel.webp)

- **Face** stands in the row of tools between People and Body. On one page: the heads, mixing, then every slider that works on a head: eyes, brows and forehead, nose, mouth, cheeks and ears, jaw and chin. The short row at the top stays in sight and goes straight to any part. The camera goes along, when a slider is taken hold of too.
- **Body** has only the body. Whoever presses somebody's head finds "Change the face" there.
- In **Pose**, the tab with the smiles is called Expression, so that there is one Face.
- **Gone, as they did nothing on a head**: Age, Brow thickness, Beard ([back since](beards.md), under Hair and skin), and the marks (freckles, beauty mark, scar). Freckles as a pattern under Hair and skin stay. No slider that works was lost: `page/heads.test.js` compares the page with what the heads can do.
- **Eleven tools instead of ten**: on a window lower than 766 pixels they have words without pictures, below 670 they stand in two rows, on a phone held sideways in three. Before, the last ones went behind the poses at the bottom.
- With a head that couldn't be opened there is the choice of heads and one line, no sliders.
- Where: `page/tools.js` (`FACE_AREAS`, `VIEWS.face`, `VIEWS.body`).

Looked at: 1280 by 800, 720 and 640, 800 by 360, a phone upright, "How they look" for a person and for a politician's portrait. No graphics card here.
