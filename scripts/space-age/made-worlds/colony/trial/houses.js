/*! Open Historia — the trial of a colony one walks in: the other eleven buildings, while they are built and after © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. ../kinds.py and ../dwellings.py shaped them, turned.js turns each and gives it its light. A kind is fetched when he picks it for the first time; as many of it can stand as he builds. The glasshouse, which one can go into, has a file of its own (glasshouse.js).
import { EARTHEN } from "../../../../../src/Game/Space/made/street/earthen.js";
import { createStreet } from "../../../../../src/Game/Space/made/street/street.js";
import { placed } from "../plan/boxes.js";
import { under } from "./outlines.js";
import { copied, createShade, loose, readTurns, some, turned } from "./turned.js";

export const KINDS = ["homes", "water", "power", "mine", "works", "lab", "shipyard", "port", "garrison", "park", "air", "small", "round", "tall", "long", "ring"];   // (The last five: quarter.js.)
const WALLS = 3, STEEL = 4, GLASS = 5, GREEN = 6, LEAST = 0.3, LOW = ["port", "shipyard", "park", "garrison"], smooth = (a, b, v) => { const k = Math.min(1, Math.max(0, (v - a) / (b - a))); return k * k * (3 - 2 * k); };

export const createHouses = ({ made, base = "" }) => {
  const { renderer, scene, all } = made, kinds = new Map(), stand = new Map(); let over = false;
  const fetched = async (what) => {
    const folder = `space-age/made/street/colony-${what}/`, inner = createStreet({ folder, renderer, scene, all, base, mirrors: false, kinds: EARTHEN }), [turns] = await Promise.all([readTurns(`${base}${folder}turns.bin`), inner.ready()]); if (over) { inner.dispose(); return null; }
    const pieces = inner.group.children.filter((one) => one.userData.zone !== undefined).flatMap((mesh, n) => (mesh.userData.zone < WALLS ? [] : [{ ...loose(mesh, n), zone: mesh.userData.zone }])); return { turns, pieces, stops: inner.stops, dispose: () => inner.dispose() };
  };
  const put = (one) => {
    const { zones, shade, site: { x, y, z }, part } = one, done = part >= 1, much = { [WALLS]: done ? 1 : smooth(0.02, 0.62, part), [STEEL]: done ? 1 : smooth(0.34, 0.86, part), [GLASS]: done ? 1 : smooth(0.76, 0.93, part) }, green = done ? 1 : smooth(0.84, 1, part);
    for (const [zone, list] of zones) some(list, zone === GREEN ? (green > 0 ? 1 : 0) : much[zone] ?? 1, x, y, z, zone === GREEN ? Math.max(0.02, green) : 1); shade.much(done ? 1 : smooth(0.05, 0.9, part));
  };
  /** One of a kind that is there already, turned and put on its site. */
  const raised = (one) => { const { turns, pieces } = kinds.get(one.what).got, own = pieces.map((piece) => copied(piece)); turned(own, turns, one.site, ({ zone }) => zone === WALLS); one.zones = new Map(); for (const piece of own) { one.zones.set(piece.zone, [...(one.zones.get(piece.zone) || []), piece]); scene.add(piece.mesh); } one.shade = createShade({ turns, scene, all, least: LEAST, under: (x, z) => under(one.what, x, z, LOW.includes(one.what) ? 0.5 : 1.4) }); one.shade.takes(one.site); };
  return {
    /** Fetches a kind, once. */
    wants(what) { if (!KINDS.includes(what)) return null; if (!kinds.has(what)) { const kind = { got: null }; kind.comes = fetched(what).then((got) => { kind.got = got; }, (error) => { kinds.delete(what); console.error(error); }); kinds.set(what, kind); } return kinds.get(what).comes; },
    /** Round what one can't walk through, { x, z, r } in its own frame; null while the kind isn't there. */
    stopsOf(what) { return kinds.get(what)?.got?.stops.filter(({ y = 0 }) => y < 1.6) || null; },
    /** How far the one with this number has come, 0 to 1. False: it isn't there yet and has to be shown in lines. */
    stands(what, site, part) { if (!KINDS.includes(what)) return false; let one = stand.get(site.at); if (!one) { one = { what, site, part: -1 }; stand.set(site.at, one); } if (!one.zones) { this.wants(what); if (!kinds.get(what)?.got) return false; raised(one); } if (one.part !== part) { one.part = part; put(one); } return true; },
    gone(at) { const one = stand.get(at); stand.delete(at); if (!one?.zones) return; for (const { mesh } of [...one.zones.values()].flat()) { scene.remove(mesh); mesh.geometry.dispose(); } one.shade.dispose(); },
    /** Whether anything on the landing places he built carries him there: how high, or null. */
    floor(x, z) { for (const { what, site, part } of stand.values()) if (what === "port" && part > 0.5 && Math.hypot(x - site.x, z - site.z) < 7.9) return site.y + 0.115; return null; },
    dispose() { over = true; for (const at of [...stand.keys()]) this.gone(at); for (const { got } of kinds.values()) got?.dispose(); },
  };
};
export const stopsAt = (site, stops) => stops.map((one) => { const to = placed(site, one.x, one.z); return [to.x, to.z, one.r]; });
