# Hair and clothes, round 1

27 December 2026, loose clothes thread, branch `claude/project-thread-kl3xso`, on top of `claude/project-thread-fk59se` `ec4d0f565`. Two mends. In each picture: above as it was, below as it is.

## Thin straps on other shapes

![Her dress, 1.83 and fuller](edge.webp)

- Her cream dress, slip and camisole were made to lie on the usual body. On a taller or fuller one the top edge came off again under the arm and at the back. The game now lays it back on her, whatever her shape (`lieOn`, `nape.js`). How much each point does so comes with the garment (`lies`), so the three files are made anew.
- Measured on a 1.83 fuller woman, back edge: 2 to 6 mm off her in a pose, 6 to 16 before. At rest the mean is 2.3 mm, 3.8 before.
- What hangs below the edge is left as it hung.

## Half-up hair (the last of B-530)

![Half-up hair](half-up.webp)

- It bent in a hard step on top of the shoulder. Its front locks are grown anew and hang in front of the shoulder, as was done for the two loose waves. Its back, length and number of points are the same. The front locks wave a little less than before: a full wave turned just where the shoulder is.
- `cuts.py`: locks in front may have a wave of their own (`before: wave`).

## Checked

- Hair looked at from the front, both sides and behind, on a usual, thin, heavy and tall heavy body, standing, and sitting once.
- 432 near tests pass. Three new ones measure the edge of each garment on four shapes. The soak test: nothing grew after 10 of 24 people.
- Not run: the full suite, the head-shape tests, Firefox.
- AI requests: unchanged.

## Suggested notice lines

- "Dresses and tops with thin straps lie on her, whatever her height and shape."
- "Half-up hair falls softly in front of the shoulder."

## Still weak

- In the two loose wave styles, the hair just behind the shoulder's top ends in a dark, ragged edge by a thin strap. Four other ways of growing it were no better.
- Seen on the body, not on the clothes: a bright streak at the back of the armpit when she sits with her arms spread, and small steps on the skin in front of the armpit.
