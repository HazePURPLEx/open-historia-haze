/*! Open Historia — the test page for a station from inside: draws single pictures © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. shoot.mjs opens it. All of it is what the game itself uses (src/Game/Space/stations/aboard.js).
import { craftOf } from "../../../src/Game/Space/fly/scene.js";
import { foundReady } from "../../../src/Game/Space/fly/found.js";
import { placeToFly } from "../../../src/Game/Space/fly/places.js";
import { barsNow } from "../../../src/Game/Space/world/worldLook.js";
import { asFound } from "../../../src/runtime/space/age/green.js";
import { folkAboard } from "../../../src/runtime/space/age/stationFolk.js";
import { SIZES } from "../../../src/runtime/space/age/stations.js";
import { partyRef } from "../../../src/runtime/space/age/parties.js";
import { lookOfRace } from "../../../src/Game/Space/races/looks.js";
import { createAboard } from "../../../src/Game/Space/stations/aboard.js";
import { createBeyond, HALL, streetOut } from "../../../src/Game/Space/stations/beyond.js";

import { Vector3 } from "three"; import { tileThere } from "../../../src/Game/Space/zoom/sunSkin.js"; import { hangs } from "../../../src/Game/Space/stations/near.js";
const rest = (ms) => new Promise((go) => { setTimeout(go, ms); }), DAY = "2040-03-01", BOARD = [["Take crops to the Moon", "£2.4m"], ["A ship without power", "£3.6m"], ["Hunt down a pirate", "£9m"]];
// `home`: whose home the world under it is drawn as (runtime/space/age/homes.js). `aboard`: { size, look, race: whose it is ("liss"), craft, room, at: [x, z, turn, up], seconds, alone: nobody is there, board: other rows for the job board, police: they are at work there }.
window.shoot = async ({ sunAt, home, aboard: one, place: key = "earth", over, w, h }) => {
  await foundReady([one.craft]); const canvas = document.getElementById("c"), mark = { lng: over[0], lat: over[1] }, place = await placeToFly({ place: key, bars: barsNow(asFound(key)), towns: await fetch("earth/towns.json").then((answer) => answer.json()), marks: [{ key: "", name: "", ...mark }], home }), { does } = SIZES[one.size], station = { id: "station-1", size: one.size, ...(one.race ? { owner: partyRef("other", one.race) } : {}) };
  if (sunAt) { const a = mark.lng * Math.PI / 180, b = mark.lat * Math.PI / 180, { turn } = hangs(new Vector3(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)), 100); place.sun = new Vector3(0, 0, -1).applyAxisAngle(new Vector3(1, 0, 0), one.at[3] + sunAt[1]).applyAxisAngle(new Vector3(0, 1, 0), -one.at[2] - sunAt[0]).applyAxisAngle(new Vector3(0, 0, 1), one.room === "harbour" ? 0 : one.at[0] / 131).applyMatrix3(one.room === "harbour" ? HALL : streetOut(one.size, false)).applyQuaternion(turn).toArray(); }
  await tileThere(); const it = createAboard({ canvas, size: one.size, look: one.look, does, craft: one.craft ? craftOf(one.craft) : null, beyond: await createBeyond({ place, mark }), folk: (street) => (one.alone ? [] : folkAboard({ ...station, id: `station-1${street < 0 ? "/dock" : ""}` }, DAY, street < 0 ? [] : it.streets[street], Math.max(0, street))), board: one.board || BOARD, police: Boolean(one.police), looks: (row) => (row.race ? lookOfRace(row.race, row, "/") : null), base: "/assets/", keep: true }); it.size(w, h, 1);
  it.into(one.room); await it.filled; if (one.at) Object.assign(it.walker.me, { x: one.at[0], z: one.at[1], turn: one.at[2], up: one.at[3] || 0 }); for (let t = 0; t < (one.seconds || 0.3); t += 0.05) it.step(0.05); await rest(300); it.step(0.01); const told = it.draw(); console.info(JSON.stringify({ ...told, near: it.see()?.what, me: [it.walker.me.x, it.walker.me.z, it.walker.me.turn], folk: it.people.map((one) => [one.name, +one.x.toFixed(1), +one.z.toFixed(1), +one.turn.toFixed(2), Object.keys(one.row).includes("acts")]) })); return canvas.toDataURL("image/jpeg", 0.94);
};
window.ready = true;
