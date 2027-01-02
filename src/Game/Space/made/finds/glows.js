/*! Open Historia — lights that hang in the air of a made world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { AdditiveBlending, BufferAttribute, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, ShaderMaterial } from "three";
import { AIR as OF_ALL } from "../look.js";

export const END = "\n#include <colorspace_fragment>\n}";
export const quad = () => { const g = new InstancedBufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
/** `glows`: how many at the most; `air`: { code } (storm.js airOf); `uniforms`: all it is drawn with, and `much`: how thick the dust is, 0 to 1. Gives { mesh, put(list), dispose }. */
export const createGlows = ({ made, glows = 120, air = { code: OF_ALL }, uniforms = { ...made.all, much: { value: 0 } } }) => {
  const AIR = air.code;
  // Lights: [x, y, z, wide, r, g, b, how high (0: round), how far the dust lets it through], as many as are told.
  const lamp = quad(), spot = new InstancedBufferAttribute(new Float32Array(glows * 4), 4), tone = new InstancedBufferAttribute(new Float32Array(glows * 4), 4), reach = new InstancedBufferAttribute(new Float32Array(glows), 1); for (const one of [spot, tone, reach]) one.setUsage(DynamicDrawUsage); lamp.setAttribute("spot", spot); lamp.setAttribute("tone", tone); lamp.setAttribute("reach", reach); lamp.instanceCount = 0;
  const look = new ShaderMaterial({
    transparent: true, depthWrite: false, side: 2, blending: AdditiveBlending, uniforms,
    vertexShader: "attribute vec4 spot,tone;attribute float reach;uniform vec3 eye;uniform float much;varying vec2 vOn;varying vec3 vTone;varying float vTall;void main(){vec3 v=spot.xyz-eye;float off=length(v);v/=max(off,.001);vec3 side=normalize(vec3(-v.z,0.,v.x)),up=tone.w>0.?vec3(0.,1.,0.):cross(side,v);vec3 p=spot.xyz+side*position.x*spot.w+up*position.y*(tone.w>0.?tone.w:spot.w)-v*(tone.w>0.?0.:min(3.,off*.3));vOn=position.xy;vTall=step(.001,tone.w);vTone=tone.rgb*mix(1.,exp(-off/reach),much)*(tone.w>0.?smoothstep(1.,9.,off):smoothstep(.3,3.,off/spot.w));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}",
    fragmentShader: `precision highp float;varying vec2 vOn;varying vec3 vTone;varying float vTall;${AIR}void main(){float d=length(vOn);float r=max(0.,1.-d);float round_=r*r*r*(.3+.7*r*r)+smoothstep(.16,.02,d)*.9,x=abs(vOn.x),tall=(exp(-x*x*9.)*.45+smoothstep(.16,0.,x))*smoothstep(1.,.35,abs(vOn.x))*smoothstep(1.,-.9,vOn.y)*smoothstep(-1.,-.975,vOn.y);float k=mix(round_,tall,vTall);if(k<.003)discard;gl_FragColor=vec4(shown(vTone*k),1.);${END}`,
  }), mesh = new Mesh(lamp, look); mesh.frustumCulled = false; mesh.renderOrder = 12; mesh.visible = false; made.scene.add(mesh);
  return {
    mesh,
    put(list) { const many = Math.min(glows, list.length); for (let n = 0; n < many; n += 1) { const [x, y, z, wide, r, g_, b, tall = 0, through = 45] = list[n]; spot.array.set([x, y, z, wide], n * 4); tone.array.set([r, g_, b, tall], n * 4); reach.array[n] = through; } lamp.instanceCount = many; mesh.visible = many > 0; for (const one of [spot, tone, reach]) one.needsUpdate = true; },
    dispose() { mesh.removeFromParent(); lamp.dispose(); look.dispose(); },
  };
};
