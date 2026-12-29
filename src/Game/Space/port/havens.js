/*! Open Historia — his space port and his launch site on the Earth together, as one place to fly to and walk in © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Each stands where he put it (open/real.js levels the ground for both) and is built only once he comes near it (land/scene.js). What is asked here goes to the one it is about: the nearest, or both.
import { Vector3 } from "three";
import { portAxes } from "./plan.js";

/** `ports`: where they are, open/real.js; `radius` of the world, in metres; `air`: how thick the air is (walk/scene.js `airy`), which is thicker near one; `make(port)`: builds one, a generator that gives what makePortScene does; `from`: from how far off, `settled`: nearer than that nobody sets down before it stands. */
export const createHavens = ({ ports, radius, air, make, from, settled }) => {
  const all = ports.map((port) => ({ port, up: new Vector3(...portAxes(port).up), work: null, is: null, gone: false })), clear = air?.value.z, off = (one, at) => one.up.angleTo(at) * radius, built = () => all.flatMap(({ is }) => (is ? [is] : [])), next = (at) => all.find((one) => !one.is && !one.gone && off(one, at) < from);
  const nearest = (x, z) => { let best = null, least = Infinity; for (const one of built()) { const { x: a, z: b } = one.group.position, l = Math.hypot(a - x, b - z); if (l < least) { best = one; least = l; } } return best; };
  return {
    /** Works on the one that is wanted at `at`, a place on the globe, for so many ms. Gives whether one has been finished. */
    work(at, ms) { const one = next(at), until = performance.now() + ms; if (!one) return false; one.work ||= make(one.port); while (performance.now() < until) { let now; try { now = one.work.next(); } catch (error) { console.warn("[port]", error); one.gone = true; return false; } if (now.done) { one.is = now.value; return true; } if (now.value === "wait") break; } return false; },
    /** The same all at once, before anything is seen: a generator. */ first: function* (at) { for (let one = next(at); one; one = next(at)) { try { one.is = yield* make(one.port); } catch (error) { console.warn("[port]", error); one.gone = true; } } },
    /** Whether all of them near that place stand. */ stand: (at) => all.every((one) => one.is || one.gone || off(one, at) > settled), get any() { return all.some(({ is }) => is); }, get all() { return built(); }, nearest,
    /** What follows is what a port's scene has (scene.js), of whichever it is about. */
    from(site, base) { for (const one of built()) one.from(site, base); }, off: (x, z) => built().reduce((least, one) => Math.min(least, one.off(x, z)), 1e9), ground: (lie) => built().reduce((its, one) => one.ground(its), lie),
    clear(x, z, r, y, loose) { return nearest(x, z)?.clear(x, z, r, y, loose) || { x, z }; }, floor: (x, z, y) => nearest(x, z)?.floor(x, z, y) ?? -Infinity, over: (x, z, y) => nearest(x, z)?.over(x, z, y) || false,
    step(dt, eye, over, foot) { let any = false; for (const one of built()) any = one.step(dt, eye, over, foot) || any; return any; }, get much() { return built().reduce((most, { much }) => Math.max(most, much), 0); },
    near(x, z, over) { if (!air) return; air.value.z = clear * built().reduce((most, one) => Math.max(most, one.near(Math.hypot(one.off(x, z), over))), 1); }, dispose() { for (const one of built()) one.dispose(); },
  };
};
