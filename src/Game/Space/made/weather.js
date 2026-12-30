/*! Open Historia — made worlds: what blows, falls and rises on them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// `weather`: { kind: "dust" | "snow" | "embers" | "ash" | "spores" | "rain", many, colour, wind: [which way in degrees, metres a second] } is a cloud of small things that goes with him: each one's place comes from its own number and
// the time alone, so nothing is worked out on the page. `plumes`: [{ at: [x, z], high, wide, lean, colour, glow, up }] are columns of steam or smoke that stand still while what they are made of rises. One picture call each.
import { BufferAttribute, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, ShaderMaterial, Vector3, Vector4 } from "three";
import { hash, rgb } from "./noise.js";

const vec = (hex) => new Vector3(...rgb(hex)), quad = () => { const g = new InstancedBufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
// How many, how wide the room is they are in (and how high), how wide one is, how fast it falls, how it is drawn out along its way, how it wanders, how much it shines, how plain it is.
const KINDS = {
  dust: [1500, [30, 11], [0.0022, 0.0065], 0.05, 2.2, 0.25, 0, 0.42], snow: [4200, [36, 20], [0.007, 0.018], 1.1, 1.3, 0.5, 0, 0.95], embers: [420, [50, 26], [0.007, 0.018], -1.3, 1.5, 1.3, 1, 1], ash: [1300, [36, 18], [0.006, 0.016], 0.45, 1, 0.7, 0, 0.8], spores: [700, [40, 12], [0.010, 0.022], -0.08, 1, 0.9, 0.35, 0.8], rain: [5200, [34, 22], [0.004, 0.006], 11, 26, 0, 0, 0.35],
};
/** `air`: look.js AIR. Gives { group: [meshes], dispose }. */
export const createWeather = (say, all, air) => {
  const meshes = [], held = []; const put = (g, m, order) => { const mesh = new Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = order; meshes.push(mesh); held.push(g, m); };
  if (say.weather) {
    const { kind, many: own, colour = "#ffffff", wind: [way, fast] = [90, 2] } = say.weather, [many, [wide, high], size, falls, long, wander, glow, plain] = KINDS[kind], n = own ?? many, g = quad(), seeds = new Float32Array(n * 4), a = (way * Math.PI) / 180; for (let k = 0; k < n * 4; k += 1) seeds[k] = hash(k, 7, say.seed); g.setAttribute("seed", new InstancedBufferAttribute(seeds, 4)); g.instanceCount = n;
    put(g, new ShaderMaterial({
      transparent: true, depthWrite: false, side: 2, uniforms: { ...all, hue: { value: vec(colour) }, room_: { value: new Vector3(wide, high, wide) }, goes: { value: new Vector3(Math.sin(a) * fast, -falls, -Math.cos(a) * fast) }, how: { value: new Vector4(size[0], size[1], long, wander) }, shines: { value: glow }, plain: { value: plain } },
      vertexShader: "attribute vec4 seed;uniform float seconds;uniform vec3 eye,room_,goes;uniform vec4 how;varying vec2 vOn;varying float vMuch,vOwn;varying vec3 vAt;void main(){float own=.65+.7*seed.w;vec3 p=seed.xyz*room_+goes*seconds*own+vec3(sin(seconds*.9*own+seed.w*40.),.4*sin(seconds*.7+seed.x*30.),cos(seconds*.8*own+seed.y*40.))*how.w;p=mod(p-eye+room_*.5,room_)-room_*.5;float off=length(p);vMuch=smoothstep(.5,.40,max(abs(p.x)/room_.x,max(abs(p.y)/room_.y,abs(p.z)/room_.z)))*smoothstep(.35,1.4,off);p+=eye;float s=mix(how.x,how.y,seed.w*seed.w)*(1.+off*.045);vec3 v=normalize(p-eye),along=normalize(goes+vec3(0.,1e-4,0.));along=normalize(along-v*dot(along,v)+vec3(0.,1e-5,0.));vec3 side=normalize(cross(along,v));vOn=position.xy;vOwn=seed.w;p+=(side*position.x+along*position.y*how.z)*s;vAt=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}",
      fragmentShader: `precision highp float;varying vec2 vOn;varying float vMuch,vOwn;varying vec3 vAt;uniform vec3 hue;uniform float shines,plain;${air}void main(){float d=dot(vOn,vOn);if(d>1.)discard;float a=smoothstep(1.,.15,d)*vMuch*plain;vec3 v=normalize(vAt-eye);vec3 c=hue*(sunlit*(.75+1.6*pow(max(dot(v,toSun),0.),5.))+rim*.5);c=mix(c,hue*(2.4+1.6*sin(seconds*5.+vOwn*60.)),shines);gl_FragColor=vec4(shown(c),a);\n#include <colorspace_fragment>\n}`,
    }), 9);
  }
  if (say.plumes?.length) {
    const PUFFS = 22, g = quad(), rows = say.plumes, n = rows.length * PUFFS, at = new Float32Array(n * 4), how = new Float32Array(n * 4), hue = new Float32Array(n * 4); rows.forEach((one, r) => { const [red, green, blue] = rgb(one.colour ?? "#e8e4de"); for (let k = 0; k < PUFFS; k += 1) { const o = (r * PUFFS + k) * 4; at.set([one.at[0], one.y ?? 0, one.at[1], (k + 0.5 * hash(k, r, 3)) / PUFFS], o); how.set([one.high, one.wide, one.lean ?? 0.4, one.up ?? 0.05], o); hue.set([red, green, blue, one.glow ?? 0], o); } });
    g.setAttribute("from", new InstancedBufferAttribute(at, 4)); g.setAttribute("how", new InstancedBufferAttribute(how, 4)); g.setAttribute("hue", new InstancedBufferAttribute(hue, 4)); g.instanceCount = n; const a = ((say.weather?.wind?.[0] ?? 60) * Math.PI) / 180;
    put(g, new ShaderMaterial({
      transparent: true, depthWrite: false, side: 2, uniforms: { ...all, blows: { value: new Vector3(Math.sin(a), 0, -Math.cos(a)) } },
      vertexShader: "attribute vec4 from,how,hue;uniform float seconds;uniform vec3 eye,blows;varying vec2 vOn;varying vec4 vHue;varying float vAge,vOwn;varying vec3 vAt;void main(){float t=fract(from.w+seconds*how.w),r=how.y*(.10+.95*pow(t,.75));vec3 p=from.xyz+vec3(0.,how.x*pow(t,.72),0.)+blows*how.x*how.z*pow(t,1.7)+vec3(sin(from.w*61.),0.,cos(from.w*47.))*r*.35;vec3 v=normalize(p-eye),side=normalize(vec3(-v.z,0.,v.x)),up=cross(side,v);float a=from.w*40.+seconds*.05,c=cos(a),s=sin(a);vOn=position.xy;vec2 q=vec2(c*position.x-s*position.y,s*position.x+c*position.y);p+=(side*q.x+up*q.y)*r;vHue=hue;vAge=t;vOwn=from.w;vAt=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}",
      fragmentShader: `precision highp float;varying vec2 vOn;varying vec4 vHue;varying float vAge,vOwn;varying vec3 vAt;${air}void main(){float d=length(vOn);if(d>1.)discard;vec4 n=texture2D(grain,vOn*.10+vOwn*7.),m=texture2D(grain,vOn*.31+vOwn*3.);float a=smoothstep(1.,.25,d+.75*(n.r-.5)+.35*(m.r-.5))*smoothstep(0.,.05,vAge)*pow(1.-vAge,1.3)*.60;if(a<.004)discard;vec3 v=normalize(vAt-eye);float lit=.55+.45*clamp((n.b-.5)*toSun.x+(n.a-.5)*toSun.z+toSun.y+.3,0.,1.);vec3 c=vHue.rgb*(sunlit*lit*1.15+rim*.55)+vHue.rgb*sunlit*pow(max(dot(v,toSun),0.),6.)*.8;c+=vec3(1.,.24,.04)*vHue.a*pow(1.-vAge,7.)*2.2;gl_FragColor=vec4(shown(hazed(c,vAt)),a);\n#include <colorspace_fragment>\n}`,
    }), 8);
  }
  return { meshes, dispose() { for (const one of held) one.dispose(); } };
};
