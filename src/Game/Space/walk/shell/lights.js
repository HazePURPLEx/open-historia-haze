/*! Open Historia — points of light that are seen from far off: the lamps of the Ouranth's city © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { AdditiveBlending, BufferAttribute, BufferGeometry, Points, ShaderMaterial } from "three";
import { FAR, SKY } from "../air.js";

/** `rows`: [x, y, z, how wide its shine is in metres, [r, g, b]]. */
export const createLights = (all, rows, high) => {
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(Float32Array.from(rows.flatMap(([x, y, z]) => [x, y, z])), 3)); g.setAttribute("hue", new BufferAttribute(Float32Array.from(rows.flatMap((row) => row[4])), 3)); g.setAttribute("wide", new BufferAttribute(Float32Array.from(rows.map((row) => row[3])), 1));
  const stuff = new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { ...all, high }, vertexShader: "attribute vec3 hue;attribute float wide;uniform float high;varying vec3 c;varying float l;void main(){vec4 v=viewMatrix*vec4(position,1.);l=-v.z;v.xyz*=1.-.6/max(1.,l);gl_Position=projectionMatrix*v;float s=wide*high*projectionMatrix[1][1]*.5/max(1.,l);gl_PointSize=clamp(s,3.,high*.12);c=hue*min(1.,s/3.);}", fragmentShader: `precision highp float;varying vec3 c;varying float l;uniform float asleep;${SKY}${FAR}void main(){float r=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-r),2.6)*.55+smoothstep(.22,.0,r)*1.6;gl_FragColor=vec4(c*a*asleep*exp(-l*.00022),1.);}` });
  const mesh = new Points(g, stuff); mesh.frustumCulled = false; mesh.renderOrder = 6; return { mesh, dispose() { g.dispose(); stuff.dispose(); } };
};
