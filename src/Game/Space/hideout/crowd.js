/*! Open Historia — the pirates across the hall in their hideout: the same people as near by, as pictures © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Whoever is near him is one of the scene maker's people (crew.js). Farther off each is a picture of that same person, taken from sixteen sides (scripts/space-age/hideout/crowd.mjs): its colours, and which way each of its places
// faces, so that it stands in the light of the lamps as everything here does. So nobody becomes somebody else as he comes nearer.
import { InstancedBufferAttribute, InstancedBufferGeometry, Matrix4, InstancedMesh, MeshStandardMaterial, PlaneGeometry, SRGBColorSpace, TextureLoader } from "three";
import { FADED, lit } from "./made.js";

/** Who can be met here, by the name their looks are worked out from: [name, "him" or "her", age]. One row of the picture has two of them. */
export const CAST = Object.freeze([
  ["Rosa Diallo", "her", 34], ["Wanja Farah", "her", 27], ["Ines Kowal", "her", 45], ["Tove Lindqvist", "her", 31], ["Mei Castell", "her", 38], ["Dara Quinn", "her", 24], ["Olga Brandt", "her", 52], ["Suri Vance", "her", 29], ["Kaya Moreau", "her", 41], ["Britt Osei", "her", 35],
  ["Idris Vale", "him", 33], ["Marko Brandt", "him", 47], ["Jonah Reyes", "him", 26], ["Tomas Okafor", "him", 39], ["Anders Holt", "him", 55], ["Rafi Castell", "him", 30], ["Piet Moreau", "him", 43], ["Leon Farah", "him", 28], ["Viktor Quinn", "him", 50], ["Cole Diallo", "him", 36], ["Emre Lindqvist", "him", 32], ["Bram Osei", "him", 58],
].map(([name, drawn, age]) => Object.freeze({ name, drawn, age })));
export const SIDES = 16, CELL = Object.freeze({ wide: 104, high: 208, metres: 2.08, row: 2 });
/** Which of them each of those who live here looks like: nobody like whoever stands near him. `folk`: [{ at, who }]. */
export const castFor = (folk) => {
  const out = [], count = CAST.map(() => 0);
  for (const { at, who } of folk) {
    const drawn = who?.drawn || (out.length % 2 ? "her" : "him"); let best = -1, least = Infinity; CAST.forEach((one, n) => { if (one.drawn !== drawn) return; const near = folk.reduce((sum, other, k) => { if (k >= out.length || out[k] !== n) return sum; const off = Math.hypot(other.at[0] - at[0], other.at[1] - at[1], other.at[2] - at[2]); return sum + 60 / (4 + off) + (off < 6 ? 100 : 0); }, 0), is = near + Math.abs(one.age - (who?.age || 35)) * 0.12 + count[n] * 0.2; if (is < least) { least = is; best = n; } });
    count[best] += 1; out.push(best);
  }
  return out;
};

const FROM = `${import.meta.env?.BASE_URL || "/"}space-age/pirates/`;
/** `rows`: [{ at, turn, look }], in their order; `all`: the hideout's lights. Gives { mesh, show(n, whether), dispose }. */
export const createCrowd = async (all, rows) => {
  const loader = new TextureLoader(), [skin, ways] = await Promise.all(["crowd", "crowd-ways"].map((name) => loader.loadAsync(`${FROM}${name}.webp`))); skin.colorSpace = SRGBColorSpace; for (const one of [skin, ways]) { one.flipY = false; one.anisotropy = 4; one.needsUpdate = true; }
  const quad = new PlaneGeometry(1, 1).translate(0, 0.5, 0), shape = new InstancedBufferGeometry(); shape.index = quad.index; for (const name of ["position", "normal", "uv"]) shape.setAttribute(name, quad.attributes[name]);
  const own = new InstancedBufferAttribute(new Float32Array(rows.flatMap(({ turn, look }) => [turn, look, 1])), 3); shape.setAttribute("own", own);
  const m = new MeshStandardMaterial({ roughness: 0.85, metalness: 0, alphaTest: 0.5, map: skin }), before = `attribute vec3 own;varying vec2 cell_;varying vec2 turn_;`;
  m.onBeforeCompile = (s) => {
    s.uniforms.ways_ = { value: ways }; const across = CELL.row * SIDES, down = Math.ceil(CAST.length / CELL.row);
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\n${before}`).replace("#include <begin_vertex>", `vec3 foot_=instanceMatrix[3].xyz,to_=cameraPosition-foot_;to_.y=0.;to_=normalize(to_+vec3(1e-5,0.,0.));float side_=mod(floor((atan(to_.x,to_.z)-own.x)/${((Math.PI * 2) / SIDES).toFixed(6)}+.5),${SIDES}.);
      vec3 transformed=(vec3(to_.z,0.,-to_.x)*position.x*${(CELL.metres * CELL.wide / CELL.high).toFixed(3)}+vec3(0.,position.y*${CELL.metres.toFixed(3)}-.02,0.)+to_*.3)*own.z;
      cell_=vec2((mod(own.y,${CELL.row}.)*${SIDES}.+side_+uv.x)/${across}.,(floor(own.y/${CELL.row}.)+1.-uv.y)/${down}.);turn_=vec2(cos(own.x),sin(own.x));`);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 cell_;varying vec2 turn_;uniform sampler2D ways_;")
      .replace("#include <map_fragment>", "diffuseColor*=texture2D(map,cell_);")
      .replace("#include <normal_fragment_maps>", "{vec3 w=texture2D(ways_,cell_).rgb*2.-1.;w=normalize(vec3(w.x*turn_.x+w.z*turn_.y,w.y,w.z*turn_.x-w.x*turn_.y)+1e-4);normal=normalize((viewMatrix*vec4(w,0.)).xyz);}");
  };
  const mesh = new InstancedMesh(shape, lit(m, all, { key: "crowd", more: FADED }), rows.length), place = new Matrix4(); rows.forEach(({ at }, n) => mesh.setMatrixAt(n, place.makeTranslation(...at))); mesh.frustumCulled = false;
  return { mesh, show(n, whether) { own.setZ(n, whether ? 1 : 0); own.needsUpdate = true; }, dispose() { shape.dispose(); m.dispose(); skin.dispose(); ways.dispose(); } };
};
