/*! Open Historia — the vapour that boils off a cold ship as it is filled, and what water leaves in the air over a pit © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Soft puffs that turn to whoever looks. The graphics card moves them: each comes out of its spot, grows, drifts with the wind and is gone, over and over. The Sun shines through them and the air lies between, as with all else.
import { BufferAttribute, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, ShaderMaterial, Vector3 } from "three";
import { hash } from "../ground/land.js";
import { FAR, SKY } from "../walk/air.js";
import { OVER } from "../walk/stuff.js";

/** `spots`: [[x, y, z, how wide a puff becomes, how thick (0 to 1), how far it goes with the wind, how far it rises], …]; `each`: how many puffs a spot has. */
export const createVapour = (all, spots, each = 16) => {
  const many = spots.length * each, shape = new InstancedBufferGeometry(), at = new Float32Array(many * 4), how = new Float32Array(many * 4), id = new Float32Array(many); shape.setAttribute("position", new BufferAttribute(new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]), 3)); shape.setIndex([0, 1, 2, 0, 2, 3]);
  spots.forEach(([x, y, z, wide, thick, far, rise], s) => { for (let k = 0; k < each; k += 1) { const n = s * each + k; at.set([x, y, z, wide], n * 4); how.set([thick, far, rise, (k + hash(n, 1, 141)) / each], n * 4); id[n] = hash(n, 2, 142); } }); shape.setAttribute("at", new InstancedBufferAttribute(at, 4)); shape.setAttribute("how", new InstancedBufferAttribute(how, 4)); shape.setAttribute("id", new InstancedBufferAttribute(id, 1)); shape.instanceCount = many;
  const stuff = new ShaderMaterial({ transparent: true, depthWrite: false, ...OVER, uniforms: { ...all, wind: { value: new Vector3(0.93, 0, 0.36) } },
    vertexShader: `attribute vec4 at,how;attribute float id;uniform float seconds;uniform vec3 wind;varying vec2 q;varying vec3 vAt;varying float age,own,thick;void main(){own=id;thick=how.x;age=fract(how.w+seconds/(9.+7.*id));q=position.xy*2.;
    vec3 p=at.xyz+wind*how.y*age*(.7+.6*id)+vec3(sin(id*40.)*.12,0.,cos(id*57.)*.12)*at.w*(.4+age)+vec3(0.,how.z*(1.-pow(1.-age,2.)),0.);p=(modelMatrix*vec4(p,1.)).xyz;vec4 e=viewMatrix*vec4(p,1.);float s=at.w*(.22+.95*sqrt(age))*(.7+.6*fract(id*7.));float t=id*6.28+age*(id-.5)*1.6;e.xy+=mat2(cos(t),sin(t),-sin(t),cos(t))*position.xy*s;vAt=(inverse(viewMatrix)*e).xyz;gl_Position=projectionMatrix*e;}`,
    fragmentShader: `precision highp float;varying vec2 q;varying vec3 vAt;varying float age,own,thick;uniform sampler2D grain;uniform float lamps;${SKY}${FAR}void main(){float r=length(q);if(r>1.)discard;float n=texture2D(grain,q*.13+own*9.).r*.6+texture2D(grain,q*.33+own*5.+seconds*.004).r*.4;float a=smoothstep(1.,.15,r+1.1*(n-.5))*smoothstep(0.,.12,age)*pow(1.-age,1.4)*thick;if(a<.004)discard;
    vec3 v=normalize(vAt-cameraPosition);float through=pow(max(dot(v,toSun),0.),5.),side=.55+.45*(n-.35)*2.;vec3 c=sunTint*(.62*side+1.1*through)*smoothstep(-.02,.12,toSun.y)+skyBare(vec3(0.,1.,0.))*.75+lamps*vec3(.30,.31,.32)*side;c=seenFar(c,vAt,cameraPosition);gl_FragColor=vec4(c*a,a);}` });
  const mesh = new Mesh(shape, stuff); mesh.frustumCulled = false; mesh.renderOrder = 7; return { mesh, dispose() { shape.dispose(); stuff.dispose(); } };
};
