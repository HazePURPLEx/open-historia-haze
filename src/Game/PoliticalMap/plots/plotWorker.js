/*! Open Historia — the plots in sight, found away from the page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Asked { ask, address, from: [x, y], wide, high }: which tiles of the street map, and where they are fetched. Answers { ask, plots, places: the bars, banks and shops on
// them (places/placesIn.js), missing: how many tiles could not be had }.
import { PLACES_LAYER, placesIn, placesOn } from "../places/placesIn.js";
import { findPlots, layOut, LAYERS, TILE_ZOOM } from "./findPlots.js";
import { readTile } from "./streetTile.js";

// The tiles laid out so far, the last ones used. (Two megabytes each.)
const KEPT = 40, tiles = new Map(), WANTED = { ...LAYERS, ...PLACES_LAYER };
let latest = 0;

const fetched = (address, x, y) => {
  const round = 2 ** TILE_ZOOM, url = address.replace("{z}", TILE_ZOOM).replace("{x}", ((x % round) + round) % round).replace("{y}", y), had = tiles.get(url);
  tiles.delete(url);
  const tile = had || fetch(url).then((answer) => { if (!answer.ok) throw new Error(String(answer.status)); return answer.arrayBuffer(); }).then((buffer) => { const layers = readTile(buffer, WANTED); return { ...layOut(layers, y), places: placesIn(layers.poi) }; }).catch(() => { tiles.delete(url); return null; });
  tiles.set(url, tile);
  return tile;
};

self.onmessage = async ({ data: { ask, address, from, wide, high } }) => {
  latest = ask;
  const got = new Map(await Promise.all(Array.from({ length: wide * high }, async (_, n) => { const x = from[0] + (n % wide), y = from[1] + Math.floor(n / wide); return [`${x}/${y}`, await fetched(address, x, y)]; })));
  for (const url of tiles.keys()) { if (tiles.size <= KEPT) break; tiles.delete(url); }
  // (He has moved on while they came: only where he is now is worked out.)
  if (ask !== latest) return;
  const places = placesOn([...got].flatMap(([at, tile]) => { const [x, y] = at.split("/").map(Number); return tile ? [{ x, y, places: tile.places }] : []; }));
  self.postMessage({ ask, plots: findPlots((x, y) => got.get(`${x}/${y}`) || null, from, wide, high), places, missing: [...got.values()].filter((tile) => !tile).length });
};
