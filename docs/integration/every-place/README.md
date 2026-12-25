# Every ready scene, in every place

**25 December 2026 · Claude M · `scenes/every-place`,** from `team/scenes`. Job 50.

## For the owner

Hug, Dance and Kiss are right in all five places, whoever the two are: nobody stands in a table, a wall or a seat, and nobody floats. In Talk his arm was wrong. It stuck out in front of him if he or she wasn't the usual size, went through the back of the café's bench, and hung in the air on the bed. Now it lies along the back of whatever he sits on. Where there is no back, his hand rests on the seat.

![Before, and now](arm.jpg)

## Looked at

Talk, Hug, Dance and Kiss, each in the living room, the bedroom, the café, the office and Plain, with the usual two, he 2.00 m and she 1.50 m, and (Talk only) she 1.86 m and he 1.70 m and broad. Every pose from the front and the side. Drawn without a graphics card. The poses were looked at standing still, not the moves between them.

## What was wrong

- **Which way the seat faces** was taken from its nearest edge. Somebody big sits far back, so the nearest edge was the one behind him, and his arm went forward (`facing` in `move/ready.js`).
- **How high the back is** was the sofa's for everything. A piece says its own now (`back` in `stage/places.js`, asked by `ground.rest` in `stage.js`).
- **On a change of place** an arm that lay along a back is laid again on the new seat (`armsLaid` in `page/page.js`).

A saved scene opens as it was saved. The ready pose "An arm along the back of the sofa" is made by the same rule, so it is right on the bench too.

## Left for others, in BUGS.md

![B-312, B-312, B-313, B-314](left.jpg)

- **B-312:** a tall woman's folded leg, in Talk, goes into his thigh, or into the seat.
- **B-313:** the office opens Talk on his back.
- **B-314:** in the café, seen from the side, the hanging lamp hides a tall man's head.

## Weak

- Taken from a seat with no back to one with a back, his hand stays down on the seat: right, but not along the back again.
- With more than one couple, only the one in front has their arms laid again.
- She 1.86 m and he broad: Hug, Dance and Kiss weren't looked at.

## Tests

125 of the scene maker's pass, two of them new (`move/ready.test.js`). Money, saves, the AI: nothing.
