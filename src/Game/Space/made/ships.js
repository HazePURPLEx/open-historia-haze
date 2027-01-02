/*! Open Historia — made worlds: how ships fly over a city © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Lanes of a city (`say.city.lanes`) that say `ship` are flown here and not by city.js: each kind in its own way. All of it follows from the time alone, so nothing is carried from one picture to the next.
//   { ship: true, shape, along, every, speed, size: [least, most], loose, flock, empty, heavy, trail: [how long, how wide, how bright], ends, halt }
//   every    about so many metres from one place in the lane to the next (a whole number of them fills it); `empty`: how many of the places nobody flies in (0 to 1), so that there are gaps; `flock`: up to so many fly close together in one place
//   shoal    those of a `flock` swim in a loose shoal, not one behind the other
//   loose    so many metres to each side they keep their own way in; `tall`: so many up and down (0.6 of `loose` if it isn't said)
//   heavy    how little it leans into a bend: 0 as a bird does, 1 hardly at all
//   swims    it swims: its tail beats and its fins rise and fall, the shorter it is the faster; and `trail` is then a soft light in the water round it
//   halt     { at, down, aside, falls, stays, away, many }: ships that call somewhere: at so many metres of the lane each stands in the air, sinks by `down` metres and slides `aside` metres to its right (less than 0: to its left) in `falls` seconds (first aside, then down), stays so many seconds, comes back and goes on; the next comes `away` seconds after it. `many`: so many are on their way at once, evenly apart
// A row is as spread.js has it, but for a ship the last number is 2 and more, and the three before it are how far it leans to its side, how far its nose is up, and 1, or for what swims 1 and a thousandth of its length (look.js).
import { AdditiveBlending, BufferAttribute, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, ShaderMaterial } from "three";
import { lineOf } from "./city.js";
import { AIR } from "./look.js";
import { clamp, hash, mix } from "./noise.js";
import { SHIPS } from "./kitShips.js";
import { ROW } from "./spread.js";

const G = 9.8, soft = (t) => { const k = clamp(t); return k * k * (3 - 2 * k); }, LEAN = 0.72;
/** A line as lineOf gives it is straight for 8 metres at a time. Here it is a true curve, with how fast it turns and climbs on top: at(metres) gives [x, y, z, turn, turn for each metre, climb for each metre]. */
const curve = (line) => {
  const many = Math.max(4, Math.ceil(line.long / 6)), step = line.long / many, W = 6, own = new Float64Array((many + 1) * W), p = [0, 0, 0, 0];
  for (let i = 0; i <= many; i += 1) for (let k = -4; k <= 4; k += 1) { line.at(i * step + (k * 3 * Math.min(i, many - i, 4)) / 4, p); for (let q = 0; q < 4; q += 1) own[i * W + q] += (p[q] * (5 - Math.abs(k))) / 25; }
  for (let i = 0; i <= many; i += 1) { const a = Math.max(0, i - 6), b = Math.min(many, i + 6), far = (b - a) * step; own[i * W + 4] = (own[b * W + 3] - own[a * W + 3]) / far; own[i * W + 5] = (own[b * W + 1] - own[a * W + 1]) / far; }
  return { long: line.long, at(s, to) { const t = clamp(s / line.long) * many, i = Math.min(many - 1, Math.floor(t)), f = t - i, a = Math.max(0, i - 1) * W, b = i * W, c = b + W, d = Math.min(many, i + 2) * W; for (let q = 0; q < W; q += 1) { const v = own[b + q], w = own[c + q], u = own[a + q], z = own[d + q]; to[q] = v + 0.5 * f * (w - u + f * (2 * u - 5 * v + 4 * w - z + f * (3 * (v - w) + z - u))); } return to; } };
};
// How a loose shoal swims: how far each is behind the first, and to which side.
const SHOAL = [[0, 0], [7, -11], [13, 11], [29, 0.5], [35, -11.5]];
/** Numbers of one trail: four points from the ship backwards, how wide and how bright. */
export const TRAIL = 14;
/** Where all ships are at a time: `rows(seconds)` gives { shape: [list, how many] } and fills `trails`. */
export const createShips = (lanes, seed = 1) => {
  const all = lanes.filter((one) => one.ship).map((one, n) => { const line = curve(lineOf(one.along)), { flock = 1, halt = null } = one, places = halt ? halt.many ?? 1 : Math.max(1, Math.floor(line.long / one.every)); return { flock, halt, empty: 0, heavy: 0, loose: 0, ends: 260, size: [1, 1], trail: null, ...one, n: n + 1, line, places, every: line.long / places, many: places * flock }; });
  // (In a flock one flies behind the other by more than its own length, and a flock stays clear of the next. At `opens` and `shuts` even one that strays has grown out of nothing and gone again.)
  for (const one of all) { one.length = SHIPS[one.shape][3] * (one.size[0] + one.size[1]); one.gap = 2.6 * SHIPS[one.shape][3] * one.size[1]; const span = one.shoal ? SHOAL[one.flock - 1][0] + 2 : (one.flock - 1) * (one.gap + 5); one.strays = clamp(1 - (span + one.gap + 15) / one.every, 0, 0.62); one.opens = (one.every * one.strays) / 2; one.shuts = one.line.long - one.opens - span; }
  const sums = {}; for (const one of all) sums[one.shape] = (sums[one.shape] || 0) + one.many; const out = Object.fromEntries(Object.entries(sums).map(([name, many]) => [name, [new Float32Array(many * ROW), many]])), most = all.reduce((sum, one) => sum + (one.trail ? one.many : 0), 0), trails = { list: new Float32Array(most * TRAIL), many: 0 }, p = [0, 0, 0, 0, 0, 0], q = [0, 0, 0, 0, 0, 0], from = {};
  const put = (one, way, side, up, big, sink, still, luck) => {
    const { line, speed, heavy, shape, trail } = one, o = (from[shape] = (from[shape] ?? -ROW) + ROW), list = out[shape][0]; line.at(way, p); const rate = p[4] * speed * still, climb = p[5], c = Math.cos(p[3]), s = Math.sin(p[3]);
    list[o] = p[0] + c * side; list[o + 1] = p[1] + up - sink; list[o + 2] = p[2] + s * side; list[o + 3] = p[3]; list[o + 4] = list[o + 5] = big; list[o + 6] = clamp(-Math.atan((speed * rate) / G) * mix(1.15, 0.16, heavy), -LEAN, LEAN); list[o + 7] = Math.atan(climb) * mix(0.9, 0.35, heavy) * still; list[o + 8] = 1 + (one.swims ? one.length / 1000 : 0); list[o + 9] = 2 + luck * 0.99;
    if (!trail || big <= 0 || still < 0.05) return; const [long, wide, bright] = trail, at = trails.many * TRAIL, to = trails.list; trails.many += 1; for (let k = 0; k < 4; k += 1) { line.at(way - ((one.back ?? 3) * big + (long * still * k) / 3), q); const a = Math.cos(q[3]), b = Math.sin(q[3]); to[at + k * 3] = q[0] + a * side; to[at + k * 3 + 1] = q[1] + up - sink; to[at + k * 3 + 2] = q[2] + b * side; } to[at + 12] = wide * big * (one.swims ? -1 : 1); to[at + 13] = bright * still;
  };
  return { many: all.reduce((sum, one) => sum + one.many, 0), trails, rows(seconds) {
    trails.many = 0; for (const name of Object.keys(out)) from[name] = -ROW;
    for (const one of all) {
      const { line, speed, every, places, flock, n, loose, empty, ends, size, halt, tall = loose * 0.6, gap, strays, opens, shuts } = one;
      if (halt) { // (It comes to rest and goes off again as evenly as it can.)
        const { at: there, down = 0, aside = 0, falls = 9, stays, away } = halt, after = line.long - there, comes = (2 * there) / speed, goes = (2 * after) / speed, round = comes + falls + stays + falls + goes + away;
        for (let j = 0; j < places; j += 1) {
          const now = seconds + (one.first ?? 0) + (j * round) / places, turn = Math.floor(now / round), t = now - turn * round, who = turn * places - j, a = t - comes, b = a - falls, c = b - stays, d = c - falls; let way = there, still = 0, in_ = 0;
          if (a < 0) { const k = t / comes; way = there * (1 - (1 - k) ** 2); still = 1 - k; } else if (b < 0) in_ = a / falls; else if (c < 0) in_ = 1; else if (d < 0) in_ = 1 - c / falls; else { const k = Math.min(1, d / goes); way = there + after * k * k; still = k; }
          put(one, way, aside * soft(in_ * 1.6), 0, d > goes ? 0 : mix(size[0], size[1], hash(who, n, seed + 9)) * clamp(Math.min(way, line.long - way) / ends), down * soft(aside ? in_ * 1.6 - 0.6 : in_), still, hash(who, n, seed + 3));
        } continue;
      }
      const round = places * every, gone = (one.first ?? 0) + seconds * speed;
      for (let k = 0; k < places; k += 1) {
        const at = k * every + gone, turns = Math.floor(at / round), who = k - turns * places, base = at - turns * round + (hash(who, n, seed) - 0.5) * every * strays, none = hash(who, n, seed + 1) < empty, here = 1 + Math.floor(hash(who, n, seed + 2) * flock * 0.999);
        for (let j = 0; j < flock; j += 1) {
          const luck = hash(who * 7 + j, n, seed + 3), [behind, beside] = one.shoal ? SHOAL[j] : [j * (gap + 3) + 4 * luck, 0], way = base - behind - (one.shoal ? Math.sin(seconds * 0.21 + luck * 50) : 0), own = hash(who * 7 + j, n, seed + 4) - 0.5, high = hash(who * 7 + j, n, seed + 5) - 0.5, sway = 0.12 * Math.sin(seconds * (0.23 + 0.2 * luck) + luck * 40), side = beside + loose * clamp((hash(who, n, seed + 6) - 0.5) * 1.1 + (one.shoal ? 0 : own * (j ? 1.3 : 0.4) + (j ? (j % 2 ? 0.45 : -0.45) : 0)) + sway, -1, 1), up = tall * clamp((hash(who, n, seed + 7) - 0.5) * 1.7 + (j ? high * 0.9 : 0) + 0.10 * Math.sin(seconds * 0.4 + luck * 30), -1, 1);
          put(one, clamp(way, 0, line.long), side, up, none || j >= here ? 0 : mix(size[0], size[1], luck) * clamp(Math.min(way - opens, shuts - way) / ends), 0, 1, luck);
        }
      }
    } return out;
  } };
};
/** The light they leave behind: one net for all of them, a ribbon that always shows its flat side. `show(trails)` after each `rows`. */
export const createTrails = (all, most) => {
  const g = new InstancedBufferGeometry(), STEPS = 12, at = new Float32Array((STEPS + 1) * 6), index = []; for (let k = 0; k <= STEPS; k += 1) { at.set([-1, (k / STEPS) ** 1.5, 0, 1, (k / STEPS) ** 1.5, 0], k * 6); if (k) index.push(k * 2 - 2, k * 2 - 1, k * 2, k * 2 - 1, k * 2 + 1, k * 2); } g.setAttribute("position", new BufferAttribute(at, 3)); g.setIndex(index);
  const own = ["a_", "b_", "c_", "d_"].map((name) => { const one = new InstancedBufferAttribute(new Float32Array(most * 3), 3).setUsage(DynamicDrawUsage); g.setAttribute(name, one); return one; }), how = new InstancedBufferAttribute(new Float32Array(most * 2), 2).setUsage(DynamicDrawUsage); g.setAttribute("how", how);
  const look = new ShaderMaterial({ uniforms: all, transparent: true, depthWrite: false, blending: AdditiveBlending, side: 2, toneMapped: false,
    vertexShader: "attribute vec3 a_,b_,c_,d_;attribute vec2 how;uniform vec3 eye;varying vec3 vAt;varying vec3 vOn;void main(){float t=position.y,u=t*3.,k0=-(u-1.)*(u-2.)*(u-3.)/6.,k1=u*(u-2.)*(u-3.)*.5,k2=-u*(u-1.)*(u-3.)*.5,k3=u*(u-1.)*(u-2.)/6.;vec3 p=a_*k0+b_*k1+c_*k2+d_*k3,w=normalize(a_-d_+vec3(1e-4)),s=cross(w,p-eye);s/=max(length(s),1e-3);float r=how.x<0.?-how.x*(.3+.7*smoothstep(0.,.45,t))*(1.-.35*t):how.x*(.35+.65*smoothstep(0.,.12,t))*(1.-.55*t);p+=s*position.x*max(r,distance(p,eye)*.0011);vAt=p;vOn=vec3(position.x,how.x<0.?-1.-t:t,how.y*min(1.,r/max(distance(p,eye)*.0011,1e-3)));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}",
    fragmentShader: `precision highp float;varying vec3 vAt;varying vec3 vOn;${AIR}void main(){float t=vOn.y,x=abs(vOn.x);if(t<-.5){float b_=-1.-t,g_=(1.-x*x)*(1.-.35*x)*smoothstep(0.,.42,b_)*(1.-smoothstep(.45,1.,b_));vec3 s_=vec3(.03,.30,.32)*g_*g_*vOn.z*mix(.10,1.,lamps)*exp(-pow(length(vAt-eye)*thick.x,1.35));gl_FragColor=vec4(film>.5?s_/(1.+.4*max(s_.r,max(s_.g,s_.b))):s_,1.);return;}float core=pow(max(0.,1.-x),2.4),fade=pow(1.-t,2.2)*smoothstep(0.,.015,t);vec3 c=mix(vec3(.05,.52,.60),vec3(.62,.96,1.),core*pow(1.-t,5.))*core*fade*vOn.z*mix(.16,1.5,lamps);c*=exp(-pow(length(vAt-eye)*thick.x,1.35));gl_FragColor=vec4(film>.5?c/(1.+.4*max(c.r,max(c.g,c.b))):c,1.);}` });
  const mesh = new Mesh(g, look); mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.renderOrder = 12; mesh.visible = false; g.instanceCount = 0;
  return { mesh, show({ list, many }) { const eye = all.eye.value; let k = 0; for (let n = 0; n < many; n += 1) { const o = n * TRAIL; if (Math.hypot(list[o] - eye.x, list[o + 1] - eye.y, list[o + 2] - eye.z) > 3200) continue; for (let i = 0; i < 4; i += 1) own[i].array.set([list[o + i * 3], list[o + i * 3 + 1], list[o + i * 3 + 2]], k * 3); how.array[k * 2] = list[o + 12]; how.array[k * 2 + 1] = list[o + 13]; k += 1; } g.instanceCount = k; mesh.visible = k > 0; for (const one of [...own, how]) { one.clearUpdateRanges(); one.addUpdateRange(0, k * one.itemSize); one.needsUpdate = true; } }, dispose() { g.dispose(); look.dispose(); } };
};
