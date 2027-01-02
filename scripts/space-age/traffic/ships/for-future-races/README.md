# Ships kept for future races
Forty ships and docks, put together on 31 December 2026 out of the owner's own models. The owner keeps them for races that come later: today's peoples do not fly them, and nothing in the game loads them. Finished as they are; take them as they stand or repaint them.

## How to use one
1. Copy its files from `files/` to `public/space-age/fleet-ships/`: the `.bin` and, where it has them, its three pictures (`-colour`, `-make`, `-face`). They come to 208 MB in all, so take only what is needed. Give them the new race's name.
2. `what-the-game-needs.patch` holds what the game's code had to learn: reading a ship with pictures among those that travel (`JOINED` in `fleetShips.js`), light that stays out of what lies deep inside (`shut_`), upright ships passing at the right height (`tall` in `plan.js`), and how far each ship reaches (`REACH` in `peoples.js`). If it no longer applies, commit `75851c5e2` has it all at work.
3. Kessari ships have no pictures (their colours are in the `.bin`): do not name them in `JOINED`.
4. After that the traffic tests, and a look at each berth.

To make one anew: `python3 <people>_found.py [name ...]` here (`found.py` is the kit). They write to `files/`, or with `to <folder>` elsewhere.

Known and left: the Hurn freighter brushes its own dock by 0.1 m at the third berth; the ring pieces of the Kessari end torn, with grey insides; the great Hurn horns are coarse from very near. Upright ones (Ouranth) give their height under "Long".

## Made as Thrum
Out of `grown, dreadwing, exotic`: hooks and ribs over a red gut.

| File | What it was | Long | Faces close by |
|---|---|---|---|
| `thrum-great` | great ship | 440 m | 401,154 |
| `thrum-hunter` | police | 52 m | 26,000 |
| `thrum-mule` | freighter | 112 m | 33,998 |
| `thrum-drone` | small craft | 17 m | 25,996 |
| `thrum-hive` | dock | 366 m | 302,150 |

## Made as Ordin
Out of `patrol`: long smooth blades round a narrow body.

| File | What it was | Long | Faces close by |
|---|---|---|---|
| `ordin-great` | great ship | 440 m | 268,192 |
| `ordin-rule` | police | 48 m | 27,916 |
| `ordin-bar` | freighter | 114 m | 47,116 |
| `ordin-cell` | liner | 74 m | 30,118 |
| `ordin-unit` | small craft | 15 m | 18,786 |
| `ordin-quay` | dock | 344 m | 128,678 |

## Made as Velune
Out of `glasswing`: pale wings in a fan, cream and lavender.

| File | What it was | Long | Faces close by |
|---|---|---|---|
| `velune-great` | great ship | 440 m | 221,792 |
| `velune-guard` | police | 46 m | 26,612 |
| `velune-barge` | freighter | 101 m | 43,412 |
| `velune-lamp` | liner | 61 m | 26,612 |
| `velune-moth` | small craft | 17 m | 26,612 |
| `velune-candle` | dock | 350 m | 222,508 |

## Made as Naiun
Out of `leviathan`: dark water, sickles below, blue light in the bow.

| File | What it was | Long | Faces close by |
|---|---|---|---|
| `naiun-great` | great ship | 440 m | 266,272 |
| `naiun-orca` | police | 44 m | 36,498 |
| `naiun-whale` | freighter | 125 m | 133,261 |
| `naiun-squid` | liner | 68 m | 36,498 |
| `naiun-lantern` | small craft | 26 m | 29,594 |
| `naiun-reef` | dock | 346 m | 377,744 |

## Made as Hurn
Out of `demon`: a blunt iron hull under a giant horned head, fire in the seams.

| File | What it was | Long | Faces close by |
|---|---|---|---|
| `hurn-great` | great ship | 400 m | 126,212 |
| `hurn-warden` | police | 41 m | 35,668 |
| `hurn-hauler` | freighter | 118 m | 69,322 |
| `hurn-hall` | liner | 66 m | 42,160 |
| `hurn-spark` | small craft | 22 m | 35,668 |
| `hurn-quay` | dock | 330 m | 185,100 |

## Made as Kessari
Out of `sovereign`: a slim bronze hull in great rings.

| File | What it was | Long | Faces close by |
|---|---|---|---|
| `kessari-great` | great ship | 440 m | 424,782 |
| `kessari-watch` | police | 43 m | 127,737 |
| `kessari-trader` | freighter | 104 m | 270,681 |
| `kessari-caravan` | liner | 74 m | 121,397 |
| `kessari-tug` | tug | 38 m | 98,718 |
| `kessari-stall` | small craft | 22 m | 79,882 |
| `kessari-quay` | dock | 344 m | 538,800 |

## Made as Ouranth
Out of `seraph`: upright and hanging, crowned with blades, gold on the edges.

| File | What it was | Long | Faces close by |
|---|---|---|---|
| `ouranth-great` | great ship | 412 m | 135,992 |
| `ouranth-warder` | police | 46 m | 31,332 |
| `ouranth-pilgrim` | freighter | 122 m | 83,332 |
| `ouranth-thought` | small craft | 20 m | 26,000 |
