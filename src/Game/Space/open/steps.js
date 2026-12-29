/*! Open Historia — hills cut into steps from top to bottom, with still water standing on them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For a world whose theme has `steps` (runtime/space/age/worldThemes.js): { rise: how high one step is, high: how high its hills are, both in metres }. The hills are drawn in long soft curves (`swell`), and each height
// that is a whole number of steps is an edge: a wall below it and a level field behind it. So every field follows its hill, wide where the hill is gentle and narrow where it is steep, and all of them lie as level as water does.
// Paths run up and down through all of it, where a wall lies back far enough to be walked up. The heights are made here (open/height.js asks) and the colours in STEPS below, both from the same two numbers: how many steps up a place lies, and how far off the next path is. Pure.
const clamp = (v, low, high) => (v < low ? low : v > high ? high : v), mix = (a, b, t) => a + (b - a) * t, smooth = (from, to, v) => { const t = clamp((v - from) / (to - from), 0, 1); return t * t * (3 - 2 * t); };
/** How far back a wall leans over its whole height, and how wide a path is to either side of its middle, in metres. */
export const LEANS = 1.1, PATH = 1.5;
// The curves of a hill: [how far apart, how much of its height].
const CURVES = [[2700, 1], [1130, 0.52], [430, 0.17], [163, 0.045], [57, 0.008]], it = { high: 0, s: 0, path: 0, wood: 0 };
export const swell = (ripple, X, Y, Z, fine = 0) => { let sum = 0; for (const [far, much] of CURVES) if (far > fine * 1.5) sum += ripple(X / far + 13, Y / far + 5, Z / far) * much; return sum; };
/** Where ships come down: a level field, and at the first of them a hollow in the hills that opens to the sea. `places`: [lng, lat]; `at(x, y, z)`: { e, s: metres east and south of the nearest, first, level: how high its field lies over the sea (`tall(up, landAt)`), land: how high the land lies there without its hills: round about it is held at that, so that no steep old slope is left under the steps }, the same object each time, or null further off than REACH. */
export const REACH = 2600;
export const landings = (places, radius, landAt = () => 0, tall = () => 0) => {
  const all = places.map(([lng, lat], n) => { const la = lat * Math.PI / 180, lo = lng * Math.PI / 180; return { n, up: [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)], east: [Math.cos(lo), 0, -Math.sin(lo)], south: [Math.sin(la) * Math.sin(lo), -Math.cos(la), Math.sin(la) * Math.cos(lo)] }; }), given = { e: 0, s: 0, first: false, level: 0, land: 0 }, levels = [], lands = [], least = 1 - (REACH / radius) ** 2 / 2;
  return { all, at(x, y, z) { for (const { n, up, east, south } of all) if (x * up[0] + y * up[1] + z * up[2] > least) { given.e = (x * east[0] + z * east[2]) * radius; given.s = (x * south[0] + y * south[1] + z * south[2]) * radius; given.first = n === 0; given.land = lands[n] ??= landAt(...up); given.level = n === 0 ? FIELD : levels[n] ??= tall(up, given.land); return given; } return null; } };
};
// The hollow at the first landing place, in metres over the sea: he comes down on a field half way up; in front of him, to the west, it goes down in steps to the water, hills stand on either side and behind.
export const FIELD = 118, YARD = 22; // (YARD: how far a path goes round the grass he lands on, which itself is no path: there `path` is under 0.)
const soft = (v, k) => (v + Math.sqrt(v * v + k * k)) / 2; // (0 below 0 and v above it, and no corner between.)
const hollow = (e, s) => { const out = -e, side = Math.hypot(s, 40) - 0.22 * soft(out, 260); return FIELD - 0.27 * soft(out - 30, 30) * (1 - 0.35 * smooth(300, 900, out)) + 190 * smooth(130, 900, side) * smooth(1900, 700, out) + 150 * smooth(20, 1000, -out); };
export const hill = (land, one, high) => land * 0.55 + smooth(0, 90, land) * (high * (one + 0.42) + 6);
/** `land`: how high the land lies there over the sea with its hills left out; `near`: landings().at there. Gives { high: over the sea, s: how many steps up, path: how far off the next path is in metres }, the same object each time. */
// (No field is a circle: how much further out than YARD its edge lies, in metres.)
const round = ({ e, s }) => 5.5 + 3.2 * Math.sin(e / 11 + s / 23 + 1.1) + 2.3 * Math.sin(s / 8.5 - e / 31 + 4);
const tallAt = (one, small, land, high, near, e, s, rise) => {
  if (!near) return hill(land, one, high); const off = Math.hypot(e, s); let h = hill(near.first ? land : mix(near.land, land, smooth(200, 1300, off)), one, high); const level = smooth(27, near.first ? 58 : 420, off), own = near.first ? 1 - smooth(1300, REACH - 100, off) : 0;
  if (own > 0) h = mix(h, hollow(e, s) + small * high * 0.75, own); return level < 1 ? mix((Math.floor(near.level / rise) + 0.55) * rise, h, level) : h;
};
export const stepped = (ripple, X, Y, Z, land, fine, { rise, high }, near) => {
  const one = swell(ripple, X, Y, Z, fine), h = tallAt(one, near?.first ? one - swell(ripple, X, Y, Z, 500) : 0, land, high, near, near?.e, near?.s, rise), level = near ? smooth(27, near.first ? 58 : 420, Math.hypot(near.e, near.s)) : 1;
  const s = h / rise; let path = Math.abs(ripple(X / 310 + 3, Y / 310, Z / 310 + 21) + 0.13 * ripple(X / 47, Y / 47 + 9, Z / 47)) * 310 * 0.62; if (near) { const off = Math.hypot(near.e, near.s) - YARD, edge = off - round(near); path = edge < 0 ? edge : Math.min(path, edge < 3 ? edge : 3 + (edge - 3) * (1.45 + 0.5 * Math.sin(near.e / 21 + 0.7) + 0.4 * Math.sin(near.s / 17 + 2.6)), Math.abs(near.s + (15 * Math.sin(near.e / 47) + 6 * Math.sin(near.e / 17 + 1)) * smooth(0, 60, off)) + Math.max(0, off - 700)); }
  // (On the tops of the hills woods stand, and there the ground was left as it was.)
  it.wood = level * smooth(0.13, 0.2, one * 0.75 + 0.3 * ripple(X / 370, Y / 370 + 31, Z / 370));
  if (near?.first) it.wood = Math.max(it.wood * smooth(FIELD, FIELD + 60, h), smooth(FIELD + 66, FIELD + 84, h + 60 * ripple(X / 210 + 5, Y / 210, Z / 210) + 24 * ripple(X / 61, Y / 61, Z / 61))); it.s = s; it.path = path; if (s <= 0) { it.high = h; return it; }
  const begun = near ? smooth(0, 8, Math.hypot(near.e, near.s) - YARD - round(near)) : 1; // (A path leaves the grass he lands on level.)
  // (How steep the hill is there says how much of a step is its wall. The colours below ask the same of the ground itself, so both must come to the same: all that `h` is made of counts.)
  const k = Math.floor(s), f = s - k, lean = fine < 9 ? steepness(ripple, X, Y, Z, land, high, near, rise) : 0.2, wall = clamp((Math.max(LEANS, fine * 0.9) * lean) / rise, 0.04, 0.6), stair = (k + smooth(0, wall, f)) * rise, bund = fine < 1.2 ? 0.16 * smooth(wall * 0.7, wall, f) * (1 - smooth(wall + (0.45 * lean) / rise, wall + (0.8 * lean) / rise, f)) : 0;
  // (A path lies as high as the fields do in the middle, so that it meets each of them somewhere, and he can step off it.)
  it.high = mix(mix(mix(stair + bund, h + rise * 0.45, it.wood), h + rise * 0.45, smooth(PATH + 1.1, PATH * 0.6, path) * begun), h - rise * 0.4, smooth(3.5, 14, fine)); return it;
};
/** How much wood stands at the last place `stepped` was asked for, 0 to 1. */
export const stepWood = () => it.wood;
// How steep the hill is: metres up for each along, asked for along the ground, once to the east and once to the south.
const steepness = (ripple, X, Y, Z, land, high, near, rise) => {
  const d = 4, flat = Math.hypot(X, Z) || 1, all = Math.hypot(X, Y, Z), ex = Z / flat, ez = -X / flat, sx = (X * Y) / flat / all, sy = -flat / all, sz = (Y * Z) / flat / all;
  const of = (e, s) => { const x = X + ex * e + sx * s, y = Y + sy * s, z = Z + ez * e + sz * s, one = swell(ripple, x, y, z, 20); return tallAt(one, near?.first ? one - swell(ripple, x, y, z, 500) : 0, land, high, near, near?.e + e, near?.s + s, rise); };
  const h = of(0, 0); return clamp(Math.hypot(of(d, 0) - h, of(0, d) - h) / d, 0.03, 1.2);
};

// What a field is, by which step it lies on and how many times CUT metres it is from the next path: young shoots in water, still water, ripe grain, or grass. The same whole numbers here and in the ground's sums.
export const CUT = 34, KINDS = Object.freeze([0.26, 0.76, 0.89]);
const chance = (k, c) => { let n = (Math.imul(k, 374761393) + Math.imul(c, 668265263)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) & 0xffffff) / 16777216; };
export const kindOf = (k, c) => { const v = chance(k, c); return v < KINDS[0] ? 0 : v < KINDS[1] ? 1 : v < KINDS[2] ? 2 : 3; };
/** What grows at a place `s` steps up and `path` metres from the next path, where the hill rises `lean` metres for each along: { kind, off: how far it is to the nearest edge of the field, in metres }. */
export const fieldAt = (s, path, lean, rise) => { const k = Math.floor(s), f = s - k, wall = clamp((LEANS * lean) / rise, 0.04, 0.6), from = chance(k, 77), run = path / CUT + from, c = Math.floor(run), cross = c > 0 ? (run - c) * CUT : 99, other = (c + 1 - run) * CUT; return { kind: path < 0 ? 3 : kindOf(k, c), off: Math.min(((f - wall) * rise) / lean, ((1 - f) * rise) / lean, path < 0 ? 99 : path - PATH, path < 0 ? 99 : Math.min(cross, other)) }; };

/** In the ground's sums (open/ownGround.js). `vOwn.x`: how many steps up, `vOwn.y`: how far off the next path is. */
// (The steps are counted from the one he is on, `vFrom_`: a number near 0 stays exact enough to tell how the hill lies from one point of the picture to the next.)
export const STEPS_LAY = "vFrom_=int(floor((cameraPosition.y-sea)/rise));vOwn.x-=float(vFrom_);";
export const STEPS_HEAD = `flat varying int vFrom_;
float lump_(vec2 p){vec2 i=mod(floor(p),512.),f=fract(p);f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1.,0.),vec2(127.1,311.7)),dot(i+vec2(0.,1.),vec2(127.1,311.7)),dot(i+1.,vec2(127.1,311.7))))*43758.5453);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}`;
export const STEPS = `{lies*=.35;vec3 look_=normalize(vAt-cameraPosition);float s_=vOwn.x,px_=fwidth(s_),k_=floor(s_),f_=s_-k_,all_=s_+float(vFrom_),wide_=max(length(gx),length(gy)),far_=smoothstep(.18,.62,px_),near_=smoothstep(.12,.02,wide_);
  // (Which way is up the hill, and how steep it is: from it, how far off the edge of this field and the foot of the next wall are, in metres.)
  vec2 a_=dFdx(vAt.xz),b_=dFdy(vAt.xz);float det_=a_.x*b_.y-a_.y*b_.x;vec2 up_=vec2(dFdx(s_)*b_.y-dFdy(s_)*a_.y,dFdy(s_)*a_.x-dFdx(s_)*b_.x)/(abs(det_)<1e-9?1e-9:det_);float lean_=clamp(length(up_)*rise,.03,1.3),hung_=1.-smoothstep(.05,.12,abs(normalize(cross(dFdx(vAt),dFdy(vAt))).y));vec2 way_=normalize(up_+1e-7);
  float wall_=clamp(${LEANS.toFixed(2)}*lean_/rise,.04,.6),out_=(f_-wall_)*rise/lean_,in_=(1.-f_)*rise/lean_,e_=max(px_,.004);out_=mix(out_,2.,hung_);in_=mix(in_,2.,hung_); // (hung_: what hangs down round each piece of ground, so that no gap shows.)
  float face_=smoothstep(wall_+e_*.5,wall_-e_*.5,f_)*step(0.,all_),land_=smoothstep(-.02,.02,all_);int at_k=int(k_)+vFrom_;
  // (Each field is cut across here and there; what it is, kindOf above says with the same numbers.)
  uint o_u=uint(at_k)*374761393u+77u*668265263u;o_u=(o_u^(o_u>>13u))*1274126177u;float from_=float((o_u^(o_u>>16u))&0xffffffu)/16777216.;vec2 to_p=vec2(dFdx(vOwn.y)*b_.y-dFdy(vOwn.y)*a_.y,dFdy(vOwn.y)*a_.x-dFdx(vOwn.y)*b_.x)/(abs(det_)<1e-9?1e-9:det_);float run_=vOwn.y/${CUT.toFixed(1)}+from_,cut_=floor(run_),cross_=min(run_-cut_+step(cut_,.5)*9.,cut_+1.-run_)*${CUT.toFixed(1)}/clamp(length(to_p),.4,2.);cross_+=step(vOwn.y,1.)*99.;
  uint n_u=uint(at_k)*374761393u+uint(int(cut_))*668265263u;n_u=(n_u^(n_u>>13u))*1274126177u;float kind_=float((n_u^(n_u>>16u))&0xffffffu)/16777216.;
  float path_=smoothstep(${(PATH + 0.35).toFixed(2)},${(PATH - 0.35).toFixed(2)},vOwn.y+.5*(fine.r-.5))*smoothstep(-1.6,-1.1,vOwn.y),yard_=smoothstep(0.,-.4,vOwn.y);
  // (Grass on what holds the water in, and on the banks of a path.)
  float bund_=max(max(smoothstep(.62+.2*(fine.g-.5),.40,out_),smoothstep(.42,.24,cross_)*(1.-yard_)),smoothstep(${(PATH + 1.7).toFixed(2)},${(PATH + 1.35).toFixed(2)},vOwn.y+.3*(fine.g-.5)));
  float dry_=max(yard_,step(${KINDS[1].toFixed(2)},kind_)),young_=(1.-yard_)*step(kind_,${KINDS[0].toFixed(2)}),ripe_=dry_*(1.-yard_)*step(kind_,${KINDS[2].toFixed(2)}),wood_=smoothstep(.0,.03,vHue.g-vHue.r),pool_=(1.-face_)*(1.-bund_)*(1.-path_)*(1.-dry_)*smoothstep(.10,.32,in_+.25*(fine.b-.5))*step(1.,all_)*(1.-wood_);face_*=1.-wood_;bund_*=1.-wood_;
  // The wall: stones laid without mortar, earth between, grass that hangs over from above.
  float h_=(f_/wall_);vec2 brick_=vec2(dot(g,vec2(-way_.y,way_.x))*1.25,h_*rise*2.6);vec2 cell_=vec2(brick_.x+.5*mod(floor(brick_.y),2.)+.35*lump_(floor(brick_.yy)*3.1),brick_.y);vec2 in2_=abs(fract(cell_)-.5);float joint_=smoothstep(.40,.49,max(in2_.x,in2_.y+.02)),tone_=fract(sin(dot(mod(floor(cell_),512.),vec2(127.1,311.7)))*43758.5453);
  vec3 stone_=mix(vec3(.215,.180,.135),vec3(.350,.310,.245),tone_*.6+fine.r*.4)*(.7+.6*tiny.r);stone_*=mix(1.,.45,joint_*near_);stone_=mix(stone_,vec3(.105,.135,.045)*(.6+.8*tiny.g),smoothstep(.50,.72,fine.g*.5+mid.b*.3+.35*h_));stone_*=mix(.55,1.,smoothstep(0.,.35,h_));
  vec3 grass_=.82*mix(vec3(.098,.128,.040),vec3(.255,.230,.085),smoothstep(.3,.7,wide.r*.4+mid.g*.4+fine.r*.2))*(.62+.75*tiny.g*some+.37*(1.-some));
  grass_*=mix(1.,grit.z,.75);vec3 earth_=vec3(.235,.180,.125)*(.65+.7*fine.r)*(.8+.4*tiny.r);
  vec3 land0_=mix(grass_,earth_,.35*smoothstep(.55,.7,fine.b));// (Ripe grain in rows along the hill, and young shoots over the water: near by each stands there itself, walk/shoots.js; further off they are the colour of the field.)
  float rows_=.5+.5*sin(6.2832*out_/.42),tilled_=smoothstep(.16,.05,wide_);vec3 corn_=vec3(.420,.300,.095)*(.62+.45*fine.r+.35*tiny.g*some+.17*(1.-some))*mix(1.,.66+.42*rows_,tilled_);land0_=mix(land0_,mix(corn_,earth_*.8,.55*smoothstep(26.,10.,off)),ripe_);
  vec3 c_=mix(land0_,stone_,face_);c_=mix(c_,grass_*1.12,bund_*(1.-face_));c_=mix(c_,earth_*1.15,path_);
  // The water: as still as glass, brown green below; it shows the sky, and at its inner side the wall above it.
  float stir_=.5+.5*smoothstep(.4,.7,lump_(g/31.+seconds*.05));vec4 w1_=texture2D(grain,g*.09+seconds*vec2(.006,.004)),w2_=texture2D(grain,g*.31-seconds*vec2(.008,-.005));vec2 lean2_=((w1_.ba-.5)*.018+(w2_.ba-.5)*.012)*stir_*smoothstep(220.,30.,off);
  vec3 upright_=normalize(vAt+vec3(0.,globe,0.)),n_=normalize(upright_-vec3(lean2_.x,0.,lean2_.y)),r_=reflect(look_,n_);float turn_=1.-clamp(-dot(look_,n_),0.,1.),f0_=mix(.07,1.,pow(turn_,3.4));
  vec3 sky_=skyBare(normalize(vec3(r_.x,abs(r_.y)+.004,r_.z)))+sunTint*pow(clamp(dot(r_,toSun),0.,1.),1400.)*26.*step(.0,toSun.y);
  float to_=max(0.,dot(r_.xz,way_)),hits_=smoothstep(1.06,.94,(r_.y/max(.02,to_))*in_/rise)*step(.02,to_)*(1.-far_);sky_=mix(sky_,mix(vec3(.075,.070,.045),vec3(.12,.135,.05),.5)*(.25+.9*sunTint*max(toSun.y,0.)),hits_*.92);
  vec3 bed_=mix(vec3(.150,.140,.085),vec3(.060,.088,.066),smoothstep(.2,3.,min(out_,in_)))*(.7+.6*fine.r);
  float cover_=young_*pool_*clamp(.16/max(.05,-look_.y),.22,.86)*smoothstep(26.,60.,off)*(1.-far_)*(.55+.9*(fine.g*.5+mid.g*.5));
  // From far off a field is narrower than a point: then it is what all of them come to together.
  pool_=mix(pool_,.40*land_*(1.-wood_),far_);c_=mix(c_,mix(mix(grass_,stone_*.8,.35),vec3(.24,.235,.085),.35),far_);
  vec3 lit_=sunTint*max(toSun.y,0.)*1.1+dustLow*.25;pool_*=1.-cover_;c_=mix(c_,vec3(.175,.300,.060)*(.7+.6*fine.g),step(.001,cover_));glow_+=pool_*(sky_*f0_);c=mix(c,mix(mix(c_,c,wood_),bed_*(1.-f0_),pool_),land_);lies=mix(lies*mix(.8,1.3,face_),vec2(0.),pool_);flat_=mix(flat_,0.,pool_);rough_=1.;}`;
