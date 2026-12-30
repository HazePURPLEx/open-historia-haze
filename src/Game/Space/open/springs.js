/*! Open Historia — a land of hot springs: pools in steps of pale stone © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Hot water that runs over chalk builds basins: each fills up to a level of its own, and runs over its rim into the next one below. So the land is cut into cells, one basin each: whoever lies nearest
// to a point of a loose grid through the globe, in whole numbers, so that it is the same from the air down to his feet (POOLS_SEEN is the same sum for the picture). A basin is as high as the land lies
// at its own middle. Between two that lie level there is a dam one can walk on; where one lies higher, its water has laid a fall of stone down to the other. Pure.
import { ripple } from "./height.js";

const smooth = (from, to, v) => { const t = Math.max(0, Math.min(1, (v - from) / (to - from))); return t * t * (3 - 2 * t); };
/** How wide the basins are, in metres; how much one can be larger than its neighbours; how far their edges are pushed about, and over what width; how wide a rim is, and how high over its water. */
export const APART = 17, MORE = 4.2, BENDS = Object.freeze([[9, 5], [2.9, 0.9]]), RIM = 0.62, LIP = 0.16;
/** The great steps of the land, that wide terraces lie on and falls lead down from, in metres; and what the level of a basin goes by. */
const STAIR = 13, LEVEL = 0.5;
/** Seen from so far off that the ground's points lie further apart than this, the pools go over into the land they are cut into, and are drawn on it instead (POOLS_FAR). */
const EVEN = [3.2, 6.5];
export const evens = (fine) => smooth(EVEN[0], EVEN[1], fine);
const mixed = (x, y, z) => { let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2246822519)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return (n ^ (n >>> 16)) >>> 0; };
/** Wide treads with steep falls between them. */
export const stairs = (h, X, Y, Z) => { const much = 0.8 * smooth(-0.22, 0.16, ripple(X / 610 + 5, Y / 610, Z / 610)), wob = h + 7 * ripple(X / 240, Y / 240 + 9, Z / 240), n = Math.floor(wob / STAIR), f = wob / STAIR - n; return h + much * STAIR * (0.18 * f + 0.82 * smooth(0.5, 0.98, f) - f); };

// (How high a basin lies is kept for a while: the points of a piece ask for the same few again and again.)
const KEPT = 16384, KEY = new Float64Array(KEPT * 3).fill(NaN), HIGH = new Float64Array(KEPT), HOLD = Array.from({ length: 10 }, () => new Float64Array(27)), [D, UX, UY, UZ, PX, PY, PZ, CI, CJ, CK] = HOLD;
let whose = null;
/** `levelOf(x, y, z)`: how high the land lies there, in metres; one and the same function for as long as it is the same land. */
const levelAt = (n, levelOf) => {
  const i = CI[n], j = CJ[n], k = CK[n], slot = (Math.imul(i, 73856093) ^ Math.imul(j, 19349663) ^ Math.imul(k, 83492791)) & (KEPT - 1), o = slot * 3; if (KEY[o] === i && KEY[o + 1] === j && KEY[o + 2] === k) return HIGH[slot];
  const X = PX[n], Y = PY[n], Z = PZ[n], high = Math.round(stairs(levelOf(X, Y, Z), X, Y, Z) / LEVEL) * LEVEL; KEY[o] = i; KEY[o + 1] = j; KEY[o + 2] = k; HIGH[slot] = high; return high;
};
/** Which springs run here: where the land has many and where few, 0 to 1. */
export const many = (X, Y, Z) => smooth(-0.30, 0.10, ripple(X / 1700, Y / 1700 + 3, Z / 1700) + 0.45 * ripple(X / 330 + 8, Y / 330, Z / 330));
const it = { high: 0, water: -1e9, off: 0 };
/** How high the land of a spring lies at a place, in metres; how high its water stands, far below where there is none; and how far it is to the nearest rim. The same object each time. */
export const poolAt = (X, Y, Z, levelOf) => {
  if (levelOf !== whose) { whose = levelOf; KEY.fill(NaN); }
  let x = X, y = Y, z = Z; for (const [far, much] of BENDS) { x += ripple(X / far + 3, Y / far, Z / far) * much; y += ripple(X / far, Y / far + 7, Z / far) * much; z += ripple(X / far, Y / far, Z / far + 11) * much; }
  const i = Math.floor(x / APART), j = Math.floor(y / APART), k = Math.floor(z / APART); let first = 0, best = 1e9, n = 0;
  for (let c = -1; c <= 1; c += 1) for (let b = -1; b <= 1; b += 1) for (let a = -1; a <= 1; a += 1, n += 1) {
    const h = mixed(i + a, j + b, k + c), sx = (i + a + 0.1 + (0.8 * (h & 1023)) / 1023) * APART, sy = (j + b + 0.1 + (0.8 * ((h >>> 10) & 1023)) / 1023) * APART, sz = (k + c + 0.1 + (0.8 * ((h >>> 20) & 1023)) / 1023) * APART, dx = x - sx, dy = y - sy, dz = z - sz, d = Math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-6;
    CI[n] = i + a; CJ[n] = j + b; CK[n] = k + c; PX[n] = sx; PY[n] = sy; PZ[n] = sz; D[n] = d - (MORE * (mixed(i + a + 77, j + b, k + c) & 1023)) / 1023; UX[n] = dx / d; UY[n] = dy / d; UZ[n] = dz / d; if (D[n] < best) { best = D[n]; first = n; }
  }
  const mine = levelAt(first, levelOf), luck = (mixed(CI[first], CJ[first] + 77, CK[first]) & 1023) / 1023; let rim = 99, fall = -1e9;
  for (n = 0; n < 27; n += 1) {
    const gap = D[n] - best; if (n === first || gap > 14) continue; const off = gap / Math.max(0.35, Math.hypot(UX[n] - UX[first], UY[n] - UY[first], UZ[n] - UZ[first])); if (off > 9) continue; const its = levelAt(n, levelOf), up = its - mine;
    if (up > 0.05) { const wide = Math.min(5, 0.7 + 0.34 * up), t = 1 - off / wide; if (t > 0) fall = Math.max(fall, mine - 0.3 + (up + LIP + 0.3) * (0.12 * t + 0.88 * smooth(0, 1, t) ** 0.85)); } else if (off < rim) rim = off;
  }
  // (Few of them are dry: their floor is flat, and stands as high as their water would.)
  const wet = luck < 0.12 + 0.86 * many(PX[first], PY[first], PZ[first]), deep = 0.4 + 0.75 * luck, in_ = Math.max(0, rim - RIM); let high = mine + LIP * (1 - 0.35 * smooth(0, RIM, rim));
  high -= wet ? smooth(0, 0.9, in_) * (LIP * 0.65 + 0.16) + deep * (1 - Math.exp(-in_ / 2.2)) : smooth(0, 0.7, in_) * LIP * 0.6;
  it.high = Math.max(high, fall); it.water = wet ? mine : -1e9; it.off = rim; return it;
};
const n = (v) => v.toFixed(3);
/** The same for the picture: `pool_(near)`: how far it is to the nearest edge of the basin a point lies in, in metres; the basin's own throw; and whether there is water in it. `vFrom`, `vNear`, ripple_: lines.js. (`stays`: always 0, which Windows' compiler can't know, so a loop stays a loop: else it writes out all 27 turns, and takes a second longer.) */
export const POOLS_SEEN = `uniform highp int stays;uint mixed_(ivec3 p){uvec3 u=uvec3(p);uint n=u.x*374761393u+u.y*668265263u+u.z*2246822519u;n=(n^(n>>13))*1274126177u;return n^(n>>16);}
// (Ten times as fine, so that all is counted in whole numbers.)
float some_(int tenths,ivec3 more_){int b=100000000/tenths+1;ivec3 s=ivec3(vFrom)*10+b*tenths,q=s/tenths;return ripple_(q-b+more_,(vec3(s-q*tenths)+vNear*10.)/float(tenths));}
vec3 pool_(vec3 more_){int apart=${APART},b=10000000/apart+1;ivec3 s=ivec3(vFrom)+b*apart,q=s/apart;vec3 f=(vec3(s-q*apart)+vNear+more_)/float(apart);ivec3 i=ivec3(floor(f));f-=vec3(i);i+=q-b;
  float d1=99.;vec3 u1=vec3(0.),p[27];float d[27];ivec3 me=i;for(int n=0;n<27+stays;n++){ivec3 o=ivec3(n%3,(n/3)%3,n/9)-1;uint h=mixed_(i+o);vec3 r=f-vec3(o)-.1-.8*vec3(float(h&1023u),float((h>>10)&1023u),float((h>>20)&1023u))/1023.;float l=length(r)+1e-6;p[n]=r/l;d[n]=l*float(apart)-${n(MORE)}*float(mixed_(i+o+ivec3(77,0,0))&1023u)/1023.;if(d[n]<d1||n==0){d1=d[n];u1=p[n];me=i+o;}}
  float rim=99.;for(int n=0;n<27+stays;n++){float gap=d[n]-d1;if(gap>1e-5&&gap<14.)rim=min(rim,gap/max(.35,length(p[n]-u1)));}return vec3(rim,float(mixed_(me+ivec3(0,77,0))&1023u)/1023.,float(mixed_(me)&1023u)/1023.);}
vec3 bent_(){vec3 m=vec3(0.);${BENDS.map(([far, much]) => `m+=vec3(some_(${Math.round(far * 10)},ivec3(3,0,0)),some_(${Math.round(far * 10)},ivec3(0,7,0)),some_(${Math.round(far * 10)},ivec3(0,0,11)))*${n(much)};`).join("")}return m;}`;
/** What the water has heaped up in all its time: long hills, for the pools to climb. */
export const heaped = (X, Y, Z) => ripple(X / 1450 + 2, Y / 1450, Z / 1450 + 9) * 190 + ripple(X / 430, Y / 430 + 6, Z / 430) * 62;
/** Between the pools lie bare shelves of stone, wide enough for a ship to stand on. */
const shelf = (X, Y, Z) => smooth(0.10, 0.15, ripple(X / 135 + 21, Y / 135, Z / 135 + 5));
const got = { high: 0, water: -1e9, many: 0, much: 0 };
/** The land of the springs at a place: `fine`: how far apart the ground's points lie; `land`: how high it lies there without its smallest hills, `less`: how high those are; `flat`: how much of the springs there can be, 0 to 1; `levelOf`: as in poolAt. Gives { high, water, many: how many springs run there, much: how much of their land it is }, the same object each time. */
export const sprung = (X, Y, Z, fine, land, less, flat, levelOf) => {
  const some = many(X, Y, Z), much = flat * smooth(0.03, 0.22, some) * (1 - shelf(X, Y, Z)), even = evens(fine), part = much * (1 - even), bare = (flat > 0 ? land + (stairs(land, X, Y, Z) - land) * flat : land) + less * (1 - 0.7 * much); got.many = some; got.much = much; got.high = bare; got.water = -1e9; if (part <= 0) return got;
  const its = poolAt(X, Y, Z, levelOf); got.high = bare + (its.high - bare) * smooth(0, 0.6, part); if (its.water > -1e8) got.water = its.water - Math.max(0, 0.6 - part) * 12; return got;
};
