/*! Open Historia — a frozen sea: plates of ice, the cracks between them and the walls where they press together © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Ice breaks along straight lines into plates with corners, large ones first and those into smaller ones. Each plate is what lies nearest to one point of a loose grid through the globe, in whole numbers, so that
// it is the same from space down to his feet (SEAMS is the same sum for the picture as `seam`). Two plates have either drifted apart, and the water between them froze over again, or they press together. Pure.
const smooth = (from, to, v) => { const t = Math.max(0, Math.min(1, (v - from) / (to - from))); return t * t * (3 - 2 * t); };
/** How wide the plates are, half how wide the cracks between them, and how high the ice is pushed up where they meet, in metres. */
export const PLATES = Object.freeze([[5200, 105, 17], [950, 21, 10], [230, 4.4, 4]]);
/** Which part of all seams is open, and how much of its own width at `heat` 1, where the world's own map shows a great crack. */
const OPEN = 0.6, BROAD = 0.17, TOP = 2.6, BLOCK = 0.62;
const mixed = (x, y, z) => { let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2246822519)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return (n ^ (n >>> 16)) >>> 0; };
// No crack runs along a ruler: how far apart the bends lie, and how far a line is pushed aside there, in metres. (Straight from one bend to the next, for ice breaks with corners.)
const BENDS = [[2300, 430], [610, 150], [83, 24], [17, 4]], bent = [0, 0, 0], lerp = (a, b, t) => a + (b - a) * t, tens = (h, k) => ((h >>> (k * 10)) & 1023) / 1023;
const bend = (X, Y, Z, fine) => {
  bent[0] = bent[1] = bent[2] = 0; for (const [far, much] of BENDS) {
    if (far < fine * 2) break; const x = X / far, y = Y / far, z = Z / far, i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = x - i, v = y - j, w = z - k, a = mixed(i, j, k), b = mixed(i + 1, j, k), c = mixed(i, j + 1, k), d = mixed(i + 1, j + 1, k), e = mixed(i, j, k + 1), f = mixed(i + 1, j, k + 1), g = mixed(i, j + 1, k + 1), h = mixed(i + 1, j + 1, k + 1);
    for (let n = 0; n < 3; n += 1) bent[n] += (lerp(lerp(lerp(tens(a, n), tens(b, n), u), lerp(tens(c, n), tens(d, n), u), v), lerp(lerp(tens(e, n), tens(f, n), u), lerp(tens(g, n), tens(h, n), u), v), w) - 0.5) * much;
  } return bent;
};
const its = { off: 0, pair: 0, own: 0, ends: 0 };
/** How far it is to the edge of the plate he stands on, in metres; a number for that edge, the same from both sides; one for the plate; and how near it is to a corner of it, 0 there to 1. The same object each time. */
export const seam = (X, Y, Z, apart) => {
  const x = X / apart, y = Y / apart, z = Z / apart, i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let d1 = 99, d2 = 99, d3 = 99, h1 = 0, h2 = 0, x1 = 0, y1 = 0, z1 = 0, x2 = 0, y2 = 0, z2 = 0;
  for (let c = -1; c <= 1; c += 1) for (let b = -1; b <= 1; b += 1) for (let a = -1; a <= 1; a += 1) {
    const h = mixed(i + a, j + b, k + c), px = i + a + 0.1 + (0.8 * (h & 1023)) / 1023 - x, py = j + b + 0.1 + (0.8 * ((h >>> 10) & 1023)) / 1023 - y, pz = k + c + 0.1 + (0.8 * ((h >>> 20) & 1023)) / 1023 - z, d = px * px + py * py + pz * pz;
    if (d < d1) { d3 = d2; d2 = d1; h2 = h1; x2 = x1; y2 = y1; z2 = z1; d1 = d; h1 = h; x1 = px; y1 = py; z1 = pz; } else if (d < d2) { d3 = d2; d2 = d; h2 = h; x2 = px; y2 = py; z2 = pz; } else if (d < d3) d3 = d;
  }
  its.off = ((d2 - d1) / (2 * Math.hypot(x2 - x1, y2 - y1, z2 - z1))) * apart; its.pair = ((Math.imul((h1 + h2) | 0, 1274126177) >>> 20) & 1023) / 1023; its.own = (h1 & 1023) / 1023; its.ends = Math.min(1, (Math.sqrt(d3) - Math.sqrt(d2)) / 0.22); return its;
};
const it = { up: 0, wall: 0 };
/** `fine`: how far apart the ground's points lie, in metres; `heat`: height.js. Gives { up: how high the ice lies there over that of the cracks, 0 in one, wall: how much of that was pushed up }, the same object each time. */
export const broken = (X, Y, Z, fine = 0, heat = 0) => {
  let free = 40, wall = 0, lift = 0; const [x, y, z] = bend(X, Y, Z, fine);
  for (const [apart, narrow, tall] of PLATES) {
    if (apart < fine * 4) continue; const { off, pair, own, ends } = seam(X + x, Y + y, Z + z, apart), open = pair < OPEN, half = (open ? narrow * (0.35 + (1.4 * pair) / OPEN) * (0.4 + 0.6 * ends) : 0) * (1 - heat) + apart * BROAD * heat; lift += own * tall * 0.28 * (1 - heat);
    if (half > fine * 1.2) free = Math.min(free, off - half);
    const wide = tall * 1.9; if (open || off > wide || tall < fine) continue;
    // (The wall is of broken blocks, each as high as it happened to come up.)
    const side = tall * BLOCK, block = fine < side / 2 ? 0.25 + (1.05 * (mixed(Math.floor(X / side) + 7, Math.floor(Y / side), Math.floor(Z / side)) & 1023)) / 1023 : 0.75; wall = Math.max(wall, tall * smooth(OPEN, 0.85, pair) * (0.3 + 0.7 * ends) * (1 - heat) * (1 - off / wide) * block);
  }
  // (At the foot of a wall lie the blocks that broke off it.)
  let fell = 0; if (free < 0 && free > -5 && fine < 0.8) { const h = mixed(Math.floor(X / 1.9) + 3, Math.floor(Y / 1.9), Math.floor(Z / 1.9)), some = (h & 1023) / 1023; if (some > 0.55 - free * 0.08) fell = (0.35 + 1.5 * (((h >>> 10) & 1023) / 1023) ** 2) * smooth(-5, -1.5, free); }
  const part = 1 - Math.exp(-Math.max(0, free) * 0.55); it.wall = wall * part; it.up = (TOP + lift) * part + it.wall + fell; return it;
};
const n = (v) => v.toFixed(3);
/** The same for the picture; `vFrom` and `vNear`: lines.js. */
export const SEAMS = `uint mixed_(ivec3 p){uvec3 u=uvec3(p);uint n=u.x*374761393u+u.y*668265263u+u.z*2246822519u;n=(n^(n>>13))*1274126177u;return n^(n>>16);}
vec3 tens_(ivec3 p){uint h=mixed_(p);return vec3(float(h&1023u),float((h>>10)&1023u),float((h>>20)&1023u))/1023.;}
vec3 bend_(int far,float much){int b=10000000/far+1;ivec3 s=ivec3(vFrom)+b*far,q=s/far,o=ivec3(0,1,0);vec3 f=(vec3(s-q*far)+vNear)/float(far);ivec3 i=ivec3(floor(f));f-=vec3(i);i+=q-b;
  return (mix(mix(mix(tens_(i),tens_(i+o.yxx),f.x),mix(tens_(i+o.xyx),tens_(i+o.yyx),f.x),f.y),mix(mix(tens_(i+o.xxy),tens_(i+o.yxy),f.x),mix(tens_(i+o.xyy),tens_(i+o.yyy),f.x),f.y),f.z)-.5)*much;}
vec3 seam_(int apart,vec3 near_){int b=10000000/apart+1;ivec3 s=ivec3(vFrom)+b*apart,q=s/apart;vec3 f=(vec3(s-q*apart)+near_)/float(apart);ivec3 i=ivec3(floor(f));f-=vec3(i);i+=q-b;float d1=99.,d2=99.,d3=99.;uint h1=0u,h2=0u;vec3 p1=vec3(0.),p2=p1;
  for(int n=0;n<27;n++){ivec3 o=ivec3(n%3,(n/3)%3,n/9)-1;uint h=mixed_(i+o);vec3 p=vec3(o)+.1+.8*vec3(float(h&1023u),float((h>>10)&1023u),float((h>>20)&1023u))/1023.-f;float d=dot(p,p);if(d<d1){d3=d2;d2=d1;h2=h1;p2=p1;d1=d;h1=h;p1=p;}else if(d<d2){d3=d2;d2=d;h2=h;p2=p;}else if(d<d3)d3=d;}
  return vec3((d2-d1)/(2.*length(p2-p1))*float(apart),float((((h1+h2)*1274126177u)>>20)&1023u)/1023.,min(1.,(sqrt(d3)-sqrt(d2))/.22));}
/* How much of a crack lies under a point of the picture, and how much of the shade of a wall. */
vec2 torn_(float heat,float rough){vec2 all=vec2(0.);float most=length(fwidth(vNear));vec3 near_=vNear+${BENDS.map(([far, much]) => `bend_(${far},${n(much)})`).join("+")};${PLATES.map(([apart, narrow, tall]) => `if(most<${n(apart / 6)}){vec3 s=seam_(${apart},near_);float px=clamp(fwidth(s.x),.05,most+.05),open=step(s.y,${n(OPEN)}),half_=mix(open*${n(narrow)}*(.35+s.y*${n(1.4 / OPEN)})*(.4+.6*s.z),${n(apart * BROAD)},heat);if(half_>0.)all.x=max(all.x,smoothstep(half_+px*.8,max(half_-px*.8,0.),s.x+rough*min(half_*.12,1.5))/(1.+px/half_));all.y=max(all.y,(1.-open)*(1.-heat)*smoothstep(${n(OPEN)},.85,s.y)*(.3+.7*s.z)*smoothstep(${n(tall * 1.9)}+px,0.,s.x)/(1.+px/${n(tall)}));}`).join("\n  ")}return all;}`;
