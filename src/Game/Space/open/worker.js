/*! Open Historia — makes the pieces of a world's ground beside the picture, so that it never waits © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// (A piece of a world that was measured waits until its heights have been fetched: relief.js.) First comes { world } with what crew.js puts together, then one name after another. Back come the pieces of tiles.js.
import { isThings, squareOf } from "../made/join/squares.js";
import { groundOfWorld } from "./real.js";
import { makePiece, pointsIn } from "./tiles.js";
import { townOn } from "./town.js";
import { isTown, makeTown } from "../streets/make.js";

let heights = null, begun = null;
const done = (work) => { let now; do now = work.next(); while (!now.done); return now.value; };
// (What goes wrong in here is told to who asked, crew.js: from out of an `async` nobody would hear of it, and wait for that piece for ever.)
self.addEventListener?.("unhandledrejection", ({ reason }) => { setTimeout(() => { throw reason; }); });
self.onmessage = async ({ data }) => {
  if (data.world) { const { towns, ...world } = data.world; heights = groundOfWorld({ ...world, towns: towns.map((one) => done(townOn(one))) }); begun = heights.begin?.(); return; }
  // (The houses and streets of a real town: streets/scene.js.)
  if (isTown(data.name)) { const [, i, j] = data.name.split("/"); try { await begun; const { out, lent } = await makeTown(data.name, { lying: heights.lying, heights }); self.postMessage(out, lent); } catch { self.postMessage({ name: data.name, i: Number(i), j: Number(j), failed: true }); } return; }
  // (What lies on a world made from a description, a square at a time: made/join/things.js.)
  if (isThings(data.name)) { const out = { name: data.name, things: heights.things(...squareOf(data.name)) }; self.postMessage(out, Object.values(out.things.rows).map((one) => one.buffer)); return; }
  if (heights.ready) { await begun; const { places, step } = pointsIn(data.name, heights.radius); await heights.ready(places, step); }
  const piece = makePiece(heights, data.name), lent = [piece.position, piece.normal, piece.hue, piece.spot, piece.low, piece.dry, piece.patch]; if (piece.was) lent.push(piece.was); if (piece.dyes) lent.push(piece.dyes, piece.skin); if (piece.columns) lent.push(...Object.values(piece.columns).filter((one) => one.buffer)); if (piece.net) lent.push(piece.net); if (piece.water) lent.push(piece.water.position, piece.water.over, piece.water.shore); self.postMessage(piece, lent.map((one) => one.buffer));
};
