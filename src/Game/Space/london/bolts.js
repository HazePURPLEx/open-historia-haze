/*! Open Historia — London: gold and blue lightning that wakes in him © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// It runs over his hands and coat, leaps from one hanging drop to the next and crawls over the wet stone. It passes over people: no strand comes near anybody.
import { AdditiveBlending, BufferAttribute, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, ShaderMaterial, Vector3 } from "three";

export const GOLD = [1, .46, .05], BLUE = [.07, .28, 1];
const MOST = 5200, CLEAR = .62, dice = (seed) => () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
/** A jagged way from a to b: points, each half pushed aside by less than the one before. */
export const jagged = (a, b, go, rough = .16, levels = 5) => { let row = [a, b]; for (let n = 0, much = a.distanceTo(b) * rough; n < levels; n += 1, much *= .54) { const next = [row[0]]; for (let i = 1; i < row.length; i += 1) next.push(row[i - 1].clone().lerp(row[i], .42 + .16 * go()).add(new Vector3(go() - .5, go() - .5, go() - .5).multiplyScalar(much * 2)), row[i]); row = next; } return row; };
/** Is this at least CLEAR away from everybody ([x, z])? */
export const clearOf = (p, people) => people.every(([x, z]) => Math.hypot(p.x - x, p.z - z) > CLEAR);

/** `drops`: where drops hang that it may leap to; `skin`: [[place, way out]] on his coat and hands; `hands`: where it starts; `stone`: how high the ground is. All as Vector3. */
export const createBolts = (all, { people = [], stone = 0 }) => {
  const g = new InstancedBufferGeometry(), put = (name, size) => { const one = new InstancedBufferAttribute(new Float32Array(MOST * size), size); one.setUsage(35048); g.setAttribute(name, one); return one; }; g.setAttribute("position", new BufferAttribute(new Float32Array([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const from = put("from", 4), to = put("to", 4), hue = put("hue", 4); g.instanceCount = 0;
  const mesh = new Mesh(g, new ShaderMaterial({ side: 2, transparent: true, depthWrite: false, toneMapped: false, blending: AdditiveBlending, uniforms: all, vertexShader: "attribute vec4 from,to,hue;varying vec2 vOn;varying vec4 vHue;varying float vLong;void main(){vec4 a=modelViewMatrix*vec4(from.xyz,1.),b=modelViewMatrix*vec4(to.xyz,1.);vec3 way=b.xyz-a.xyz;float l=length(way),s=mix(from.w,to.w,position.x);vec3 o=normalize(cross(way/max(l,1e-5),normalize(a.xyz)));float r=max(s,.0011*-a.z);vec3 p=mix(a.xyz,b.xyz,position.x)+way/max(l,1e-5)*(position.x*2.-1.)*r*2.4+o*position.y*r*9.;vOn=vec2(mix(-r*2.4,l+r*2.4,position.x)/r,position.y*9.);vLong=l/r;vHue=vec4(hue.rgb,hue.a*s/r*smoothstep(.22,.75,-a.z));gl_Position=projectionMatrix*vec4(p,1.);}",
    fragmentShader: "varying vec2 vOn;varying vec4 vHue;varying float vLong;void main(){float x=vOn.x<0.?-vOn.x:max(0.,vOn.x-vLong),d=length(vec2(x,vOn.y));float core=exp(-d*d*1.1),near=exp(-d*.95),far=exp(-d*.42)*smoothstep(9.,5.,d);vec3 c=mix(vHue.rgb,vec3(1.),.42)*core*2.1+vHue.rgb*(near*.95+far*.13);c*=vHue.a;gl_FragColor=vec4(c/(1.+.18*max(c.r,max(c.g,c.b))),1.);}" })); mesh.frustumCulled = false; mesh.renderOrder = 9;
  let many = 0; const line = (points, wide, colour, much, thin = .25) => { const n = points.length - 1; for (let i = 0; i < n && many < MOST; i += 1, many += 1) { const w = (k) => wide * (1 - (1 - thin) * (k / n)); from.setXYZW(many, points[i].x, points[i].y, points[i].z, w(i)); to.setXYZW(many, points[i + 1].x, points[i + 1].y, points[i + 1].z, w(i + 1)); hue.setXYZW(many, ...colour, much); } };
  return {
    mesh, touched: [],
    /** Another moment of it, `much` 0 to 1. */
    strikes(seed, much, { hands, drops, skin }) {
      const go = dice(seed * 7919 + 13), other = (c) => (c === GOLD ? BLUE : GOLD); many = 0; this.touched = []; const left = drops.filter((p) => clearOf(p, people));
      hands.forEach((hand, h) => { for (let chain = 0; chain < 3; chain += 1) { let at = hand, colour = (h + chain) % 2 ? BLUE : GOLD; const way = new Vector3(go() - .5, go() * .5 - .05, go() - .5).normalize(); for (let jump = 0; jump < Math.round(7 * much); jump += 1) {
        let best = -1, least = 1e9; left.forEach((p, n) => { const d = p.distanceTo(at); if (d < .12 || d > 1.15) return; const mid = p.clone().lerp(at, .5); if (!clearOf(mid, people)) return; const cost = d * (1.5 - p.clone().sub(at).normalize().dot(way)); if (cost < least) { least = cost; best = n; } }); if (best < 0) break;
        const [p] = left.splice(best, 1), wide = .0019 * (1 - jump * .09), main = jagged(at, p, go); line(main, wide, colour, much, .8); line(jagged(at, p, go, .22), wide * .42, other(colour), much * .8, .6); this.touched.push([p, colour]);
        for (let k = 0; k < 3; k += 1) { const a = main[Math.floor(4 + go() * (main.length - 8))], b = a.clone().add(new Vector3(go() - .5, go() - .6, go() - .5).multiplyScalar(.42)); if (clearOf(b, people)) line(jagged(a, b, go, .2, 4), wide * .4, k ? colour : other(colour), much * .7, .1); } at = p; if (go() < .35) colour = other(colour);
      } } });
      // (Over cloth and skin: short strands that keep close to it.)
      const whole = !drops.length; for (let n = 0; n < (whole ? 46 : 34) * much && skin.length; n += 1) { const [a, out] = skin[Math.floor(go() * skin.length)], near = skin.filter(([p]) => { const d = p.distanceTo(a); return d > .03 && d < (whole ? .42 : .20); }); if (!near.length) continue; const [b, way] = near[Math.floor(go() * near.length)], row = jagged(a.clone().addScaledVector(out, .004), b.clone().addScaledVector(way, .004), go, .12, 4), lift = out.clone().add(way).normalize(); row.forEach((p, i) => p.addScaledVector(lift, .022 * (whole ? 2 : 1) * Math.sin((i / (row.length - 1)) * Math.PI))); line(row, whole ? .0015 : .0008, n % 2 ? GOLD : BLUE, much * .9, .7); }
      // (Along the wet stone.)
      if (stone > -50) { const foot = hands[0].clone().lerp(hands.at(-1), .5); for (let n = 0; n < 6 * much; n += 1) { const a = go() * 6.283; let p = new Vector3(foot.x + Math.cos(a) * .3, stone + .012, foot.z + Math.sin(a) * .3); for (let k = 0, w = a; k < 3; k += 1) { w += (go() - .5) * 1.1; const q = new Vector3(p.x + Math.cos(w) * .42, stone + .012, p.z + Math.sin(w) * .42); if (!clearOf(q, people)) break; const row = jagged(p, q, go, .17, 4); for (const one of row) one.y = stone + .010 + .012 * go(); line(row, .0015 * (1 - k * .25), (n + k) % 2 ? GOLD : BLUE, much, .7); p = q; } } }
      g.instanceCount = many; for (const one of [from, to, hue]) { one.needsUpdate = true; one.addUpdateRange?.(0, many * one.itemSize); }
    },
  };
};
