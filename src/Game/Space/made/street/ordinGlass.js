/*! Open Historia — made worlds: the clear glass in the trial street of the Ordin © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The armoury's window, the tram's windows and doors, the rails of bridges and galleries. One call for all of it. Nearly nothing where one looks straight through it, a mirror of what is around at a slant; rain runs down where it is outside.
import { BufferAttribute, BufferGeometry, Mesh, ShaderMaterial } from "three";
import { FINE_HEAD } from "../fine.js";
import { AIR, noted } from "../look.js";
import { ARMOURY, BRIDGES, SQUARE, STREET, TRAM } from "./ordinPlan.js";

/** All panes: [x0, y0, z0, x1, y1, z1, how dark the glass is, how wet]. Each stands upright. */
export const panes = () => {
  const out = [], T = TRAM.half, put = (...row) => out.push(row), { bay, z0, z1, high } = ARMOURY; for (let z = z0; z > z1 + 0.01; z -= bay) put(STREET.east + 0.01, ARMOURY.low, z, STREET.east + 0.01, high - 0.4, z - bay, 0.02, 0.15);
  for (let k = 0; k < TRAM.cars; k += 1) { const from = TRAM.z - k * TRAM.car, L = TRAM.car - 0.28, runs = []; let a = 0; for (const d of TRAM.doors) { runs.push([a, d - TRAM.door]); for (const [p, q] of [[d - TRAM.door, d - TRAM.door + 0.06], [d + TRAM.door - 0.06, d + TRAM.door]]) put(TRAM.x + T - 0.105, 0.12, from - p, TRAM.x + T - 0.105, 2.8, from - q, 0.10, 1); a = d + TRAM.door; } runs.push([a, L]); for (const [p, q] of runs) put(TRAM.x + T - 0.03, 1.01, from - p, TRAM.x + T - 0.03, 2.89, from - q, 0.22, 1); put(TRAM.x - T + 0.03, 1.01, from, TRAM.x - T + 0.03, 2.89, from - L, 0.30, 1); }
  const mid = (STREET.west + STREET.east) / 2; for (const [z, y, half] of BRIDGES) for (const s of [-1, 1]) put(mid - half, y + 0.1, z + s * 1.9, mid + half, y + 1.08, z + s * 1.9, 0.10, 0.6);
  const { gallery: G, deck } = SQUARE; for (const s of [-1, 1]) put(s * (G - 0.12), deck + 0.08, SQUARE.z0, s * (G - 0.12), deck + 1.1, SQUARE.z1, 0.10, 0.6); put(-28, deck + 0.08, SQUARE.z1 - 0.12, 28, deck + 1.1, SQUARE.z1 - 0.12, 0.10, 0.6); return out;
};
export const createGlass = (all) => {
  const pos = [], nor = [], on = [], index = []; for (const [x0, y0, z0, x1, y1, z1, dark, wet] of panes()) { const first = pos.length / 3, long = Math.hypot(x1 - x0, z1 - z0), n = [(z1 - z0) / long, 0, (x0 - x1) / long]; for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { pos.push(x0 + (x1 - x0) * u, y0 + (y1 - y0) * v, z0 + (z1 - z0) * u); nor.push(...n); on.push(u * long + z0, v * (y1 - y0), dark, wet); } index.push(first, first + 1, first + 2, first, first + 2, first + 3); }
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute("normal", new BufferAttribute(new Float32Array(nor), 3)); g.setAttribute("on", new BufferAttribute(new Float32Array(on), 4)); g.setIndex(index);
  // (Light that leaves the glass is added, what lies behind it is dimmed by so much as the glass covers: premultiplied, as panes.js has it.)
  const m = noted(new ShaderMaterial({ uniforms: all, transparent: true, depthWrite: false, side: 2, premultipliedAlpha: true, blending: 5, blendSrc: 201, blendDst: 205,
    vertexShader: "attribute vec4 on;varying vec3 vAt,vN;varying vec4 vOn;void main(){vAt=position;vN=normal;vOn=on;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}",
    fragmentShader: `precision highp float;varying vec3 vAt,vN;varying vec4 vOn;${AIR}${FINE_HEAD}
    void main(){vec3 v=vAt-eye;float off=length(v);v/=off;vec3 n=normalize(vN);if(dot(n,v)>0.)n=-n;float near=smoothstep(14.,3.,off)*vOn.w;
    /* (Drops that hang on it, and threads that run down.) */
    vec4 a=texture2D(grain,vOn.xy*vec2(13.,10.)*.9),b=texture2D(grain,vec2(vOn.x*7.,vOn.y*.20+seconds*.04));float drop=smoothstep(.66,.74,a.g)*near,thread=smoothstep(.66,.76,b.g)*near;vec3 w=normalize(n+(vec3(a.b,a.a,a.b)-.5)*(.05*near+.3*drop));
    float t=1.-abs(dot(w,v)),f=.045+.75*pow(t,4.6);vec3 r=reflect(v,w);
    #ifdef FINE
    vec3 back=mfSeen(r,.10);
    #else
    vec3 back=skyAt(vec3(r.x,abs(r.y),r.z))*.5;
    #endif
    vec3 lamp=mfLamps(vec3(vAt.x,2.,vAt.z),n);vec3 light=back*f+(lamp*.5+rim*.10)*(drop*.16+thread*.05);float solid=clamp(f*.9+vOn.z+drop*.08,0.,1.);
    vec3 c=shown(hazed(light/max(solid,.02),vAt));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\ngl_FragColor=vec4(gl_FragColor.rgb*solid,solid);}` }), all);
  const mesh = new Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 10; mesh.userData.dry = true; mesh.userData.what = "panes"; return { mesh, dispose() { g.dispose(); m.dispose(); } };
};
