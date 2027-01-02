/*! Open Historia — made worlds, crowds: whoever is close to him is one of the game's own people © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A light double (figures.js) is good from some metres off. Nearer than that the somebody it was made from stands there instead: the whole model with its own face, hair and clothes, moved by the
// very same rows (moves.js), so that nothing jumps when one takes the place of the other. Only so many of them are made, one after the other while he walks about, and each is used again for
// whoever of that look comes near next.
import { NN as NODS, NT as TURNS, SIZE } from "../../../../SceneMaker/js/move/rig.js";
import { fitted } from "../look.js";
import { thinned } from "../thinner.js";
import { clipsFor } from "./moves.js";
import { glowed } from "./figures.js";

const NEAR = 5, LEAVES = 6.5, LIES = 2.2, LAID = 2, WANTS = 22, SOFT = 0.35;
/** `folk`: arms/people.js createPeople's; `all`: made/scene.js's, for this world's air and light; `pack`: pack.js's; `most`: how many whole models at once; `kept`: so many looks have theirs made by `ready`, before he walks, and none is made later (making one stops the page); without it they are made as he goes; `same`: how many of each of those looks; `rowOf(look)`: what `folk.fill` needs to know of somebody of that look, or null if there is no whole model. */
export const createNear = ({ folk, all, pack, most = 8, kept = 0, same = 1, rowOf }) => {
  const bodies = [], clips = { her: clipsFor("her"), him: clipsFor("him") }, names = new Map(), other = new Float64Array(SIZE); let making = false, gone = false, thins = [];
  for (const { clips: own } of Object.values(pack.moves)) for (const [name, clip] of Object.entries(own)) names.set(clip, name);
  const leaves = (body) => { if (body.who) { body.who.near = 0; body.who.body = null; body.who = null; } if (body.one) body.one.awaits = true; };
  const poses = (body) => (x) => { const { who } = body; if (!who) return; const own = clips[body.drawn], { view } = body.one; own[names.get(who.clip)].row(x, who.phase - Math.floor(who.phase), view); if (who.mix > 0 && who.clipB) { own[names.get(who.clipB)].row(other, who.phaseB - Math.floor(who.phaseB), view); const k = who.mix * who.mix * (3 - 2 * who.mix); for (let n = 0; n < SIZE; n += 1) x[n] += (other[n] - x[n]) * k; } x[TURNS] -= who.look; /* (`look` grows to their right, the rig's turn to their left) */ x[NODS] -= body.up * 0.6; };
  /** Their faces: the eyes go before the head and all the way to him, up to him from a seat; a smile comes and goes softly; the mouth moves while they say something, and now and then they blink, each in their own time. */
  const looks = (body, dt, now, eye) => {
    const { who, face, one } = body, at = who.seesTo > now, k = 1 - Math.exp(-dt * 9), slow = 1 - Math.exp(-dt * 3.5), high = who.y + (who.spot?.sits && who.state === "does" ? 1.18 : 1.6) * who.tall, up = at && who.seesHim > now ? Math.max(-0.5, Math.min(0.6, Math.atan2(eye.y - high, Math.max(0.5, Math.hypot(eye.x - who.x, eye.z - who.z))))) : 0; body.up += (up - body.up) * (1 - Math.exp(-dt * 4.5)); if (now > body.blinks + 0.13) body.blinks = now + 2 + ((who.n * 0.618034 + now * 0.754878) % 1) * 3.5; const shut = now > body.blinks ? 1 : 0;
    const want = { lookX: at ? Math.max(-1, Math.min(1, -(who.sees - who.look) * 2)) : 0, lookY: Math.max(-1, Math.min(1, (up - body.up * 0.6) * 2.6)), smile: who.smiles > now ? 0.7 : 0.08, open: who.talks > now ? 0.14 + 0.14 * Math.sin(now * 17 + who.n) : 0, blinkL: shut, blinkR: shut }; let other_ = false;
    for (const key of Object.keys(want)) { const was = face[key], to = was + (want[key] - was) * (key === "smile" ? slow : key.startsWith("blink") ? 1 : k), next = Math.abs(to - want[key]) < 0.004 ? want[key] : to; if (next !== was) { face[key] = next; other_ = true; } } if (other_) one.view.person.setFace(face);
  };
  const make = (which, body) => {
    making = true; const row = { ...rowOf(pack.looks[which]), stays: true, x: 0, z: 0, turn: 0 }; if (body) { leaves(body); folk.leave(body.row); bodies.splice(bodies.indexOf(body), 1); } const it = { which, drawn: pack.looks[which].drawn, row, one: null, who: null, idle: 0, up: 0, blinks: 0, face: { lookX: 0, lookY: 0, smile: 0.08, open: 0, blinkL: 0, blinkR: 0 } }; row.acts = { step() {}, pose: poses(it) }; bodies.push(it);
    /* (At once, before anything else is asked of the graphics card: it would be made for them as they are without this world's light.) */ return folk.fill([row], () => { it.one = row.body; }, { awaits: true, wears: (person) => person.root.traverse((mesh) => { mesh.castShadow = false; for (const material of [mesh.material].flat()) { glowed(material); fitted(material, all); } mesh.userData.clear = true; /* (their shadow is the double's: figures.js) */ }) }).then(() => { if (gone || !it.one) return; thins.push(thinned(it.one.view.person.root).then((thin) => { it.thin = thin; })); }).finally(() => { making = false; });
  };
  return {
    bodies, /** Makes those who are near where he begins, before he sees them, or with `kept` the first so many looks, all at once. `tell`: how far it is, 0 to 1. */
    async ready(list, eye, tell = () => {}) {
      const all = pack.looks.map((_, which) => ({ which })).filter(({ which }) => rowOf(pack.looks[which])), some = kept ? all.slice(0, kept) : nearest(list, eye).filter(({ which }) => rowOf(pack.looks[which])).slice(0, most); let n = 0;
      const one = async ({ which }) => { for (let k = bodies.filter((it) => it.which === which).length; k < same; k += 1) await make(which); n += 1; tell(n / some.length); }; if (kept) await Promise.all(some.map(one)); else for (const each of some) await one(each); await Promise.all(thins); thins = [];
    },
    /** All of them with the triangles for so far off, whoever they stand for: to show the graphics card each kind once. */ thin(far) { for (const body of bodies) body.thin?.(far); },
    /** Before figures.show: who is whom just now. `now`: the crowd's own clock (mind.js `seconds`). */
    step(dt, list, camera, now = 0) {
      const eye = camera.position; let want = null, far = WANTS, on = 0; const laid = bodies.some(({ who }) => who?.state === "down"); for (const { who } of bodies) if (who) on += 1;
      for (const one of list) { if (one.away || one.gone || one.fade < 1 || one.plain /* (stays its light double: a found model can only stand) */) { if (one.body) leaves(one.body); continue; } const d = Math.hypot(one.x - eye.x, one.y + 1.5 - eye.y, one.z - eye.z); /* (Whoever lies there is one right before his feet at most: a whole model costs a tenth of the city, and beside a shooting there would be four.) */ const lies = one.state === "down"; if (one.body) { if (d > LEAVES || (lies && d > LIES && now - one.falls.at > LAID)) leaves(one.body); continue; } if (lies && (d > LIES || laid)) continue; if (d < far && !bodies.some((it) => it.which === one.which) && rowOf(pack.looks[one.which])) { want = one; far = d; } if (d > NEAR || (kept && on >= most)) continue; const body = bodies.find((it) => it.which === one.which && it.one && !it.who); if (body) { body.who = one; one.body = body; one.near = 0; body.one.awaits = false; on += 1; } }
      if (want && !kept && !making && !gone) { if (bodies.length < most) make(want.which); else { const free = bodies.filter((it) => it.one && !it.who).sort((a, b) => b.idle - a.idle)[0]; if (free && free.idle > 4) make(want.which, free); } }
      for (const body of bodies) { const { who, one } = body; body.idle = who ? 0 : body.idle + dt; if (!who) continue; who.near = Math.min(1, who.near + dt / SOFT); Object.assign(one, { x: who.x, z: who.z, turn: who.turn }); looks(body, dt, now, eye); }
      folk.step(dt, { threat: null, camera, reach: 40 }); for (const { who, one } of bodies) if (who) { one.view.group.position.y = who.y; one.view.group.updateMatrixWorld(true); who.body.thin?.(who.off); }
    },
    dispose() { gone = true; for (const body of bodies) leaves(body); folk.dispose?.(); },
  };
};
const nearest = (list, eye) => list.filter((one) => !one.away).map((one) => ({ which: one.which, d: Math.hypot(one.x - eye.x, one.z - eye.z) })).sort((a, b) => a.d - b.d);
