/*! Open Historia — a world that machines have cut into exact blocks © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For a world whose theme has `slabs` (runtime/space/age/worldThemes.js). Nothing on it is natural any more: its ground is blocks of cast grey, with trenches between them that run dead straight, and which block
// stands how high follows one rule all round the globe. The blocks lie along the same net as the pieces the ground is drawn in (tiles.js), and every width is a power of two of its finest step,
// so that each edge falls on a line of points and stays straight from any height. Pure.
import { SIDE, cutsOf, longOf } from "./tiles.js";

const Q = Math.PI / 4, EXACT = 0.02;
/** How wide everything is, in steps of about a metre: a whole block, one of its sixteen fields, one of the plates of a field; and the trenches between each of them. */
export const WIDE = Object.freeze({ block: 1024, field: 256, plate: 64, canal: 64, trench: 8 });
const whole = (v, wide) => ((v % wide) + wide) % wide;
/** What stands on a block, by one rule: [from, to] in steps along it and across it, how high (metres), and in which of its fields. `stone`: slabs in ranks along both sides of every canal that runs one way; `tower`; `pillar`: in squares of forty-nine. */
const STONE = Object.freeze({ high: 118, every: 96, from: 88, long: 48, near: [76, 92], far: [996, 1012] }), TOWER = Object.freeze({ from: 88, wide: 96, high: 260 }), PILLAR = Object.freeze({ from: 32, every: 32, wide: 8, many: 7, high: 27 });
const stoneAt = (x, y) => ((x >= STONE.near[0] && x < STONE.near[1]) || (x >= STONE.far[0] && x < STONE.far[1])) && y >= STONE.from && y < STONE.from + STONE.every * 9 && (y - STONE.from) % STONE.every < STONE.long;
const TIERS = [[0, 0.52], [10, 0.86], [20, 1]];
/** `radius`: half across the world, in metres; `levelAt(face, a, b)`: how high the land would lie there; `steps`: how high a step from block to block is, one from field to field, how deep a canal is and how deep a trench, in metres. */
export const createSlabs = ({ radius, levelAt, steps: [block, field, canal, trench] }) => {
  const step = longOf(cutsOf(radius), radius) / SIDE, half = (radius * Q) / step, held = new Map();
  // How high a whole block lies: as the land did, in even steps, and by the rule.
  const blockAt = (face, i, j) => { const key = (face * 65536 + i + 32768) * 65536 + j + 32768; let its = held.get(key); if (its === undefined) { if (held.size > 4000) held.clear(); its = Math.round(levelAt(face, ((i + 0.5) * WIDE.block * step) / radius, ((j + 0.5) * WIDE.block * step) / radius) / block) * block; held.set(key, its); } return its; };
  const fieldAt = (i, j, m, n) => (((m + i) ^ (n + j)) & 3) * field;
  // At a point of the net, which `a` and `b` count from the middle of the face. (`all`: with what stands there, which from further off ranks.js draws alone.)
  const point = (face, a, b, all) => {
    const i = Math.floor(a / WIDE.block), j = Math.floor(b / WIDE.block), x = whole(a, WIDE.block), y = whole(b, WIDE.block), base = blockAt(face, i, j); if (x < WIDE.canal || y < WIDE.canal) return Math.min(base, blockAt(face, i - 1, j), blockAt(face, i, j - 1), blockAt(face, i - 1, j - 1)) - canal;
    if (all && stoneAt(x, y)) return base + STONE.high; if (x < 128 || x >= 976 || y < 80) return base; // (A quay along each canal.)
    const m = x >> 8, n = y >> 8, p = x & 255, q = y & 255; if (p < WIDE.trench || q < WIDE.trench) return base - trench; const level = base + fieldAt(i, j, m, n); if (!all) return level; const kind = (m & 1) + 2 * (n & 1);
    if (kind === 3) { const in_ = Math.min(p - TOWER.from, TOWER.from + TOWER.wide - 1 - p, q - TOWER.from, TOWER.from + TOWER.wide - 1 - q); if (in_ >= 0) return level + TOWER.high * TIERS[in_ < 10 ? 0 : in_ < 20 ? 1 : 2][1]; }
    if (kind === 1 && p >= PILLAR.from && q >= PILLAR.from && p < 256 && q < 256 && (p - PILLAR.from) % PILLAR.every < PILLAR.wide && (q - PILLAR.from) % PILLAR.every < PILLAR.wide) return level + PILLAR.high; return level;
  };
  return {
    step, half,
    /** At a place on the globe, one long. `fine`: how far apart the points lie that are asked for, in metres. */
    at(x, y, z, fine = 0) {
      const { face, a: a_, b: b_ } = spotAt(x, y, z, half), all = fine < step * 1.5; let a = a_, b = b_; if (Math.abs(a - Math.round(a)) < EXACT) a = Math.round(a); if (Math.abs(b - Math.round(b)) < EXACT) b = Math.round(b);
      const i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, one = point(face, i, j, all); if (!u && !v) return one; const two = u ? point(face, i + 1, j, all) : one, three = v ? point(face, i, j + 1, all) : one, four = u && v ? point(face, i + 1, j + 1, all) : u ? two : three; return (one + (two - one) * u) * (1 - v) + (three + (four - three) * u) * v;
    },
    /** What stands on one block, as boxes: { kind, a, b (its corner), wide, long (in steps), foot, high (metres) }. (One step wider to one side than the rule has it: from there the ground's own points go up to it.) */
    on(face, i, j) {
      const base = blockAt(face, i, j), A = i * WIDE.block, B = j * WIDE.block, out = [], add = (kind, x, y, wide, long, foot, high) => out.push({ kind, a: A + x - 1, b: B + y - 1, wide: wide + 1, long: long + 1, foot, high });
      for (let k = 0; k < 9; k += 1) for (const [from, to] of [STONE.near, STONE.far]) add("stone", from, STONE.from + k * STONE.every, to - from, STONE.long, base, STONE.high);
      for (let n = 0; n < 4; n += 1) for (let m = 0; m < 4; m += 1) { const kind = (m & 1) + 2 * (n & 1), level = base + fieldAt(i, j, m, n), x = m * 256, y = n * 256; if (kind === 3 && x + TOWER.from + TOWER.wide < 976) TIERS.forEach(([in_, up], k) => add("tower", x + TOWER.from + in_, y + TOWER.from + in_, TOWER.wide - 2 * in_, TOWER.wide - 2 * in_, k ? level + TOWER.high * TIERS[k - 1][1] : level, TOWER.high * (up - (k ? TIERS[k - 1][1] : 0)))); if (kind === 1) for (let p = 0; p < PILLAR.many; p += 1) for (let q = 0; q < PILLAR.many; q += 1) add("pillar", x + PILLAR.from + p * PILLAR.every, y + PILLAR.from + q * PILLAR.every, PILLAR.wide, PILLAR.wide, level, PILLAR.high); }
      return out;
    },
  };
};
/** Which face of the net a place on the globe lies on, and where, in steps from its middle. */
export const spotAt = (x, y, z, half) => { const X = Math.abs(x), Y = Math.abs(y), Z = Math.abs(z); let face, s, t; if (Z >= X && Z >= Y) { face = z > 0 ? 0 : 2; s = z > 0 ? x / Z : -x / Z; t = y / Z; } else if (X >= Y) { face = x > 0 ? 1 : 3; s = x > 0 ? -z / X : z / X; t = y / X; } else { face = y > 0 ? 4 : 5; s = x / Y; t = y > 0 ? -z / Y : z / Y; } return { face, a: (Math.atan(s) / Q) * half, b: (Math.atan(t) / Q) * half }; };
/** Where a point of a face is, `a` and `b` as angles from its middle (tiles.js FACES). */
export const faceAt = (face, a, b) => { const s = Math.tan(a), t = Math.tan(b), k = 1 / Math.sqrt(1 + s * s + t * t); return [[s, t, 1], [1, t, -s], [-s, t, -1], [-1, t, s], [s, 1, -t], [s, -1, t]][face].map((one) => one * k); };
/** In the ground's own sums (scene.js), last of all: cast grey, plate by plate, with a fine seam round each. `unit`: how long a step is, in metres. */
export const CAST = `{vec2 p_=g/unit,w_=max(fwidth(p_),vec2(1e-4));vec3 F_=normalize(cross(dFdx(vAt),dFdy(vAt)));if(dot(F_,cameraPosition-vAt)<0.)F_=-F_;float flat_=smoothstep(.80,.97,dot(F_,normalize(vAt+vec3(0.,globe,0.))));
  #define SEAM_(q_,s_,l_) (1.-(1.-clamp((l_-abs(mod(q_.x+s_*.5,s_)-s_*.5))/w_.x+.5,0.,1.)*min(1.,l_*2./w_.x))*(1.-clamp((l_-abs(mod(q_.y+s_*.5,s_)-s_*.5))/w_.y+.5,0.,1.)*min(1.,l_*2./w_.y)))
  vec2 id_=floor(p_/16.),id2_=floor(p_/64.);float luck_=fract(sin(dot(id_,vec2(12.9898,78.233)))*43758.5453),luck2_=fract(sin(dot(id2_,vec2(39.346,11.135)))*24634.6345);
  float tone_=.96+.05*(luck_-.5)+.10*(luck2_-.5)+.07*(wide.r-.5)+.05*(mid.g-.5)*some+.05*(fine.r-.5)*some;
  vec3 cast_=mix(dust,sand,.5)*tone_;cast_*=1.-.55*SEAM_(p_,64.,.11);cast_*=1.-.38*SEAM_(p_,16.,.045)*smoothstep(700.,200.,off);cast_*=1.-.20*SEAM_(p_,4.,.012)*smoothstep(60.,15.,off);
  // (Its walls: cast in courses, one line over the other, and a little darker towards their foot where dust has run down.)
  float h_=vAt.y,wy_=max(fwidth(h_),1e-4),course_=clamp((.05-abs(mod(h_,6.)-3.))/wy_+.5,0.,1.)*min(1.,.1/wy_),run_=texture2D(grain,vec2((abs(F_.x)>abs(F_.z)?vAt.z:vAt.x)*.06,h_*.004)).r;
  vec3 wall_=mix(cliff,dust,.45)*(.94+.16*(run_-.5)+.06*(mid.r-.5))*(1.-.40*course_);c=mix(wall_,cast_,flat_);
  leans=(viewMatrix*vec4(-(along*(fine.b-.5)+across*(fine.a-.5))*.05*some*flat_,0.)).xyz;face_n=normalize((viewMatrix*vec4(F_,0.)).xyz);}`;
