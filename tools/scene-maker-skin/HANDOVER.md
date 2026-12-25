# The skin of the scene maker's people: where this work stands (25 December 2026)

Branch `maker/r1-skin`, begun from `dc8ad7f33`. The scene maker is the game's 3D page for making people: `src/SceneMaker/js`, pictures in `public/scene-maker/assets/people`. This is one of six jobs that run side by side (four families of faces, hair, skin); Claude A joins them.

## The job, as it was given
How the skin, lips, brows, lashes and eyes look, on every face and every tone, so that they no longer look like dolls with make-up on. Four other helpers make face shapes for four families (White; Middle Eastern and South Asian; East Asian; African), so it has to look right from the palest to the darkest skin. All grown-ups, always clothed; heads and shoulders only.
- **Skin:** matte, with real variety in it: pores, fine freckles and small marks, warmer and redder at the nose, cheeks, ears and round the eyes, cooler at the jaw and temples, a soft shine only on the nose, brow and lip. Dark skin deep and rich with warm light in it, not grey and not flat black, with clear highlights. Light that goes a little way into the skin at the edge of a shadow.
- **Lips:** near the skin's own colour, matte, soft at the edge, a darker line where they meet. Men's lips must not look painted. Make-up stays something she can put on: with makeup 0 a face has none.
- **Brows:** soft, of hairs, of the hair's colour and never blacker than it. **Lashes** light by default, heavier only with make-up. **Eyes:** a shadow under the upper lid, whites that aren't white, an iris with depth, a small wet glint; no stare.
- **Stubble** (`look.beard` under the middle): a soft shadow of fine short hairs in the hair's colour. (The full beard is hair, and the hair helper's.)
- **Light:** one soft warm light, a gentle cool one from behind, a quieter background out of focus when a face is seen close, without spoiling the rooms.
- **Where:** `people/materials.js` (`skinMaterial`, `eyeMaterial`, `lashMaterial`, softLight and what they use; NOT `hairMaterial` and `hairShadow`), SKINS and LIP_COLOURS in `names.js` (the keys stay; a value may be put right, and tones added at the end, for instance deeper and more olive ones), the maps `{her,him}.{face,face2,face3,skin}.webp`, `js/stage/` for the light. New files under about 1 MB in all, and everything still quick on an ordinary PC; there is a lighter mode (`lib.light`).
- **Judge** on classic, soft, almond, full, broad, deep for her; square, almond, full, deep for him; at five tones from snow to dark, close up and at half length, in the living room and the bedroom; before and after side by side. Older people too (age 25, 45, 60): age should show in the skin as well as in lines.
- **Asked for on the way:** (1) the darkest tone fell away into black on the shaded side, and hair on dark people is a black hole: lift the fill and the light from behind until cheek, jaw and lips read clearly; (2) the palest tone was chalky and grey: more pink and warmth; (3) her upper lid had a hard black line at makeup 0: soften it.

## The rules that hold (from the brief)
- Everybody is plainly a grown-up, 21 or more to look at, and fully dressed when photographed: heads and shoulders in ordinary clothes. Nothing nude, suggestive or sexual, and stay out of anything in the code that is. Each family drawn with respect: good-looking, varied, no caricature, never a real person.
- The owner's pictures show the quality and the kind of face. Never copy one of those people, trace a picture, or put one in the repo. Everything made is our own.
- Saved people open as they were: no key renamed, removed or changed in meaning; new things get new keys.
- Build what is asked and nothing on top; no rules or limits that aren't in the report. No AI calls.
- Commit on this branch only. Don't touch `public/lang`, `notes.js`, `START-HERE.md`, `anybody.js`, `cast.js` or the board: Claude A does those. List new words the owner will read.
- No `npm run build`, no full test suite. Near tests: `node --test src/SceneMaker/js/people/*.test.js` (29 pass).
- Code style: long lines, few comments, plain British English.
- Look at what you make, always: front, three-quarter and side; say what is worst, fix it, look again.
- Finish with a commit and a short plain report: the commit, new keys and labels, files and sizes, what is still weak, new words he will read; and one sheet, front and side.

## What he is aiming at, in words (the pictures stay out of the repo)
Game portraits, painted and sculpted, not photographs: a dark, blurred grey hall behind; one soft warm light from the upper left, the far side of the face in shade but still readable, a faint cool edge from behind. Skin matte, like fine clay with colour in it: pale people are peach and pink with rosy cheeks and nose and visible freckles, never white; olive and tan people golden brown; the darkest a deep warm chocolate (about #553728 in the light) with clear small highlights on brow, nose and lower lip, the shaded cheek still brown. Lips close to the skin, a little browner or pinker, no gloss, a dark line between them. Brows soft and full, the hair's colour. Eyes of ordinary size, the white greyish and shaded by the lid, lashes hardly seen. Men have the same skin, only rougher, with a grey-brown shadow of beard.

## How it is made
- `skin.py` repaints `{her,him}.face.webp` (four grey pictures in one: how light, blood (middle = none more or less), hair, lips) and `.face2.webp` (slopes x and y, shade, shine) from the pictures **as they were at dc8ad7f33**, and paints two new ones: `brows.webp` (78 KB: her brow, how light each hair is, his brow, the same; laid on the face from the front, `browAt` in the shader) and `grain.webp` (154 KB, repeats: mottle, blood, short hairs 24 mm across, freckles 80 mm across).
  ```
  mkdir -p /tmp/base; for w in her him; do for k in face face2; do git show dc8ad7f33:public/scene-maker/assets/people/$w.$k.webp > /tmp/base/$w.$k.webp; done; done
  python3 tools/scene-maker-skin/skin.py /tmp/base her him small
  ```
  It needs numpy, scipy, opencv-python and gcc; about half a minute for each. Running it again gives the same files, byte for byte (checked for hers).
- `materials.js`, `skinMaterial`: tone (the pale brought down and warmed, the dark lifted, `exp(lum * -22.7)`), blood and coolness, spots, lips, brows, stubble, nostrils; `softLight` (light wraps round the skin, red furthest; thin ears let light through; fine down) and `bled` (the edge of a shadow is red). `eyeMaterial`, `lashMaterial` (short and of the hair's colour; mascara makes them longer and black).
- `people.js`: loads the two new pictures; `own` puts everybody's marks in other places; the lashes take the hair's colour.
- `stage/close.js` (new) and `portraitOf`/`draw` in `stage.js`: when a face is near, the room behind it is drawn first, blurred by how far it is and darkened, then the rest over it. Off at the lowest quality. The lights shift a little with closeness (`[.90, 1.75, 1.15, .60, 1.08]` for key, rim, fill, side, face). The light that goes round with the camera is 1.5 (was 2.5) and warmer.

## How to look
`npm ci` first (three is served from `node_modules`), and playwright with its chromium (`npm i -g playwright && npx playwright install chromium`, or `PLAYWRIGHT=/path/to/node_modules/playwright`), python3 with Pillow. (On the first machine playwright was in `/home/claude/.npm-global/lib/node_modules/playwright`.)
```
node tools/scene-maker-skin/look.mjs tools/scene-maker-skin/specs/faces.json /tmp/faces.png 440 480 5
```
Sheets: `faces` (ten faces, five tones), `four` (big), `six` (dark tones, half length, bedroom), `eight` (make-up 0, .6, 1; side; stubble), `ages`; `make.py` writes them. For "before", run the same from a worktree of `dc8ad7f33` with this folder copied in.

## Done
Everything above is in. Seen and good at the second commit: matte skin with freckles and blood, natural lips on both, soft brows, soft stubble, ivory eyes, no black lid line, the blurred background, half length in both rooms.

## Not seen yet
One picture was taken of the last changes (the dark man, three-quarter): his skin is right, rich and readable in the shade. **But the thin bright line along his upper lid is still there**, and it isn't the lashes' shine; it shows on the ginger man before any of this work too. Look at the lid's own edge (skin caught by the key light, as that edge gets no shadow) or a gap between lid and eyeball through which light shows. The rest has not been photographed, as the machine ran out of memory: the new curve for dark tones (dark, deep, brown and tan must stay in that order and well apart), less shine on lashes, less shine on the neck, cooler patches on brown skin made fainter, irises a little less strong. Also not looked at: make-up at .6 and 1, ages 45 and 60, beard .5 and over (the shadow under the full beard), a bald head from behind, the seam of head and neck, `hide` patterns, the studio, two people close together, the lowest quality.

## Still wrong or weak
- Hair on dark people is nearly black in the shade. The light from behind was raised for close views; the rest is `hairMaterial`, the hair helper's.
- Lips are still full and crisp in shape: that is geometry, the families' job. Freckles and stubble hairs stretch a little on the sides of the nose and under the chin (they are wrapped round the head like a label).
- Age only shows in lines, more spots and redder skin; it could do with duller, thinner skin round the eyes.

## Next, in this order
1. Photograph `six`, `eight`, `ages`; put right what they show, first the order of the dark tones and the white line on the lid.
2. New tones at the end of SKINS, for instance `sand` "Sand" #cfa67c, `bronze` "Bronze" #8f6540, `umber` "Umber" #523222, `ebony` "Ebony" #2e1a12. `anybody.test.js` wants every skin to be somebody's, so Claude A must add them to the skin lists of KINDS in `anybody.js` in the same step.
3. LIP_COLOURS: look at them at full make-up, and make them quieter if they shout.
4. Time it: `renderer.info` and the frame time close up with and without `close.js`.
5. The sheet, front and side, before and after, and the report.
