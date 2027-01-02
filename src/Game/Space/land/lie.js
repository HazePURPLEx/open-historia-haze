/*! Open Historia — how the ground lies round him, and what a ship over a city must keep clear of © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// `roofsOf`: how high whatever stands there is, on squares of 4 metres, from the very shapes that are drawn (walk/city.js). Pure.
import * as THREE from "three";
import { step } from "../ground/land.js";
import { cutsOf, netUnder } from "../open/tiles.js";
import { DOME, DOME_HIGH, plotMiddle } from "../walk/plan.js";

const CELL = 4, keyOf = (i, j) => (i + 8192) * 16384 + j + 8192;
/** A district at a time: `parts` as buildCity gives them. Gives { roof(x, z) }: how high over the paving anything stands there, 0 for nothing. */
export const roofsOf = function* (parts, domes = []) {
  const tops = new Map();
  for (const { shape } of parts) {
    const p = shape.attributes.position.array, index = shape.index.array;
    for (let n = 0; n < index.length; n += 3) {
      const a = index[n] * 3, b = index[n + 1] * 3, c = index[n + 2] * 3, top = Math.max(p[a + 1], p[b + 1], p[c + 1]); if (top < 0.3) continue;
      const i1 = Math.floor(Math.max(p[a], p[b], p[c]) / CELL), j0 = Math.floor(Math.min(p[a + 2], p[b + 2], p[c + 2]) / CELL), j1 = Math.floor(Math.max(p[a + 2], p[b + 2], p[c + 2]) / CELL);
      for (let i = Math.floor(Math.min(p[a], p[b], p[c]) / CELL); i <= i1; i += 1) for (let j = j0; j <= j1; j += 1) { const key = keyOf(i, j); if (!(tops.get(key) >= top)) tops.set(key, top); }
    }
    yield;
  }
  return { roof(x, z) { let top = tops.get(keyOf(Math.floor(x / CELL), Math.floor(z / CELL))) || 0; for (const one of domes) { const off = Math.hypot(x - one.x, z - one.z) / DOME; if (off < 1.04) top = Math.max(top, 2 + DOME_HIGH * Math.sqrt(Math.max(0, 1 - off * off))); } return top; } };
};
/** The middle of each of the city's ports, where ships come down. */
export const padsOf = (city) => city.plots.filter((one) => one.what === "port").map((one) => plotMiddle(one.at));

const SQUARE = 1.5, MOST = 60000, WOODS = 90;
/** The ground of open/height.js as it lies round `site` (way.js siteOn), in its own metres. `town`: open/town.js, `roofs`: roofsOf, `pads`: padsOf; they count only where `site` is the city's own; `houses`: streets/scene.js, those of a real town; `cuts`: how often its finest pieces are cut (open/tiles.js finestOf). `besides(x, z)`: how high something else stands there.
    `ground(x, z)`: how high it is there, bare or paved; `sea(x, z)`: how high the water stands; `wet`; `stands(x, z)`: how high over the ground anything built is; `over(at)`: how high a place is over ground or water;
    `green(x, z)`: how well things grow there, 0 to 1. */
export const lieOn = ({ site, heights, town = null, roofs = null, pads = [], houses = null, besides = null, cuts = cutsOf(site.radius - site.high) }) => {
  const m = new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(site.turn)).elements, { radius, high } = site, ball = radius - high, home = site.home && town, fine = 1.3, spots = new Map(), woods = new Map(), painted = new Uint8Array(4), laid = new Uint8Array(4); let last = high, seen = heights.version;
  // (A measured world whose heights are still coming: what was found by the coarser ones is let go.)
  const fresh = () => { if (heights.version !== seen) { seen = heights.version; spots.clear(); net.forget(); woods.clear(); kinds.clear(); sands.clear(); } };
  const ask = (x, y, z, l, fine_, hue) => heights.at((m[0] * x + m[3] * y + m[6] * z) / l, (m[1] * x + m[4] * y + m[7] * z) / l, (m[2] * x + m[5] * y + m[8] * z) / l, fine_, hue);
  // (Straight up from x, z the world curves away under him, so where he meets the ground depends a little on how high it is.)
  const column = (x, z) => { const off = x * x + z * z; let h = last, it = null; for (let n = 0; n < 4; n += 1) { const l = ball + h; it = ask(x, Math.sqrt(l * l - off), z, l, fine, false); const by = Math.abs(it.high - h) * Math.sqrt(off); h = it.high; if (by < 0.01 * ball) break; } last = h; const y = (v) => Math.sqrt((ball + v) ** 2 - off) - radius; return [y(h), it.water > -1e8 ? y(it.water) : -1e9]; };
  const spot = (i, j) => { fresh(); const key = (i + 32768) * 65536 + j + 32768; let one = spots.get(key); if (!one) { if (spots.size > MOST) spots.clear(); one = column(i * SQUARE, j * SQUARE); spots.set(key, one); } return one; };
  const between = (k) => (x, z) => { const i = Math.floor(x / SQUARE), j = Math.floor(z / SQUARE), s = x / SQUARE - i, t = z / SQUARE - j, a = spot(i, j)[k], b = spot(i + 1, j)[k], c = spot(i, j + 1)[k], d = spot(i + 1, j + 1)[k]; return (a + (b - a) * s) * (1 - t) + (c + (d - c) * s) * t; };
  // (What he walks on and what lies about is set down on the very triangles that are drawn. Between points of its own a narrow gully would be deeper here than in the picture, and his feet in the ground.)
  const net = netUnder((x, y, z, far) => heights.at(x, y, z, far, false), ball, cuts), over_ = (part) => (x, z) => { fresh(); const off = x * x + z * z; let h = last; for (let n = 0; n < 4; n += 1) { const l = ball + h, y = Math.sqrt(l * l - off), then = net.high((m[0] * x + m[3] * y + m[6] * z) / l, (m[1] * x + m[4] * y + m[7] * z) / l, (m[2] * x + m[5] * y + m[8] * z) / l), by = Math.abs(then - h) * Math.sqrt(off); h = then; if (by < 0.01 * ball) break; } last = h; if (part) { const l = ball + h, y = Math.sqrt(l * l - off); h = net.water((m[0] * x + m[3] * y + m[6] * z) / l, (m[1] * x + m[4] * y + m[7] * z) / l, (m[2] * x + m[5] * y + m[8] * z) / l); if (h < -1e8) return -1e9; } return Math.sqrt((ball + h) ** 2 - off) - radius; };
  const bare = heights.columns ? between(0) : over_(0), sea = heights.columns ? between(1) : over_(1);
  // (Over columns he goes from one top to the next, columns.js: a net of points would make a slope of them.)
  const walked = !heights.columns ? bare : (x, z) => { const off = x * x + z * z; let h = last; for (let n = 0; n < 3; n += 1) { const l = ball + h, y = Math.sqrt(l * l - off), on = heights.columns.under((m[0] * x + m[3] * y + m[6] * z) / l, (m[1] * x + m[4] * y + m[7] * z) / l, (m[2] * x + m[5] * y + m[8] * z) / l); if (Math.abs(on - h) * Math.sqrt(off) < 0.01 * ball) { h = on; break; } h = on; } return Math.sqrt((ball + h) ** 2 - off) - radius; };
  const ground = (x, z) => { if (home) { const d = town.beside(x, z); if (d <= 0) return 0; if (d < 4) return walked(x, z) * step(0, 4, d); } return walked(x, z); }, stands = (x, z) => Math.max(home && roofs ? roofs.roof(x, z) : houses ? Math.max(0, houses.top(x, z) - bare(x, z)) : 0, besides ? besides(x, z) : 0);
  const grown = (i, j) => { fresh(); const key = `${i}/${j}`; let much = woods.get(key); if (much === undefined) { if (woods.size > 9000) woods.clear(); const X = i * WOODS, Z = j * WOODS, y = Math.sqrt(radius * radius - X * X - Z * Z), [r, g, b] = ask(X, y, Z, radius, 90, true).hue; much = (heights.lush ? 1 : heights.grows ? heights.grows([r, g, b]) : step(0, 0.05, g - Math.max(r, b) * 1.02)) * (1 - step(0.38, 0.62, Math.min(r, g, b))); woods.set(key, much); } return much; };
  // (Which trees there are, for every 400 metres, on a world that has them by how warm it is there.)
  const kinds = new Map(), woodsBy = (x, z) => { fresh(); const X = Math.round(x / 400) * 400, Z = Math.round(z / 400) * 400, key = `${X}/${Z}`; let it = kinds.get(key); if (!it) { if (kinds.size > 9000) kinds.clear(); const y = Math.sqrt(radius * radius - X * X - Z * Z), q = (k) => (m[k] * X + m[k + 3] * y + m[k + 6] * Z) / radius; it = heights.woods(q(0), q(1), q(2)); kinds.set(key, it); } return it; };
  // (And how far it is a sea of sand, for every 100: no stone lies on a dune.)
  const sands = new Map(), sandy = (x, z) => { const i = Math.round(x / 100), j = Math.round(z / 100), key = `${i}/${j}`; let it = sands.get(key); if (it === undefined) { if (sands.size > 9000) sands.clear(); const X = i * 100, Z = j * 100; it = ask(X, Math.sqrt(radius * radius - X * X - Z * Z), Z, radius, 40, true).patch[0]; sands.set(key, it); } return it; };
  return {
    site, pads: home ? pads : [], ground, sea, stands, wet: (x, z) => !(home && town.beside(x, z) <= 0) && bare(x, z) < sea(x, z) + heights.dry,
    /** The same as `ground`, but nothing is kept of it: for what lies far apart. */ far: (x, z) => column(x, z)[0], tide: (x, z) => column(x, z)[1], /** The colour of the ground there: where all of it is a description's own (made/join/heights.js) that one's, else the world's as it is seen from far off. */ hue: (x, z) => {
      const y = Math.sqrt(radius * radius - x * x - z * z); if (!heights.made?.whole) return ask(x, y, z, radius, 90, true).hue;
      heights.paint((m[0] * x + m[3] * y + m[6] * z) / radius, (m[1] * x + m[4] * y + m[7] * z) / radius, (m[2] * x + m[5] * y + m[8] * z) / radius, 1, ask(x, y, z, radius, fine, false).high, 1, painted, laid, 0); return [0, 1, 2].map((n) => (painted[n] / 255) ** 2);
    },
    /** How much of the hard floor between dunes is free of sand there, 0 to 1 (open/dunes.js). */ floor: (x, z) => 1 - ask(x, Math.sqrt(radius * radius - x * x - z * z), z, radius, fine, false).patch[0],
    /** The two numbers of its own ground there (open/height.js `patch`), into `out`. */ own: (x, z, out) => { const { patch } = ask(x, Math.sqrt(radius * radius - x * x - z * z), z, radius, 12, false); out[0] = patch[0]; out[1] = patch[1]; return out; },
    over: (at) => { if (home && Math.hypot(at.x, at.z) < 1500 && town.beside(at.x, at.z) <= 0) return at.y; const y = at.y + radius, l = Math.hypot(at.x, y, at.z), it = ask(at.x, y, at.z, l, fine, false); return l - ball - Math.max(it.high, it.water); },
    green: (x, z) => { const u = x / WOODS, v = z / WOODS, i = Math.floor(u), j = Math.floor(v), s = u - i, t = v - j; return (grown(i, j) * (1 - s) + grown(i + 1, j) * s) * (1 - t) + (grown(i, j + 1) * (1 - s) + grown(i + 1, j + 1) * s) * t; },
    keepOff: home ? town.beside : houses ? (x, z) => houses.off(x, z) : () => 1e9, /** Which trees stand there (real.js woods); null where that is the same all over the world. */ kinds: heights.woods ? woodsBy : null, sandy: heights.woods ? sandy : null, /** Where its woods have clearings, 0 to 1 (real.js woodedAt). */ wooded: heights.wooded ? (x, z) => { const y = Math.sqrt(radius * radius - x * x - z * z); return heights.wooded((m[0] * x + m[3] * y + m[6] * z) / radius, (m[1] * x + m[4] * y + m[7] * z) / radius, (m[2] * x + m[5] * y + m[8] * z) / radius); } : null,
  };
};
