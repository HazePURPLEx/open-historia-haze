/*! Open Historia — made worlds, boarding: all shapes of the inside of a large ship © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Nothing here belongs to one ship: `dyes` says how it is painted and lit (deck.js has them), plan.js where everything lies. Each room is one shape round the middle of the deck, each thing a shape round itself. Metres.
import { bridgeLight, bridgeShapes } from "./kitBridge.js";
import { roomLight, roomShapes } from "./kitRooms.js";
import { thingShapes } from "./kitThings.js";
import { BOXES, roomAt, ROOMS, SIZES, THICK, THINGS } from "./plan.js";

/** Where light falls on those who fight, in each room: x, z. (deck.js lays it; what is made of steel is lit by the long lamps themselves.) */
export const LAMPS = Object.freeze({ lock: [[0, 33.5]], hold: [[-5.5, 26], [5.5, 26], [0, 21.2], [-6, 16], [6, 16], [0, 10.4]], spine: [[0, 4.4], [0, -1.2], [0, -6.4], [0, -11.6]], bunks: [[-6.6, 3.7], [-6.6, -2.6], [-6.6, -9.2]], power: [[4.4, 0], [11.4, 0], [7.6, -11]], bridge: [[-5, -19.2], [5, -19.2], [0, -24]] });
/** What shines and what stands in each room, as deckSkin.js wants it. */
export const deckLight = (dyes) => { const lamps = { ...roomLight(dyes), bridge: bridgeLight(dyes) }; return { up: dyes.up, air: dyes.air, rooms: Object.fromEntries(Object.keys(ROOMS).map((id) => [id, { lamps: lamps[id], stand: THINGS.filter((one) => roomAt(one.x, one.z) === id).map(({ kind, x, z, turn }) => { const [a, b] = SIZES[kind]; return turn % 2 ? [x, z, b, a] : [x, z, a, b]; }) }])) }; };
/** All shapes of a deck painted so, as made/scene.js takes them. What is solid of them comes from plan.js. */
export const deckShapes = (dyes) => {
  const ALWAYS = [300, 400, 900], rooms = roomShapes(dyes), bridge = bridgeShapes(dyes), things = thingShapes(dyes), solid = (kind) => { const [w, d, high] = SIZES[kind]; return kind === "core" ? [[0, 0, 1.5]] : [{ x: 0, z: 0, w, d, y: 0, high }]; }, walls = BOXES.filter((one) => one.wall).map(({ x0, x1, z0, z1, y0, y1 }) => ({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, w: (x1 - x0) / 2, d: (z1 - z0) / 2, y: y0, high: y1 - y0 }));
  const shape = (make, stops = 0) => [make, ALWAYS, true, stops], lots = (name, kind, rows) => rows.map((make, lot) => [`deck${name}${lot}`, shape(make, solid(kind))]);
  return {
    ...Object.fromEntries(["lock", "hold", "holdsides", "spine", "bunks", "power"].map((id) => [`deck${id}`, shape(rooms[id])])), deckdoors: shape(rooms.sills, walls), deckbridge: shape(bridge.rest), decksides: shape(bridge.sides),
    ...Object.fromEntries([...lots("crate", "crate", things.crates), ...lots("stack", "stack", things.stacks), ...lots("desk", "desk", bridge.desks)]), deckchair: shape(bridge.chair, solid("chair")), deckchart: shape(bridge.chart, solid("chart")), ...Object.fromEntries(["barrels", "bunk", "locker", "table", "pump", "core"].map((kind) => [`deck${kind}`, shape(things[kind], solid(kind))])),
  };
};
