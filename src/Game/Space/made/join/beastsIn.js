/*! Open Historia — made worlds in the game: the animals that run, hunt and get curious, round him on foot © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What they are and do is made/beasts/. Here they stand on the game's own ground, in its light and air, and his weapons meet them (arms/fight.js asks `withThem` whom a shot meets). Only on a world that is drawn from a description, so only
// with VITE_MADE_WORLDS=1. They come once their bodies have been grown, beside the game; nothing of them is saved and nothing is told to the AI. They stay out of his towns.
import { SWAMP } from "../../../../runtime/space/age/swampWorld.js";
import { FAR, SKY } from "../../walk/air.js";
import { BODIES } from "../beasts/bodies.js";
import { createBeasts } from "../beasts/beasts.js";
import { createSuit } from "../beasts/suit.js";
import { createVoices } from "../beasts/voices.js";
import { FINE } from "../creatures/body.js";
import { giveLayers } from "../creatures/coat.js";
import { madeOn } from "./which.js";

/** Whether animals of this sort live there. */
export const livesOn = (place, bars) => place === SWAMP && Boolean(madeOn(place, bars));
/** So near to a town of his they don't come, in metres. */ export const TOWN = 8;
// (Below this the Sun is down: as high as it stands, 0 at the edge of the world.)
const NIGHT = -0.05, PUSHED = 3.5;

// Each body is grown once for the whole game, by a worker of its own.
let grows = null;
const beside = () => new Worker(new URL("../beasts/growWorker.js", import.meta.url), { type: "module" });
const asks = (start, what) => new Promise((ok, no) => { const one = start(), ends = (does, got) => { one.terminate(); does(got); }; one.onmessage = ({ data }) => (data.error ? ends(no, new Error(data.error)) : ends(ok, data.made)); one.onerror = (event) => ends(no, new Error(event.message || "growWorker.js")); one.postMessage(what); });
const grown = (start = beside) => (grows ||= Promise.all([asks(start, { layers: true }).then(giveLayers), ...Object.keys(BODIES).map(async (name) => [name, await asks(start, { name, fine: FINE })])]).then(([, ...rows]) => Object.fromEntries(rows), (error) => { grows = null; throw error; }));

/** A skin that is made for the light of made/, in the air of the game. */
export const aired = (coat, all) => {
  const was = coat.onBeforeCompile, key = coat.customProgramCacheKey(); coat.onBeforeCompile = (s, renderer) => {
    was.call(coat, s, renderer); for (const [name, one] of Object.entries(all)) s.uniforms[name] ||= one;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 gameAt;").replace("#include <project_vertex>", "#include <project_vertex>\ngameAt=(modelMatrix*vec4(transformed,1.)).xyz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 gameAt;uniform sampler2D grain;\n${SKY}${FAR}`).replace("#include <opaque_fragment>", "outgoingLight=seenFar(outgoingLight,gameAt,cameraPosition);\n#include <opaque_fragment>");
  }; coat.customProgramCacheKey = () => `${key}-game`;
};

/** `walk`: walk/scene.js's; `walker`; `clear`: what stands in their way; `ground`, `sea`: functions of x and z; `off(x, z)`: how far off his town is; `back()`: { x, z, turn }, where he wakes when his suit gives out; `ready(group)`: madeReady.js joinsReady; `bitten()`, `out()`: told to the page. */
export const createLife = ({ walk, walker, clear, ground, sea, off = () => 1e9, back, ready = null, calm = false, bitten = () => {}, out = () => {}, start = undefined }) => {
  const { all, camera, scene } = walk, { me } = walker, suit = createSuit(), voices = createVoices(), height = (x, z) => ground(x, z), water = typeof sea === "function" ? sea : () => sea ?? -1e9, dark = () => all.toSun.value.y < NIGHT; let beasts = null, gone = false;
  const made = { scene, camera, all: { ...all, sunlit: { value: all.sunTint.value } }, land: { height }, sea: water, solid: () => ({ clear }), shadows() { walk.renderer.shadowMap.needsUpdate = true; }, joins: async (group) => { await ready?.(group); }, fits: (coat) => aired(coat, all) };
  const comes = grown(start).then(async (bodies) => {
    if (gone) return; const mine = createBeasts({ made, start: { x: me.x, z: me.z }, night: dark(), grown: bodies, may: (x, z) => off(x, z) > TOWN, tell: (what, one, where) => voices.say(what, one.kind, where, one.luck) }); mine.group.visible = false; beasts = mine; mine.show(); await mine.ready(); if (gone) return; mine.group.visible = true;
  }).catch((error) => console.warn("[life] the animals didn't come", error));
  const his = (one) => Boolean(beasts?.all.includes(one));
  return {
    comes, suit, get beasts() { return beasts; }, get all() { return beasts?.group.visible ? beasts.all : []; },
    /** Whoever lives there, people.js's, and the animals with them, for arms/fight.js. */
    withThem: (folk) => ({
      get all() { return [...folk.all, ...(beasts?.group.visible ? beasts.all : [])]; }, met: (from, way) => [...folk.met(from, way), ...(beasts?.group.visible ? beasts.meets(from, way, 2000) : [])].sort((a, b) => a.far - b.far),
      hurt: (one, harm, way) => (his(one) ? beasts.hurt(one, harm, me) : folk.hurt(one, harm, way)), hear(where, within) { folk.hear(where, within); beasts?.minds.hear({ x: where.x, z: where.z }, within ? within / 140 : 1); }, step: (...how) => folk.step(...how), clear: () => folk.clear(), dispose: () => folk.dispose(),
    }), his,
    /** One moment. `safe`: nothing hunts him, at a wheel or in a talk. */
    step(dt, safe = false) {
      suit.step(dt); if (!beasts?.group.visible) return; voices.wake(); beasts.minds.hour(dark());
      for (const { harm, from } of beasts.step(dt, { x: me.x, z: me.z, turn: me.turn, speed: Math.hypot(me.vx, me.vz), vx: me.vx, vz: me.vz, safe })) {
        if (!calm) walker.look((Math.random() - 0.5) * 0.10, 0.04); const l = Math.hypot(me.x - from.x, me.z - from.z) || 1; me.vx += ((me.x - from.x) / l) * PUSHED; me.vz += ((me.z - from.z) / l) * PUSHED; bitten(harm);
        if (suit.struck(harm)) { const to = back(); Object.assign(me, { x: to.x, z: to.z, turn: to.turn ?? me.turn, y: ground(to.x, to.z), vx: 0, vz: 0, vy: 0, air: false }); suit.whole(); beasts.minds.calm(); out(); break; }
      }
    },
    /** Before each picture. */ show() { if (beasts?.group.visible) beasts.show(); },
    /** All is counted from another place now (land/scene.js `follow`). */ moved(at, turn) { beasts?.moved(at, turn); },
    dispose() { gone = true; beasts?.dispose(); voices.dispose(); },
  };
};
