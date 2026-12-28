# Hair and clothes, round 6: the long coat in a dance

28 December 2026. On `df1793704`. The owner asked for known faults to be mended overnight.

![Before above, now below](round-6.webp)

Valeria's coat in the dance, before above and now below, both made brighter to show it. His knee pushes the coat along.

## Mended

**The torn edge of a long coat in a dance.** Two causes, both in `src/SceneMaker/js/move/press.js`, in the sum for the graphics card and in the plain one:

- The outside of the coat's front edge and its facing were pushed to exactly the same depth and showed through each other in pieces. They now stay 6 mm apart while they are pushed (`thick`).
- Where her own leg stops the cloth, one corner was stopped and the next one wasn't. The stop now fades out beside her leg, and his push fades at the knee, where his thigh ends and his shin begins.

Edges of cloth drawn out by more than 25 mm, a picture, in the dance, before and now: Valeria 33 and 13, Seraphina 35 and 14, Sophie 97 and 51, a summer dress 38 and 3, a long dress 46 and 27. None of the 18 pairs and scenes measured got worse in a way one could see (one went from 16.5 to 16.6).

**Five tools that open the editor's own page** (`moves/page`, `speed/soak`, `speed/speed`, `heads/anyheads`, `heads/scenes`) stopped at "react", because the editor now reads the interface size. They have a stand-in for it, `tools/scene-maker-moves/react-stand-in.js`. `page` and `soak` were run; the other three have the same line and weren't. The game itself was never affected.

## Looked at again, nothing changed

- B-523, B-524, B-525, B-527: closed or mended before, by the board.
- B-528, box braids over a white collar: no white at the nape. Lower down the shirt shows between braids, as it would.
- B-529, dark slivers in the lighter clothes: none on trousers, pyjamas, jeans, chinos, a skirt, a dress, T-shirts and shorts, standing.
- B-515: at the collar only the notch of the lapel itself, at the fly only its seam.

## Still weak

- The coat's line along his thigh is a little uneven where the two touch, most on Sophie's robe.
- In one moment of the dance a small patch of his jeans shows between Sophie's robe and her dress.

## Checked

627 tests of people, moves, page, stage and small pictures. Two new ones in `press.test.js`; both fail on the old sum. Soak test: nothing grew after 10 people. Not run: the full suite, the built game. Seen without a real graphics card.
