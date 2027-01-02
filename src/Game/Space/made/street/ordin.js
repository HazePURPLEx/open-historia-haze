/*! Open Historia — made worlds: opens the trial street of the Ordin © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// createMade (scene.js) as it is, with the shapes of this people handed to it, and into the same scene what the engine has no word for yet: wet black ground that mirrors, rain that stops at roofs, the tree of light, soldiers in step, Hosts and Keepers.
import { createMade } from "../scene.js";
import { ARMOURY } from "./ordinPlan.js";
import { surfaced } from "./ordinSkin.js";
import say, { SUITS } from "./ordinSay.js";
import { ordinShapes } from "./ordinKit.js";
import { loadFolk } from "./ordinFolk.js";
import { loadSoldiers } from "./ordinSoldiers.js";
import { createGlass } from "./ordinGlass.js";
import { createTree } from "./ordinTree.js";
import { loadCorner, SURFACES } from "./ordinCorner.js";
import { createReal } from "./real.js";
import { createRain, createWet } from "./ordinWet.js";

/** Takes what createMade takes, without `say`, and gives what it gives. `folk: false`: nobody is there. */
export const openOrdin = ({ base = "/", folk = true, ...more }) => {
  const made = createMade({ ...more, base, say, shapes: ordinShapes() }), { scene, all, camera } = made, heaps = ({ child }) => { if (child.name === "heap") surfaced(child.material); };
  for (const child of scene.children) heaps({ child }); scene.addEventListener("childadded", heaps); const real = createReal({ base, names: SURFACES }), parts = [createWet(all, real), createRain(all), createTree(all), createGlass(all)]; for (const one of parts) scene.add(...(one.meshes || [one.mesh]));
  // (In the window, and one at the counter.)
  const still = [...SUITS.map(([x, z, up]) => [x, ARMOURY.low + up, z, -Math.PI / 2]), [2.98, 0, -11.9, Math.PI / 2, "gives"]], here = []; let gone = false, corner = null, stale = true;
  made.plain = made.render; const shown = loadCorner({ made, base, real, folk }).then((who) => { if (gone) who.dispose(); else { corner = who; here.push(who); } return who; });
  const coming = Promise.all(folk ? [shown.then(({ seen }) => loadSoldiers({ made, base, still, seen })), loadFolk({ made, base })].map((one) => one.then((who) => { if (gone) who.dispose(); else here.push(who); }, (error) => console.warn("[ordin] somebody didn't come", error))) : []), { render, ready, graphics, dispose } = made;
  made.ready = async (...how) => { await Promise.all([coming, shown]); await ready(...how); if (stale && corner) { stale = false; for (const who of here) who.look(camera, all.seconds.value); for (const who of here) who.hide?.(true); await corner.take(); for (const who of here) who.hide?.(false); } }; made.graphics = (...how) => { stale = true; return graphics(...how); }; made.render = () => { for (const who of here) who.look(camera, all.seconds.value); return render(); }; made.dispose = () => { gone = true; for (const one of [...here, ...parts, real]) one.dispose(); dispose(); }; Object.defineProperty(made, "folk", { get: () => here.reduce((sum, { count }) => sum + count, 0) }); return made;
};
