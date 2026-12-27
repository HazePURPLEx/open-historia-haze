// Whoever sits at the end of a sofa sits in its loose cushion: it doesn't give way. Nobody is drawn under their clothes, so through any gap in a lap (under the hem of a
// skirt, between a dressing gown and the trousers) one saw the cushion inside them. What of a loose cushion is inside somebody who sits, or under them, is therefore not drawn: well
// inside, so that they hide the cut from every side. Three boxes each: along the thighs, up the back, and the seat of them.
import { Matrix4, Vector3 } from "three";

const MOST = 18, a = new Vector3(), b = new Vector3(), c = new Vector3(), d = new Vector3(), hips = new Vector3(), along = new Vector3(), up = new Vector3(), side = new Vector3(), m = new Matrix4(), size = new Matrix4();
const at = (person, bone, to) => person.bones[bone].getWorldPosition(to);
/** The boxes of one person, each as what takes a place in the room to a box that reaches from -1 to 1 each way. None for somebody who stands, lies or isn't there. */
export const boxesOf = (person) => {
  if (!person.bones?.["upperleg01.L"] || !person.bones.spine01) return []; at(person, "upperleg01.L", a); at(person, "upperleg01.R", b); hips.addVectors(a, b).multiplyScalar(.5); side.subVectors(a, b); const wide = side.length() / 2; if (!(wide > .01)) return []; side.normalize();
  at(person, "lowerleg01.L", c).sub(a); at(person, "lowerleg01.R", d).sub(b); along.addVectors(c, d); const k = wide / .094; at(person, "spine01", up).sub(hips); const tall = up.length(); up.normalize(); along.normalize(); if (up.y < .6 || Math.abs(along.y) > .6) return [];
  // `y`: the way the box is high, `z`: the way it is long; how far it goes to the sides, and from where to where along the other two, in metres from the hips
  const box = (y, z, w, y0, y1, z0, z1) => { const x = side.clone().addScaledVector(z, -side.dot(z)).normalize(), v = y.crossVectors(z, x).normalize(); m.makeBasis(x, v, z).setPosition(hips.clone().addScaledVector(v, (y0 + y1) / 2 * k).addScaledVector(z, (z0 + z1) / 2 * k)); return m.multiply(size.makeScale(w * k, (y1 - y0) / 2 * k, (z1 - z0) / 2 * k)).clone().invert(); };
  return [box(new Vector3(), along.clone(), .17, -.17, .055, -.07, .33), box(new Vector3(), up.clone(), .105, -.07, .08, .04, tall / k * .8), box(new Vector3(), up.clone(), .145, -.17, .105, -.17, .05)];
};
/** Which corners of a piece of furniture are its loose cushions', by their colours (`loose` in rooms.json): 1 for those. `colours`: four numbers for each corner. */
export const looseOf = (colours, loose) => { const n = loose.map((h) => parseInt(h.slice(1), 16)); return Float32Array.from({ length: colours.length / 4 }, (_, i) => +n.includes(colours[i * 4] << 16 | colours[i * 4 + 1] << 8 | colours[i * 4 + 2])); };
export const createSitters = () => {
  const uniforms = { sitters: { value: Array.from({ length: MOST }, () => new Matrix4()) }, sitting: { value: 0 } };
  return {
    uniforms,
    /** Once a picture, after everybody is posed. */
    update(people) { let n = 0; for (const { person, root } of people) if (root.visible) for (const box of boxesOf(person)) if (n < MOST) uniforms.sitters.value[n++].copy(box); uniforms.sitting.value = n; },
    /** Into the program of the cloth of the furniture: nothing of a loose cushion is drawn inside them. All else stays whole. */
    into(s) {
      Object.assign(s.uniforms, uniforms);
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float loose; varying float vLoose; varying vec3 vRoom;").replace("#include <project_vertex>", "#include <project_vertex>\nvLoose = loose; vRoom = (modelMatrix * vec4(transformed, 1.)).xyz;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying float vLoose; varying vec3 vRoom; uniform mat4 sitters[${MOST}]; uniform int sitting;`).replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\nif (vLoose > .5) for (int i = 0; i < sitting; i++) { vec3 q = abs((sitters[i] * vec4(vRoom, 1.)).xyz); if (max(q.x, max(q.y, q.z)) < 1.) discard; }");
    },
  };
};
