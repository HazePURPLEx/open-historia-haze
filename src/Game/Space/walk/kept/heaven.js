/*! Open Historia — the sky over the city the Ordin keep © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A high cover of cloud, drawn out in long bands along the streets; behind the core, in the north, it is thin, and there the last light comes through.
import { BackSide, Mesh, PMREMGenerator, Scene, ShaderMaterial, SphereGeometry } from "three";
import { FAR, SKY } from "../air.js";
import { AIR } from "./look.js";

const HEAVEN = `uniform sampler2D grain;${AIR}
vec3 heaven(vec3 w){vec3 c=airTo(w);float h=max(w.y,0.);vec2 p=w.xz/(h+.16);float n=texture2D(grain,vec2(p.x*.050,p.y*.013)+vec2(0.,seconds*.0003)).r*.50+texture2D(grain,vec2(p.x*.145,p.y*.040)+.3).r*.30+texture2D(grain,vec2(p.x*.41,p.y*.13)+.6).r*.20,north=.5-.5*w.z/max(length(w.xz),.001);
 float bank=smoothstep(.36,.64,n);c=mix(c*1.25,c*.42,bank*smoothstep(0.,.14,h));c+=vec3(.36,.45,.52)*pow(north,7.)*smoothstep(.54,.40,n)*exp(-h*4.2)*smoothstep(.02,.12,h)*.60;return c;}`;
export const createHeaven = (all) => {
  const stuff = new ShaderMaterial({ side: BackSide, depthWrite: false, depthTest: false, uniforms: all, vertexShader: "varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}", fragmentShader: `precision highp float;varying vec3 d;${SKY}${FAR}${HEAVEN}void main(){vec3 w=normalize(d);gl_FragColor=vec4(heaven(w),1.);}` }), mesh = new Mesh(new SphereGeometry(1, 48, 32), stuff); mesh.frustumCulled = false; mesh.renderOrder = -10;
  return { mesh, around(renderer) { const only = new Scene(), was = mesh.parent; only.add(mesh); const pm = new PMREMGenerator(renderer), made = pm.fromScene(only, 0.01, 0.1, 10); pm.dispose(); was?.add(mesh); return made; }, dispose() { mesh.geometry.dispose(); stuff.dispose(); } };
};
