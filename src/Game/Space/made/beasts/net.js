/*! Open Historia — made worlds: how the body of an animal that walks is put together © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A body is one net of points. Each point says which part it belongs to, and the look (look.js) moves the parts: the trunk as it is, a neck along its bend, a leg from its hip over its knee to where the foot stands. So necks and legs are built
// straight here: a leg hangs down from 0 to -1, a neck reaches ahead (to -z) from 0 to 1, and how thick they are is in metres.
import { BufferAttribute, BufferGeometry } from "three";
import { rgb } from "../noise.js";

export const PART = Object.freeze({ trunk: 0, neck: 1, head: 2, jaw: 3, lamp: 4, leg: 5 }); // (5 to 8: the four legs, left and right in front, left and right behind.)
const TURN = Math.PI * 2, less = (p, q) => p.map((v, k) => v - q[k]), mixed = (a, b, k) => a.map((v, n) => v + (b[n] - v) * k);
/** A colour and how strongly it shines by itself (0 to 1). */
export const tone = (hex, glow = 0) => [...rgb(hex), glow];
export const blend = (...list) => (k) => { const at = Math.min(0.9999, Math.max(0, k)) * (list.length - 1), n = Math.floor(at); return mixed(list[n], list[n + 1] || list[n], at - n); };
export const createNet = (fine = 1) => {
  const pos = [], nor = [], on = [], dye = [], index = [], many = (n, least = 3) => Math.max(least, Math.round(n * fine));
  const net = {
    /** A sheet of nu by nv squares: at(u, v) a place, out(u, v) a place it faces away from, dyed(u, v) its colour; `part`, and `way(u, v)`: how far along that part a point is. */
    sheet(at, [nu, nv], { part = 0, dyed, out = null, way = (_, v) => v, sways = 0, always = 0 }) {
      const first = pos.length / 3, e = 1e-3;
      for (let j = 0; j <= nv; j += 1) for (let i = 0; i <= nu; i += 1) {
        const u = i / nu, v = j / nv, p = at(u, v), s = less(at(u + e, v), at(u - e, v)), t = less(at(u, Math.min(1, v + e)), at(u, Math.max(0, v - e))); let n = [s[1] * t[2] - s[2] * t[1], s[2] * t[0] - s[0] * t[2], s[0] * t[1] - s[1] * t[0]]; const from = out ? out(u, v) : null; if (Math.hypot(...n) < 1e-12) n = from ? less(p, from) : [0, 1, 0];
        const l = Math.hypot(...n) || 1, k = from && n.reduce((sum, c, q) => sum + c * (p[q] - from[q]), 0) < 0 ? -1 / l : 1 / l; pos.push(...p); nor.push(...n.map((c) => c * k)); on.push(way(u, v), part, sways, always); dye.push(...dyed(u, v));
      }
      const row = nu + 1; for (let j = 0; j < nv; j += 1) for (let i = 0; i < nu; i += 1) { const a = first + j * row + i, b = a + 1, c = a + row, d = c + 1; index.push(a, b, c, b, d, c); } return net;
    },
    /** Something round along a line: at(v) its middle, r(v) [how wide, how high], from v = 0 to 1. `along`: "z" (a body or a neck), "y" (a leg, a stalk). */
    tube(at, r, [around, rings], more) { const { along = "z" } = more; return net.sheet((u, v) => { const a = u * TURN, [x, y, z] = at(v), [w, h] = r(v, a); return along === "z" ? [x + Math.cos(a) * w, y + Math.sin(a) * h, z] : [x + Math.cos(a) * w, y, z + Math.sin(a) * h]; }, [many(around, 5), many(rings, 3)], { ...more, dyed: (u, v) => more.dyed(u, v, Math.sin(u * TURN)), out: (_, v) => at(Math.min(0.97, Math.max(0.03, v))) }); },
    ball([x, y, z], [w, h, d], [around, rings], more) { return net.sheet((u, v) => { const a = u * TURN, b = v * Math.PI, r = Math.sin(b); return [x + Math.cos(a) * r * w, y + Math.cos(b) * h, z + Math.sin(a) * r * d]; }, [many(around, 5), many(rings, 3)], { way: () => 0, ...more, out: () => [x, y, z] }); },
    /** A cap as the great mushrooms here have: round above, ribbed below. */
    cap([x, y, z], r, high, dyes, more) { const { top, under } = dyes; net.sheet((u, v) => { const a = u * TURN, q = Math.sin(v * Math.PI * 0.5) * r; return [x + Math.cos(a) * q, y + Math.cos(v * Math.PI * 0.5) ** 0.8 * high, z + Math.sin(a) * q]; }, [many(12, 6), many(5, 3)], { way: () => 0, ...more, out: () => [x, y - high, z], dyed: (_, v) => top(v) }); return net.sheet((u, v) => { const a = u * TURN, q = (1 - v) * r; return [x + Math.cos(a) * q, y - Math.sin(v * Math.PI) * high * 0.12 + v * high * 0.3, z + Math.sin(a) * q]; }, [many(12, 6), many(3, 2)], { way: () => 0, ...more, out: () => [x, y + high * 2, z], dyed: (_, v) => under(v) }); },
    done() { const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute("normal", new BufferAttribute(new Float32Array(nor), 3)); g.setAttribute("on", new BufferAttribute(new Float32Array(on), 4)); g.setAttribute("dyed", new BufferAttribute(new Float32Array(dye), 4)); g.setIndex(new BufferAttribute(new Uint32Array(index), 1)); return g; },
  };
  return net;
};
