/*! Open Historia — made worlds, boarding: the bodies of those who fight aboard © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// wits.js says where somebody is and what they do; here stands the game's own person for each of them, with a weapon in their hands.
import { Matrix4, Vector3 } from "three";
import { newcomer } from "../../../../SceneMaker/js/people/newcomer.js";
import { createArm } from "../../arms/models.js";
import { fitted } from "../look.js";
import { createPose, holdsIn } from "./poses.js";

const numbers = (name) => { let a = [...name].reduce((sum, one) => (Math.imul(sum, 31) + one.charCodeAt(0)) | 0, 77); return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
/** What a crew wears, by the look of it: "rough" (leather, wool, what one could get) or "service" (one navy shirt for all). A face and hair go with the name. */
export const dressedAs = ({ name, drawn, age, dress, lead }) => {
  const made = newcomer(drawn, name, { age }), go = numbers(name), one = (rows) => rows[Math.floor(go() * rows.length)], him = drawn === "him"; const wear = { onepiece: "none", earrings: "none", necklace: "none", watch: "none", glasses: "none" }, colours = {};
  if (dress === "service") { Object.assign(wear, { top: "turtleneck", bottom: "trousers", over: lead ? (him ? "bomber" : "leather") : "none", shoes: "boots", belt: him ? "leather" : "wide", gloves: "leather", scarf: "none", hat: "none" }); Object.assign(colours, { top: "navy", bottom: "charcoal", over: "navy", shoes: "black", belt: "black", gloves: "black" }); }
  else { Object.assign(wear, { top: one(["tee", "vest", "turtleneck", "shirt"]), bottom: one(["jeans", "trousers"]), over: lead ? "coat" : one(him ? ["leather", "leather", "bomber", "none"] : ["leather", "leather", "none"]), shoes: "boots", belt: him ? "leather" : "wide", gloves: go() < 0.6 ? "leather" : "none", scarf: go() < 0.3 ? "wound" : "none", hat: lead ? "none" : go() < 0.3 ? "beanie" : "none" }); Object.assign(colours, { top: one(["oat", "wine", "grey", "charcoal", "brown"]), bottom: one(["black", "charcoal", "brown"]), over: lead ? "black" : one(["black", "brown"]), shoes: one(["black", "brown"]), belt: "brown", gloves: "black", scarf: "wine", hat: one(["charcoal", "wine", "black"]) }); }
  made.look.wear = { ...made.look.wear, ...wear }; made.look.colours = { ...made.look.colours, ...colours }; return made;
};
const l = new Vector3(), r = new Vector3(), way = new Vector3(), s = new Vector3(), u = new Vector3(), m = new Matrix4();
/** `folk`: join/peopleIn.js's for this deck, with `dressedAs`; `stuff`: what weapons are made of (law/gun.js `hold.stuff`); `looks`: { kind: which look of it } those weapons have. */
export const createSquad = ({ made, folk, stuff, looks = {} }) => {
  const held = []; let pace = 0;
  const arms = (one) => { const arm = createArm(one.arm, { stuff, look: looks[one.arm] || "" }); arm.group.matrixAutoUpdate = false; held.push(arm); one.gun = arm; one.look = looks[one.arm] || ""; one.body.one.view.group.add(arm.group); };
  /** The weapon goes where the hands are: the muzzle from the right one to the left one. */
  const holds = (one) => {
    const { view } = one.body.one, { group } = one.gun, how = one.state === "stands" ? holdsIn(one.pose.name) : ""; group.visible = Boolean(how); if (!how) return; const P = view.body.palmAt; r.fromArray(P[1]); l.fromArray(P[0]); way.copy(l).sub(r); if (how === "aim") { way.y = way.y * 0.15; way.x *= 0.3; } way.normalize(); s.set(0, 1, 0).cross(way).normalize(); u.copy(way).cross(s); group.matrix.makeBasis(m0.copy(s).negate(), u, m1.copy(way).negate()).setPosition(r.x + way.x * 0.05, r.y + way.y * 0.05 + (how === "low" ? 0.02 : 0.035), r.z + way.z * 0.05); group.matrixWorldNeedsUpdate = true;
  }, m0 = new Vector3(), m1 = new Vector3();
  return {
    /** A body for each of them. `tell`: how many stand there. */
    async fill(list, tell = () => {}) {
      const rows = list.map((one) => { one.pose = createPose(one.drawn, one.n * 0.37); const row = { name: one.name, age: one.age, drawn: one.drawn, dress: one.dress, lead: one.lead, x: one.x, z: one.z, turn: Math.PI - one.turn, stays: true, acts: { step() {}, pose: (x, body) => one.pose.row(x, one, body.view, pace) } }; one.row = row; return row; }); let many = 0;
      await folk.fill(rows, (row) => { const one = list.find((each) => each.row === row); row.body.steady = true; one.body = { one: row.body, who: one }; one.tall = 1; arms(one); many += 1; tell(many / rows.length); }, { wears: (person) => person.root.traverse((mesh) => { for (const material of [mesh.material].flat()) if (material) fitted(material, made.all); }) });
    },
    /** Where the muzzle of somebody's weapon is. */
    muzzle(one) { const { x, y, z } = one.gun.muzzle; one.gun.group.updateWorldMatrix(true, false); return new Vector3(x, y, z).applyMatrix4(one.gun.group.matrixWorld).toArray(); },
    falls(one, push) { const body = one.body.one; one.falls = { on: push[0] * Math.sin(one.turn) - push[1] * Math.cos(one.turn) >= 0 ? "Front" : "Back" }; folk.hurt(body, 1e6, push); one.gun.group.visible = false; },
    /** `seen(one)`: whether anything of them can be seen; who can't be isn't drawn. */
    step(dt, list, camera, seen = () => true) { pace = dt; for (const one of list) { const body = one.body?.one; if (!body) continue; if (one.fade === 0) body.view.cleft = true; if (body.health > 0) Object.assign(body, { x: one.x, z: one.z, turn: one.turn }); } folk.step(dt, { threat: null, camera, reach: 70 }); for (const one of list) if (one.body) { holds(one); const { group } = one.body.one.view; if (group.visible && !seen(one)) group.visible = false; /* (The floor shows only those who stand close.) */ group.userData.dry = one.body.one.view.far > 9; } },
    dispose() { for (const arm of held) arm.dispose(); },
  };
};
