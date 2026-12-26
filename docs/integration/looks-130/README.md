# How people look: Looks' one list for job 130

By Claude F, with Claude I (hair) and Claude D (clothes, hands), 26 December. Numbers 1 to 7 change how people look, so each waits for his yes. **He has said yes to 2, 4 and 5** (26 December, 16:05 and 16:16): [her hands](clothes-and-hands.md), [the hairline and the neck](hairline.md).

| | What he sees now | What we would do | Who | How big |
|---|---|---|---|---|
| 1 | **Cloth like rubber:** loose tops go in under the chest and have no folds ([picture](https://github.com/HazePURPLEx/open-historia-haze/blob/looks/130-clothes/docs/integration/looks-130/clothes-and-hands.webp)) | let them fall from the chest, folds at elbow, armpit and waist; what is cut tight stays tight | Claude D | big |
| 2 | **Hands:** pointed fingertips with corners, hardly a nail, a broad palm (same picture) | round tips, real nails, a slimmer palm for her; every hold stays | Claude D | made: `looks/finer-hands` |
| 3 | **Lying down, the hair in front stands up in the air** ([picture](https://github.com/HazePURPLEx/open-historia-haze/blob/looks/130-hair/docs/integration/looks-130/hair/lying.webp)) | it lies down beside her neck | Claude I | big |
| 4 | **The hairline is a hard step** on a ponytail, buns and sleek hair ([picture](https://github.com/HazePURPLEx/open-historia-haze/blob/looks/130-hair/docs/integration/looks-130/hair/hairline.webp)) | fine short hairs along it, the colour fading into the skin | Claude I | made, on eight styles: `looks/hairline-and-neck` |
| 5 | **The throat is a flat sheet of skin** (below) | collarbones, the hollow, the cords of the neck | Claude F | made, for women: `looks/hairline-and-neck` |
| 6 | **Collars and hoods** stand two fingers off the neck (first picture) | lay them on it | Claude D | middling |
| 7 | **Light hair has dark slits** down the back ([picture](https://github.com/HazePURPLEx/open-historia-haze/blob/looks/130-hair/docs/integration/looks-130/hair/back.webp)) | the hair's own colour, a shade darker | Claude I | small |
| 8 | **Plain faults, mended:** a black collar of hair, a black tuft at the nape, torn collars and armholes with arms up, our neck showing under his heads on a heavy body | on `team/looks-130`, ready to join | all three | done |

**The one example he is to see:** Hazel, before and after, with 2, 4 and 5 on her at once: `looks/example`.

![Hazel before and after](hazel-before-and-after.webp)

Seen at once close up: the hands and the hairline. The neck is the quietest of the three. From the waist out, nearly nothing shows; that is what number 1, the cloth, would change.

## The trial: a throat with bones in it

![Before above, after below: Hazel, light and dark](throat.webp)

Our bodies had a flat sheet of skin from the chin to the dress. On `looks/130` she has collarbones, the hollow over them, the notch between and the two cords of the neck; and a little more blood at knees, elbows, knuckles and fingertips, which is hardly seen from a scene's distance.

- **How:** worked out in the body's skin (`BODIED` in `people/materials.js`); no new file, no change of shape, nothing saved. It works on everybody: his heads, our own, men, light and dark, heavy bodies; as it is joined, it is on women alone.
- **What it costs:** close up, 979 and 1003 ms a picture before, 999 and 1008 after, on a machine with no graphics card: about 1%.
- **Weak:** on a heavy body they show as much as on a thin one. Not tried on a real graphics card.

## Tried and not good enough

- More colour in the skin of arms and legs by itself: right, but next to nobody would see it.
