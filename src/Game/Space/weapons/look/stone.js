/*! Open Historia — the Long Stone, as it would look © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A mountain of metal that lies along x, its engines at the left (stoneBody.js). While it is thrown the engines burn.
import * as THREE from "three";
import { lights, plain } from "../../works/real/kit.js";
import { sameDice } from "../../../../runtime/space/age/galaxyShape.js";
import { armour } from "../../made/ships/armour.js";
import { shadowed } from "../../made/ships/ownShade.js";
import { bases, ended } from "./plates.js";
import { crust, lump, plume } from "../../made/strikes/rock.js";
import { AFT, ENGINES, stoneShape } from "./stoneBody.js";

export const createStone = ({ metres = 0 } = {}) => {
  const { all, own } = bases(metres), shadow = shadowed(all, { size: metres ? 2048 : 1024 }), charge = { value: 0 }, fire = { ...all, much: { get value() { return all.much.value * charge.value; } } }, rock = lump(sameDice(91), [1.1, 0.34, 0.33], [0.3, 0.15, 0.06, 0.02], 150, 34); rock.translate(0.28, 0, 0);
  const fires = ENGINES.flatMap(([y, z, k]) => { const wide = (k * 2.6) / 2800, at = [AFT - 0.06, y, z]; return [{ at, way: [-1, 0, 0], long: 1.7, wide: wide * 1.5, from: wide * 0.8, hot: 1.1 }, { at, way: [-1, 0, 0], long: 0.6, wide: wide * 0.5, from: wide * 0.7, hot: 0.9 }]; });
  const mass = plain(rock, crust(all, { shadow, low: [0.06, 0.05, 0.043], high: [0.15, 0.122, 0.1], bare: [0.42, 0.38, 0.34], inner: [0, 0, 0], metal: 1, much: 0.03, by: 2.6 })), parts = [mass, plain(stoneShape(metres > 0), armour(all, { shadow, pale: metres ? 1.15 : 1.7, head: "uniform float charge;", uniforms: { charge }, more: "own += (c + .01) * vec3(.16, .5, 1.2) * charge * smoothstep(-.9, -1.25, o.x) * (.4 + max(0., -m.x));" })), plume(fire, fires, { hue: [0.1, 0.42, 1], heart: [0.7, 1, 1.2], speed: 7 }), lights(fire, [{ at: [AFT - 0.16, 0, 0], size: 0.85, tint: [0.1, 0.36, 0.8] }], { heart: 60, wide: 0.7 })];
  mass.userData.solid = true; const work = ended(all, own, parts, undefined, shadow), { set } = work; work.set = ({ charge: how = 1, ...more }) => { charge.value = (more.built ?? 1) < 1 ? 0 : how; set(more); }; return work;
};
