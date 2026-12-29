# The Globe's pictures

`public/earth/globe/` (21 MB) is made by these, in this order, from an empty folder of about 10 GB with `data/` and `tex/` in it. Python with numpy, scipy, opencv, rasterio, shapely and Pillow. The game never runs them.

| Step | Makes |
| --- | --- |
| Natural Earth's `ne_10m_land`, `ne_10m_lakes` and `ne_10m_glaciated_areas` as zips into `data/` | coasts, lakes and ice |
| `mosaic.py world -180 -90 180 90 …` | the ground of the whole world, 5 km a point |
| `heights.py world -180 -90 180 90 …` | the heights of the whole world |
| `textures.py world` | ground and water in one |
| `clouds.py clouds`, `towns.py` | clouds (made up by the script), the towns' lights (made up around the game's own towns) |
| `pieces.py i n` | the ground from nearer, 1.2 km a point; `n` of them side by side, `i` from 0 |
| `earth.py world`, then `earth.py i n` | the finished files; prints which pieces exist, listed in `src/Game/Globe/earth.js` |

Whose pictures they are: `public/earth/globe/CREDITS.md`.
