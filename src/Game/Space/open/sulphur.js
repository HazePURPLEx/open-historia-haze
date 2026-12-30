/*! Open Historia — a moon of sulphur, and the lakes of lava sunk into it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For a world whose theme has `sulphur` (runtime/space/age/worldThemes.js). Its plains are level: what the fountains throw up falls back on them as frost. Here and there the crust has fallen in over
// what boils below, and there lies a lake: a cliff, a ledge that slid down, a cliff again, and at the bottom black crust adrift with fire between its pieces. Some of them have run over, in black
// tongues. Far apart stand mountains, blocks of old crust tipped up: a long slope on one side, a cliff on the other. All of it goes by the place on the globe alone, so it is the same from the air down
// to one's feet. The crust on a lake carries whoever steps on it. Pure.
const clamp = (v, low, high) => (v < low ? low : v > high ? high : v), mix = (a, b, t) => a + (b - a) * t, smooth = (from, to, v) => { const t = clamp((v - from) / (to - from), 0, 1); return t * t * (3 - 2 * t); };
const mixed = (x, y, z) => { let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2246822519)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
/** How far apart the lakes lie about, and the mountains; how many of the places for one have one; how far off a lake is told of at most; how far inside its rim the lava begins. All in metres. */
export const APART = 3800, BLOCKS = 15000, FAR_OFF = 900, SHORE = 72;
const SHOULDER = 50, LAKES = 0.66, PEAKS = 0.5, CLOSE = 1500;
// (What a cell of the grid holds is worked out once: the points of a piece ask for the same few again and again.)
export const kept = (most) => { let all = new Map(); return { of(i, j, k, make) { const key = `${i},${j},${k}`; let one = all.get(key); if (one === undefined) { if (all.size > most) all = new Map(); one = make(i, j, k); all.set(key, one); } return one; }, clear() { all.clear(); } }; };
/** The one thing a cell can hold, put on the ground: { x, y, z, luck, and two ways along the ground, ax.. and bx.. }, or null. `R`: half across the world. */
export const spotOf = (i, j, k, apart, share, R) => {
  if (mixed(i, j, k) > share) return null; const x = (i + 0.15 + 0.7 * mixed(i + 57, j, k)) * apart, y = (j + 0.15 + 0.7 * mixed(i, j + 57, k)) * apart, z = (k + 0.15 + 0.7 * mixed(i, j, k + 57)) * apart, l = Math.hypot(x, y, z); if (Math.abs(l - R) > apart * 0.5) return null;
  const ux = x / l, uy = y / l, uz = z / l, turn = mixed(i + 9, j + 9, k) * 6.2832; let ax = Math.abs(uy) < 0.8 ? uz : 0, ay = Math.abs(uy) < 0.8 ? 0 : -uz, az = Math.abs(uy) < 0.8 ? -ux : uy; const m = Math.hypot(ax, ay, az); ax /= m; ay /= m; az /= m;
  const bx = uy * az - uz * ay, by = uz * ax - ux * az, bz = ux * ay - uy * ax, c = Math.cos(turn), s = Math.sin(turn); return { x: ux * R, y: uy * R, z: uz * R, luck: mixed(i + 3, j, k + 3), more: mixed(i, j + 3, k + 3), own: mixed(i + 31, j + 31, k + 31), ax: ax * c + bx * s, ay: ay * c + by * s, az: az * c + bz * s, bx: bx * c - ax * s, by: by * c - ay * s, bz: bz * c - az * s };
};
/** How far a lake's rim lies from its middle, on the whole, `w` round it (its long way pressed together by `long`). */
export const rimOf = (one, w) => one.size * (1 + 0.17 * Math.sin(2 * w + one.own * 6) + 0.09 * Math.sin(3 * w + one.luck * 9));
/** `ripple`: height.js; `radius`: half across the world, in metres; `levelOf(x, y, z)`: how high the land lies at a place (metres from the world's middle) with no lake in it. */
export const createSulphur = ({ ripple, radius, levelOf }) => {
  const lakes = kept(4000), peaks = kept(4000), firsts = kept(8000), it = { high: 0, off: FAR_OFF, flow: 0 }, first = (i, j, k) => firsts.of(i, j, k, (a, b, c) => spotOf(a, b, c, APART, LAKES, radius));
  // (Two that would run into each other: the one with the better luck stays.)
  const lake = (i, j, k) => lakes.of(i, j, k, () => {
    const one = first(i, j, k); if (!one) return null; for (let c = -1; c <= 1; c += 1) for (let b = -1; b <= 1; b += 1) for (let a = -1; a <= 1; a += 1) { if (!a && !b && !c) continue; const its = first(i + a, j + b, k + c); if (its && its.own > one.own && Math.hypot(its.x - one.x, its.y - one.y, its.z - one.z) < CLOSE) return null; }
    const size = 130 + 210 * one.luck * one.luck + 60 * one.more; let level = 0; for (let n = 0; n < 6; n += 1) { const w = (n * Math.PI) / 3, c = Math.cos(w) * size, s = Math.sin(w) * size; level += levelOf(one.x + one.ax * c + one.bx * s, one.y + one.ay * c + one.by * s, one.z + one.az * c + one.bz * s) / 6; }
    const turn = one.more * 6.2832, shoulder = [(Math.cos(turn) / (0.62 + 0.38 * one.own)) * (size + 130), Math.sin(turn) * (size + 130)]; return { ...one, size, level, /** Where its shoulder stands highest. */ from: [0, 1, 2].map((n) => [one.x, one.y, one.z][n] + [one.ax, one.ay, one.az][n] * shoulder[0] + [one.bx, one.by, one.bz][n] * shoulder[1]), deep: 44 + 58 * one.more, long: 0.62 + 0.38 * one.own };
  });
  /** `land`: how high the ground lies there on the whole, `little`: its smallest hills; `much`: how much of all this there may be, 0 to 1; `fine`: how far apart the ground's points lie. Gives { high, off: how far outside a lake's rim it is, in metres: less than nothing inside; flow: how much of it is black rock that ran over }, the same object each time. */
  const at = (X, Y, Z, land, little, much, fine) => {
    it.off = FAR_OFF; it.flow = 0; let high = land; if (much <= 0) { it.high = land + little; return it; }
    { const i = Math.floor(X / BLOCKS), j = Math.floor(Y / BLOCKS), k = Math.floor(Z / BLOCKS); let up = 0; for (let c = -1; c <= 1; c += 1) for (let b = -1; b <= 1; b += 1) for (let a = -1; a <= 1; a += 1) {
      const one = peaks.of(i + a, j + b, k + c, (p, q, r) => spotOf(p, q, r, BLOCKS, PEAKS, radius)); if (!one) continue; const dx = X - one.x, dy = Y - one.y, dz = Z - one.z; if (dx * dx + dy * dy + dz * dz > 5e7) continue;
      const wide = 1100 + 1300 * one.luck, long = wide * (1.3 + 0.7 * one.more), tall = 700 + 1300 * one.luck * (0.5 + 0.5 * one.own), bend = (n) => wide * 0.3 * (ripple(X / (wide * 0.7) + n, Y / (wide * 0.7), Z / (wide * 0.7)) + 0.5 * ripple(X / (wide * 0.24), Y / (wide * 0.24) + n, Z / (wide * 0.24))), p = dx * one.ax + dy * one.ay + dz * one.az + bend(3), q = dx * one.bx + dy * one.by + dz * one.bz + bend(11);
      const h = Math.min((p + wide) / (wide * 1.55), (wide * 0.62 - p) / (wide * 0.42), (long - Math.abs(q)) / (long * 0.62)); if (h > 0) up = Math.max(up, tall * Math.min(1, h)); }
      if (up > 0) { let torn = 0; for (const [far, one] of [[820, 430], [330, 240], [142, 125], [61, 58], [24, 22]]) if (far > fine * 1.2) torn += (Math.abs(ripple(X / far + 3, Y / far, Z / far + 7)) * 2 - 0.3) * one; high += Math.max(0, up + torn * smooth(0, 420, up)) * much; } }
    const i = Math.floor(X / APART), j = Math.floor(Y / APART), k = Math.floor(Z / APART); let best = null, near = 1e9, turn = 0, out = 0;
    for (let c = -1; c <= 1; c += 1) for (let b = -1; b <= 1; b += 1) for (let a = -1; a <= 1; a += 1) {
      const one = lake(i + a, j + b, k + c); if (!one) continue; const dx = X - one.x, dy = Y - one.y, dz = Z - one.z; if (dx * dx + dy * dy + dz * dz > 2.6e6) continue; const p = (dx * one.ax + dy * one.ay + dz * one.az) * one.long, q = dx * one.bx + dy * one.by + dz * one.bz, w = Math.atan2(q, p), l = Math.hypot(p, q), off = l - rimOf(one, w); if (off < near) { near = off; best = one; turn = w; out = l; } }
    if (best && near < FAR_OFF) {
      let off = near + 40 * ripple(X / 70, Y / 70, Z / 70) + (fine < 13 ? 15 * ripple(X / 19, Y / 19, Z / 19) : 0) + (fine < 4 ? 5 * ripple(X / 6, Y / 6, Z / 6) : 0); off = Math.min(FAR_OFF, off + (1 - much) * 700);
      // The plain round it lies level with its rim, and swells a little towards it. On one side it has heaped up a shoulder, from which one looks down into it.
      const side = smooth(0.15, 0.95, Math.cos(turn - best.more * 6.2832));
      high = mix(high, best.level + little * 0.6, (1 - smooth(60, 760, off)) * much) + 5 * smooth(110, 6, off) * smooth(-4, 10, off) * much + (off > 0 ? SHOULDER * Math.exp(-(((off - 150) / 125) ** 2)) * side * smooth(0, 70, off) * much : 0);
      if (off > -20 && off < 640) {
        const bent = 0.6 * ripple(X / 90 + 5, Y / 90, Z / 90), v = 0.5 + 0.62 * ripple(Math.cos(turn) * 3.1 + bent + best.own * 40, Math.sin(turn) * 3.1 + bent, out / 520) + 0.3 * ripple(Math.cos(turn) * 7.3 + bent * 2, Math.sin(turn) * 7.3 + best.luck * 40, out / 240 + bent), flow = smooth(0.565, 0.6, v - 0.12 * smooth(120, 600, off) - 0.5 * side - 0.35 * (1 - much)) * smooth(-20, 0, off);
        if (flow > 0) { it.flow = flow; high += flow * (2.1 + 1.6 * (fine < 6 ? ripple(X / 9, Y / 9, Z / 9) : 0) + (fine < 2.2 ? 1.7 * Math.abs(ripple(X / 3.1 + bent, Y / 3.1, Z / 3.1)) : 0)); } }
      if (off < 6) { const wall = 0.52 * smooth(6, -26, off) + 0.48 * smooth(-44, -SHORE - Math.min(40, fine), off), between = 1 - Math.abs(wall * 2 - 1); high = mix(high, best.level - best.deep, wall) + between * ((fine < 5 ? (Math.abs(ripple(X / 7, Y / 7, Z / 7)) - 0.2) * 7 : 0) + (fine < 1.8 ? ripple(X / 2.3, Y / 2.3, Z / 2.3) * 2.2 : 0)); little = little * (1 - wall); }
      it.off = off; high += little * 0.4;
    } else high += little; it.high = high; return it;
  };
  return { at, lake, /** All the lakes within `far` metres of a place: [{ x, y, z, size, level, deep }]. */ round(X, Y, Z, far) { const got = [], n = Math.ceil(far / APART) + 1, i = Math.floor(X / APART), j = Math.floor(Y / APART), k = Math.floor(Z / APART); for (let c = -n; c <= n; c += 1) for (let b = -n; b <= n; b += 1) for (let a = -n; a <= n; a += 1) { const one = lake(i + a, j + b, k + c); if (one && Math.hypot(one.x - X, one.y - Y, one.z - Z) < far) got.push(one); } return got; } };
};
/** In the ground's sums (ownGround.js), before all else: cracks between plates `far` metres wide, as metres to the nearest edge, the plate's own throw, and the way straight from that edge. The ground's metres come again after 10 km, so `far` goes evenly into that. */
export const PLATES = `uint sown_(ivec2 p,int more_){uvec2 u=uvec2(p);uint n=u.x*374761393u+u.y*668265263u+uint(more_)*2246822519u;n=(n^(n>>13))*1274126177u;return n^(n>>16);}
vec4 plate_(vec2 at,float far,int more_){int many=int(10000./far+.5);vec2 p=at/far,f=fract(p);ivec2 i=ivec2(floor(p));float a=9.,b=9.;uint own=0u;vec2 da=vec2(0.),db=da;for(int n=0;n<9;n++){ivec2 o=ivec2(n%3,n/3)-1,c=((i+o)%many+many)%many;uint h=sown_(c,more_);vec2 to_=f-vec2(o)-.12-.76*vec2(float(h&2047u),float((h>>11)&2047u))/2047.;float d=length(to_);if(d<a){b=a;db=da;a=d;da=to_/max(d,1e-4);own=h;}else if(d<b){b=d;db=to_/max(d,1e-4);}}return vec4((b-a)*far*.5,float((own>>22)&1023u)/1023.,(db-da)*.5);}
// How it leans beside an edge so many metres high and so wide, told by how far off the edge is.
vec2 edge_(vec4 p,float high,float wide){float t=clamp(p.x/wide,0.,1.);return p.zw*high/wide*6.*t*(1.-t);}`;
export const SULPHUR_HEAD = `vec2 own_lean=vec2(0.);${PLATES}`;
/** Last of all in them: sulphur, frost, what the heat has cooked round a lake, black rock, and the lava. `vOwn`: how far outside a lake's rim, and how much black rock. */
export const SULPHUR = `{float o_=vOwn.x,px=max(max(length(gx),length(gy)),1e-4),up_=smoothstep(900.,5200.,off),dim_=dot(vHue,vec3(.35,.5,.15));
  vec4 net0=texture2D(grain,vec2(dot(g,vec2(.0002,.0001)),dot(g,vec2(-.0001,.0002)))+.35),net1=texture2D(grain,g*.0007+.3),net2=texture2D(grain,vec2(dot(g,vec2(.0016,.0011)),dot(g,vec2(-.0011,.0016)))),net3=texture2D(grain,g*.0073+.6);
  float a_=net3.r*.55+wide.g*.45,b_=mid.g*.6+net3.b*.4,f_=mix(.5,tiny.r*.6+fine.r*.4,some),flow_=max(vOwn.y,smoothstep(.085,.045,dim_)*(1.-smoothstep(.0,.02,-o_)));
  // The plains: sulphur, ochre and olive in fields, frost on what lies level, and here and there rust.
  vec3 its=mix(vec3(.98,.68,.13),vec3(.80,.38,.055),smoothstep(.40,.62,a_+.25*(b_-.5)));its=mix(its,vec3(.72,.58,.17),.40*smoothstep(.48,.62,net2.b*.6+mid.b*.4));
  float cold_=smoothstep(.45,.57,net0.g*.45+net1.g*.25+net2.g*.18+wide.r*.12);its=mix(its,vec3(1.,.86,.44),.62*cold_);its=mix(its,vec3(.56,.21,.05),.70*smoothstep(.53,.61,net0.b*.42+net1.b*.28+net2.r*.22+mid.r*.08));
  float lies_=smoothstep(.42,.60,fine.b*.55+mid.r*.45),frost_=smoothstep(.44,.66,b_*.5+f_*.3+lies_*.2);its=mix(its,vec3(1.,.86,.42),frost_*.46*smoothstep(.16,.03,steep));
  // What the picture from space has there.
  vec3 told_=vHue/max(.02,dim_)*mix(dim_,.55,.6);told_=max(vec3(0.),mix(vec3(dot(told_,vec3(.35,.5,.15))),told_,1.35));its=mix(its,told_*(.72+.36*b_+.24*a_),.25+.20*up_);
  // Round a lake it has been cooked: a red ring, then orange, then as it was; and new frost over that.
  float cook_=exp(-max(o_,0.)/95.)*(.5+1.*b_)*step(o_,880.);its=mix(its,mix(vec3(.84,.38,.06),vec3(.62,.17,.04),smoothstep(.36,.85,cook_)),clamp(cook_*1.2,0.,.92)*(.72+.45*f_));its=mix(its,vec3(1.,.90,.60),.5*smoothstep(.50,.66,fine.g*.6+mid.b*.4)*smoothstep(15.,90.,o_)*smoothstep(260.,120.,o_)*smoothstep(.10,.02,steep));
  // Cliffs show what lies under it, in layers.
  float wall_=smoothstep(.10,.30,steep+.10*(mid.r-.5)),lay_=texture2D(grain,vec2(vAt.y*.021+.05*net3.r,dot(g,vec2(.0004,.0003)))).r*.65+texture2D(grain,vec2(vAt.y*.11,dot(g,vec2(.003,.002)))).g*.35;vec3 cliff_=mix(vec3(.20,.14,.09),vec3(.74,.53,.24),smoothstep(.40,.60,mix(lay_,.5+.6*(mid.r-.5),smoothstep(1.5,9.,px))))*(.70+.6*mix(layers(vAt,mid.r),.5,smoothstep(1.5,9.,px)));its=mix(its,cliff_*mix(.8,1.25,fine.r),wall_*.92);
  // (A mountain is of older stuff: brown rock, with frost and sulphur on whatever of it lies flat enough.)
  float old_=smoothstep(500.,880.,o_),big_=smoothstep(1.5,7.,px);its=mix(its,mix(vec3(.24,.155,.085),vec3(.50,.33,.15),smoothstep(.40,.60,net3.g*.4+mix(mid.b,wide.b,big_)*.6)),old_*wall_*.75);its=mix(its,vec3(1.,.90,.60),old_*wall_*(.55-.35*big_)*smoothstep(.46,.64,mix(mid.g*.45+fine.r*.3+net3.r*.25,wide.g*.5+net2.g*.25+net3.r*.25,big_)+.25*(.30-steep)));
  // Black rock that ran over and froze.
  vec4 rope1=texture2D(grain,vec2(dot(g,vec2(.09,.03)),dot(g,vec2(-.23,.69)))+.6*fine.rg),rope2=texture2D(grain,g*.41+.2);float ropes=mix(.5,abs(rope1.r-.5)*2.6+.35*rope2.g,smoothstep(1.2,.2,px));
  its=mix(its,mix(vec3(.022,.019,.018),vec3(.155,.128,.102),clamp(ropes*.75+.5*(b_-.4)+.25*(f_-.5),0.,1.)),flow_*(1.-.45*smoothstep(.54,.62,mid.r*.5+rope2.b*.3+wide.g*.2)*(1.-wall_)));
  own_lean=flow_*((rope1.ba-.5)*1.7+(rope2.ba-.5)*1.3)*smoothstep(1.2,.2,px);
  // The crust, up close: plates a step or two wide, sunk edges stained red, a rim of frost on them, and drifts that have covered some.
  float crust_=smoothstep(260.,40.,off)*(1.-flow_)*(1.-wall_)*step(0.,o_);if(crust_>.0){vec2 bent=g+.55*(vec2(fine.r,fine.g)-.5)+.22*(tiny.rg-.5);vec4 p1=plate_(bent,2.,3);float w1=max(px*1.2,.012),drift_=smoothstep(.50,.62,fine.b*.4+mid.g*.6),on_=crust_*(1.-drift_);
    its*=mix(1.,.78+.40*p1.y,on_);its=mix(its,vec3(.42,.20,.05),on_*.55*smoothstep(.05+w1,.008,p1.x));its=mix(its,vec3(1.,.90,.56),on_*.42*smoothstep(.05,.13,p1.x)*smoothstep(.30,.14,p1.x));own_lean+=on_*edge_(p1,.045,.09+w1*2.);}
  // (Larger ones, from a little higher up.)
  {float on_=smoothstep(2600.,700.,off)*(1.-flow_)*(1.-wall_)*step(0.,o_)*smoothstep(.40,.52,net3.g*.6+mid.b*.4);if(on_>0.){vec4 p2=plate_(g+7.*(mid.rg-.5)+1.6*(fine.rg-.5)+.3*(tiny.rg-.5)*some,8.,5);float w2=max(px*1.1,.03),gape_=smoothstep(.30,.62,fine.g*.5+mid.r*.5);its*=mix(1.,.86+.26*p2.y,on_);its=mix(its,its*vec3(.80,.60,.38),on_*.7*smoothstep(.9,.1,p2.x)*smoothstep(2.,.4,px));its=mix(its,vec3(.055,.032,.018),on_*(.35+.65*gape_)*smoothstep(.05+.13*gape_+w2,.02+.05*gape_,p2.x)*min(1.,.16/w2));own_lean+=on_*edge_(p2,.20,.55+w2*2.);}}
  its*=mix(1.,grit.z,.30*(1.-wall_))*(.88+.24*f_);rough_=1.;
  // A lake: black crust adrift, fire where its pieces part and all along the shore. (From high up only the wide cracks are left, and their light runs together.)
  float in_=smoothstep(-${(SHORE - 6).toFixed(1)},-${(SHORE + 2).toFixed(1)},o_),lake_=smoothstep(-20.,-60.,o_);if(o_<-20.){vec2 q=g+30.*(mid.rg-.5)+7.*(fine.rg-.5)+.02*seconds;vec4 c1=plate_(q,50.,7),c2=plate_(q+3.,10.,9);float ww=max(px*.7,.05),open_=smoothstep(.42,.60,net3.r*.6+mid.b*.4),wide_=.25+1.3*open_*mid.g;
    float heat=(.45+.95*open_)*exp(-c1.x/(wide_+ww*.8))*min(1.,2.5*wide_/ww)+(.12+.42*c1.y*open_)*exp(-c2.x/(.14+ww*.5))*(.14/(.14+ww*.25)+.2)+.16*smoothstep(.72,.95,c1.y)*fine.g,bank_=exp(-max(0.,-${(SHORE + 2).toFixed(1)}-o_)/(2.4+ww*.5))*(.5+1.*fine.b)*min(1.,5./ww);
    heat=max(heat,bank_*1.3)*in_*(.92+.08*sin(seconds*.7+c1.y*30.));its=mix(its,mix(vec3(.020),vec3(.068,.060,.056),f_*.7+.35*c1.y),in_);own_lean=mix(own_lean,edge_(c1,.5,1.4+ww*2.)+edge_(c2,.16,.6+ww*2.),in_);
    glow_+=heat*heat*mix(vec3(2.6,.30,.02),vec3(6.5,2.5,.42),smoothstep(.35,1.15,heat));glow_+=its*vec3(5.2,1.15,.14)*exp(-max(0.,o_+${SHORE}.)/30.)*(1.-in_)*lake_;}
  c=its;bare*=wall_;
  flat_=mix(mix(.45,1.1,max(wall_,flow_)),.35,lake_*(1.-wall_));}`;
