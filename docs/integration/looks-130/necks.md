# Necks (he said yes, 26 December 2026, 18:48)

Branch `looks/trial-necks`, on top of `looks/mens-hands`, with Claude E's third head (Amara) in it.

![Amara's neck, before and now](necks-amara.webp)

![A man's neck, before and now](necks-man.webp)

## Shorter women's necks (he asked to see them, 17:51)

![Amara: the first example, and with a shorter neck](necks-shorter.webp)

Her neck is 18 mm shorter between the shoulders and the head, measured against his picture, and she is as tall as before (`shorter` in `people/nape.js`, put into what her body always has). Men are as in the first example. Looked at: Amara, Hazel, Sophie and our own face, thin and heavy, a roll neck, a blouse, a hood, pearls, braids and long hair, and Hazel in a hug, a dance and a kiss beside the same moments without any of this: they hold as they did.

The first example is commit `39ae4e105`.

## The gap on the shoulders (he saw it at 18:07)

![Before and now: jumper, dress, his T-shirt, a vest top from behind](necks-shoulders.webp)

The clothes were made with their edge standing off the shoulder beside the neck, up to 15 mm with the cloth's own thickness, and the skin under that edge was drawn in by another 6 mm: one looked into the dark between them. It was there before the new necks too. Now `layDown` (`people/nape.js`, used in `#fit`) lays tops and dresses down on the skin as it is, about 4 mm with the thickness, less and less towards arms and chest; and the skin there is hardly drawn in while the arms hang, and as far as before when one is lifted (`tucked` in `materials.js`). About a third of a millisecond a garment. No file is changed.

Looked at: all ten of her tops and five of her dresses, all ten of his tops, thin, heavy and strong, a turned and a bent head, arms half up and straight out, a blazer, a coat and a hug, a dance and a kiss beside the same moments without it. Clothes with a standing collar, a hood or a roll neck are left as they were. The chemise, a dressing gown on each of them, her leather jacket and his coat were looked at after his yes; a speck of skin that came through the jumper under her jacket is mended.

**He said yes to all of it on 26 December 2026, 18:48:** the new necks for everyone, shorter for women, with the gap closed, and Amara with them. The notice is `2026-12-better-necks`, seen in the game. The test version (`fbebf86c8`) is taken in on this branch.

## What made them look poor

1. **No slope.** Both bodies were made with the neck standing on flat shoulders: hers fell 6 mm between 7 and 14 cm from the middle. The muscle that comes down from the back of the neck was missing.
2. **Her neck was too thin,** about 42 mm from the middle to the side; Meshy's heads have 45 to 50. So a Meshy head's neck stepped in at both sides to meet ours.
3. **Smears on dark skin.** The shine and the redness painted into the body's skin are in patches. On a throat, on dark skin, they were pale marks, and the throat was greyer than the face.

## What is changed

- **`people/nape.js` (new), used in `figure.js`:** the slope, worked out once on each body and moved with every slider, so clothes, holds and hair go with it. It also makes her neck 4 to 5 mm rounder at the sides and gives him a throat. No file is changed.
- **`fitHead` in `people/heads.js`:** from the join up to the jaw our neck goes over evenly into the head's own, whatever that one does on the way.
- **`people/materials.js`:** on throat and collarbones the painted patches are flattened, on dark skin most. A man has the collarbones and cords a woman has.

**It changes everybody,** also people already saved: a little more slope and, on women, a slightly fuller neck.

**Costs:** a body slider about half a millisecond a step more, about one more with a Meshy head on. Nothing more to download.

## Weak

- With both arms straight out to the sides, the skin beside a thin strap shows small torn points. It was torn there before too, a little less.
- Sophie's small fleck under the back of the jaw is there with and without this, so not from the join. Four stray points float beside her neck in her file, a speck in some pictures; also there before.
- Nothing was seen on a real graphics card. Besides those three holds, being carried and lying together three ways in bed were looked at beside the test version: nothing is out of place. The full suite and the build were not run.

## A lifted arm, and the lamp (26 December, later)

- **The skin beside the neck crumpled when an arm was lifted**, bare or in a neckline, and in a hug it showed as a small light patch above the edge of the jumper. That skin went partly with the upper arm (up to a quarter of it a hand's width from the joint), which turns a long way. `besideNeck` (`people/nape.js`) gives it to the collarbone instead, once, when the body is opened; the arm takes hold more and more towards the joint. Clothes take their bones from the skin, so necklines and straps go the same way; a garment that brings its own bones goes through it too. No file is changed. With the arms down nothing moves.
- **A thin bright line down the lamp side of the throat.** The lamps throw no shadow, so one behind somebody shone on the front of the neck, past the neck itself. `THROAT_AT` and `THROAT_BY` (`people/materials.js`, used by our own skin and by the whole heads) let a light from behind fade out round the side of the neck. The back and the far side keep theirs.
- Seen: women and men, bare, camisole, evening dress, T-shirt, jumper, shirt, both arms lifted differently, a hug from two sides. Not seen: a real graphics card.

### What jj circled in the first picture of it, and what was done

- **A step beside the man's neck.** Where a whole head's neck comes out of the body's, it turned in at once. It now leaves the skin the way that was going and comes round into its own (`fitHead`, `people/heads.js`). Our own neck under it is only drawn in where the head can no longer be seen through (`underHead`). His shoulder was also made with a small knob where the collarbone ends; that is levelled (`knob`, `people/nape.js`).
- **A crease by the lifted arm.** The arm took hold over too short a way, and the skin folded there. On top of the shoulder and in front it now takes hold little by little until well past its joint. Not over the shoulder blade: the back of the shoulder stayed behind in a hug when that was tried.
- **A nick at the end of the neckline, and a top standing off the shoulder.** The neckline's edge is now laid down on the skin itself (`HEM`, `layDown`), never into it. The skin under it is hardly drawn in any more, with an arm lifted too, as it no longer goes with the arm there (`materials.js`, `#cover`).
- **A fingertip through the back of her jumper in a hug.** Nothing in the game was changed. The picture was taken before the hands had been worked out: that is done in small bites once a scene starts, about 1.2 seconds of work here, and until then a hand may lie a little inside. For a picture, call `clip.prepare()` before `clip.sample()`, as `tools/scene-maker-heads/scenes.mjs` does.
- Seen: Callum, Marcus and our own man bare; Hazel, Amara and Freya; jumper, T-shirt, dress, camisole and vest for her; jumper, T-shirt and vest for him; arms down, lifted by about 45, 70 and 85 degrees, and the hug from three sides. In the hug her dress still has the hole at the back that `65706bc96` (Claude F) mends.

## The fold at the nape

When a bald head went back or turned (the Talk scene shows it), two small folds showed in the outline at the back of the neck, on every head. A corner of the skin can hang on four bones, and about a finger's breadth above the cut five wanted a place: the back, the three of the neck and the head. Where the fourth and the fifth changed places, the skin creased. Now (`fitHead` in `heads.js`):

- the back's share goes over to the lowest bone of the neck just above the cut, so that four are enough;
- the fifth goes out as the fourth comes in (`least`);
- how a corner bends is the middle of how it would a little above and below (`SOFTLY`), and, higher up, as the twelve nearest corners of our own skin do and not three.

At the cut itself nothing changed: there the head bends exactly as the body's skin does. Fitting a head takes no longer than before. `nape.test.js` bends each bald head back and looks for a fold.
