/*! Open Historia — hills cut into steps from top to bottom, with still water standing on them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For a world whose theme has `steps` (runtime/space/age/worldThemes.js): { rise: how high one step is, high: how high its hills are, both in metres }. The hills are drawn in long soft curves (`swell`), and each height
// that is a whole number of steps is an edge: a wall below it and a level field behind it. So every field follows its hill, wide where the hill is gentle and narrow where it is steep, and all of them lie as level as water does.
// Paths run up and down through all of it, where a wall lies back far enough to be walked up. The heights are made here (open/height.js asks) and the colours in STEPS below, both from the same two numbers: how many steps up a place lies, and how far off the next path is. Pure.
const clamp = (v, low, high) => (v < low ? low : v > high ? high : v), mix = (a, b, t) => a + (b - a) * t, smooth = (from, to, v) => { const t = clamp((v - from) / (to - from), 0, 1); return t * t * (3 - 2 * t); };
/** How far back a wall leans over its whole height, and how wide a path is to either side of its middle, in metres. */
export const LEANS = 1.1, PATH = 1.5;
// The curves of a hill: [how far apart, how much of its height].
const CURVES = [[2700, 1], [1130, 0.52], [430, 0.17], [163, 0.045], [57, 0.008]], it = { high: 0, s: 0, path: 0 };
export const swell = (ripple, X, Y, Z, fine = 0) => { let sum = 0; for (const [far, much] of CURVES) if (far > fine * 1.5) sum += ripple(X / far + 13, Y / far + 5, Z / far) * much; return sum; };
/** Where ships come down: a level field, and at the first of them a hollow in the hills that opens to the sea. `places`: [lng, lat]; `at(x, y, z)`: { e, s: metres east and south of the nearest, first, level: how high its field lies over the sea (`tall(up, landAt)`) }, the same object each time, or null further off than REACH. */
export const REACH = 2600;
export const landings = (places, radius, landAt = () => 0, tall = () => 0) => {
  const all = places.map(([lng, lat], n) => { const la = lat * Math.PI / 180, lo = lng * Math.PI / 180; return { n, up: [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)], east: [Math.cos(lo), 0, -Math.sin(lo)], south: [Math.sin(la) * Math.sin(lo), -Math.cos(la), Math.sin(la) * Math.cos(lo)] }; }), given = { e: 0, s: 0, first: false, level: 0 }, levels = [], least = 1 - (REACH / radius) ** 2 / 2;
  return { all, at(x, y, z) { for (const { n, up, east, south } of all) if (x * up[0] + y * up[1] + z * up[2] > least) { given.e = (x * east[0] + z * east[2]) * radius; given.s = (x * south[0] + y * south[1] + z * south[2]) * radius; given.first = n === 0; given.level = n === 0 ? FIELD : levels[n] ??= tall(up, landAt(...up)); return given; } return null; } };
};
// The hollow at the first landing place, in metres over the sea: he comes down on a field half way up; in front of him, to the west, it goes down in steps to the water, hills stand on either side and behind.
export const FIELD = 118, YARD = 26; // (YARD: how far a path goes round the grass he lands on, which itself is no path: there `path` is under 0.)
const hollow = (e, s) => { const out = -e, side = Math.abs(s) - 0.22 * Math.max(0, out); return FIELD - 175 * smooth(20, 1050, out) + 190 * smooth(130, 900, side) * smooth(1900, 700, out) + 150 * smooth(40, 900, -out); };
export const hill = (land, one, high) => land * 0.55 + smooth(0, 90, land) * (high * (one + 0.42) + 6);
/** `land`: how high the land lies there over the sea with its hills left out; `near`: landings().at there. Gives { high: over the sea, s: how many steps up, path: how far off the next path is in metres }, the same object each time. */
export const stepped = (ripple, X, Y, Z, land, fine, { rise, high }, near) => {
  const one = swell(ripple, X, Y, Z, fine); let h = hill(land, one, high), level = 1;
  if (near) { const off = Math.hypot(near.e, near.s); level = smooth(34, 150, off); const own = near.first ? 1 - smooth(1300, REACH - 100, off) : 0, small = one - swell(ripple, X, Y, Z, 500); if (own > 0) h = mix(h, hollow(near.e, near.s) + small * high * 0.75, own); if (level < 1) h = mix((Math.floor(near.level / rise) + 0.55) * rise, h, level); }
  const s = h / rise; let path = Math.abs(ripple(X / 310 + 3, Y / 310, Z / 310 + 21) + 0.13 * ripple(X / 47, Y / 47 + 9, Z / 47)) * 310 * 0.62; if (near) { const off = Math.hypot(near.e, near.s) - YARD; path = off < 0 ? off : Math.min(path, off, Math.abs(near.s + 7 * Math.sin(near.e / 31) * smooth(0, 60, off)) + Math.max(0, off - 700)); }
  it.s = s; it.path = path; if (s <= 0) { it.high = h; return it; }
  // (How steep the hill is there says how much of a step is its wall.)
  const k = Math.floor(s), f = s - k, lean = fine < 9 ? steepness(ripple, X, Y, Z, high, fine) : 0.2, wall = clamp((Math.max(LEANS, fine * 0.9) * lean) / rise, 0.04, 0.6), stair = (k + smooth(0, wall, f)) * rise, bund = fine < 1.2 ? 0.16 * smooth(wall * 0.7, wall, f) * (1 - smooth(wall + (0.45 * lean) / rise, wall + (0.8 * lean) / rise, f)) : 0;
  it.high = mix(mix(stair + bund, h - rise * 0.35, smooth(PATH + 1.1, PATH * 0.6, path) * smooth(0, 0.2, level)), h - rise * 0.4, smooth(3.5, 14, fine)); return it;
};
// (Asked for its three widest curves only: metres up for each along.)
const steepness = (ripple, X, Y, Z, high, fine) => { const d = 9, a = swell(ripple, X, Y, Z, 60), b = swell(ripple, X + d, Y, Z, 60), c = swell(ripple, X, Y + d, Z, 60), e = swell(ripple, X, Y, Z + d, 60); return clamp((Math.hypot(b - a, c - a, e - a) / d) * high, 0.03, 1.2); };

/** In the ground's sums (open/ownGround.js). `vOwn.x`: how many steps up, `vOwn.y`: how far off the next path is. */
export const STEPS_HEAD = `
float lump_(vec2 p){vec2 i=mod(floor(p),512.),f=fract(p);f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1.,0.),vec2(127.1,311.7)),dot(i+vec2(0.,1.),vec2(127.1,311.7)),dot(i+1.,vec2(127.1,311.7))))*43758.5453);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}`;
export const STEPS = `{vec3 look_=normalize(vAt-cameraPosition);float s_=vOwn.x,px_=fwidth(s_),k_=floor(s_),f_=s_-k_,wide_=max(length(gx),length(gy)),far_=smoothstep(.22,.75,px_),near_=smoothstep(.12,.02,wide_);
  // (Which way is up the hill, and how steep it is: from it, how far off the edge of this field and the foot of the next wall are, in metres.)
  vec2 a_=dFdx(vAt.xz),b_=dFdy(vAt.xz);float det_=a_.x*b_.y-a_.y*b_.x;vec2 up_=vec2(dFdx(s_)*b_.y-dFdy(s_)*a_.y,dFdy(s_)*a_.x-dFdx(s_)*b_.x)/(abs(det_)<1e-9?1e-9:det_);float lean_=clamp(length(up_)*rise,.03,1.3);vec2 way_=normalize(up_+1e-7);
  float wall_=clamp(${LEANS.toFixed(2)}*lean_/rise,.04,.6),out_=(f_-wall_)*rise/lean_,in_=(1.-f_)*rise/lean_,e_=max(px_,.004);
  float face_=smoothstep(wall_+e_*.5,wall_-e_*.5,f_)*step(0.,s_),land_=smoothstep(-.02,.02,s_);
  // (Each field is cut across here and there, and what one of them is, water, young shoots or grass, goes on along it.)
  float along_=lump_(g/57.+k_*17.31)*.75+lump_(g/19.+k_*5.7)*.25,cross_=abs(along_-.5);float kind_=lump_(g/83.+k_*3.13);
  float path_=smoothstep(${(PATH + 0.35).toFixed(2)},${(PATH - 0.35).toFixed(2)},vOwn.y+.5*(fine.r-.5))*smoothstep(-1.6,-1.1,vOwn.y),yard_=smoothstep(0.,-.4,vOwn.y);
  float bund_=max(smoothstep(.62+.2*(fine.g-.5),.40,out_),smoothstep(.011,.006,cross_)*smoothstep(3.,5.,out_+in_)*(1.-yard_));
  float dry_=max(yard_,smoothstep(.60,.615,kind_)),pool_=(1.-face_)*(1.-bund_)*(1.-path_)*(1.-dry_)*smoothstep(.10,.32,in_+.25*(fine.b-.5))*step(1.,s_);
  // The wall: stones laid without mortar, earth between, grass that hangs over from above.
  float h_=(f_/wall_);vec2 brick_=vec2(dot(g,vec2(-way_.y,way_.x))*1.25,h_*rise*2.6);vec2 cell_=vec2(brick_.x+.5*mod(floor(brick_.y),2.)+.35*lump_(floor(brick_.yy)*3.1),brick_.y);vec2 in2_=abs(fract(cell_)-.5);float joint_=smoothstep(.40,.49,max(in2_.x,in2_.y+.02)),tone_=fract(sin(dot(mod(floor(cell_),512.),vec2(127.1,311.7)))*43758.5453);
  vec3 stone_=mix(vec3(.215,.180,.135),vec3(.350,.310,.245),tone_*.6+fine.r*.4)*(.7+.6*tiny.r);stone_*=mix(1.,.45,joint_*near_);stone_=mix(stone_,vec3(.105,.135,.045)*(.6+.8*tiny.g),smoothstep(.50,.72,fine.g*.5+mid.b*.3+.35*h_));stone_*=mix(.55,1.,smoothstep(0.,.35,h_));
  vec3 grass_=mix(vec3(.105,.150,.042),vec3(.255,.245,.085),smoothstep(.3,.7,wide.r*.4+mid.g*.4+fine.r*.2))*(.62+.75*tiny.g*some+.37*(1.-some));
  vec3 earth_=vec3(.235,.180,.125)*(.65+.7*fine.r)*(.8+.4*tiny.r);
  vec3 land0_=mix(grass_,earth_,.35*smoothstep(.55,.7,fine.b));vec3 c_=mix(land0_,stone_,face_);c_=mix(c_,grass_*1.12,bund_*(1.-face_));c_=mix(c_,earth_*1.15,path_);
  // The water: as still as glass, brown green below; it shows the sky, and at its inner side the wall above it.
  float stir_=.5+.5*smoothstep(.4,.7,lump_(g/31.+seconds*.05));vec4 w1_=texture2D(grain,g*.09+seconds*vec2(.006,.004)),w2_=texture2D(grain,g*.31-seconds*vec2(.008,-.005));vec2 lean2_=((w1_.ba-.5)*.018+(w2_.ba-.5)*.012)*stir_*smoothstep(220.,30.,off);
  vec3 upright_=normalize(vAt+vec3(0.,globe,0.)),n_=normalize(upright_-vec3(lean2_.x,0.,lean2_.y)),r_=reflect(look_,n_);float turn_=1.-clamp(-dot(look_,n_),0.,1.),f0_=mix(.035,1.,pow(turn_,4.2));
  vec3 sky_=skyBare(normalize(vec3(r_.x,abs(r_.y)+.004,r_.z)))+sunTint*pow(clamp(dot(r_,toSun),0.,1.),1400.)*26.*step(.0,toSun.y);
  float to_=max(0.,dot(r_.xz,way_)),hits_=smoothstep(1.06,.94,(r_.y/max(.02,to_))*in_/rise)*step(.02,to_)*(1.-far_);sky_=mix(sky_,mix(vec3(.075,.070,.045),vec3(.12,.135,.05),.5)*(.25+.9*sunTint*max(toSun.y,0.)),hits_*.92);
  vec3 bed_=mix(vec3(.060,.062,.040),vec3(.022,.040,.036),smoothstep(.2,3.,min(out_,in_)))*(.7+.6*fine.r);
  // From far off a field is narrower than a point: then it is what all of them come to together.
  float mean_=.46*(1.-smoothstep(.55,.70,kind_)*.6);pool_=mix(pool_,mean_*land_,far_);c_=mix(c_,mix(grass_,stone_*.8,.40),far_);
  vec3 lit_=sunTint*max(toSun.y,0.)*1.1+dustLow*.25;glow_+=pool_*(sky_*f0_);c=mix(c,mix(c_,bed_*(1.-f0_),pool_),land_);lies=mix(lies*mix(.8,1.3,face_),vec2(0.),pool_);flat_=mix(flat_,0.,pool_);rough_=1.;}`;
