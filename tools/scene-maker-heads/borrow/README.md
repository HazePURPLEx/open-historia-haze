# A face whose hair hides the skull

For a Meshy model with hair modelled on. Only its face is kept. Skull, ears and neck come from a finished bald head, moved to fit the face and given the colour of its skin. What comes out is a file for `many.py`, like any other head's.

Nothing here runs in the game.

## Before you start

```
pip install numba triangle          # beside what add-a-head.md asks for
```

- `face.task` in `/tmp/heads-mixing/`, as for the mixing.
- The finished head's own file from the branch `heads/originals`, in `/tmp/borrow/`: `woman-26-white-1.glb` (Hanna) unless the settings name another.

## The steps

```
cd tools/scene-maker-heads/borrow
python3 borrow.py look woman-28-white-121 his-file.glb     # /tmp/borrow/<key>/look.jpg
python3 borrow.py make woman-28-white-121 his-file.glb     # /tmp/borrow/<key>/<key>.glb, and pictures of it
```

1. **`look`** turns the head straight by the marks of its face, lays the lashes down, and unrolls the front of the head flat, with a grid. The blue line is the cut. What is dark in the right half does not count as clean skin.
2. **Set the cut** in `settings.json`, in the numbers of the grid: under the hairline, in front of the ears, under the chin, about 0.03 inside the skin. Right beside hair the skin bends up and leaves a ridge.
3. **`make`** sews it. Look at `made.jpg`, `eyes.jpg` and `fitted.jpg` in the same folder. "NOT CLOSED" means that the cut leaves the skin somewhere.
4. Then `find.py`, `many.py` and the rest as in [add-a-head.md](../../../docs/integration/heads/add-a-head.md).

## Settings (`settings.json`, one line for each head)

| | |
| --- | --- |
| `cut` | The line, as places on the grid, once round |
| `turned` | `[[x0, x1, y0, y1], …]`: here the skin outside the cut is the other side turned round. A fifth number moves it up, where one brow sits higher |
| `reach` | How far the turned skin takes to go over from her own to the other side's, 110 if not set. More, such as 280, where her two cheeks differ and a ridge shows |
| `brows` | `left` and `right` (of the picture: `right` is the left half, counted from the middle outwards): the end of a brow that hair covered, drawn on. Places along it: how far out, how high, half how broad |
| `over` | `true`: a lock lies over an eye, so the head is set straight by the marks that can be seen |
| `hidden` | Lines round what does not belong to the face inside the cut (a mark, the pads of glasses): it is taken out, and the skin round it closes over the place |
| `balls` | `true`: the irises are modelled as hollows, which go wrong when another woman gets her eyes: a smooth ball lies between the lids instead, with the same picture on it |
| `marks` | Lines round what is only painted on the skin (a rest of glasses): it takes the colour of the skin round it, the shape stays |
| `shut` | `{"up": [[x, y], …], "low": […]}`: parted lips are closed. The edge of the upper and of the lower lip, from corner to corner; the teeth go |
| `alone` | `true`: hair the colour of skin: only what lies inside the cut is hers |
| `lashes` | `true`: long modelled lashes are laid on the skin |
| `lips` | `[red, green, blue]`: what colour a loud lipstick becomes; its light and dark stay |
| `under` | `true`: glasses or loose locks stand clear of the face, and the skin behind them is used |
| `other` | Whose skull, ears and neck, if not Hanna's |
| `triangles` | How many the face may keep, 110,000 if not set |

## What each file does

`raster.py` draws triangles. `model.py` reads the file, stands it straight and unrolls it. `fit.py` works out shape and colour round the face. `sew.py` makes one mesh of it. `borrow.py` is what one starts.
