/*! Open Historia — made worlds: opens the trial street of the Ordin © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// createMade (scene.js) as it is, with the shapes of this people handed to it, and into the same scene what the engine has no word for yet: wet black ground that mirrors, rain that stops at roofs, the tree of light, soldiers in step.
import { createMade } from "../scene.js";
import say, { SUITS } from "./ordinSay.js";
import { ordinShapes } from "./ordinKit.js";
import { loadSoldiers } from "./ordinSoldiers.js";
import { createGlass } from "./ordinGlass.js";
import { createTree } from "./ordinTree.js";
import { createRain, createWet } from "./ordinWet.js";

/** Takes what createMade takes, without `say`, and gives what it gives. `soldiers: false`: nobody is there. */
export const openOrdin = ({ base = "/", soldiers = true, ...more }) => {
  const made = createMade({ ...more, base, say, shapes: ordinShapes() }), { scene, all, camera } = made, parts = [createWet(all), createRain(all), createTree(all), createGlass(all)]; for (const one of parts) scene.add(...(one.meshes || [one.mesh])); let troop = null, gone = false;
  const coming = soldiers ? loadSoldiers({ made, base, still: [...SUITS.map(([x, z]) => [x, 0.64, z, -Math.PI / 2]), [4.35, 0, -12.4, Math.PI / 2]] }).then((one) => { if (gone) one.dispose(); else troop = one; }, (error) => console.warn("[ordin] the soldiers didn't come", error)) : null, { render, ready, dispose } = made;
  made.ready = async (...how) => { await coming; await ready(...how); }; made.render = () => { troop?.look(camera, all.seconds.value); return render(); }; made.dispose = () => { gone = true; troop?.dispose(); for (const one of parts) one.dispose(); dispose(); }; Object.defineProperty(made, "troop", { get: () => troop }); return made;
};
