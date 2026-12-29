/*! Open Historia — the body a suit is made round, taken out of the scene maker © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { loadPeople } from "../../../src/SceneMaker/js/people/people.js";
import { newcomer } from "../../../src/SceneMaker/js/people/newcomer.js";

const list = (a) => Array.from(a, (v) => Math.round(v * 1e5) / 1e5);
window.take = async (who, shape) => {
  const from = await loadPeople({ base: "/assets/", light: false }), own = newcomer(who, "Alex Reed", { age: 34 }), person = from.create(who); await person.settled; person.setShape(shape); await person.setLook(own.look); await person.settled; person.root.updateMatrixWorld(true);
  const g = person.body.geometry, { data } = person.figure, inv = person.skeleton.boneInverses.map((m) => list(m.elements));
  return { who, bones: data.meta.bones, parents: data.meta.parents, joints: list(person.figure.joints), pos: list(person.figure.pos), tri: Array.from(person.figure.tri), index: Array.from(g.index.array), at: list(g.attributes.position.array), skin: Array.from(g.attributes.skinIndex.array), weight: list(g.attributes.skinWeight.array), norm: g.attributes.skinWeight.normalized, inv, si: Array.from(data.si), sw: Array.from(data.sw), attrs: Object.keys(g.attributes), shape: person.figure.want, worn: Object.keys(person.worn) };
};
window.ready = true;
