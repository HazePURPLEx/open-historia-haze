/*! Open Historia — a sea that is drying up: brine, salt, and what stands in it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For a world whose theme has `brine` (runtime/space/age/worldThemes.js). All its brine lies at one level, a hand deep for kilometres and only here and there over a man's head, so nothing stirs it.
// Rims of salt cut the shallows into pans; where they have dried up lies a plain of salt that hardly rises over the rest. Where springs once came up through the brine they left towers, several on
// one foot. All of it goes by the place on the globe alone, so it is the same from the air down to one's feet. Pure.
import { kept, PLATES, spotOf } from "./sulphur.js";

const clamp = (v, low, high) => (v < low ? low : v > high ? high : v), mix = (a, b, t) => a + (b - a) * t, smooth = (from, to, v) => { const t = clamp((v - from) / (to - from), 0, 1); return t * t * (3 - 2 * t); };
const luck = (n, m) => { let k = (Math.imul(n | 0, 374761393) + Math.imul(m, 668265263)) | 0; k = Math.imul(k ^ (k >>> 13), 1274126177); return ((k ^ (k >>> 16)) >>> 0) / 4294967296; };
/** The two sizes towers come in: how far apart the places for them lie, how wide the largest are across half, how high, both in metres; and how much further than its towers a foot reaches. */
export const SIZES = [{ apart: 620, wide: 62, high: 165 }, { apart: 58, wide: 7, high: 19 }], FOOT = 1.7;
/** How high the plain may lie over the brine, by the world's map, where towers still stand, in metres. */
const PLAIN = 60;
/** `ripple`: height.js; `radius`: half across the world, in metres. */
export const createBrine = ({ ripple, radius }) => {
  // They stand in groups, with open brine between those.
  const share = (n, X, Y, Z) => (n ? 0.02 + 0.5 * smooth(0.10, 0.34, ripple(X / 900 + 40, Y / 900, Z / 900) + 0.4 * ripple(X / 260, Y / 260 + 40, Z / 260)) : 0.03 + 0.55 * smooth(0.03, 0.34, ripple(X / 5200 + 20, Y / 5200, Z / 5200) + 0.5 * ripple(X / 1700, Y / 1700 + 20, Z / 1700)));
  const held = SIZES.map(() => kept(6000)), groups = (n, i, j, k) => held[n].of(i, j, k, () => {
    const { apart, wide, high } = SIZES[n], one = spotOf(i, j, k, apart, 1, radius); if (!one || luck(i * 7 + j, k * 13 + n) > share(n, one.x, one.y, one.z)) return null;
    const seed = (Math.imul(i, 73856093) ^ Math.imul(j, 19349663) ^ Math.imul(k, 83492791)) | 0, r = wide * (0.45 + 0.75 * one.luck), tall = Math.max(r * 1.5, high * (0.32 + 0.9 * one.own * one.own)), many = 3 + Math.floor(3.4 * one.more), towers = [];
    // (The first is the greatest; the others lean on it.)
    for (let m = 0; m < many; m += 1) { const h = (a) => luck(seed + m * 101, a), w = h(1) * 6.2832, off = m ? r * (0.42 + 0.62 * h(2)) : 0, a = Math.cos(w) * off, b = Math.sin(w) * off; towers.push({ a, b, wide: r * (m ? 0.20 + 0.26 * h(3) : 0.46), high: tall * (m ? 0.16 + 0.62 * h(4) ** 1.4 : 1), turn: h(5) * 6.2832, kind: Math.floor(h(6) * 997) }); }
    return { ...one, r, size: n, towers };
  });
  const it = { high: 0, hills: 0, free: 1 };
  const about = (n, X, Y, Z, far, each) => { const { apart } = SIZES[n], i = Math.floor(X / apart), j = Math.floor(Y / apart), k = Math.floor(Z / apart), wide = Math.ceil(far / apart); for (let c = -wide; c <= wide; c += 1) for (let b = -wide; b <= wide; b += 1) for (let a = -wide; a <= wide; a += 1) { const x = (i + a + 0.5) * apart, y = (j + b + 0.5) * apart, z = (k + c + 0.5) * apart; if (Math.abs(Math.hypot(x, y, z) - radius) > apart * 1.6) continue; const one = groups(n, i + a, j + b, k + c); if (one) each(one); } };
  /** `over`: how high the map has the land over the brine; `ground`: how high it would lie with its hills, `little`: its smallest ones; `much`: how much of all this there may be, 0 to 1; `fine`: how far apart the ground's points lie. All in metres. Gives { high: over the brine, hills: how much it is a hill of old salt, free: `much` }, the same object each time. */
  const at = (X, Y, Z, over, ground, little, much, fine) => {
    const hills = smooth(PLAIN, 220, over); it.hills = hills; it.free = much; if (much <= 0 || hills >= 1) { it.high = ground + little; return it; }
    let s = clamp(over / 170, -1, 1) * 0.55 + 0.05; for (const [apart, high] of [[2600, 0.95], [900, 0.6], [310, 0.34], [96, 0.13], [27, 0.045], [8, 0.014]]) if (apart > fine * 1.5) s += ripple(X / apart + 9, Y / apart, Z / apart + 23) * high;
    // Pans a hand or two deep, and past them the open brine; the other way a shore that is hardly one.
    let high = s < 0 ? -0.10 - 0.26 * smooth(0, -0.20, s) - 3.4 * smooth(-0.20, -0.75, s) : mix(-0.10, 0.22, smooth(0, 0.035, s)) + 0.9 * smooth(0.05, 0.6, s); if (fine < 3) high += 0.035 * ripple(X / 2.3, Y / 2.3 + 6, Z / 2.3);
    if (over < PLAIN && fine < 90) for (let n = 0; n < SIZES.length; n += 1) if (n === 0 || fine < 6) about(n, X, Y, Z, SIZES[n].apart, (one) => {
      const dx = X - one.x, dy = Y - one.y, dz = Z - one.z, d = Math.sqrt(dx * dx + dy * dy + dz * dz); if (d > one.r * 3) return;
      const out = d / (one.r * FOOT) + 0.75 * ripple(X / (one.r * 0.9) + 3, Y / (one.r * 0.9), Z / (one.r * 0.9)) + 0.22 * ripple(X / (one.r * 0.22), Y / (one.r * 0.22) + 3, Z / (one.r * 0.22)); if (out < 1.25) high = Math.max(high, mix(high, 0.16 + (n ? 0.25 : 0.9) * smooth(1, 0.3, out), smooth(1.25, 1, out))); });
    it.high = mix(ground + little, high, much * (1 - hills)); return it;
  };
  return { at, /** The groups of towers of one size (SIZES) within `far` metres of a place: [{ x, y, z on the ground, ax.. and bx..: two ways along it, r, towers: [{ a, b: how far along those, wide, high, turn, kind }] }]. */ round(n, X, Y, Z, far) { const got = []; about(n, X, Y, Z, far, (one) => { if (Math.hypot(one.x - X, one.y - Y, one.z - Z) < far) got.push(one); }); return got; } };
};
/** In the ground's sums and in those of the brine (walk/brine.js), before all else: the rims between the pans. `e`: how far it is to the middle of the nearest rim, `wide`: how wide that rim is there, both in metres; `zw` of `net`: the way straight from it. */
export const RIMS = `${PLATES}
struct Rim{float e;float wide;vec2 way;float own;};
Rim rimAt(vec2 g){vec4 a=texture2D(grain,g*.0310),b=texture2D(grain,g*.17),d=texture2D(grain,g*.0097+.4),o=texture2D(grain,g*.0023+.15);vec4 p=plate_(g+3.4*(a.rg-.5)+.75*(b.rg-.5),5.,21);Rim r;r.e=p.x;r.wide=(.045+.17*smoothstep(.36,.70,a.b*.55+b.b*.45))*smoothstep(.57,.47,d.r*.45+a.g*.15+o.g*.40)*(.75+.9*smoothstep(.45,.62,o.b));r.way=p.zw;r.own=p.y;return r;}
// Cubes of salt in squares \`far\` metres wide, a \`share\` of them filled: how high the one is that stands there, 0 to 1, how its face leans, and how far out on it he looks.
vec4 cube_(vec2 at,float far,float share,int more_){int many=int(10000./far+.5);vec2 p=at/far;ivec2 i=ivec2(floor(p-.5));vec4 got=vec4(0.);for(int n=0;n<4;n++){ivec2 o=i+ivec2(n&1,n>>1),c=(o%many+many)%many;uint h=sown_(c,more_);float a=float(h&255u)/255.,b=float((h>>8)&255u)/255.,d=float((h>>16)&255u)/255.,e=float(h>>24)/255.;if(e>share)continue;vec2 r=p-vec2(o)-.5-.36*(vec2(a,b)-.5);float w=d*6.2832,cs=cos(w),sn=sin(w);r=mat2(cs,sn,-sn,cs)*r;float wide=.22+.34*b*b*b,out_=max(abs(r.x),abs(r.y))/wide,high=.25+.75*fract(a*7.+b);if(out_<1.&&high>got.x){vec2 l=(vec2(a,d)-.5)*.5;if(out_>.74)l-=(abs(r.x)>abs(r.y)?vec2(sign(r.x),0.):vec2(0.,sign(r.y)))*-.95;got=vec4(high,l*mat2(cs,sn,-sn,cs),out_);}}return got;}`;
export const BRINE_HEAD = `${RIMS}
vec2 own_lean=vec2(0.);`;
/** Last of all in the ground's sums: salt, dry or under brine. `vOwn`: how deep the brine is there, less than nothing where it is dry, in metres; and how much it is a hill. */
export const BRINE = `{float px=max(max(length(gx),length(gy)),1e-4),up_=smoothstep(2600.,14000.,off),dry_=smoothstep(.03,-.05,vOwn.x+.05*(fine.r-.5)),hill_=vOwn.y;
  vec4 net1=texture2D(grain,g*.0007+.3),net2=texture2D(grain,vec2(dot(g,vec2(.0016,.0011)),dot(g,vec2(-.0011,.0016)))),net3=texture2D(grain,g*.0073+.6);
  // Where he looks through the brine: back up his sight to its surface, and down again the way brine bends it.
  vec3 V=normalize(vAt-cameraPosition);vec2 v2=vec2(dot(V,along),dot(V,across));float deep_=max(0.,vOwn.x),down_=max(.03,-dot(V,N)),near_=smoothstep(160.,50.,off)*step(.001,deep_);vec2 bent_=v2/1.34;float cos_=sqrt(1.-min(.95,dot(bent_,bent_)));vec2 q=g;
  if(near_>0.){vec2 top_=g-v2*min(deep_/down_,30.);q=mix(g,top_+bent_/cos_*deep_,near_);}
  Rim rim=Rim(9.,0.,vec2(0.),.5);if(off<700.)rim=rimAt(q);float pans_=smoothstep(.75,.42,deep_),lies_=deep_*(1.-.8*pans_*mix(.16,exp(-max(0.,rim.e-rim.wide)/.42)*step(.01,rim.wide),smoothstep(700.,300.,off)));
  if(near_>0.){vec2 top_=g-v2*min(deep_/down_,30.);q=mix(g,top_+bent_/cos_*lies_,near_);}
  // The salt: plates and grains of it, each a little lighter or darker than the next, cream where dust has got into it.
  float close_=smoothstep(26.,7.,off),fw=length(fwidth(q));vec4 s1=texture2D(grain,q*.17),s2=texture2D(grain,q*.9),s3=texture2D(grain,q*.0310+.2);float tone=s3.r*.4+s1.g*.35+mix(.5,s2.r,smoothstep(.9,.2,fw))*.25,lump_=smoothstep(.44,.60,s1.r*.6+mix(.5,s2.b,smoothstep(.9,.2,fw))*.4);
  vec3 its=mix(vec3(.70,.66,.63),vec3(.93,.915,.895),smoothstep(.34,.64,tone));its=mix(its,vec3(.97,.955,.935),.35*lump_);its=mix(its,vec3(.80,.70,.62),.45*smoothstep(.50,.66,net3.g*.5+s3.b*.5));
  // Close by it is crystals: cubes, thick as a thumb and as a fist, crowded in places, with fine grains between them.
  float up_to=0.;if(close_>0.){float crowd_=smoothstep(.36,.62,s1.b*.6+s3.r*.4+.25*exp(-max(0.,rim.e-rim.wide)/.5)),big_=close_*smoothstep(.07,.02,fw),small_=close_*smoothstep(.032,.01,fw);vec4 c1=cube_(q,.07,.10+.62*crowd_*crowd_,31),c2=cube_(q+.7,.032,.45+.5*crowd_,37);vec2 faces=c1.yz*big_+c2.yz*small_*step(c1.x,.01);up_to=max(c1.x*big_,c2.x*.35*small_);
    own_lean+=faces;its*=1.+dot(faces,vec2(dot(toSun,along),dot(toSun,across)))*-.36*mix(1.,.3,dry_)+.16*(up_to-.3)*max(big_,small_);lies_*=1.-.55*up_to;}
  // A dry pan keeps its rims: a crust that was pushed up where its plates met.
  float dryrim=dry_*(1.-hill_)*smoothstep(420.,120.,off);if(dryrim>0.){Rim r=rimAt(g);float w=r.wide+.10,t=clamp(r.e/w,0.,1.);own_lean+=-r.way*dryrim*6.*t*(1.-t)*.42*smoothstep(1.2,.2,px);its=mix(its,vec3(.95,.935,.92),dryrim*.6*(1.-t)*min(1.,w/px));its*=1.-.20*dryrim*smoothstep(0.,.3,t)*smoothstep(1.,.5,t)*smoothstep(.6,.1,px);}
  // Rose where brine has stood and dried: along the water, and in old lines further off.
  float shore_=dry_*(1.-.65*smoothstep(500.,2200.,off))*smoothstep(-.34,-.02,vOwn.x-.16*(s1.r-.5)-.12*(mid.r-.5));its=mix(its,vec3(.80,.43,.40),shore_*(.45+.35*s1.b));float old_=smoothstep(.55,.63,net2.g*.45+net3.b*.35+mid.r*.2);its=mix(its,vec3(.84,.60,.55),old_*dry_*.45);
  // Hills of old salt, in layers, weathered brown.
  float wall_=hill_*smoothstep(.06,.24,steep+.08*(mid.r-.5));its=mix(its,mix(vec3(.50,.39,.35),vec3(.84,.78,.74),smoothstep(.38,.62,layers(vAt,mid.r)*.7+net3.r*.3))*(.75+.5*fine.r),max(wall_*.85,hill_*.35));
  // Under brine: clear, so the salt shows pale through a hand of it; what is alive in it takes the green and the blue away, the more the deeper it is.
  if(deep_>0.){float path=lies_*(1./cos_+1.15);its=its*exp(-vec3(.26,1.36,.80)*path)+mix(vec3(.245,.056,.112),vec3(.155,.038,.074),smoothstep(.4,2.6,deep_))*(1.-exp(-vec3(.5,.7,.7)*max(0.,path-.35)));own_lean*=.5;
    }
  its*=mix(1.,.90+.2*fine.r,dry_);
  // What the picture from space has there.
  its=mix(its,vHue*mix(vec3(1.25),vec3(1.35),dry_)*(.80+.24*net1.r+.16*net2.b),up_*mix(.45,.6,dry_));
  // (A low sun hardly lights what lies level; but its light goes about in brine and in salt, and they are lit from within.)
  glow_+=its*sunTint*(exp(-max(toSun.y,0.)*3.)*smoothstep(-.06,.10,toSun.y)*mix(.62*(1.-.45*smoothstep(.4,2.6,deep_)),mix(.34,.80,smoothstep(150.,1800.,off)),dry_)*(1.-.5*up_));
  c=mix(its,c,smoothstep(.05,.5,grow)*dry_);bare*=0.;rough_=mix(1.1,.98,dry_);flat_=mix(.10,.55,max(hill_,.4*dry_));}`;
