# How strong he is, place by place (job 113)

For the gold edges of [the plan](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/one-map/docs/integration/one-map/plan.md), "His mark on the map". Only the sums: the edges are drawn by job 112.

```js
import { hisMarks } from "../../runtime/regions/view.js";
const { regions, countries } = hisMarks(world, { date, beats, player, find, locate }); // the options mapLayers is given, and his name
regions.get("United Kingdom|Yorkshire"); // 1 a foothold, 2 known there, 3 a stronghold; undefined where he has nothing
countries.get("United Kingdom");         // the same, by the name of whoever holds the land (provincesOf's `holder`)
```

- **A region:** what the Yours button has (`holdOf`), and now the boroughs he holds in it: one row on the region's card, "Hackney, Camden, Islington: And 2 more boroughs of yours", which opens Power. One borough is a foothold, two are known there, all of London is a stronghold.
- **A country:** his grip on it, or his strongest region there, whichever is more.
- **Steps:** under 20, under 50, and the rest, as the Yours button has always said it (`stepOf`).
- **Being famous counts for nothing by itself.** It gives him a point or two of grip in every country there is, and the whole world would be gold.
- **Quick:** about 0.02 seconds for a new world, nothing when drawn again (the same two Maps come back till the world or the day changes). Asking all 200 countries took 0.41, so only those where he may have something are asked (`gripsWorth`); a test holds that it leaves none out.
- **Nothing** is saved, and the AI is sent nothing.

Tests: `src/runtime/regions/his/hisMark.test.js`.
