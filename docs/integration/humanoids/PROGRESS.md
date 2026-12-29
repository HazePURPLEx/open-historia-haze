# Humanoids in the Editor: how far each one is

One line for each model. The marks and colours of each head are in `tools/scene-maker-heads/heads.json`.

**Who gets a face:** human ones may also be given to ordinary people in the game (`family` and `skins` on their line). Alien ones are for the Editor only (`race`, and no `family` or `skins`).

**Not built here:** mixing ears, horns, crests and skin. That is made on `worlds/mixing`.

| Key | Name | Source | Head | Mixing | Body | Set by hand | Weak |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `woman-28-white-5` | Maren, human | Meshy community model "Face", CC0, 1,127,304 triangles, made lighter with `cut.py` (90,000 for the head) | In | Eyes, nose, mouth and jaw, both ways | The game's own | `tone`, `tint`, `even`, `ears`, `sides`, `nostrils`, `chin` | With the mouth as wide open as it goes, wider than any face in the game opens it, a sliver of our neck still shows under the jaw from the side. The freckles are fainter than the model's |
| `woman-28-white-70` | Linnea, human | Meshy community model "Neat Head", CC0, 7,653,786 triangles, nearly all of them hair. Hair and top taken off, made lighter with `cut.py` (110,000 for the head) | In | Eyes, nose, mouth and jaw, both ways | The game's own | `tone`, `tint`, `even`, `shaved`, `shadow`, `makeup`, `ears`, `sides`, `nostrils` | Skull, both ears and the back of the neck are not the model's: they are Hanna's (`woman-26-white-1`), bent to fit her. Her right temple and the edge of that cheek, which hair covered, are her left side turned round. Beside a much wider mouth than hers there is a small crease |
| `man-25-white-60` | Adrian, human | A Meshy file with silver hair modelled on, 7,011,320 triangles, made lighter with `cut.py` (110,000 for the head) | In | Eyes, nose, mouth and jaw, both ways | The game's own | `chin`, `mouth`, `size`, `slim`, `tint`, `shadow`, `smooth`, `ears`, `sides`, `nostrils` | The skull, the forehead above the brows and the nape were under the hair: they are laid in from Owen's file (`man-25-white-1`), fitted by the marks of the face and coloured like his own skin. The inner part of his right brow, which a lock covered, is painted from the left one |
| `woman-28-white-100` | Tilda, human | Meshy file with long curly hair, earrings and no neck, 7,684,016 triangles, of which 26,000 are the face | In | Eyes, nose, mouth and jaw, both ways | The game's own | `tone`, `tint`, `mouth`, `chin`, `even`, `shadow`, `sides`, `nostrils`, `pupils` | Skull, ears and neck are Vera's, fitted to her: the hair covered her own. Her ears are therefore not the model's. Her skin is smoother than Maren's |
| `woman-27-white-80` | Signe, human | Meshy bust, made light enough by hand: the hair and ponytail cut off, a bare skull put in their place (129,588 triangles) | In | Eyes, nose, mouth and jaw, both ways | The game's own | `tone`, `tint`, `eye`, `mouth`, `iris`, `nostrils`, `sides`, `ears`, `strokes`, `chin` | Very close up, a faint seam above her right ear, where the hair began |
| `woman-27-white-110` | Ylva, human | Meshy file with long straight hair modelled on, over the ears, the temples and the back of the neck; made lighter with `cut.py` (104,000 for the head) | In | Eyes, nose, mouth and jaw, both ways | The game's own | `tone`, `tint`, `makeup`, `shaved`, `even`, `shadow`, `slim`, `move`, `smooth`, `chin`, `ears`, `sides`, `nostrils` | Skull, temples, both ears and the back of the neck are Hanna's (`woman-26-white-1`), bent to fit her and coloured from her own skin: the hair covered hers. The corners of her jaw are a little softer than the model's and its red eye shadow is toned down. Bald, a very faint edge shows high on the forehead |

**A speck under the jaw when the mouth opens** is our own neck, which looks out where the jaw goes back. Setting `chin` a little higher than the tool finds it lets the head sit lower and covers it (Maren: -0.455 for -0.4909).

**Looked at on Maren:** front, side, behind, eyes shut, mouth open, three hairstyles, glasses, two hats, a talk, a hug, her features on Clara, Imani's on her, and the Editor's Face page.

**Tests, 29 December 2026:** heads 514 of 514, the rest of the scene maker 243 of 243, notices and texts 24 of 24, the soak, and a build. Not opened in the Windows client.

**Looked at on Linnea:** front, both sides, behind, eyes shut, mouth open from both sides (no speck under the jaw), six hairstyles, round glasses, a talk, a hug, Maren's and Amara's features on her, hers on Maren, and the Editor's Face page. Tests: heads 522 of 522, the rest of the scene maker 243 of 243, and a build. Not opened in the Windows client.

**Looked at on Adrian:** front, both sides, behind, eyes shut, mouth open, seven hairstyles, two hats, glasses, a talk, a kiss, a hug, his features on Mateo and three others' on him, and the Editor's Face page. Heads 521 of 521, the rest of the scene maker with notices and texts 267 of 267, and the soak, all on 29 December 2026. Not opened in the Windows client.

**Looked at on Tilda:** front, side, behind, eyes shut, mouth open at three widths, seven hairstyles, glasses, a cap, a talk, a kiss, a hug, her features on Clara, Clara's and Imani's on her. And the Editor's Face page. Tests: heads 537 of 537, the rest of the scene maker 243 of 243, notices and texts 24 of 24, the soak, and a build. Not opened in the Windows client.

**Looked at on Ylva:** front, both sides, behind, eyes shut, eyes looking aside, mouth open at several widths from both sides (no speck under the jaw up to 0.7; at the widest, from the side, a sliver of our neck shows, as on Maren), five hairstyles, a woolly hat, round glasses, a talk, a hug, Maren's and Freya's features on her, hers on Maren, and the Editor's Face page. Tests: heads 553 of 553, the rest of the scene maker 243 of 243, notices and texts 24 of 24, the soak, and a build. Not looked at: a kiss. Not opened in the Windows client.

**A model whose hair hides the skull (Tilda):** the hair and the skin were one piece. Only the face was kept, cut along a line inside the clean skin (below the hairline, in front of the ears, under the chin). The nearest finished head (Vera) was moved outwards or inwards until it met that line, sewn to it, and given her skin colour. Then `many.py` as always.

**An iris measured too wide** (a head test holds it under 0.22): her model had one spot of colour for each small triangle by the eyes, so the edge of the iris was ragged. The eyes got a piece of picture of their own, evened out, before `many.py`.

**Looked at on Signe:** front, both sides, behind, eyes shut, mouth open at every width, three hairstyles, round glasses, a talk, a hug and a kiss, her features on Maren and Maren's on her, and the Editor's Face and Hair pages. Tests: the heads' tests, 528 of 530 at first (her pupils had a light spot painted in, her jaw went out from the neck too fast); both mended, then every test on her and every general one passed. The rest of the scene maker, notices and texts 267 of 267, and a build. Not opened in the Windows client.
