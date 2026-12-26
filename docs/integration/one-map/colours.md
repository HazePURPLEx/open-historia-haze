# Colours, names, towns and gold edges on the one map (job 112)

By Claude F, 25 December. Branch `map/colours`, from `team/map` `82c566642`. Pictures: [colours.webp](colours.webp).

## What he sees

- **With the Atlas on, from far off:** the countries are a light wash over the hills, lighter as he comes closer and gone from about a region's distance. A country he has open has no wash at all.
- **A button at the top (Economy and so on):** its colours stay strong with the ground on, and thin out near a city so the streets show through. With a country open, its neighbours are plain ground, as in the plan's picture.
- **A place he picks on the ground** is an outline, not lifted. On Political it is lifted out in gold as before.
- **Every name on the ground** has a dark edge.
- **Gold edges:** where he has something, just inside the border, in three thicknesses: a foothold, known, a stronghold. Countries on the whole world, regions closer in. On Plain and Yours only. Nothing where he has nothing. They never flash.
- **Towns' names** on both looks, from near enough.

## Where it is

- `paint.js`: `washOf` (how strong the colours are over the ground), `STRONG_EDGE` and `strongEdge` (the gold), and the towns' lines from `towns.md`.
- `PoliticalMap.jsx`: `hisMarks` (job 113) worked out, and handed over in `map.current?.show(...)` as `strong`. `hisMarks` comes from `regions/view.js`; `regions/index.js` doesn't hand it on.

## Two choices of mine, to be known

- On a place that is small on the screen the gold is thinner. Without that Britain, from far off, was all gold.
- While he watches days gone by there are no gold edges, as they are about today.

## Checked

- Political without gold and without towns is the same to the dot as before, in six pictures (world, Europe, a country open, a place picked, a button on twice).
- The real map screen on a made-up game: Plain, Yours, Economy, a country open, and a man with nothing.
- 105 near tests pass, two of them new.
- **Speed:** the gold takes 2 to 4 ms of a picture on this machine, which has no graphics card (6.8 to 10 ms the whole world, 15 to 17 Europe, 5 to 8 a country open). Without gold nothing is slower from far off; the towns add about 1 ms close in. It must be felt on his PC.

## Not checked

- The Atlas's real ground (it can't load here: a made-up one stood in for it), his real game and his save, a real graphics card, Firefox.
- A war's front with the ground on, beyond the Wars colours.

Nothing more goes to his AI. The notice is job 118's.

## After the play through (26 December, `map/picked`)

- **B-481:** a place he has picked is gold till it is bigger than the window; from there it goes back to its own land's colour, and is that wholly at twice the size. Further out nothing changes. [Picture](picked.webp).
- **London's name and his dot:** where he stands by a name, it is always just above him. A picked one there has a dark edge, as white on gold couldn't be read.
