/*! Open Historia — the gates the boats of the Liss sail through: two rings of light, however far apart © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { CircleGeometry, Mesh, ShaderMaterial } from "three";
import { AIR } from "../made/look.js";
import { GATE } from "../made/kitBoats.js";
import { ROW } from "../made/spread.js";

/** `gates`: [one, the other], each { at: [x, z], turn: the way one sails out of it, level }. */
export const createGates = ({ made, gates }) => {
  const put = made.moving("seagate"), rows = new Float32Array(gates.length * ROW); gates.forEach(({ at: [x, z], turn, level }, n) => rows.set([x, level, z, turn, 1, 1, 0, 0, 1, 2.5], n * ROW));
  const g = new CircleGeometry(GATE.r - 0.05, 72), uniforms = { ...made.all, lively: { value: 0 } }, look = new ShaderMaterial({ uniforms, transparent: true, depthWrite: false, side: 2, forceSinglePass: true, premultipliedAlpha: true, blending: 5, blendSrc: 201, blendDst: 205, toneMapped: false,
    vertexShader: "varying vec2 vP;varying vec3 vAt;void main(){vP=position.xy;vec4 p=modelMatrix*vec4(position,1.);vAt=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}",
    // (A skin of light like water stood on end: rings run in from its edge, threads of light move in it, and one sees through its middle.)
    fragmentShader: `precision highp float;varying vec2 vP;varying vec3 vAt;uniform float lively;${AIR}void main(){float r=length(vP)/${(GATE.r - 0.05).toFixed(2)},a_=atan(vP.y,vP.x);vec2 q=vP*.10;vec4 g=texture2D(grain,q+vec2(seconds*.021,-seconds*.017)),h=texture2D(grain,q*2.3-vec2(seconds*.031,seconds*.012)+g.rg*.12);float net=pow(clamp(1.-abs(g.r-h.g)*3.4,0.,1.),6.),rings=pow(.5+.5*sin(r*26.+seconds*2.4+g.b*5.),6.)*smoothstep(.15,.95,r),edge=pow(r,7.);float k=.10+.16*net+.16*rings+.85*edge+lively*.7;vec3 c=mix(vec3(.05,.50,.56),vec3(.72,1.,.98),clamp(net*.6+edge*.8+lively,0.,1.))*(.55+1.1*k)*mix(.85,1.25,lamps);float a=clamp(k*.85,0.,.96);c=shown(hazed(c,vAt));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\ngl_FragColor=vec4(gl_FragColor.rgb*a,a);}` });
  const skins = gates.map(({ at: [x, z], turn, level }) => { const mesh = new Mesh(g, look); mesh.position.set(x, level + GATE.up, z); mesh.rotation.y = -turn; mesh.renderOrder = 11.5; mesh.updateMatrixWorld(); mesh.matrixAutoUpdate = false; mesh.name = "gate of light"; made.scene.add(mesh); return mesh; });
  return {
    /** The boat `it` has its bow in one of them: the other, and how far beside the middle, or null. */
    into({ x, z, turn, level, ahead }) { for (const [n, one] of gates.entries()) { if (Math.abs(one.level - level) > 3) continue; const bx = x + Math.sin(turn) * 3.4 - one.at[0], bz = z - Math.cos(turn) * 3.4 - one.at[1], s = Math.sin(one.turn), c = Math.cos(one.turn), on = bx * s - bz * c, off = bx * c + bz * s; if (Math.abs(on) < 0.9 && Math.abs(off) < GATE.r - 1.1 && Math.abs(ahead) > 0.3) { uniforms.lively.value = 1; return { ...gates[1 - n], off: 0 }; } } return null; },
    show(dt) { put(rows, gates.length); uniforms.lively.value *= Math.exp(-dt * 1.6); }, warm(on) { for (const one of skins) one.frustumCulled = !on; },
    dispose() { for (const one of skins) one.removeFromParent(); g.dispose(); look.dispose(); },
  };
};
