/*! Open Historia — the Hush, as it would look © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A black pyramid that hangs point down over a world (below, along -y): its body is built in hushBody.js. `charge`: how bright its slits are; `drops`: how far its point has sunk away from it, 0 to 1. Its needles go round it.
import { lights, plain } from "../../works/real/kit.js";
import { metal, OVER_WORLD, shadowed, threads } from "./large.js";
import { bases, ended } from "./plates.js";
import { GAP, hushShapes, SLITS } from "./hushBody.js";
import { way } from "../../made/ships/forge.js";

const round = ({ y, k }) => [[-k, y, -k], [k, y, -k], [k, y, k], [-k, y, k]].flatMap((a, n, all) => Array.from({ length: 12 }, (_, m) => ({ a: way.mix(a, all[(n + 1) % 4], m / 12), b: way.mix(a, all[(n + 1) % 4], (m + 1) / 12), wide: 0.034, much: 1, tint: [0.5, 0.76, 1] })));
export const createHush = ({ metres = 0 } = {}) => {
  const { all, own } = bases(metres), charge = { value: 1 }, fine = metres > 0, shadow = shadowed(all, { reach: 1.5, size: fine ? 2048 : 1024, bounce: OVER_WORLD }), shapes = hushShapes(fine), steel = metal(all, shadow, { pale: fine ? 1.85 : 2.4, charge }), [body, point, needles] = ["body", "point", "needles"].map((key) => plain(shapes[key], steel)), on = { value: 1 };
  const slits = threads(all, SLITS.filter(({ low }) => !low).flatMap(round), { on }), under = threads(all, SLITS.filter(({ low }) => low).flatMap(round), { on }), shine = lights({ ...all, much: { get value() { return all.much.value * on.value; } } }, [{ at: [0, GAP, 0], size: 0.5, tint: [0.2, 0.42, 0.8] }]);
  const work = ended(all, own, [body, point, needles, slits, under, shine]), { set, dispose } = work; shadow.watch(work.back, [body, point, needles]); let last = -9;
  work.set = ({ charge: how = 1, drops = 0, ...more }) => { on.value = charge.value = (more.built ?? 1) < 1 ? 0 : 0.55 + 0.45 * how; const { seconds = 0 } = more, turn = seconds * 0.12; point.position.y = under.position.y = -0.16 * drops; needles.rotation.y = turn; if (Math.abs(turn + drops - last) > 0.01) { last = turn + drops; shadow.stir(); } slits.visible = under.visible = shine.visible = on.value > 0.003; set(more); };
  work.dispose = () => { shadow.dispose(); dispose(); }; return work;
};
