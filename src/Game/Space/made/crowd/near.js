/*! Open Historia — made worlds, crowds: whoever is close to him is one of the game's own people © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A light double (figures.js) is good from some metres off. Nearer than that the somebody it was made from stands there instead: the whole model with its own face, hair and clothes, moved by the
// very same rows (moves.js), so that nothing jumps when one takes the place of the other. Only so many of them are made, one after the other while he walks about, and each is used again for
// whoever of that look comes near next.
import { NT as TURNS, SIZE } from "../../../../SceneMaker/js/move/rig.js";
import { fitted } from "../look.js";
import { thinned } from "../thinner.js";
import { clipsFor } from "./moves.js";
import { glowed } from "./figures.js";

const NEAR = 5, LEAVES = 6.5, WANTS = 22, SOFT = 0.35;
/** `folk`: arms/people.js createPeople's; `all`: made/scene.js's, for this world's air and light; `pack`: pack.js's; `most`: how many whole models at once; `kept`: so many looks have theirs made by `ready`, before he walks, and none is made later (making one stops the page); without it they are made as he goes; `rowOf(look)`: what `folk.fill` needs to know of somebody of that look, or null if there is no whole model. */
export const createNear = ({ folk, all, pack, most = 8, kept = 0, rowOf }) => {
  const bodies = [], clips = { her: clipsFor("her"), him: clipsFor("him") }, names = new Map(), other = new Float64Array(SIZE); let making = false, gone = false, thins = [];
  for (const { clips: own } of Object.values(pack.moves)) for (const [name, clip] of Object.entries(own)) names.set(clip, name);
  const leaves = (body) => { if (body.who) { body.who.near = 0; body.who.body = null; body.who = null; } if (body.one) body.one.awaits = true; };
  const poses = (body) => (x) => { const { who } = body; if (!who) return; const own = clips[body.drawn], { view } = body.one; own[names.get(who.clip)].row(x, who.phase - Math.floor(who.phase), view); if (who.mix > 0 && who.clipB) { own[names.get(who.clipB)].row(other, who.phaseB - Math.floor(who.phaseB), view); const k = who.mix * who.mix * (3 - 2 * who.mix); for (let n = 0; n < SIZE; n += 1) x[n] += (other[n] - x[n]) * k; } x[TURNS] += who.look; };
  const make = (which, body) => {
    making = true; const row = { ...rowOf(pack.looks[which]), stays: true, x: 0, z: 0, turn: 0 }; if (body) { leaves(body); folk.leave(body.row); bodies.splice(bodies.indexOf(body), 1); } const it = { which, drawn: pack.looks[which].drawn, row, one: null, who: null, idle: 0 }; row.acts = { step() {}, pose: poses(it) }; bodies.push(it);
    return folk.fill([row], () => {}, { awaits: true }).then(() => { if (gone) return; it.one = row.body; it.one.view.person.root.traverse((mesh) => { mesh.castShadow = false; for (const material of [mesh.material].flat()) { glowed(material); fitted(material, all); } mesh.userData.clear = true; /* (their shadow is the double's: figures.js) */ }); thins.push(thinned(it.one.view.person.root).then((thin) => { it.thin = thin; })); }).finally(() => { making = false; });
  };
  return {
    bodies, /** Makes those who are near where he begins, before he sees them, or with `kept` the looks that are seen most in the streets. `tell`: how far it is, 0 to 1. */
    async ready(list, eye, tell = () => {}) {
      const often = new Map(); for (const { which } of list) often.set(which, (often.get(which) || 0) + 1); const wants = (kept ? [...often].sort((a, b) => b[1] - a[1]).map(([which]) => ({ which })) : nearest(list, eye).slice(0, most)).filter(({ which }) => rowOf(pack.looks[which]));
      const some = kept ? wants.slice(0, kept) : wants; for (const [n, one] of some.entries()) { if (!bodies.some((it) => it.which === one.which)) await make(one.which); tell((n + 1) / some.length); if (gone) return; } await Promise.all(thins); thins = [];
    },
    /** All of them with the triangles for so far off, whoever they stand for: to show the graphics card each kind once. */ thin(far) { for (const body of bodies) body.thin?.(far); },
    /** Before figures.show: who is whom just now. */
    step(dt, list, camera) {
      const eye = camera.position; let want = null, far = WANTS, on = 0; for (const { who } of bodies) if (who) on += 1;
      for (const one of list) { if (one.away || one.gone || one.fade < 1) { if (one.body) leaves(one.body); continue; } const d = Math.hypot(one.x - eye.x, one.y + 1.5 - eye.y, one.z - eye.z); if (one.body) { if (d > LEAVES) leaves(one.body); continue; } if (d < far && !bodies.some((it) => it.which === one.which) && rowOf(pack.looks[one.which])) { want = one; far = d; } if (d > NEAR || (kept && on >= most)) continue; const body = bodies.find((it) => it.which === one.which && it.one && !it.who); if (body) { body.who = one; one.body = body; one.near = 0; body.one.awaits = false; on += 1; } }
      if (want && !kept && !making && !gone) { if (bodies.length < most) make(want.which); else { const free = bodies.filter((it) => it.one && !it.who).sort((a, b) => b.idle - a.idle)[0]; if (free && free.idle > 4) make(want.which, free); } }
      for (const body of bodies) { const { who, one } = body; body.idle = who ? 0 : body.idle + dt; if (!who) continue; who.near = Math.min(1, who.near + dt / SOFT); Object.assign(one, { x: who.x, z: who.z, turn: who.turn }); }
      folk.step(dt, { threat: null, camera, reach: 40 }); for (const { who, one } of bodies) if (who) { one.view.group.position.y = who.y; one.view.group.updateMatrixWorld(true); who.body.thin?.(who.off); }
    },
    dispose() { gone = true; for (const body of bodies) leaves(body); },
  };
};
const nearest = (list, eye) => list.filter((one) => !one.away).map((one) => ({ which: one.which, d: Math.hypot(one.x - eye.x, one.z - eye.z) })).sort((a, b) => a.d - b.d);
