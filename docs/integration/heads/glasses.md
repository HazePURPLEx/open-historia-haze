# Glasses that fit every face

**27 December 2026 · branch `claude/project-thread-3t9p2q`.** His word, 02:03, on the twelve "Surprise me" women: "some of the glasses look wacky prob need to fix those".

![Before and now, front, turned and from the side: three mixed women, and Marcus with sunglasses](glasses.webp)

## For the owner
Glasses sit on the nose now, close to the eyes, and their arms lie beside the head and over the ears. That goes for our own two faces, all 34 of your heads and the mixed ones, for all four pairs. Sunglasses are dark on your heads at last, and clear glass no longer goes black from the side.

## What was wrong
- **They stood 2 cm too far forward.** Our own eye is known by the middle of the eyeball, a head of his by the front of the eye; the same distance was added to both.
- **They were fitted to a face that isn't seen:** the skin asked for was our own face's, under his head.
- **The arms went by the ear lobe,** 3 cm up from it. They ended in the middle of the ear or beside it.
- **A lens was painted before a whole head** (which is painted at 5), so it only showed beside the face: sunglasses looked like clear ones with one black lens. And clear glass laid a grey film over what is behind it, plain to see over dark hair.

## How it is now
- `people/extras.js`, `faceOf`: the skin that is seen, how far forward and how far out it is at a place, and the top of the ear, found by where it stands out from the head.
- `glasses`: rims as wide as the eyes ask, with room between them for the nose, more of it lower down; leaned a little, as real ones are; moved forward only as far as nose, brows and cheeks ask, 16 mm at most. The arms keep clear of the temples.
- `materials.js`: clear glass only adds what it mirrors (`AdditiveBlending`). `people.js`: lenses are painted at 6.
- About 10 ms on the finest head, and only when somebody wears glasses.

## Tests
- `extras.test.js` (new): four pairs on our two faces in four shapes each, and on every whole head: no rim in the skin, glass 4 to 26 mm before the eye, arms on the ear and close to the head. **A new head is tested by itself.**
- Looked at: every head with one of the pairs and our own two, front, turned and from the side. With each kind of hat her heads can wear, and on a man and a woman who dance and who are about to kiss, their heads turned. Where both wear glasses these can touch in a kiss. Not looked at: phone width, lying down.
- AI requests: unchanged.

## Weak
- Sophie's ears are under her own hair, so the arms go in there by guess; a short end shows behind her ear.
- On Walter and Arjun, whose brows are heavy, they stand a few millimetres further off.
