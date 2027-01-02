/*! Open Historia — the shot that goes up to a world, and the stars that fall after it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { AdditiveBlending, BufferAttribute, DoubleSide, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, PlaneGeometry, ShaderMaterial, Vector3 } from "three";
import { sameDice } from "../../../../runtime/space/age/galaxyShape.js";

const ADDS = { transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide };
/** A bolt and the burning line it leaves. `takes`: how many seconds it needs to get there, `stays`: how long its line glows. */
export const createBolt = ({ takes = 1.7, stays = 3.2 } = {}) => {
  const shape = new PlaneGeometry(2, 1, 1, 90); shape.translate(0, 0.5, 0); const u = { tip: { value: new Vector3() }, to: { value: new Vector3() }, eye: { value: new Vector3() }, age: { value: 0 }, head: { value: 0 }, much: { value: 0 } };
  const line = new Mesh(shape, new ShaderMaterial({ ...ADDS, uniforms: u,
    vertexShader: "uniform vec3 tip,to,eye;uniform float head,age;varying vec2 q;varying float off,ago;void main(){q=position.xy;float u=pow(position.y,3.);off=u*head;ago=age-pow(off,1./3.);vec3 p=mix(tip,to,off),w=normalize(to-tip),e=eye-p;float far=length(e);p+=normalize(cross(w,e)+1e-5)*q.x*max(.035,far*.0052)*(1.+1.1*max(0.,ago));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}",
    fragmentShader: "precision highp float;varying vec2 q;varying float off,ago;uniform float much,head,age;void main(){float near=mix(1.,smoothstep(0.,.016,off),min(1.,age*2.5)),x=abs(q.x),core=exp(-x*x*70.),glow=exp(-x*x*7.)*smoothstep(1.,.6,x),old=exp(-max(0.,ago)*1.5),nose=smoothstep(.10,.0,1.-q.y)*step(head,.999);vec3 c=vec3(1.,.93,.78)*core*(3.2+9.*nose)+vec3(1.,.60,.24)*glow*(.55+2.6*nose);gl_FragColor=vec4(c*old*near*much,1.);}" }));
  // (Its nose, a point of light that is seen all the way up.)
  const nose = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ ...ADDS, uniforms: u, vertexShader: "uniform vec3 tip,to;uniform float head;varying vec2 q;void main(){q=position.xy;vec4 v=viewMatrix*vec4(mix(tip,to,head),1.);v.xy+=q*max(.25,-v.z*.030);gl_Position=projectionMatrix*v;}", fragmentShader: "precision highp float;varying vec2 q;uniform float much,head;void main(){float d=length(q);if(d>1.)discard;gl_FragColor=vec4((vec3(1.,.95,.85)*exp(-d*d*260.)*9.+vec3(1.,.68,.32)*(.05/(.03+d*d*9.)-.005)*smoothstep(1.,.4,d))*much*step(head,.999),1.);}" }));
  for (const one of [line, nose]) { one.frustumCulled = false; one.visible = false; } let t = -1, met = true;
  return {
    meshes: [line, nose], get flies() { return t >= 0 && !met; },
    goes(tip, to) { u.tip.value.copy(tip); u.to.value.copy(to); t = 0; met = false; },
    /** Gives true in the picture in which it gets there. */
    step(dt, eye) { if (t < 0) return false; t += dt; u.eye.value.copy(eye); u.age.value = t / takes; u.head.value = Math.min(1, (t / takes) ** 3); u.much.value = 1 - Math.max(0, (t - stays) / 1.2); line.visible = nose.visible = u.much.value > 0; if (!line.visible) t = -1; const now = !met && t >= takes; if (now || t < 0) met = true; return now; },
    dispose() { for (const one of [line, nose]) { one.geometry.dispose(); one.material.dispose(); } },
  };
};

const MANY = 70;
/** What comes down on the world he stands on: streaks that come from where the other was. `over`: for how many seconds. */
export const createFalls = ({ over = 75, calm = false } = {}) => {
  const dice = sameDice(61), flat = new PlaneGeometry(2, 1, 1, 6), g = new InstancedBufferGeometry(), way = new Float32Array(MANY * 4), how = new Float32Array(MANY * 4); flat.translate(0, 0.5, 0); g.index = flat.index; g.setAttribute("position", flat.attributes.position);
  // (`way`: where in the sky it is first seen, round the place they come from, and how large it is; `how`: when, how long, how far it goes and which way it leans.)
  for (let n = 0; n < MANY; n += 1) { const a = dice() * 6.2832, out = 0.10 + 0.85 * dice() ** 0.8; way.set([Math.cos(a) * out, Math.sin(a) * out, dice(), 0.5 + 1.6 * dice() ** 4], n * 4); how.set([4 + (over - 6) * dice() ** 1.5, 0.7 + 1.6 * dice(), 0.16 + 0.34 * dice(), dice() - 0.5], n * 4); }
  g.setAttribute("way", new InstancedBufferAttribute(way, 4)); g.setAttribute("how", new InstancedBufferAttribute(how, 4)); g.instanceCount = MANY;
  const u = { middle: { value: new Vector3() }, eye: { value: new Vector3() }, since: { value: 0 }, much: { value: calm ? 0.5 : 1 } }, mesh = new Mesh(g, new ShaderMaterial({ ...ADDS, uniforms: u,
    vertexShader: "attribute vec4 way,how;uniform vec3 middle,eye;uniform float since;varying vec2 q;varying float t,big;void main(){q=position.xy;big=way.w;t=(since-how.x)/how.y;if(t<=0.||t>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}vec3 a=normalize(cross(vec3(0.,1.,0.),middle)),b=cross(middle,a),m=normalize(middle+a*way.x+b*way.y),go=normalize(a*way.x+b*(way.y-.9)+a*how.w*.4);go=normalize(go-m*dot(go,m));float d=(t-q.y*min(t,.34))*how.z;vec3 w=normalize(m+go*d),s=normalize(cross(go,w));w+=s*q.x*.0024*big*(1.-.7*q.y);gl_Position=projectionMatrix*viewMatrix*vec4(eye+w*7300.,1.);}",
    fragmentShader: "precision highp float;varying vec2 q;varying float t,big;uniform float much;void main(){float x=abs(q.x),k=exp(-x*x*9.)*pow(1.-q.y,2.2)*smoothstep(0.,.12,t)*smoothstep(1.,.62,t),head=exp(-q.y*34.)*exp(-x*x*5.);gl_FragColor=vec4((vec3(1.,.62,.30)*k*1.5+vec3(1.,.93,.8)*head*smoothstep(1.,.7,t)*3.2)*(.5+.6*big)*much,1.);}" })); mesh.frustumCulled = false; mesh.visible = false; let t = -1;
  return { mesh, begins(at = 0) { t = at; }, stops() { t = -1; mesh.visible = false; }, step(dt, eye, middle) { if (t < 0) return; t += dt; u.since.value = t; u.eye.value.copy(eye); u.middle.value.copy(middle); mesh.visible = t < over + 4; if (!mesh.visible) t = -1; }, dispose() { g.dispose(); mesh.material.dispose(); } };
};
