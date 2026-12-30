/*! Open Historia — the still water of a drowned land © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Dark and shallow, without waves: it shows the sky and what stands in it, one sees the mud where it is thin, and a film of green lies on it in rafts that the wind has pushed together.
import { Color, MeshStandardMaterial } from "three";
import { FAR, SKY } from "./air.js";
import { lavaStuff } from "./lava.js";
import { OVER } from "./stuff.js";

/** `all`: what everything there is drawn with (scene.js); `water`: worldThemes.js. Each point of its shape has `over`: how deep it is there, in metres. */
export const poolStuff = (all, water) => {
  const rgb = (hex) => ({ value: new Color(hex) }), m = new MeshStandardMaterial({ roughness: 0.05, metalness: 0, transparent: true, ...OVER });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, all, { shallow: rgb(water.shallow), deep: rgb(water.deep), film: rgb(water.film) }); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float over;varying vec3 vAt;varying float vOver;").replace("#include <project_vertex>", "#include <project_vertex>\nvAt=(modelMatrix*vec4(transformed,1.)).xyz;vOver=over;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vAt;varying float vOver;uniform sampler2D grain;uniform vec3 shallow,deep,film;${SKY}${FAR}`)
      .replace("#include <color_fragment>", `float off=length(vAt-cameraPosition);vec2 g=vAt.xz;vec4 wide=texture2D(grain,g*.013+.2),mid=texture2D(grain,g*.09+.6),fine=texture2D(grain,g*.71+.1),tiny=texture2D(grain,g*3.1);
        float raft=smoothstep(.55,.63,wide.r*.42+mid.r*.34+fine.r*.17+tiny.r*.07),bits=smoothstep(.66,.70,fine.g*.6+tiny.g*.4)*smoothstep(.45,.58,wide.r*.5+mid.r*.5);float lies=max(raft*(.72+.28*smoothstep(.35,.5,tiny.r)),bits*.8)*smoothstep(260.,60.,off);
        diffuseColor.rgb=mix(mix(shallow,deep,smoothstep(.02,.34,vOver)),film*(.35+.75*tiny.g)*(.7+.6*fine.b),lies);diffuseColor.a=vOver<-.25?0.:mix(smoothstep(-.02,.30,vOver)*.42+.52,1.,lies);
        // (From high up a pool is smaller than the points it is made of: open/scene.js draws wide wet patches there. A lake stays.)
        diffuseColor.a*=max(1.-smoothstep(1800.,5200.,off),smoothstep(.8,3.,vOver));
        vec2 a=texture2D(grain,g*.11+vec2(seconds*.010,seconds*.006)).ba+texture2D(grain,g*.31-vec2(seconds*.013,-seconds*.009)).ba-1.;vec2 lean=a*.035*smoothstep(160.,6.,off)*(1.-lies)+(tiny.ba-.5)*.9*lies;vec3 leans=(viewMatrix*vec4(-lean.x,0.,-lean.y,0.)).xyz;`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor=mix(roughness,.85,lies);").replace("#include <normal_fragment_maps>", "normal=normalize(normal+leans);").replace("#include <opaque_fragment>", "outgoingLight=seenFar(outgoingLight,vAt,cameraPosition);\n#include <opaque_fragment>");
  }; m.customProgramCacheKey = () => "still-pools"; return m;
};
/** What fills the hollows of a world with a theme: still water, or lava. */
export const stillStuff = (all, theme, spot = false) => (theme.bog.lava ? lavaStuff(all, spot) : poolStuff(all, theme.water));
