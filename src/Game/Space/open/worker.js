/*! Open Historia — makes the pieces of a world's ground beside the picture, so that it never waits © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// First comes { world } with what crew.js puts together, then one name after another. Back come the pieces of tiles.js.
import { createHeights } from "./height.js";
import { makePiece } from "./tiles.js";
import { townOn } from "./town.js";

let heights = null;
const done = (work) => { let now; do now = work.next(); while (!now.done); return now.value; };
self.onmessage = ({ data }) => {
  if (data.world) { const { towns, ...world } = data.world; heights = createHeights({ ...world, towns: towns.map((one) => done(townOn(one))) }); return; }
  const piece = makePiece(heights, data.name), lent = [piece.position, piece.normal, piece.hue, piece.spot, piece.low, piece.dry, piece.patch]; if (piece.water) lent.push(piece.water.position, piece.water.over); self.postMessage(piece, lent.map((one) => one.buffer));
};
