/*! Open Historia — seas of sand, and the hard pale ground between their dunes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For a world whose theme has `dunes` (runtime/space/age/worldThemes.js): { apart: how far one great dune is from the next about, high: how high they get, both in metres }.
// One wind has blown over all of it for ever. So each dune has a long slope towards the wind and a short steep one behind its crest, as steep as sand can lie; where little sand is left they part into crescents whose horns run ahead with the wind; and
// between them lies the hard floor of a lake that dried up, level and dry: a ship can stand there. Smaller dunes ride on the backs of the great ones. Pure.
import { drifted } from "../walk/outside.js";

const clamp = (v, low, high) => (v < low ? low : v > high ? high : v), mix = (a, b, t) => a + (b - a) * t, smooth = (from, to, v) => { const t = clamp((v - from) / (to - from), 0, 1); return t * t * (3 - 2 * t); };
/** Which way the wind blows, as a direction through the whole globe, one long. (Where it stands straight up out of the ground, at two points of it, the sand lies nearly level.) */
export const WIND = Object.freeze([0.3511, 0.8948, -0.2759]);
// How much of a dune's length its slope towards the wind is, and how steep the other one may be: sand slides when it lies steeper than this.
const BACK = 0.76, SLIDES = 0.47;
/** One dune from foot to foot: `t` 0 to 1 along the wind, gives 0 to 1. Its crest is a sharp edge, and its foot runs out flat. */
export const profile = (t) => (t < BACK ? ((u) => u * u * (1.9 - 0.9 * u))(t / BACK) : ((u) => 1 - u * (1.32 - 0.32 * u * u))((t - BACK) / (1 - BACK)));
const it = { high: 0, sand: 0 };
/** `X`, `Y`, `Z`: a place on the globe in metres; `ground`: how high the hard floor lies there. Gives { high: how high it is with the sand on it, sand: 0 on the hard floor to 1 }, the same object each time. `clear`: 0 where no sand may lie, to 1. */
export const duned = (ripple, X, Y, Z, ground, fine, { apart, high }, clear = 1) => {
  // (How much sand there is: whole seas of it, and wide bare plains with a few lone crescents.)
  const lies = ripple(X / 21000 + 4, Y / 21000, Z / 21000 + 9) + 0.5 * ripple(X / 6100, Y / 6100 + 7, Z / 6100), much = smooth(-0.3, 0.26, lies) * clear; if (much <= 0) { it.high = ground; it.sand = 0; return it; }
  const along = X * WIND[0] + Y * WIND[1] + Z * WIND[2]; let sum = 0, share = 0;
  for (const [far, tall, bend, n, least] of [[apart, high, 0.62, 3, 0], [apart * 0.23, high * 0.17, 0.5, 11, 0.12]]) {
    const near = 1 - smooth(far * 0.16, far * 0.42, fine); if (near <= 0) break;
    // (How high it is here along its crest. Where it is low it runs ahead, and so the horns come.)
    const size = clamp(0.5 + 1.25 * ripple(X / (far * 1.15) + n, Y / (far * 1.15), Z / (far * 1.15) - n) + 0.75 * (much - 0.55), 0, 1), sway = ripple(X / (far * 2.7) - n, Y / (far * 2.7), Z / (far * 2.7) + n) * 2.3 + 0.34 * ripple(X / (far * 0.6), Y / (far * 0.6) + n, Z / (far * 0.6));
    const at = along / far + sway * bend + 0.24 * size, t = at - Math.floor(at), tall_ = Math.min(tall * size * mix(1, 0.72, least), far * (1 - BACK) * SLIDES), one = profile(t) * tall_ - tall * (mix(0.34, 0.02, much) + (n === 3 ? 0.5 * Math.max(0, ripple(X / (far * 1.9) + 31, Y / (far * 1.9), Z / (far * 1.9) + 5)) : 0));
    // (It runs out thinly over the floor, not in an edge.)
    if (n === 3) { const lay = Math.max(0, one); sum = ((lay * lay) / (lay + high * 0.16)) * near; share = smooth(0, 1.1, sum); } else sum += Math.max(0, one + tall * 0.1) * share * near * mix(1, 0.35, smooth(high * 0.45, high, sum));
  }
  it.high = ground + sum; it.sand = share; return it;
};

/** The land round a town (`town`: the theme's { lng, lat, road }), `radius` half across the world. Gives, for a place on the globe near it, { off: how far from its middle, bank: how high the wind has piled sand against its wall, keep: 0 on its road, where the sand is swept off, to 1, pass: the same for rock: the road goes through a table mountain in a gorge }, the same object each time; null further off. */
export const landRound = (town, radius) => {
  const k = Math.PI / 180, la = town.lat * k, lo = town.lng * k, up = [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)], east = [Math.cos(lo), 0, -Math.sin(lo)], south = [Math.sin(la) * Math.sin(lo), -Math.cos(la), Math.sin(la) * Math.cos(lo)], out = { off: 0, bank: 0, keep: 1, pass: 1 }, by = (a, x, y, z) => (a[0] * x + a[1] * y + a[2] * z) * radius;
  return { up, at(x, y, z) {
    if (x * up[0] + y * up[1] + z * up[2] < 1 - (3200 / radius) ** 2 / 2) return null; const e = by(east, x, y, z), s = by(south, x, y, z), off = Math.hypot(e, s), a = Math.atan2(e, -s); out.off = off; out.keep = 1; out.bank = 0; let near = 1e9;
    for (let n = 1; n < town.road.length; n += 1) { const [ax, az] = town.road[n - 1], bx = town.road[n][0] - ax, bz = town.road[n][1] - az, t = clamp(((e - ax) * bx + (s - az) * bz) / (bx * bx + bz * bz), 0, 1); near = Math.min(near, Math.hypot(e - ax - bx * t, s - az - bz * t)); }
    out.keep = smooth(16, 75, near); out.pass = smooth(62, 135, near);
    // (Most of it lies on the side the wind comes from, in tongues; the ramp in the south is kept free.)
    if (off < 210 && off > 84) { const lies = clamp(0.52 + 0.45 * Math.cos(a - 4.1) + 0.24 * Math.sin(a * 5 + 1) + 0.14 * Math.sin(a * 11), 0, 1.15), gate = s > 0 ? smooth(9, 34, Math.abs(e)) : 1; out.bank = 9.2 * lies * gate * (1 - smooth(101, 118 + 80 * lies, off)) ** 1.35 * smooth(84, 96, off) + drifted(e, s) * gate; } return out;
  } };
};
/** The rock of its table mountains, as canyons.js has layers: honey, brown and cream. */
export const SANDSTONE = Object.freeze([
  [34, 0.46, [0.36, 0.19, 0.08], [0.5, 0.29, 0.125]], [52, 0.34, [0.42, 0.24, 0.1], [0.6, 0.38, 0.18]], [22, 0.5, [0.24, 0.11, 0.045], [0.44, 0.22, 0.085]],
  [44, 0.4, [0.46, 0.27, 0.12], [0.64, 0.42, 0.2]], [70, 0.3, [0.34, 0.18, 0.075], [0.54, 0.32, 0.14]], [28, 0.55, [0.6, 0.43, 0.24], [0.76, 0.58, 0.35]],
  [38, 0.42, [0.3, 0.15, 0.06], [0.5, 0.27, 0.11]], [60, 0.36, [0.43, 0.25, 0.11], [0.62, 0.4, 0.19]], [26, 0.5, [0.22, 0.1, 0.045], [0.42, 0.21, 0.085]],
]);
/** Before the ground's own sums, and last of all in them (ownGround.js). `vOwn.x`: `sand` above; `vOwn.y`: 1 on a table mountain. */
export const DUNES_HEAD = `
// A dry lake's floor: plates with cracks between them, each a little apart in colour. How far the next crack is, and which plate it is: small ones at p.xy and great ones at p.zw, both in one go (Windows' compiler writes out every round of it).
void plates_(vec4 p,out vec3 one,out vec3 big){vec4 i=floor(p),f=fract(p),id=vec4(0.);vec2 a=vec2(9.),b=vec2(9.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec4 o=vec4(x,y,x,y),q=mod(i+o,512.),r=fract(sin(vec4(dot(q.xy,vec2(127.1,311.7)),dot(q.xy,vec2(269.5,183.3)),dot(q.zw,vec2(127.1,311.7)),dot(q.zw,vec2(269.5,183.3))))*43758.5453),v=o+.12+.76*r-f;v*=v;vec2 d=v.xz+v.yw,n=step(a,d);b=mix(a,min(b,d),n);id=mix(r,id,n.xxyy);a=min(a,d);}a=sqrt(b)-sqrt(a);one=vec3(a.x,id.xy);big=vec3(a.y,id.zw);}`;
export const DUNES = `{float sand_=smoothstep(.02,.6,vOwn.x+.34*(mid.g-.5)+.16*(fine.r-.5));vec2 way_=vec2(.86,.51);float lee_=smoothstep(.10,.17,steep)*sand_;
  // (Sand: honey, a little redder where the grains are coarse, with dark heavy grains the wind left lying in long streaks across it. It goes smooth and pale where it has slid.)
  vec3 warm_=mix(dust,sand,.60+.32*smoothstep(.30,.70,vast.r*.4+wide.r*.35+mid.r*.25))*(.90+.16*fine.r+.08*(tiny.r-.5)*some)*1.;{vec4 s_=sands_;warm_*=mix(1.,s_.z,.5*smoothstep(160.,20.,off));lies=mix(lies,s_.xy*1.2*smoothstep(160.,20.,off),sand_);}float heavy_=smoothstep(.50,.72,texture2D(grain,vec2(dot(g,way_)*.062,dot(g,vec2(-way_.y,way_.x))*.0072),3.2).r*.62+mid.b*.38)*(1.-lee_)*smoothstep(.0,.04,steep+.02);warm_=mix(warm_,cliff*.86,heavy_*.30);warm_*=mix(vec3(1.),vec3(1.07,1.05,1.),lee_);
  // (The hard floor: pale clay in plates, brown gravel swept together between, and blown sand thin over both.)
  float px_=max(length(gx),length(gy)),stones_=smoothstep(.47,.64,wide.g*.42+mid.r*.36+fine.g*.22);vec3 clay_=mix(beach,sand,.25+.3*wide.b)*(.86+.2*mid.r+.1*fine.r);float cut_=0.;
  vec2 at_=g+.10*(fine.rg-.5)+.02*(tiny.rg-.5);vec3 one,big;plates_(vec4(at_*2.4,g*.052+.35*(mid.rg-.5)),one,big);if(px_<.35){float w_=.055+px_*2.4;cut_=smoothstep(w_,w_*.25,one.x)*smoothstep(.35,.05,px_)*smoothstep(.35,.55,mid.a+.3*(fine.g-.5)+.1);clay_*=mix(1.,.90+.2*one.y,smoothstep(.3,.05,px_));}
  {float w_=.022+px_*.052*1.6;cut_=max(cut_,smoothstep(w_,w_*.3,big.x)*.55*smoothstep(12.,2.,px_));clay_*=.95+.12*big.y;}
  clay_*=mix(1.,grit.z,.45);vec3 gravel_=mix(cliff*.95,dust,.35+.4*fine.g)*(.72+.45*tiny.r*some+.225*(1.-some))*mix(1.,grit.z,.9);
  vec3 floor_=mix(mix(clay_,cliff*.42,cut_*.55),gravel_,stones_*.85);float film_=smoothstep(.50,.68,mid.g*.5+fine.b*.28+wide.r*.3);floor_=mix(floor_,warm_,film_*.7);cut_*=(1.-stones_)*(1.-film_*.8);
  vec3 land_=mix(floor_,warm_,sand_);float rock_=max(smoothstep(.17,.30,steep),smoothstep(.10,.45,vOwn.y+.2*(mid.r-.5)))*(1.-smoothstep(.02,.30,vOwn.x));c=mix(land_,c,rock_);rough_=1.;flat_=mix(1.,mix(.9,.10,lee_),sand_);
  // (Ripples right across the wind on every slope that faces it, and finer ones on them.)
  {float a_=dot(g,way_)*14.+(mid.r-.5)*13.+(fine.r-.5)*2.+(wide.r-.5)*30.,b_=dot(g,way_)*43.+(fine.g-.5)*9.;lies+=way_*sand_*(1.-lee_)*((cos(a_)+.4*sin(2.*a_))*.34*smoothstep(1.5,.4,fwidth(a_))+cos(b_)*.2*smoothstep(1.4,.4,fwidth(b_)));land_*=1.-.10*sand_*(1.-lee_)*(1.-smoothstep(-.6,.9,sin(a_)))*smoothstep(1.5,.4,fwidth(a_));c=mix(land_,c,rock_);}lies+=(1.-sand_)*(1.-rock_)*cut_*(tiny.ba-.5)*3.;}`;
