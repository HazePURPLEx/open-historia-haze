/*! Open Historia — ice that is wound like a shell © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For a world whose theme has `whorls` (runtime/space/age/worldThemes.js): { high: how high its great ridges stand, in metres }. The whole ball is one shell (world/youngGl.js, look 2): ridges that run round and round it from one middle. On the ground each of them is a whorl:
// a cliff of blue ice on the side of that middle, from its crest a long round slope down the other side, ribs across it as on the shell of a snail, and a level floor of packed snow before the next cliff. Where ships come down first the ice has done the same once more, small enough to be seen whole from the air:
// a coil two miles across, and he stands on the floor between two of its turns. The heights are made here (open/height.js asks), the colours in WHORLS, both from how far behind the last crest a place lies. Pure.
const clamp = (v, low, high) => (v < low ? low : v > high ? high : v), mix = (a, b, t) => a + (b - a) * t, smooth = (from, to, v) => { const t = clamp((v - from) / (to - from), 0, 1); return t * t * (3 - 2 * t); }, part = (v) => v - Math.floor(v);
/** The middle of the shell, as world/youngGl.js has it, and two directions square to it; how many ridges go round there for one that is seen from space. */
const long = (v) => { const l = Math.hypot(...v); return v.map((n) => n / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], MIDDLE = long([0.35, 0.72, 0.6]), ONE = long(cross(MIDDLE, [1, 0, 0])), TWO = cross(MIDDLE, ONE), MANY = 560;
/** The coil: how much wider each turn is than the last, how high a crest stands against how far out it is, how far out it ends, and how far west of the landing place its middle lies, in metres. */
export const COIL = Object.freeze({ grows: 1.78, high: 0.2, ends: 1500, off: 268, stands: 0.8 });
// Of the way from one crest to the next: where the slope has come down to the floor.
const FLOOR = 0.6, it = { high: 0, behind: 0, crest: 0 }, FOLD = 1000, fold = (v) => Math.abs((((v % (2 * FOLD)) + 2 * FOLD) % (2 * FOLD)) - FOLD); // (Metres along a cliff, there and back again, so that the numbers stay small and nothing jumps.)
/** One whorl: `t` of the way from its crest to the next, which is `wide` metres off and `high` high; `rib`: where between two ribs. How high it is there. */
const whorl = (t, wide, high, next, rib, fine) => {
  const cliff = clamp((next * 0.34 + fine) / wide, 0.01, 0.3), up = smooth(1 - cliff, 1, t), slope = t < FLOOR ? 0.5 + 0.5 * Math.cos((Math.PI * t) / FLOOR) : 0, ribs = Math.cos(rib * Math.PI) ** 4 * smooth(0.02, 0.2, t) * smooth(FLOOR * 0.98, FLOOR * 0.45, t);
  return high * (slope + 0.07 * ribs) + next * up;
};
/** Where ships come down. `places`: [lng, lat]; `at(x, y, z)`: { e, s, first } of the nearest, in metres, the same object each time, or null further off than 2,600. */
export const landings = (places, radius) => {
  const all = places.map(([lng, lat], n) => { const la = lat * Math.PI / 180, lo = lng * Math.PI / 180; return { n, up: [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)], east: [Math.cos(lo), 0, -Math.sin(lo)], south: [Math.sin(la) * Math.sin(lo), -Math.cos(la), Math.sin(la) * Math.cos(lo)] }; }), given = { e: 0, s: 0, first: false }, least = 1 - (2600 / radius) ** 2 / 2;
  return { at(x, y, z) { for (const { n, up, east, south } of all) if (x * up[0] + y * up[1] + z * up[2] > least) { given.e = (x * east[0] + z * east[2]) * radius; given.s = (x * south[0] + y * south[1] + z * south[2]) * radius; given.first = n === 0; return given; } return null; } };
};
/** `x`, `y`, `z`: a place on the globe, one long; `land`: how high it lies there on the whole. Gives { high, behind: how many metres behind the last crest, or on the face of a cliff how many along it, crest: on the face of a cliff 0.6 at its foot to 1 at its edge, and still 1 a few steps behind that, 0.2 on a narrow strip along its foot (in both `behind` is already the same as on it), 0 elsewhere }, the same object each time. */
export const wound = (ripple, x, y, z, radius, land, fine, { high }, near) => {
  const X = x * radius, Y = y * radius, Z = z * radius, d = Math.acos(clamp(x * MIDDLE[0] + y * MIDDLE[1] + z * MIDDLE[2], -1, 1)), a = Math.atan2(x * TWO[0] + y * TWO[1] + z * TWO[2], x * ONE[0] + y * ONE[1] + z * ONE[2]) / (2 * Math.PI);
  const bends = 0.9 * ripple(X / 5200, Y / 5200, Z / 5200) + 0.16 * ripple(X / 1300 + 4, Y / 1300, Z / 1300), t = part(MANY * (a + 3.1 * Math.log(d + 0.05)) + bends), wide = (radius * (d + 0.05)) / (3.1 * MANY), tall = high * (0.75 + 0.7 * (ripple(X / 21000, Y / 21000 + 6, Z / 21000) + 0.5));
  // (Its face isn't smooth: buttresses stand out of it, with hollows between.)
  const juts = fine < 40 ? ripple(X / 74, Y / 74, Z / 74 + 5) * 19 + ripple(X / 27, Y / 27 + 2, Z / 27) * 8.5 + (fine < 6 ? ripple(X / 9.5 + 6, Y / 9.5, Z / 9.5) * 2.6 : 0) : 0, cut = (t_, wide_) => (t_ > 0.62 ? Math.min(0.99999, t_ + (juts / wide_) * smooth(0.66, 0.8, t_) * smooth(1, 0.985, t_)) : t_), strip = 4 + fine * 2.6, faceAt = (t_, wide_, next) => { const c = clamp((next * 0.34 + fine) / wide_, 0.01, 0.3), up_ = (t_ - 1 + c) / c; return up_ > 0 ? 0.6 + 0.4 * up_ : t_ * wide_ < strip ? 1 : (1 - c - t_) * wide_ < strip ? 0.2 : 0; };
  let along = a * 2 * Math.PI * radius * Math.sin(d), up = whorl(cut(t, wide), wide, tall, tall, a * 60000 + t * 0.7, fine), behind = t * wide, crest = tall, cliff = faceAt(cut(t, wide), wide, tall); const floor = land * 0.5;
  if (near?.first) {
    const e = near.e + COIL.off, s = near.s, r = Math.max(6, Math.hypot(e, s)), turn = Math.atan2(s, e) / (2 * Math.PI), k = 1 / Math.log(COIL.grows), q = turn + k * Math.log(r / COIL.off) + COIL.stands, t1 = part(q), r0 = r * COIL.grows ** -t1, r1 = r0 * COIL.grows, h0 = Math.min(r0, 900) * COIL.high * smooth(9, 30, r0), h1 = Math.min(r1, 900) * COIL.high * smooth(9, 30, r1) * (1 - smooth(COIL.ends * 0.8, COIL.ends, r1)), last = 1 - smooth(COIL.ends * 0.8, COIL.ends, r0);
    const one = whorl(cut(t1, r1 - r0), r1 - r0, h0 * last, h1, q * 21 + t1 * 0.9, fine), much = 1 - smooth(1500, 2250, r); up = mix(up, one, much); if (much > 0.5) { behind = r - r0; crest = h0; along = turn * 2 * FOLD * Math.max(1, Math.round((Math.PI * r1) / FOLD)); cliff = h1 > 1 ? faceAt(cut(t1, r1 - r0), r1 - r0, h1) : 0; }
  } else if (near) { const level = smooth(40, 190, Math.hypot(near.e, near.s)); up *= level; cliff *= level; }
  if (fine < 30) up += ripple(X / 41, Y / 41, Z / 41) * 1.1 * (1 - smooth(FLOOR, 0.5, t) * 0.4) + (fine < 6 ? ripple(X / 11, Y / 11, Z / 11 + 3) * 0.22 : 0);
  it.high = floor + up; it.behind = cliff > 0.02 ? fold(along) : behind; it.crest = cliff; return it;
};

/** In the ground's sums (open/ownGround.js). `vOwn.x`: metres behind the last crest, `vOwn.y`: 0.6 to 1 up the face of a cliff. */
export const WHORLS_HEAD = `float lump_(vec2 p){vec2 i=mod(floor(p),512.),f=fract(p);f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1.,0.),vec2(127.1,311.7)),dot(i+vec2(0.,1.),vec2(127.1,311.7)),dot(i+1.,vec2(127.1,311.7))))*43758.5453);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
float bed_(float v,float px,float s){return (texture2D(grain,vec2(v/s,.37)).r-.5)*smoothstep(s*.5,s*.12,px*8.);}`;
export const WHORLS = `{vec3 look_=normalize(vAt-cameraPosition),up_=normalize(vAt+vec3(0.,globe,0.)),lies_=normalize(vOut);float wide_=max(length(gx),length(gy)),near_=smoothstep(.14,.03,wide_),slope_=1.-dot(lies_,up_);
  float back_=vOwn.x+2.2*(mid.r-.5)+.5*(fine.r-.5),px_=max(wide_,.002),cliff_=smoothstep(.30,.62,vOwn.y+.2*(fine.g-.5))*smoothstep(.04,.16,slope_),top_=clamp((vOwn.y-.6)/.4,0.,1.),floor_=smoothstep(.030,.006,slope_)*(1.-cliff_),round_=(1.-floor_)*(1.-cliff_);
  // (The lines it grew by: broad bands, and finer ones on them, as far off as they can be told apart.)
  float grew_=bed_(back_,px_,190.)*1.1+bed_(back_+31.,px_,52.)*.9+bed_(back_+7.,px_,11.)*.55+bed_(back_,px_,2.6)*.35;
  float turn_=clamp(-dot(look_,lies_),0.,1.),sheen_=pow(1.-turn_,3.);vec3 pearl_=.5+.5*cos(6.2832*(vec3(.02,.36,.68)+turn_*1.15+grew_*.55+.25*wide.r));
  vec3 white_=mix(vec3(.60,.70,.76),vec3(.86,.89,.90),smoothstep(-.35,.35,grew_+.5*(mid.g-.5)));white_=mix(white_,white_*mix(vec3(.62),pearl_*1.25,.8),.12*round_);white_=mix(white_,vec3(.36,.60,.68),smoothstep(.12,.42,-grew_)*.55*round_);
  // (Snow that the wind has packed lies on the floors, with old clear ice looking through.)
  float bare_=smoothstep(.56,.66,lump_(g/34.)*.55+lump_(g/11.)*.3+fine.r*.15);vec3 snow_=vec3(.86,.89,.92)*(.80+.16*fine.r+.12*(tiny.r-.5)*some)*mix(1.,grit.z,.35),old_=mix(vec3(.09,.30,.38),vec3(.26,.52,.60),smoothstep(.3,.7,fine.g*.5+mid.b*.5));old_=mix(old_,vec3(.75,.86,.88),smoothstep(.03,.0,abs(fract(lump_(g/5.)*3.+lump_(g/1.7))-.5))*.6*near_);
  white_=mix(white_,vec3(.86,.89,.91),smoothstep(.0,.15,vOwn.y));vec3 c_=mix(white_*(.84+.2*fine.r),mix(snow_,old_,bare_*.85),floor_);
  // A cliff: old blue ice in beds, pressed white above, cracked from top to bottom; the sun comes a little way through it.
  float h_=vAt.y+dot(vAt.xz,vAt.xz)/(2.*globe)+zero,block_=floor(vOwn.x/31.+1.7*lump_(vec2(vOwn.x*.021,3.))),wob_=5.*(fract(sin(block_*12.9)*437.5)-.5)+3.*(texture2D(grain,vec2(vOwn.x*.0021,.2)).g-.5)+.05*vOwn.x,beds_=bed_(h_+wob_,px_,64.)*1.2+bed_(h_+wob_*1.3+9.,px_,17.)*.8+bed_(h_+wob_*.8,px_,4.3)*.4;vec2 foot_=vec2(vOwn.x,h_*.022);float split_=texture2D(grain,foot_*.013).r*.6+texture2D(grain,foot_*.047+.3).r*.4,fluted_=texture2D(grain,foot_*.10).g*.6+texture2D(grain,foot_*.33+.6).g*.4;
  vec3 blue_=mix(vec3(.070,.215,.315),vec3(.50,.68,.76),smoothstep(-.50,.62,beds_*.8+.8*(fluted_-.5)+.55*(top_-.45)));blue_=mix(blue_,vec3(.84,.89,.92),max(max(smoothstep(.10,.45,beds_+.5*(fine.g-.5))*.45,smoothstep(.72,1.,top_+.5*(fluted_-.5))*.9),smoothstep(.54,.68,fluted_*.6+fine.r*.4)*.55));blue_*=mix(vec3(1.),vec3(.16,.34,.44),smoothstep(.385,.34,split_)*.8)*(.62+.76*fluted_)*(.86+.28*tiny.r);
  float through_=pow(clamp(dot(look_,toSun),0.,1.),3.)*.9+.10;c_=mix(c_,blue_,cliff_);glow_+=cliff_*vec3(.07,.27,.33)*sunTint*through_*(.35+1.1*top_*top_+.4*smoothstep(-.3,.4,beds_))*smoothstep(-.02,.15,toSun.y)*.55;
  vec3 r_=reflect(look_,normalize(lies_+vec3((fine.r-.5),0.,(fine.g-.5))*.10));float ice_=max(floor_*bare_,max(round_*.55,cliff_*.45));vec3 sky_=skyBare(normalize(vec3(r_.x,abs(r_.y)+.02,r_.z)));
  glow_+=ice_*sky_*(.03+.62*pow(1.-turn_,4.))+ice_*sunTint*pow(clamp(dot(r_,toSun),0.,1.),90.)*.8*step(0.,toSun.y);
  c=c_;lies*=mix(.8,.25,ice_)*mix(1.,.4,smoothstep(150.,900.,off));flat_=mix(flat_,.35,ice_);rough_=1.;}`;
