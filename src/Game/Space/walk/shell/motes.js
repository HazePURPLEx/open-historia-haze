/*! Open Historia — dust in the light of the star, drifting © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { AdditiveBlending, InstancedBufferAttribute, InstancedMesh, Matrix4, PlaneGeometry, ShaderMaterial, Vector3 } from "three";
import { hash } from "../../ground/land.js";

const MANY = 1500, REACH = 34;
/** Motes in a box round whoever walks there; they come in again on the other side. */
export const createMotes = (all) => {
  const flat = new PlaneGeometry(1, 1), one = new Float32Array(MANY * 4), round = { value: new Vector3() }, still = new Matrix4(); for (let n = 0; n < MANY; n += 1) one.set([hash(n, 1, 661), hash(n, 2, 661), hash(n, 3, 661), hash(n, 4, 661)], n * 4); flat.setAttribute("own", new InstancedBufferAttribute(one, 4));
  const stuff = new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { ...all, round }, vertexShader: `attribute vec4 own;uniform float seconds;uniform vec3 round;varying vec2 vOn;varying float vMuch;void main(){vec3 box=vec3(${(REACH * 2).toFixed(1)},22.,${(REACH * 2).toFixed(1)}),at=own.xyz*box+vec3(seconds*.05+sin(seconds*.11+own.w*40.),seconds*.03*(own.w-.3),seconds*.10+cos(seconds*.13+own.w*70.));at=mod(at-round+box*.5,box)-box*.5;float e=1.-smoothstep(.36,.5,max(abs(at.x/box.x),abs(at.z/box.z)));at+=round;vOn=uv-.5;vec4 v=viewMatrix*vec4(at,1.);float d=-v.z;vMuch=e*smoothstep(.6,2.,d)*step(.02,at.y)*(.3+own.w);v.xy+=position.xy*(.010+.020*own.w*own.w+d*.0009);gl_Position=projectionMatrix*v;}`,
    fragmentShader: "precision highp float;varying vec2 vOn;varying float vMuch;uniform vec3 sunTint;void main(){float a=smoothstep(.5,.05,length(vOn))*vMuch;if(a<.01)discard;gl_FragColor=vec4(sunTint*a*.55,1.);}" });
  const mesh = new InstancedMesh(flat, stuff, MANY); for (let n = 0; n < MANY; n += 1) mesh.setMatrixAt(n, still); mesh.frustumCulled = false; mesh.renderOrder = 6; return { mesh, follow: (x, y, z) => round.value.set(x, y + 6, z), dispose() { mesh.removeFromParent(); mesh.dispose(); flat.dispose(); stuff.dispose(); } };
};
