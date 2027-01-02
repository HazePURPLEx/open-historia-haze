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
import { homesOn } from "../../runtime/space/age/settled.js";
import { madeOn } from "./made/join/which.js";
import { domeOf, MIDDLE, ringsOf, SIZE } from "./ground/land.js";
import { barsNow } from "./world/worldLook.js";

const WIDE = 2048, HIGH = 820, ACROSS = 100, MOST = 4, kept = new Map();
const keep = (key, make) => { if (!kept.has(key)) { const made = make(); kept.set(key, made); made.catch(() => kept.delete(key)); while (kept.size > MOST) kept.delete(kept.keys().next().value); } return kept.get(key); };
// The middle of a picture's lower half, as the light it throws on whoever stands before the window.
const lightOf = (image) => { const small = document.createElement("canvas"); small.width = small.height = 1; const brush = small.getContext("2d"); brush.drawImage(image, 0, image.height * 0.3, image.width, image.height * 0.7, 0, 0, 1, 1); const rgb = [...brush.getImageData(0, 0, 1, 1).data].slice(0, 3), most = Math.max(60, ...rgb); return `rgb(${rgb.map((one) => Math.round(70 + (one / most) * 185)).join()})`; };

// The same picture in the evening: the land nearly black under a dark sky, with stars, and lamps where his colony stands.
const DARK = "rgb(66, 74, 112)", STARS = 130, LAMPS = 34;
const evening = ({ image: day, ...rest }, lit) => {
  const image = document.createElement("canvas"); image.width = day.width; image.height = day.height; const brush = image.getContext("2d"); let n = 0; const next = () => { n += 1; const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
  brush.drawImage(day, 0, 0); brush.globalCompositeOperation = "multiply"; brush.fillStyle = DARK; brush.fillRect(0, 0, image.width, image.height); brush.globalCompositeOperation = "source-over";
  for (let i = 0; i < STARS; i += 1) { brush.fillStyle = `rgba(235, 240, 255, ${0.25 + next() * 0.6})`; brush.beginPath(); brush.arc(next() * image.width, next() * image.height * 0.36, 0.8 + next() * 1.1, 0, 7); brush.fill(); }
  if (lit) for (let i = 0; i < LAMPS; i += 1) { brush.fillStyle = `rgba(255, 205, 130, ${0.6 + next() * 0.4})`; brush.beginPath(); brush.arc((0.28 + next() * 0.44) * image.width, (0.74 + next() * 0.12) * image.height, 2.4 + next() * 2.4, 0, 7); brush.fill(); }
  return { ...rest, image, rim: lightOf(image) };
};
const groundPicture = async ({ place, colony, bars, plots, towers, seed, near, home, spot }) => {
  const { createGround } = await import("./ground/scene.js"), own = document.createElement("canvas"), rings = ringsOf(plots), ground = await createGround(own, { place, seed, near, rings, home, fine: false, made: spot && madeOn(place, bars) ? { place, bars, lng: spot.lng, lat: spot.lat } : null, still: () => true }); if (!ground) return null;
  try {
    ground.resize(64, 32); ground.show({ plots, bars, towers, free: [], pick: -1 });
    // (From beyond the last ring of plots, over the roofs, with the hills behind them; where he has built nothing, lower down.)
    const back = colony ? (rings * 1.5 + 0.9) * SIZE * 1.73 : 2.6; ground.through({ w: WIDE, h: HIGH, wide: ACROSS, x: MIDDLE.x, z: MIDDLE.y + back, high: colony ? 0.62 + 0.10 * rings : 0.32, tilt: -9 });
    const image = document.createElement("canvas"); image.width = WIDE; image.height = HIGH; image.getContext("2d").drawImage(own, 0, 0);
    return { image, wide: ACROSS, rim: lightOf(image), dome: domeOf(bars) };
  } finally { ground.destroy(); }
};
const outsideFor = (world, date, now, dark) => async (what) => {
  if (what === "space") { const over = now.kind === "earth" || !now.over ? "earth" : now.over, bars = greenSeen(world, over, date)?.map(Math.round) || null, home = homeWorldOf(world, over, date)?.look || ""; return keep(`space:${over}:${home}:${now.far}:${bars}`, async () => (await import("./spaceWindow.js")).spaceWindow({ place: over, bars, home, far: now.far })); }
  const { place, colony } = groundSeen(world, date), raw = greenSeen(world, place, date) || [0, 0, 0, 0], plots = (colony?.plots || []).map((one) => ({ at: one.at, what: standsOn(one, date) || "site" })), towers = colony ? colonyOn(world, colony, date).stage.rings >= 3 : false;
  const { seed, near } = colony ? groundOf(colony) : { seed: 7, near: "" }, round = raw.map((one) => Math.round(one)), home = homeWorldOf(world, place, date)?.look || ""; const picture = () => keep(`ground:${place}:${home}:${seed}:${near}:${round}:${towers}:${plots.map((one) => `${one.at}${one.what}`)}`, () => groundPicture({ place, colony, bars: barsNow(raw), plots, towers, seed, near, home, spot: colony ? homesOn(world, place, date).find(({ id }) => id === colony.id) : null }));
  return dark ? keep(`evening:${JSON.stringify([place, home, seed, near, round, towers, plots])}`, async () => { const day = await picture(); return day && evening(day, Boolean(colony)); }) : picture();
};
/** Tells the scene maker where he is. Called whenever a picture of a scene is about to be drawn; the rooms already drawn change with it. `dark`: it is evening outside, for an evening with somebody (GameUI/evening/). */
export const roomsFor = (world, date, { dark = false } = {}) => {
  const now = roomsOn(world, date); setAway({ key: JSON.stringify([now.kind, now.place || "", now.over, now.far, date, dark]), there: (id) => roomThere(now.kind, id), outside: outsideFor(world, date, now, dark), away: now.kind !== "earth" });
};
