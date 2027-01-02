/*! Open Historia — the trial of a colony one walks in: the glasshouse, before it stands, while it is built and after © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. town.py's house() shaped it, turned.js turns it and gives it its light. Its parts come in the order in which they are made, so building it is showing more of them.
import { EARTHEN } from "../../../../../src/Game/Space/made/street/earthen.js";
import { createStreet } from "../../../../../src/Game/Space/made/street/street.js";
import { placed } from "../plan/boxes.js";
import { HOUSE, level, PARK } from "./ground.js";
import { copied, createShade, loose, readTurns, some, turned } from "./turned.js";

export const FOLDER = "space-age/made/street/colony-house/", SECONDS = 13, WORK = 0.86;
const FOOT = 3, RIBS = 4, GLASS = 5, GREEN = 6, FRAME = 7, HEAD = 8, DOOR = 9, BESIDE = 44;
const smooth = (a, b, v) => { const k = Math.min(1, Math.max(0, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
export const createGlasshouse = ({ made, base = "" }) => {
  const { renderer, scene, all } = made, inner = createStreet({ folder: FOLDER, renderer, scene, all, base, mirrors: false, kinds: EARTHEN }), zones = {}, parked = {}, held = []; let turns = null, shade = null, state = "none", t = 0, site = null, open = 0, rigged = false;
  for (const one of [...inner.group.children]) if (one.isLight) inner.group.remove(one); scene.add(inner.group);
  // --- As far as it has come ---------------------------------------------------------------------------------------------------------------------------
  let legs = [];
  const put = () => {
    const { x, y, z, turn } = site || { x: 0, y: 0, z: 0, turn: 0 }, k = t / SECONDS / WORK, on = state !== "none", done = state === "stands", foot = done ? 1 : smooth(0.12, 0.38, k), ribs = done ? 1 : smooth(0.36, 0.6, k), glass = done ? 1 : smooth(0.56, 0.78, k), green = done ? 1 : smooth(0.74, 0.98, k), door = placed({ x, z, turn }, open * 2.05, 0);
    const part = (zone, much, tall = 1, at = { x, z }) => some(zones[zone] || [], on ? much : 0, at.x, y, at.z, tall); part(FOOT, foot); part(RIBS, ribs); part(GLASS, glass); part(GREEN, green > 0 ? 1 : 0, Math.max(0.02, green)); part(DOOR, green >= 0.99 ? 1 : 0, 1, door);
    // The machine: taken apart where it is kept and put together over the site, along the whole length once for each thing it does, and back again.
    const there = state === "builds" && rigged ? smooth(0, 0.1, k) * (1 - smooth(0.9, 1.01, k)) : 0, on2 = placed({ x, z, turn }, 0, -(HOUSE.long / 2 - 0.4) * Math.cos(Math.max(0, Math.min(1, (k - 0.12) / 0.74)) * Math.PI * 6)), head = placed({ ...on2, turn }, k > 0.12 && k < 0.86 ? Math.sin(k * 90) * (HOUSE.wide / 2 - 0.6) : 0, 0), high = level(on2.x, on2.z), low = level(PARK.x, PARK.z);
    some(zones[FRAME], there, on2.x, high, on2.z); some(zones[HEAD], there > 0.99 ? 1 : 0, head.x, high, head.z); some(parked[FRAME], 1 - there, PARK.x, low, PARK.z); some(parked[HEAD], there > 0.01 ? 0 : 1, PARK.x, low, PARK.z);
    legs = [...(there < 0.9 ? [{ ...PARK, turn: 0 }] : []), ...(there > 0.1 ? [{ ...on2, turn }] : [])].flatMap((at) => [-8.4, 8.4].flatMap((side) => [-1.45, 0, 1.45].map((off) => { const to = placed(at, side, off); return [to.x, to.z, 0.5]; }))); shade.much(!on ? 0 : done ? 1 : 0.35 * foot + 0.65 * glass);
  };
  let stops = [];
  return {
    group: inner.group, get state() { return state; }, get site() { return site; }, get door() { return open; }, /** What stops him at the machine: [x, z, r]. */ get legs() { return legs; }, /** And at the house. */ get stops() { return stops; },
    async ready() {
      [turns] = await Promise.all([readTurns(`${base}${FOLDER}turns.bin`), inner.ready()]); const pieces = inner.group.children.filter((one) => one.userData.zone !== undefined); inner.group.remove(...inner.group.children);
      pieces.forEach((mesh, n) => { const { zone } = mesh.userData; if (zone < 3) return; const machine = zone === FRAME || zone === HEAD; for (const list of machine ? [zones, parked] : [zones]) { const one = copied(loose(mesh, n, machine ? BESIDE : 0)); held.push(one.mesh.geometry); (list[zone] ||= []).push(one); inner.group.add(one.mesh); } }); shade = createShade({ turns, scene, all }); held.push(shade); put();
    },
    /** Begun on a site ({ x, y, z, turn }). `machine`: whether the machine has room to build it. */
    begins(at, machine) { site = at; rigged = machine; state = "builds"; t = 0; open = 0; stops = inner.stops.map((one) => { const to = placed(site, one.x, one.z); return [to.x, to.z, one.r]; }); turned(Object.values(zones).flat(), turns, site, ({ mesh }) => zones[FOOT].some((one) => one.mesh === mesh)); shade.takes(site); put(); },
    gone() { state = "none"; site = null; stops = []; t = 0; put(); },
    /** `him`: { x, z }. `part`: how far it has come, 0 to 1. */
    step(dt, him, part) { if (state === "none") return; if (part < 1 || state === "builds") { t = part * SECONDS * WORK * 1.02; state = part < 1 ? "builds" : "stands"; if (part < 1) open = 0; put(); return; } const to = placed(site, 0, HOUSE.long / 2), near = Math.hypot(him.x - to.x, him.z - to.z) < 2.8, was = open; open = Math.min(1, Math.max(0, open + (near ? dt : -dt) * 1.9)); if (open !== was) put(); },
    dispose() { for (const one of held) one.dispose(); inner.dispose(); },
  };
};
