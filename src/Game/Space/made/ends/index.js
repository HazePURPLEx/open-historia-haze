/*! Open Historia — made worlds: a world that hangs in the sky and can be destroyed from the ground © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The world is taken out of the picture of the sky (heavens.js) and stands there as itself, so that it can end. How it ends is a part of its own, one small file for each way (ENDS); everything else here is the same for all of them: the shot, the light on the land, what the land feels of it, the stars that fall.
// Nothing here says what it means that a world is gone: that is told once, by `ended`, and kept by runtime/space/age/ends.js.
import { DataTexture, Group, LinearFilter, RepeatWrapping, Vector3 } from "three";
import { skinOf } from "../../globes.js";
import { dir } from "../look.js";
import { createBreaks, LOOK as BREAKS } from "./breaks.js";
import { createSky, hung } from "./onSky.js";
import { createBolt, createFalls } from "./shot.js";

export const ENDS = Object.freeze({ breaks: { make: createBreaks, look: BREAKS } });
// How far off it is drawn, in metres: behind all land, before the end of what the lens sees. And how near to the middle of what he sees it must be to be named, in radians beyond its rim.
const FAR = 11500, NAMED = 0.16, DEG = Math.PI / 180;

/** A sky without the body that is drawn here. `body`: one of `say.sky.heavens.bodies`. */
export const withoutBody = (say, body) => ({ ...say, sky: { ...say.sky, heavens: { ...say.sky.heavens, bodies: say.sky.heavens.bodies.filter((one) => one !== body) } } });
// What its pieces are cut from: its own skin, and heights read off how light that is.
const picturesOf = (body) => {
  const w = 1024, h = 512, skin = skinOf(body.skin, { w, h }), tint = body.tint || [1, 1, 1], colour = new Uint8Array(w * h * 4), high = new Uint8Array(w * h * 4);
  for (let n = 0; n < w * h; n += 1) { let sum = 0; for (let c = 0; c < 3; c += 1) { colour[n * 4 + c] = Math.min(255, skin.data[n * 3 + c] * tint[c]); sum += skin.data[n * 3 + c]; } colour[n * 4 + 3] = high[n * 4 + 3] = 255; const up = Math.round(960 + sum * 1.1); high[n * 4] = up >> 4; high[n * 4 + 1] = (up & 15) * 17; }
  const of = (data, wide, tall) => { const t = new DataTexture(data, wide, tall); t.wrapS = RepeatWrapping; t.minFilter = t.magFilter = LinearFilter; t.needsUpdate = true; return t; }; return { heights: of(high, w, h), clouds: of(new Uint8Array(32), 4, 2), skin: of(colour, w, h) };
};

/** `made`: scene.js's, built from `withoutBody`; `body`: the one that was taken out; `world`: { name, far: how far off it is, in words }; `end`: one of ENDS; `gone`: it was destroyed before. `ended()`: it is no more, told once, in the moment it goes. `feels({ shake, flash })`: for his hands and eyes. */
export const createSkyWorld = ({ made, body, world, end = "breaks", gone = false, calm = false, ended = () => {}, sounds = null }) => {
  const { all, camera } = made, { make, look } = ENDS[end], way = dir(body.from), r = FAR * Math.sin(body.wide * DEG), pictures = picturesOf(body), { airless, space, through } = made.say.sky, sky = createSky(all, camera, airless ? 1 : space || through ? Math.max(space || 0, through || 0.35) : 0.35);
  const at = made.say.sky.heavens.sun, sun = at ? dir(at) : all.toSun.value, ending = make({ r, from: way.clone().negate().toArray(), pictures, calm }), bolt = createBolt(), falls = createFalls({ calm }), group = new Group(), root = new Group(), eye = new Vector3(), to = new Vector3(), ahead = new Vector3(); let hit = gone, over = gone, seconds = 0, due = false;
  // (All of it after the sky and before its clouds, in the order it has among itself.)
  ending.group.traverse((one) => { if (one.isMesh) one.renderOrder = 5.5 + one.renderOrder * 0.01; }); for (const one of [...bolt.meshes, falls.mesh]) one.renderOrder = 5.8; group.add(ending.group); root.add(group, ...bolt.meshes, falls.mesh); root.userData.dry = true; root.userData.unshot = true; made.scene.add(root); hung(ending.group, all, sky, { gain: look.gain }); for (const one of [...bolt.meshes, falls.mesh]) hung(one, all, { uniforms: { ...sky.uniforms, hg_through: { value: 1 } } }); if (gone) ending.after();
  const api = {
    root, way, ending, get gone() { return over; }, /** It was shot at, and it is on its way to being gone. */ get hit() { return hit; },
    /** Everything that is ever drawn of it is made ready for the graphics card, and drawn once with `render`, so that nothing stops the picture when it goes. */
    async ready(render) { const was = []; root.traverse((one) => { was.push([one, one.visible, one.frustumCulled]); one.visible = true; one.frustumCulled = false; }); await made.joins(root); render(); for (const [one, seen, culled] of was) { one.visible = seen; one.frustumCulled = culled; } },
    /** A shot goes up: true when it will hit this world. */
    shoot({ from, way: goes, tip }) { to.set(...goes); const aims = to.dot(way) > Math.cos(Math.asin(r / FAR)) && !hit && !due; due ||= aims; bolt.goes(ahead.set(...tip), to.multiplyScalar(FAR - (aims ? r : 0)).add(eye.set(...from))); return aims; },
    /** What he has before him in the sky, for the display: { name, more, x, y, z } while it is near the middle of what he sees. */
    sees() { if (over || camera.getWorldDirection(ahead).dot(way) < Math.cos(body.wide * DEG + NAMED)) return null; ahead.copy(camera.position).addScaledVector(way, FAR); ahead.y += r * 1.14; return { name: world.name, more: world.far, x: ahead.x, y: ahead.y, z: ahead.z, on: camera.getWorldDirection(eye).dot(way) > Math.cos(body.wide * DEG) }; },
    /** Once a picture, when his eye is where it is. */
    show(dt) {
      seconds += dt; camera.updateMatrixWorld(); sky.back(); eye.copy(camera.position); group.position.copy(eye).addScaledVector(way, FAR); if (bolt.step(dt, eye) && due) { due = false; hit = true; ending.begin(); }
      const told = ending.set({ eye: ahead.copy(way).multiplyScalar(-FAR), sun, dt, seconds }); if (hit && !over && told.bursts) { over = true; if (look.falls) falls.begins(); sounds?.world(); ended(); } falls.step(dt, eye, way); made.flares(way, hit ? told.light * (calm ? 0.1 : 0.2) : 0, told.colour); return told;
    },
    /** It is there again, whole (Undo), or it was destroyed while nobody looked. */
    is(now) { if (now === over) return; over = hit = now; due = false; falls.stops(); if (now) ending.after(); else ending.whole(); },
    dispose() { root.removeFromParent(); ending.dispose(); bolt.dispose(); falls.dispose(); },
  }; return api;
};
