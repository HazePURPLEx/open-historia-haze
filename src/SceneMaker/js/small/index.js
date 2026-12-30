// THE SMALL SCENES: little moving pictures of the two of them, close and quiet, for the side of the game's scene screen.
//   const small = await openSmall(canvas, { base, people: { him: { shape, look }, her: … }, hand }) ; await small.show("above-him") ; small.dispose()
import * as THREE from "three"; import { createStage } from "../stage/stage.js"; import { roomHere } from "../stage/away.js"; import { createCovers } from "../stage/covers.js"; import { loadPeople } from "../people/people.js"; import { headed } from "../people/newcomer.js"; import { createCrew, firstTwo } from "../crew.js"; import { createMover } from "../move/move.js"; import { blankPose } from "../move/pose.js";
import { mendAll } from "../parts/parts.js"; import { ABED, WHO, alive, quiet } from "./kit.js"; import { BED } from "../stage/bed-covers.js"; import { LYING } from "./lying.js"; import { MOODS } from "./moods.js"; import { SITTING } from "./sitting.js";
// How long the most that is waited for till a room, and those in it, can be drawn (ms).
const READY = 20000, pause = () => new Promise((on) => setTimeout(on, 0));
export const SMALL = [...LYING, ...SITTING, ...MOODS];
export const openSmall = async (canvas, { base = "assets/", people: first = {}, quality = "auto", still = false, hand = false } = {}) => {
  const stage = await createStage(canvas, { base, quality }), cast = await loadPeople({ base }), crew = createCrew({ cast, stage, first: await firstTwo(cast) }); crew.turn("1"); const c = crew.get("1"), bright = stage.renderer.toneMappingExposure;
  stage.every = 1000 / 30; const map = await new Promise((y) => new THREE.TextureLoader().load(`${base}cloth-n.webp`, y, undefined, () => y(null))); if (map) { map.wrapS = map.wrapT = THREE.RepeatWrapping; map.anisotropy = 8; }
  const those = (l) => Object.fromEntries(WHO.map((w) => [w, headed(w, l?.[w], l?.[w]?.npc || l?.[w]?.name)])); let people = those(first), covers = null, scene = null, move = null, t = 0, last = 0, raf = 0, gone = false, turn = 0, getting = false;
  const shapes = {};
  const near = () => { for (const w of WHO) c.people[w].root.updateMatrixWorld(true); }, step = (dt, drawn = true) => { if (!scene) return; t += dt; if (scene.empty) for (const w of WHO) c.people[w].root.visible = false; if (!scene.empty) { move(t); crew.loose(dt, true); near(); covers?.update(dt); } scene.tick?.({ stage, scene: stage.scene, t, dt, THREE, people: c.people }); if (drawn) { stage.setLively(true); stage.render(dt); } };
  const tick = (ms) => { raf = 0; if (gone) return; raf = requestAnimationFrame(tick); if (document.hidden || getting) { last = 0; return; } const dt = last ? Math.min(.05, (ms - last) / 1000) : 1 / 60; if (last && ms - last < 30) return; last = ms; step(dt); };   // (thirty a second is enough for something this small)
  const api = {
    list: SMALL, stage, crew: c, step, get t() { return t; }, get covers() { return covers; }, get key() { return scene?.key || ""; },
    // Somebody else, or somebody changed: seen from the next scene that is shown.
    people(next) { people = those(next); },
    // How high the head of each of them is now, him first (where the neck meets it): for a picture that has to keep both in it, whatever their heights.
    heads: () => WHO.map((w) => { const e = c.people[w].bones?.head?.matrixWorld.elements; return e ? e[13] : NaN; }),
    // Nothing is drawn from here until all of it is ready: dressed at once, or its programs made in the middle of a picture, it would hold everything up.
    async show(key) {
      const next = SMALL.find((s) => s.key === key); if (!next || gone) return false; const mine = ++turn, over = () => mine !== turn || gone; getting = true; try {
      scene?.end?.({ stage, scene: stage.scene, THREE }); await stage.goTo(roomHere(next.place || "bedroom"), READY); if (over()) return false; stage.renderer.toneMappingExposure = bright * (next.light ?? .8);
      if (!next.empty) { await Promise.all(WHO.map((w) => { const look = people[w]?.look || {}, wear = next.wear?.[w] || (next.covers ? ABED[w] : null); const shape = JSON.stringify(people[w]?.shape || {}), other = shape !== shapes[w]; shapes[w] = shape; c.people[w].root.visible = false; return c.people[w].setLook(wear ? { ...look, wear: { ...look.wear, ...wear } } : look, false, true, other ? JSON.parse(shape) : null); })); if (over()) return false; for (const w of WHO) { await c.extras[w].set(mendAll(people[w]?.look?.extras)); if (over()) return false; c.pieces.set(w, people[w]?.look?.pieces); } const p = blankPose(); p.both = { x: 0, z: 0, yaw: 0 }; next.pose(p, { WHO }); c.mover.stop?.(); c.mover.pose(p); await pause(); if (over()) return false; }
      if (scene !== next) scene?.forget?.(c.people); scene = next; t = 0; for (const w of WHO) c.people[w].root.visible = !next.empty; covers?.dispose(); covers = null; if (!next.empty) { move = alive(c.people, next.move || quiet()); move(0); near(); if (next.covers) { covers = createCovers({ people: [c.people.him, c.people.her], bed: BED, normalMap: map, over: .045, ...next.covers }); stage.scene.add(covers.mesh); covers.settle(next.covers.times || 200); } }
      next.start?.({ stage, scene: stage.scene, THREE, people: c.people }); stage.lookAt(...next.view); stage.snap(); await pause(); if (over()) return false; step(1 / 60, false); await stage.readied(READY); if (over()) return false; last = 0; step(0); return true;
      } finally { if (mine === turn) getting = false; }
    },
    dispose() { gone = true; cancelAnimationFrame(raf); scene?.forget?.(c.people); scene = move = null; covers?.dispose(); crew.dispose(); cast.dispose(); stage.dispose(); },
  };
  // The first go at a move is the slow one: got over with now, a little at a time, as in the player. By a mover of its own, as the hands are laid from where they last lay.
  const trial = createMover({ ground: stage.ground, places: () => stage.places }); for (const w of WHO) trial.attach(w, c.people[w]);
  await new Promise((yes) => { const on = () => { if (gone || trial.warm(4) !== false) yes(); else setTimeout(on, 0); }; on(); }); trial.dispose();
  if (!hand && !still) raf = requestAnimationFrame(tick); return api;
};
