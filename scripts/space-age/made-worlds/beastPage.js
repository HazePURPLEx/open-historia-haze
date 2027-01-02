/*! Open Historia — the test page for animals of made worlds © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. beasts.mjs opens it: portraits of one animal, and moments of a walk among them.
import { createMade } from "../../../src/Game/Space/made/scene.js";
import { createBeasts } from "../../../src/Game/Space/made/beasts/beasts.js";
import { fromCreature, lifeOf } from "../../../src/Game/Space/made/beasts/life.js";
import { createHomes } from "../../../src/Game/Space/made/beasts/homes.js";
import { kindOf } from "../../../src/Game/Space/made/creatures/kinds.js";
import { kitOf } from "../../../src/Game/Space/made/special/index.js";
import { withOver } from "../../../src/Game/Space/made/special/overhead.js";

const canvas = document.getElementById("c"); let it = null, beasts = null, say = null, clock = 0, s = 11; const dice = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
// (`lives`: { world, seed, plans: [..] }: creatures of made/creatures/ instead of the swamp's own three.)
window.open_ = async (given, { w, h, hour, lives = null }) => { say = given; it = withOver(createMade({ canvas, say, hour, shapes: kitOf(), worker: () => new Worker("/landWorker.js", { type: "module" }) }), say); it.size(w, h, 1); it.graphics("high"); const { x, z } = say.start; it.camera.position.set(x, it.land.height(x, z) + 1.7, z); it.follow(x, z, true); await it.ready(); window.heard = []; const life = lives ? lifeOf({ place: say.place, kinds: Object.fromEntries(lives.plans.map((plan) => [plan, fromCreature(kindOf(lives.world, lives.seed, plan))])) }) : null; beasts = createBeasts({ ...(life ? { life, homes: createHomes({ shares: life.shares }) } : {}), made: it, start: say.start, night: hour === "night", dice, tell: (what, one) => window.heard.push(`${clock.toFixed(1)} ${what} ${one.kind}`) }); window.it = it; window.beasts = beasts; return beasts.all.map((one) => `${one.kind} ${Math.round(Math.hypot(one.x - x, one.z - z))} m`); };
/** Time goes on by so many seconds. `him`: { x, z, vx, vz } or null. */
window.goes = (seconds, him = null) => { let harm = 0; for (let t = 0; t < seconds; t += 1 / 60) { clock += 1 / 60; if (him) { him.x += (him.vx || 0) / 60; him.z += (him.vz || 0) / 60; } beasts.show(); for (const one of beasts.step(1 / 60, him ? { speed: Math.hypot(him.vx || 0, him.vz || 0), vx: 0, vz: 0, turn: 0, ...him } : null)) harm += one.harm; } return { harm, him }; };
window.looks = async (from, to) => { const { camera } = it; camera.position.set(...from); camera.lookAt(...to); camera.updateMatrixWorld(); it.follow(from[0], from[2], true); it.all.seconds.value = 60 + clock; await it.settled(); for (let n = 0; n < 2; n += 1) { beasts.step(1e-4, null); beasts.show(); } it.render(); const told = it.render(); it.renderer.getContext().finish(); return { told, url: canvas.toDataURL("image/jpeg", 0.93) }; };
/** One of a kind seen from so far, `way` round it (0: from ahead), `up`: how high the eye is. */
window.portrait = async (kind, n, { far, way = 0.9, up = 1.6, at = 0 }) => { const one = beasts.all.filter((each) => each.kind === kind)[n], st = beasts.stanceOf(one), a = one.turn + way, x = one.x + Math.sin(a) * far, z = one.z - Math.cos(a) * far, got = await window.looks([x, Math.max(it.land.height(x, z), it.sea) + up, z], [one.x, st.y + at, one.z]); return { ...got, does: one.does, light: one.light, deep: beasts.minds.deep(one.x, one.z) }; };
window.ready = true;
