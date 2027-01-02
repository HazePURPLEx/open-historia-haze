/*! Open Historia — made worlds: the tree of light of the Ordin © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// It is made of nothing but points of white light: threads that climb the trunk and part into ever thinner branches, leaves at their ends, and some of those let go and drift away, always to the same side. It floats; its foot touches nothing.
// It says nothing about what it is for. Two picture calls, and the same two in the mirror of the ground.
import { AdditiveBlending, BufferAttribute, BufferGeometry, Points, ShaderMaterial } from "three";
import { AIR, noted } from "../look.js";
import { hash, mix } from "../noise.js";
import { TREE } from "./ordinPlan.js";

const BIG = 1.5; // (How many times larger it stands there than it is drawn.)
const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((c) => c / l); }, lot = (k, n) => hash(k, n, 61) * 2 - 1;
/** All branches: [from, over, to, thickness there, thickness at the end, how often parted]. */
export const branches = () => {
  const all = [], ends = []; let own = 0;
  const grow = (from, way, long, thick, deep) => {
    own += 1; const me = own, over = unit(way), end = unit([way[0] * 1.12 + lot(me, 1) * 0.30, way[1] * (deep < 2 ? 0.8 : 0.72) + (deep > 3 ? 0.02 : 0.16) + lot(me, 2) * 0.16, way[2] * 1.12 + lot(me, 3) * 0.30]), mid = from.map((c, i) => c + over[i] * long * 0.5), to = mid.map((c, i) => c + end[i] * long * 0.5); all.push([from, mid, to, thick, thick * 0.62, deep]); if (deep >= 6) { ends.push([to, end]); return; } if (deep >= 4) ends.push([mid, end], [to, end]);
    const many = deep === 0 ? 5 : hash(me, 5, 61) > 0.45 ? 3 : 2, turn = hash(me, 6, 61) * Math.PI * 2; for (let k = 0; k < many; k += 1) { const a = turn + ((k + 0.3 * lot(me, 9 + k)) / many) * Math.PI * 2, wide = deep === 0 ? 1.5 : 0.55 + 0.25 * hash(me, 20 + k, 61), side = unit([Math.cos(a), deep === 0 ? 0.10 : 0.05, Math.sin(a) * 0.9]); if (deep === 0 && k === 0) { side[0] *= 0.25; side[2] *= 0.25; } const go = unit(end.map((c, i) => c + side[i] * wide)); go[1] = Math.max(go[1] + (deep === 1 || deep === 2 ? 0.55 * hash(me, 50 + k, 61) - 0.12 : 0), deep === 0 ? 0.13 : deep < 4 ? -0.10 : -0.42); grow(to.map((c, i) => mix(c, mid[i], k ? 0.35 * hash(me, 30 + k, 61) : 0)), unit(go), long * (deep === 0 ? 1.5 : 0.74 + 0.10 * hash(me, 40 + k, 61)), thick * (k ? 0.52 : 0.64), deep + 1); }
  };
  grow([0, 0, 0], [-0.10, 1, 0], 2.5, 0.78, 0); return { all, ends };
};
const SHAPE = `float pane=smoothstep(1.,.25,dot(vOn_,vOn_));`;
/** `all`: what the shaders of this world share. */
export const createTree = (all) => {
  const { all: wood, ends } = branches(), at = [], how = [], put = (p, size, bright, lot_) => { at.push(...p); how.push(size, bright, lot_, 0); }; let n = 0;
  for (const [a, b, c, r0, r1, deep] of wood) {
    // (Threads along the branch, a little twisted: so a trunk looks woven and not like a cloud.)
    const long = Math.hypot(...b.map((v, i) => v - a[i])) * 2, threads = Math.max(1, Math.round([30, 15, 9, 5, 3, 2, 1][deep])), step = [0.035, 0.037, 0.040, 0.046, 0.055, 0.065, 0.08][deep], many = Math.ceil(long / step);
    for (let t = 0; t < threads; t += 1) for (let k = 0; k < many; k += 1) { n += 1; const v = (k + hash(n, 1, 62)) / many, w = (t / threads) * Math.PI * 2 + v * (deep < 2 ? 1.5 : 2.4) + 0.10 * lot(n, 2), flare = deep === 0 ? 1 + 1.5 * Math.exp(-v * 7) : 1, r = mix(r0, r1, v) * 0.5 * flare * (deep > 3 ? 0.9 : 1), p = a.map((c0, i) => mix(mix(c0, b[i], v), mix(b[i], c[i], v), v)), q = unit(c.map((c1, i) => c1 - a[i])), s = unit(Math.abs(q[1]) < 0.9 ? [q[2], 0, -q[0]] : [1, 0, 0]), u = [q[1] * s[2] - q[2] * s[1], q[2] * s[0] - q[0] * s[2], q[0] * s[1] - q[1] * s[0]]; put(p.map((c0, i) => c0 + (s[i] * Math.cos(w) + u[i] * Math.sin(w)) * r), deep < 3 ? 0.017 : 0.014, 0.55 + 0.6 * hash(n, 3, 62), hash(n, 4, 62)); }
  }
  const woody = at.length / 3; for (const [[x, y, z], way] of ends) for (let k = 0; k < 40; k += 1) { n += 1; const s = 0.66 * hash(n, 5, 62) ** 0.6, a = hash(n, 6, 62) * Math.PI * 2, c = lot(n, 7), f = Math.sqrt(1 - c * c); put([x + way[0] * 0.25 + Math.cos(a) * f * s * 1.15, y + c * s * 0.7, z + way[2] * 0.25 + Math.sin(a) * f * s * 1.15], 0.026 + 0.034 * hash(n, 8, 62), 0.5 + 0.9 * hash(n, 9, 62), hash(n, 10, 62)); }
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(at), 3)); g.setAttribute("how", new BufferAttribute(new Float32Array(how), 4));
  // (What drifts away: from an end of a branch, more of them where the crown already leans.)
  const many = 7000, from = new Float32Array(many * 3), more = new Float32Array(many * 4); for (let k = 0; k < many; k += 1) { let e = ends[Math.floor(hash(k, 1, 63) * ends.length)][0]; for (let t = 2; t < 5; t += 1) { const o = ends[Math.floor(hash(k, t, 63) * ends.length)][0]; if (-o[0] + o[1] * 0.3 > -e[0] + e[1] * 0.3) e = o; } from.set(e.map((c, i) => c + 0.5 * lot(k, 12 + i)), k * 3); more.set([0.024 + 0.03 * hash(k, 8, 63), 0.6 + 0.8 * hash(k, 9, 63), hash(k, 10, 63), hash(k, 11, 63)], k * 4); }
  const loose = new BufferGeometry(); loose.setAttribute("position", new BufferAttribute(from, 3)); loose.setAttribute("how", new BufferAttribute(more, 4));
  const look = (drifts) => noted(new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: all,
    vertexShader: `attribute vec4 how;uniform float seconds;uniform vec3 eye;uniform vec2 mfPoint;uniform float mfOver;varying float vBright;varying vec3 vAt;
    void main(){vec3 p=position;/* (The crown leans the way its leaves go.) */p.x-=.07*pow(max(0.,p.y-3.),1.35);float b=how.y,s=how.x;${drifts ? `float t=fract(how.z+seconds*(.035+.02*how.w)),go=t*t*.55+t*.45;p+=vec3(-go*(7.5+5.5*how.w),go*(1.6*how.w-.9)+.35*sin(t*9.+how.z*40.)*t,.9*sin(t*6.+how.w*30.)*t);b*=smoothstep(0.,.06,t)*smoothstep(1.,.45,t)*1.15;s*=1.-.35*t;` : `float sway=max(0.,p.y-3.)*.012;p.x+=sway*sin(seconds*.55+p.x*.35+p.z*.2)+sway*.4*sin(seconds*1.3+p.y);p.y+=.05*sin(seconds*.4);b*=.82+.18*sin(seconds*(.7+how.z)+how.z*50.);`}
    vAt=p*${BIG.toFixed(2)}+vec3(${TREE.x.toFixed(1)},${TREE.foot.toFixed(2)},${TREE.z.toFixed(1)});vec4 q=viewMatrix*vec4(vAt,1.);gl_Position=projectionMatrix*q;/* (A point never gets smaller than one of the screen's: it gets fainter instead.) */ float wide=s*2.*projectionMatrix[1][1]*mfPoint.y/max(.1,-q.z);gl_PointSize=clamp(wide,1.35,22.);vBright=b*pow(min(1.,wide/1.35),1.7)*(mfOver>-9e3?.6:1.);}`,
    fragmentShader: `precision highp float;varying float vBright;varying vec3 vAt;uniform float mfOver;${AIR}void main(){if(vAt.y<mfOver)discard;vec2 vOn_=gl_PointCoord*2.-1.;${SHAPE}vec3 c=vec3(.80,.91,1.)*vBright*(film>.5?1.0:.5)*pane;float off=distance(vAt,eye);c*=exp(-pow(off*thick.x,1.35));gl_FragColor=vec4(shown(c),1.);\n#include <colorspace_fragment>\n}` }), all);
  const meshes = [[g, look(false)], [loose, look(true)]].map(([net, m]) => { const mesh = new Points(net, m); mesh.frustumCulled = false; mesh.renderOrder = 11; mesh.userData.what = "tree"; return mesh; });
  return { meshes, many: at.length / 3 + many, woody, dispose() { for (const { geometry, material } of meshes) { geometry.dispose(); material.dispose(); } } };
};
