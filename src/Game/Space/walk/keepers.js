/*! Open Historia — who stands at the counter of a shop near him © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// They are part of the picture behind the glass, like the goods: nobody to talk to, not counted among those who live there, and nothing of them is kept. The same shop has the same one every time.
import { createPeople } from "../arms/people.js";
import { hash } from "../ground/land.js";
import { KEEPER } from "./shopRoom.js";

const COMES = 32, GOES = 44, MOST = 2, FREE = { clear: (x, z) => ({ x, z }) }, OPEN = { under: () => -1, domes: [], ways: [] };
/** `shops`: city.js's; `scene`, `base`, `toSun`, `ready`: as createPeople has them. { step(dt, me, camera), dispose() }. */
export const createKeepers = ({ shops, scene, base, city, toSun, airy, ready }) => {
  const people = createPeople({ scene, base, city: { ...city, domes: [], ways: [] }, air: OPEN, solid: FREE, ground: 0.03, toSun, airy, ready }), there = new Map(); let busy = false;
  const rowOf = (shop) => { const own = hash(Math.round(shop.x), Math.round(shop.z), 91), c = Math.cos(shop.turn), s = Math.sin(shop.turn); return { name: `shop ${Math.round(shop.x)} ${Math.round(shop.z)}`, age: 28 + Math.floor(own * 34), drawn: hash(Math.round(shop.x), Math.round(shop.z), 92) < 0.5 ? "her" : "him", x: shop.x + KEEPER.x * c + KEEPER.z * s, z: shop.z - KEEPER.x * s + KEEPER.z * c, turn: shop.turn + KEEPER.turn, stays: true }; };
  return {
    step(dt, me, camera) {
      const far = (shop) => Math.hypot(shop.x - me.x, shop.z - me.z); for (const [shop, row] of there) if (row.body && far(shop) > GOES) { people.leave(row); there.delete(shop); }
      if (!busy && there.size < MOST) { const next = shops.filter((shop) => !there.has(shop) && far(shop) < COMES).sort((a, b) => far(a) - far(b))[0]; if (next) { const row = rowOf(next); busy = true; there.set(next, row); void people.fill([row]).catch((error) => { console.warn("[walk] nobody could be fetched for a shop", error); }).then(() => { busy = false; }); } }
      people.step(dt, { threat: null, camera, reach: COMES + 14 });
    },
    dispose() { people.dispose(); },
  };
};
