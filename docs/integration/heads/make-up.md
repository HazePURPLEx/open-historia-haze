# Make-up on the whole heads

The editor's Make-up slider (Hair and skin) works on all 34 heads, and on faces put together from several, as it does on our own faces. The owner agreed to it on 27 December 2026 and was asleep while it was made, so what was chosen for them stands below.

![Before and after: light and dark skin, eyes open and shut, a smile, a mixed face](make-up.webp)

## How it works

- **Where it goes:** `tools/scene-maker-heads/rims.py` finds the edges of the eyes and lips on each head's own picture and writes them beside it, `<key>.rims.bin`, about 460 bytes. `head.py` runs it for a new head. No other file of a head was changed.
- **How it is painted:** in `people/heads.js`, on the skin as it is drawn (`MADE`). It is measured on the head as it was made, so it goes along with a smile and with the face's sliders. When an eye shuts, line and shadow come down with the lid.
- **A mixed face** takes the edges of the eyes from the head its eyes come from, and those of the lips from the head its mouth comes from.
- **Where it is kept:** with the head, `look.heads[<head>].makeup`, as its skin and eye colour are. Make-up set on our own face isn't touched and doesn't appear on a head.
- **None chosen:** that part isn't run, and the head is drawn as before.

## What was chosen, easy to change

- One slider for all of it, from None to A lot, as on our own faces, with the same rose lipstick and brown shadow. The liner, shadow, lashes, lips and cheeks can each be set apart, with other colours, in the look (`paint`), as for our own faces; the editor has no controls for that on either.
- It goes on top of what a head has already. Daria keeps her winged liner, and those with dark lids change less than the others.
- A little less blusher than on our own faces, as these skins have their own.
- The slider shows for the men too, as it does with our own faces.

## A new head

Look at `python3 tools/scene-maker-heads/rims.py --look out.jpg <key>`: lines round the eyes and lips. If the lips are off, `lips` in `heads.json` puts them right; six of the 34 needed it. The top of `rims.py` says how.

## What is weak

- Lashes that Meshy modelled show as faint thin specks on the upper lid when the eyes are shut. They were there before; the shadow makes them no worse.
- On a few heads the light catches the corner of the lower lip in a thin line, with or without make-up.
- No real graphics card was used.
