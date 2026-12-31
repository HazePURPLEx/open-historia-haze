/*! Open Historia — the trial of a colony one walks in: how somebody of it is dressed, for their light double © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { MeshStandardMaterial } from "three";
import { suited } from "../../../../../src/Game/Space/human/suits.js";
import { newcomer } from "../../../../../src/SceneMaker/js/people/newcomer.js";
import { skinned } from "../../../../../src/SceneMaker/js/people/skeleton.js";
import { WHO } from "./settlers.js";

// Outside the golden visor is down: a light double has no glass one looks through. What it mirrors is laid on it: the sky above, the bright edge of the land, the dark ground.
const visor = () => {
  const m = new MeshStandardMaterial({ color: "#ffffff", roughness: 0.3 }); m.onBeforeCompile = (s) => {
    skinned(s); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vBowl;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvBowl=normal;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vBowl;").replace("#include <color_fragment>", "{vec3 n=normalize(vBowl);float y=n.y+.05*n.x;vec3 sky=mix(vec3(.80,.44,.13),vec3(.20,.085,.022),smoothstep(.02,.75,y)),land=mix(vec3(.17,.055,.016),vec3(.035,.013,.006),smoothstep(-.02,-.5,y));diffuseColor.rgb=mix(land,sky,smoothstep(-.03,.03,y));diffuseColor.rgb+=vec3(.95,.72,.42)*(smoothstep(.16,.06,length(n.xy-vec2(-.42,.40)))*.9+smoothstep(.05,0.,abs(y-.03))*.25);diffuseColor.rgb*=1.-.5*smoothstep(.75,1.,abs(n.x));}");
  }; m.customProgramCacheKey = () => "colony-visor"; return m;
};
const outside = (row) => { const made = suited(row, "/", { role: "worker", dust: "#6b3018", worn: 0.3 }), dress = made.dress; return { ...made, async dress(person) { await dress.call(this, person); person.root.traverse((mesh) => { if (!mesh.userData.clear) return; mesh.material.dispose(); mesh.material = visor(); mesh.userData.clear = false; }); } }; };

export const dressed = async ({ nth, drawn }) => (WHO[nth] ? newcomer(drawn, WHO[nth].name, { age: WHO[nth].age }) : outside({ drawn, name: drawn === "her" ? "Eva Lindqvist" : "Omar Bell", age: 35 }));
