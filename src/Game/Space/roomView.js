/*! Open Historia — the rooms of up there, and what is outside their windows © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The scene maker knows nothing of the game: before it draws a room it is told here which rooms are home where he is (runtime/space/age/rooms.js), and given
// a picture for the window when it asks for one. The ground is the one of the map of space (ground/scene.js): that world's own land and light, with his colony on
// it as it stands that day, seen once from its edge. Each picture is made once and kept while nothing in it has changed. Nothing here goes to the AI.
import { setAway } from "../../SceneMaker/js/stage/away.js";
import { colonyOn } from "../../runtime/space/age/colony.js";
import { standsOn } from "../../runtime/space/age/plots.js";
import { homeWorldOf } from "../../runtime/space/age/homes.js";
import { greenSeen, groundSeen, roomsOn, roomThere } from "../../runtime/space/age/rooms.js";
import { groundOf } from "./colonySaid.js";
import { domeOf, MIDDLE, ringsOf, SIZE } from "./ground/land.js";
import { barsNow } from "./world/worldLook.js";

const WIDE = 2048, HIGH = 820, ACROSS = 100, MOST = 4, kept = new Map();
const keep = (key, make) => { if (!kept.has(key)) { const made = make(); kept.set(key, made); made.catch(() => kept.delete(key)); while (kept.size > MOST) kept.delete(kept.keys().next().value); } return kept.get(key); };
// The middle of a picture's lower half, as the light it throws on whoever stands before the window.
const lightOf = (image) => { const small = document.createElement("canvas"); small.width = small.height = 1; const brush = small.getContext("2d"); brush.drawImage(image, 0, image.height * 0.3, image.width, image.height * 0.7, 0, 0, 1, 1); const rgb = [...brush.getImageData(0, 0, 1, 1).data].slice(0, 3), most = Math.max(60, ...rgb); return `rgb(${rgb.map((one) => Math.round(70 + (one / most) * 185)).join()})`; };

const groundPicture = async ({ place, colony, bars, plots, towers, seed, near, home }) => {
  const { createGround } = await import("./ground/scene.js"), own = document.createElement("canvas"), rings = ringsOf(plots), ground = await createGround(own, { place, seed, near, rings, home, fine: false, still: () => true }); if (!ground) return null;
  try {
    ground.resize(64, 32); ground.show({ plots, bars, towers, free: [], pick: -1 });
    // (From beyond the last ring of plots, over the roofs, with the hills behind them; where he has built nothing, lower down.)
    const back = colony ? (rings * 1.5 + 0.9) * SIZE * 1.73 : 2.6; ground.through({ w: WIDE, h: HIGH, wide: ACROSS, x: MIDDLE.x, z: MIDDLE.y + back, high: colony ? 0.62 + 0.10 * rings : 0.32, tilt: -9 });
    const image = document.createElement("canvas"); image.width = WIDE; image.height = HIGH; image.getContext("2d").drawImage(own, 0, 0);
    return { image, wide: ACROSS, rim: lightOf(image), dome: domeOf(bars) };
  } finally { ground.destroy(); }
};
const outsideFor = (world, date, now) => async (what) => {
  if (what === "space") { const over = now.kind === "earth" || !now.over ? "earth" : now.over, bars = greenSeen(world, over, date)?.map(Math.round) || null, home = homeWorldOf(world, over, date)?.look || ""; return keep(`space:${over}:${home}:${now.far}:${bars}`, async () => (await import("./spaceWindow.js")).spaceWindow({ place: over, bars, home, far: now.far })); }
  const { place, colony } = groundSeen(world, date), raw = greenSeen(world, place, date) || [0, 0, 0, 0], plots = (colony?.plots || []).map((one) => ({ at: one.at, what: standsOn(one, date) || "site" })), towers = colony ? colonyOn(world, colony, date).stage.rings >= 3 : false;
  const { seed, near } = colony ? groundOf(colony) : { seed: 7, near: "" }, round = raw.map((one) => Math.round(one)), home = homeWorldOf(world, place, date)?.look || ""; return keep(`ground:${place}:${home}:${seed}:${near}:${round}:${towers}:${plots.map((one) => `${one.at}${one.what}`)}`, () => groundPicture({ place, colony, bars: barsNow(raw), plots, towers, seed, near, home }));
};
/** Tells the scene maker where he is. Called whenever a picture of a scene is about to be drawn; the rooms already drawn change with it. */
export const roomsFor = (world, date) => {
  const now = roomsOn(world, date); setAway({ key: JSON.stringify([now.kind, now.place || "", now.over, now.far, date]), there: (id) => roomThere(now.kind, id), outside: outsideFor(world, date, now), away: now.kind !== "earth" });
};
