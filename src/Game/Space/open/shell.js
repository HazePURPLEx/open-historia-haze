/*! Open Historia — the shell round a star that nobody finished, to stand on © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For a world whose theme has `shell` (runtime/space/age/worldThemes.js): { deep: how far under the plates the inner deck lies, in metres }. The ground is one net of three-cornered plates of dark metal, each as large as a village. Where the work was done they lie edge to
// edge and the light of the star comes up through the seams; where it stopped most of them were never laid, and between the girders one looks down on the inner deck with the star behind it. Great girders lie along every second line of the net.
// The net is laid over the six faces of the globe as the ground's pieces are (tiles.js), and begins anew every ten kilometres as their grain does, so the shape made here and the colours in SHELL below always agree. Every plate and the inner deck are level: a ship can stand there. Pure.
import { faceAt, PERIOD } from "./tiles.js";

const clamp = (v, low, high) => (v < low ? low : v > high ? high : v), smooth = (from, to, v) => { const t = clamp((v - from) / (to - from), 0, 1); return t * t * (3 - 2 * t); };
/** How many plates there are to the ten kilometres, along and across. (Both even, or the net wouldn't meet itself.) */
export const ALONG = 24, ACROSS = 28;
const LONG = PERIOD / ALONG, TALL = PERIOD / ACROSS, spot = [0, 0, 0], it = { high: 0, deep: 0, rib: 0 };
const dice = (a, b, c) => { let n = (Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(c, 2246822519)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) & 0xffffff) / 16777216; };
/** Which plate of a net `k` times as coarse a place lies on: { i, j, up, sides: how far it is from each of its three sides, in metres }. */
const plateAt = (sx, sy, k) => { const tall = TALL * k, v = sy / tall, u = sx / (LONG * k) - v / 2, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, up = a + b > 1; return { i, j, up, sides: up ? [(1 - a) * tall, (1 - b) * tall, (a + b - 1) * tall] : [a * tall, b * tall, (1 - a - b) * tall] }; };
/** The same number for the same plate, wherever in the net it is counted from. */
export const sameOne = (i, j, k = 1) => { const n = ACROSS / k, m = ALONG / k, w = Math.floor(j / n); return [(((i + (w * n) / 2) % m) + m) % m, j - w * n]; };
/** The hub nearest to a place on the globe: [the face it is on, and its numbers along and across]; and where a hub lies on its face, in whole metres from the middle of it. */
export const hubOn = (i, j) => [(i + j / 2) * LONG * 2, j * TALL * 2];
export const hubAt = (x, y, z, radius) => { faceAt(x, y, z, radius, spot, true); const j = Math.round(spot[2] / (TALL * 2)); return [spot[0], Math.round(spot[1] / (LONG * 2) - j / 2), j]; };
export const shellDice = dice;
/** How much of the shell was finished at a place, over 0 where the plates were laid: the side of it that is dark from space (world/homesGl.js, look 17). `cloudy`: height.js. */
export const builtAt = (cloudy, x, y, z) => { const l = Math.hypot(0.52, 0.3, 0.1), a = z, b = y, c = x; return (-0.52 * a + 0.3 * b + 0.1 * c) / l + 0.42 * (cloudy(a * 2.3 + 4, b * 2.3 + 4, c * 2.3 + 4, 4) - 0.5); };
/** Which of the lines of the coarse net carries a girder, by its number: 0, 1 and 2 are the three ways they run. */
const girder = (way, i, j) => { const [a, b] = sameOne(i, j, 2); return dice(a, b, 31 + way) < 0.62; };
/** How wide the frame round a plate is that was never laid, how wide the slope down from it, how high a girder stands and how wide its top and its flanks are, all in metres. */
const FRAME = 7, SLOPE = 44, TALLEST = 8, TOP = 5, FLANK = 7, HUB = 22;
// (Both go down straight, with an edge above and below: the ground's points come to lie on those edges, ontoEdge below, and between them nothing bends, so no teeth show.)
const sloped = (t) => clamp(t, 0, 1);
const missing = (i, j, up, built) => dice(i, j, up ? 7 : 3) < 0.05 + 0.8 * smooth(0.12, -0.1, built);
/** `x`, `y`, `z`: a place on the globe, one long; `built`: builtAt there; `fine`: how far apart the ground's points lie, in metres (what is too small for them is left to the colours). Gives { high, deep: how far below the plates it is, rib: how high on a girder it is }, in metres, the same object each time. */
export const shelled = (x, y, z, radius, built, fine, { deep }) => {
  faceAt(x, y, z, radius, spot); const [, sx, sy] = spot, one = plateAt(sx, sy, 1), [i, j] = sameOne(one.i, one.j), rim = Math.min(...one.sides);
  let rib = 0; const big = plateAt(sx, sy, 2), flank = wideAt(fine), ways = big.up ? [[0, big.i + 1, big.j], [1, big.i, big.j + 1], [2, big.i, big.j]] : [[0, big.i, big.j], [1, big.i, big.j], [2, big.i, big.j]];
  ways.forEach(([way, a, b], n) => { if (big.sides[n] < 30 && girder(way, a, b)) rib = Math.max(rib, 1 - sloped((big.sides[n] - TOP) / flank)); });
  // (Where the lines meet stands a hub, on which a mast may stand.)
  const far = [big.sides[1] + big.sides[2], big.sides[0] + big.sides[2], big.sides[0] + big.sides[1]]; rib = Math.max(rib, 1 - sloped((Math.min(...far) - HUB) / flank));
  it.rib = rib * TALLEST * (1 - smooth(6.8, 13, fine)); it.deep = missing(i, j, one.up, built) ? deep * sloped((rim - FRAME) / SLOPE) * (1 - rib) * (1 - smooth(27, 50, fine)) : 0; it.high = it.rib - it.deep; return it;
};

// How wide a girder's flank is, by how far apart the ground's points lie; where a pit begins and ends, so far from a side; and which way each side of a plate is left behind, along and across.
const wideAt = (fine) => Math.max(FLANK, fine * 1.1), FALLS = [FRAME, FRAME + SLOPE], AWAY = [[TALL / LONG, -0.5], [0, 1], [-TALL / LONG, -0.5]].map(([x, y]) => [x / Math.hypot(x, y), y / Math.hypot(x, y)]);
/** The points of the ground lie `fine` metres apart, in squares; girders and pits run slantwise through those, and each edge came out as a row of teeth. So a point that lies beside an edge is moved onto it: how far along and across, into `out`. `sx`, `sy`: where it is on its face (tiles.js PERIOD); `built`: builtAt there; `hold`: 1 where it may only move across, 2 only along, 3 not at all, for the border of a piece has to stay a straight line, or a gap would show beside a coarser piece. */
export const ontoEdge = (sx, sy, built, fine, out, hold = 0) => {
  out[0] = out[1] = 0; if (fine > 50 || hold === 3) return out; const one = plateAt(sx, sy, 1), big = plateAt(sx, sy, 2), [i, j] = sameOne(one.i, one.j), pit = missing(i, j, one.up, built), ways = big.up ? [[0, big.i + 1, big.j], [1, big.i, big.j + 1], [2, big.i, big.j]] : [[0, big.i, big.j], [1, big.i, big.j], [2, big.i, big.j]], edges = [];
  const near = (off, levels, side, up) => { for (const level of levels) if (Math.abs(level - off) < fine * 0.72) edges.push([level - off, AWAY[side][0] * (up ? -1 : 1), AWAY[side][1] * (up ? -1 : 1)]); };
  const flank = wideAt(fine), hub = TALL * 2 - HUB; if (fine < 13) ways.forEach(([way, a, b], n) => { const off = big.sides[n]; if (off < TOP + flank + fine && girder(way, a, b)) near(off, [TOP, TOP + flank], n, big.up); if (off > hub - flank - fine) near(off, [hub, hub - flank], n, big.up); });
  if (pit && !edges.length) one.sides.forEach((off, n) => { if (off < FRAME + SLOPE + fine && off - Math.min(...one.sides) < fine * 0.7) near(off, FALLS, n, one.up); });
  if (hold) { let best = fine * 0.72; for (const [far, x, y] of edges) { const c = hold === 1 ? y : x, by = far / c; if (Math.abs(c) > 0.3 && Math.abs(by) < best) { best = Math.abs(by); out[0] = hold === 1 ? 0 : by; out[1] = hold === 1 ? by : 0; } } return out; }
  if (!edges.length) return out; edges.sort((a, b) => Math.abs(a[0]) - Math.abs(b[0])); const [far, x, y] = edges[0]; out[0] = far * x; out[1] = far * y;
  // (In a corner it goes on along that edge until it is on the other as well.)
  for (const [off, u, v] of edges.slice(1)) { const turns = u * -y + v * x; if (Math.abs(turns) < 0.3) continue; const on = (off - far * (x * u + y * v)) / turns; if (Math.abs(on) < fine * 0.72) { out[0] -= on * y; out[1] += on * x; } break; } return out;
};

// Metal is flat between its edges: each point is lit by the face it is on, and not by a mean of those beside it, which drew dark bows along every girder. (What hangs down round a piece of ground is lit as the ground beside it is.)
export const FLAT_FACES = Object.freeze([["normal=normalize(normal+leans);", "{vec3 face_=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));normal=normalize((dot(face_,normal)>.8?face_:normal)+leans);}"]]);
/** In the ground's sums (walk/groundLook.js), last of all. `vOwn.x`: builtAt there. All else is worked out as above, so that it is sharp from any height. */
export const SHELL_HEAD = `int once_(int a,int b,int c){int n=a*374761393+b*668265263+c*int(2246822519u);n=(n^int(uint(n)>>13))*1274126177;return (n^int(uint(n)>>16))&0xffffff;}float dice_(vec2 id,int c){return float(once_(int(id.x+.5),int(id.y+.5),c))/16777216.;}
vec3 net_(vec2 g,float k,out vec3 id){vec2 s=vec2(${LONG.toFixed(7)},${TALL.toFixed(7)})*k;float v=g.y/s.y,u=g.x/s.x-v*.5;vec2 c=floor(vec2(u,v)),f=vec2(u,v)-c;bool up=f.x+f.y>1.;float n=${ACROSS}./k,w=floor(c.y/n);c.y-=w*n;c.x=mod(c.x+w*n*.5,${ALONG}./k);id=vec3(c,up?1.:0.);return (up?vec3(1.-f.x,1.-f.y,f.x+f.y-1.):vec3(f,1.-f.x-f.y))*s.y;}
float least_(vec3 b){return min(b.x,min(b.y,b.z));}float girder_(vec3 id,vec3 b){vec2 m=vec2(${ALONG / 2}.,${ACROSS / 2}.),p=id.xy,q=id.xy;if(id.z>.5){p.x+=1.;if(p.x>=m.x)p.x-=m.x;q.y+=1.;if(q.y>=m.y){q.y-=m.y;q.x=mod(q.x+m.y*.5,m.x);}}
  return min(dice_(p,31)<.62?b.x:1e4,min(dice_(q,32)<.62?b.y:1e4,dice_(id.xy,33)<.62?b.z:1e4));}`;
export const SHELL = `{vec3 i1,i2,i3,i4,i5;vec3 b1=net_(g,1.,i1),b2=net_(g,.125,i2),b3=net_(g,.015625,i3),b4=net_(g,.25,i4),b5=net_(g,2.,i5);float e1=least_(b1),e2=least_(b2),e3=least_(b3),e4=least_(b4),px=max(length(fwidth(g))*.7,.004);
  bool open_=dice_(i1.xy,i1.z>.5?7:3)<.05+.8*smoothstep(.12,-.1,vOwn.x);vec3 cb=b5.yxx+b5.zzy;float hub_=least_(cb),beam_=girder_(i5,b5),rib_=1.-clamp(min(beam_-${TOP}.,hub_-${HUB}.)/${FLANK}.,0.,1.),flank_=smoothstep(0.,.04,rib_)*smoothstep(1.,.96,rib_),top_=smoothstep(.96,1.,rib_);
  float fall_=open_?clamp((e1-${FRAME}.)/${SLOPE}.,0.,1.)*(1.-rib_):0.;bool wall_=fall_>.004&&fall_<.996,floor_=fall_>=.996;
  // (Plates, the sheets they are made of, and the panels of those: each a little lighter or darker, with a dark joint between.)
  float t1=dice_(i1.xy,41+int(i1.z)),t2=dice_(i2.xy,43+int(i2.z)),t3=dice_(i3.xy,45+int(i3.z)),fade=smoothstep(3.,.5,px);vec3 metal=mix(vec3(.034,.040,.050),vec3(.125,.137,.155),clamp(.12+.46*t1+.34*t2*smoothstep(26.,5.,px)+.34*(t3-.4)*fade,0.,1.));
  metal*=1.-.62*smoothstep(.22+px,.06,e2)*smoothstep(4.,.5,px)-.42*smoothstep(.045+px,.012,e3)*smoothstep(.5,.05,px);
  // (Old: scratched and pitted, and the dust of ages lies thin in the corners of the sheets.)
  float worn=fine.r*.45+mid.r*.35+tiny.r*.2*some+.1*some;metal*=.62+.75*worn;float dusty_=smoothstep(.46,.72,wide.r*.40+mid.g*.35+fine.b*.25+.16*smoothstep(9.,0.,e2))*(wall_||flank_>.3?0.:1.);metal=mix(metal,vec3(.135,.125,.115)*(.7+.5*fine.g)*mix(1.,grit.z,.5),dusty_*.5);
  rough_=mix(.40+.3*fine.g,.95,dusty_);flat_=.10+.35*dusty_;
  vec3 ember=vec3(1.5,.50,.12),hot_=vec3(2.5,1.15,.30);float alive_=.35+.65*smoothstep(.36,.62,wide.g*.6+vast.r*.4);
  // (How far along the side of a plate it is that lies nearest: what crosses a girder's flank, and the ribs of a slope, stand in line with it.)
  float along_=b1.x<=b1.y&&b1.x<=b1.z?b1.y-b1.z:b1.y<=b1.z?b1.z-b1.x:b1.x-b1.y;along_*=.5774;
  if(flank_>.01||top_>.01){
    // (A girder's flank: posts close together, dark sheets set in between them, and a slot along its foot through which the light comes.)
    float d_=min(beam_-${TOP}.,hub_-${HUB}.)/${FLANK}.,post_=smoothstep(.55+px,.40,abs(fract(along_/3.6)-.5)*3.6),lip_=smoothstep(.14,.08,d_),bone_=max(post_,lip_),slot_=smoothstep(.83-px*.05,.86,d_)*smoothstep(.93+px*.05,.90,d_)*(1.-post_);
    vec3 sheet_=vec3(.030,.033,.039)*(.5+worn)*(.55+.45*smoothstep(.4,1.2,abs(fract(along_/3.6)-.5)*3.6)),iron_=vec3(.105,.114,.130)*(.55+.8*worn);metal=mix(metal,mix(sheet_,iron_,bone_),flank_);dusty_*=1.-flank_;rough_=mix(rough_,mix(.8,.42,bone_),flank_);
    glow_+=(hot_*.55*slot_+ember*.075*exp(-max(0.,.84-d_)*7.)*(1.-.6*bone_))*flank_*alive_;metal*=1.+.18*top_;}
  if(!wall_&&!floor_){
    // (The light of the star, up through the seams between the plates: a thread of it, and what it throws on the metal beside it.)
    float shut_=1.-smoothstep(.02,.2,rib_),wide_=.30,line_=smoothstep(wide_+px,max(0.,wide_-px*.5),e1)*pow(wide_/max(wide_,px),.62)*shut_,torn_=.25+.75*smoothstep(.36,.60,fine.r*.5+mid.b*.5);
    glow_+=(hot_*line_*torn_+ember*(exp(-e1*.55)*.10+exp(-e1*.09)*.016)*shut_)*alive_;
    // (Some of the joints between the sheets let a little of it through as well.)
    float leak_=dice_(floor(i2.xy*.5)+90.,47)<.42?1.:0.,thin_=smoothstep(.055+px,.02,e2)*pow(.055/max(.055,px),.8);glow_+=(hot_*.55*thin_*torn_+ember*exp(-e2*1.6)*.045)*leak_*shut_*alive_*smoothstep(6.,1.,px);
    if(open_)metal*=1.12;
  }else if(wall_){
    // (Down to the inner deck: a slope of ribs and stages, dark at its head and lit from below.)
    float down_=fall_*deepest,stage_=fract(down_/11.6667),band_=smoothstep(.0,.03+px*.06,stage_)*smoothstep(.16+px*.06,.13,stage_),post_=smoothstep(1.1+px,.8,abs(fract(along_/9.+.5)-.5)*9.),strut_=smoothstep(.075+px*.1,.05,abs(fract(along_/9.)-stage_))*smoothstep(3.,.6,px),bone_=max(max(band_,post_),strut_*.8);
    // (Between the ribs it goes in deeper: darker towards them, and at the foot of each stage a slot through which the light comes and runs up the plate behind.)
    float near_=min(min(stage_-.1,1.-stage_)*11.7,min(abs(fract(along_/9.+.5)-.5)*9.-1.,9.)),hollow_=mix(1.,smoothstep(-.2,2.6,near_),smoothstep(3.,.6,px)),pipe_=smoothstep(.8,.3,abs(fract(along_/1.8)-.5)*2.)*smoothstep(1.,.2,px);
    metal=mix(vec3(.040,.043,.050)*(.55+.9*worn)*(.7+.6*t2)*(1.-.35*pipe_)*(.35+.65*hollow_),mix(vec3(.060,.066,.076),vec3(.150,.160,.175),.35*t2+.65*worn)*(.75+.35*smoothstep(1.,.3,abs(fract(along_/9.+.5)-.5)*9.)),bone_);rough_=mix(.85,.45,bone_);
    float up_=exp(-max(0.,stage_-.1)*4.5),lit_=smoothstep(.09,.32,fall_)*(.25+.75*dice_(vec2(floor(along_/9.)+400.,floor(down_/11.6667)+60.),51))*(.18+.82*fall_*fall_);
    glow_+=(1.-bone_)*lit_*(ember*.30*up_*(.5+.5*hollow_)*(.6+.8*mid.r)+hot_*.9*smoothstep(.135+px*.05,.115,stage_)*step(.08,stage_))+ember*bone_*(.012+.07*fall_*fall_*fall_);
  }else{
    float gap_=smoothstep(3.6+px,max(0.,3.-px),e4)*(.35+.65*smoothstep(.34,.6,mid.r*.5+wide.b*.5)),spill_=exp(-max(0.,e4-3.)*.12);
    metal*=.7;glow_+=mix(ember,hot_,.45+.4*fine.r)*gap_*.80+ember*spill_*.16;
  }
  // (From high up all that is within a plate is finer than a point of the picture, and would flicker. There it goes over into its mean, with soft edges; from higher still the plates themselves go over into fields, some brighter and some darker.)
  float broad_=sqrt(abs(gx.x*gy.y-gx.y*gy.x)),mean_=smoothstep(8.,24.,broad_),many_=smoothstep(60.,190.,px);if(mean_>0.){vec3 i6,b6=net_(g,8.,i6);float gone_=.05+.8*smoothstep(.12,-.1,vOwn.x),field_=.8+.4*dice_(i6.xy,61+int(i6.z)),in_=open_?smoothstep(${FRAME + SLOPE * 0.55}-px*.6,${FRAME + SLOPE * 0.55}+px*.6,e1):0.;
    vec3 floor2_=(ember*.13+hot_*.105)*alive_*(.8+.4*mid.r),glow2_=mix(floor2_*in_+ember*(open_?.035:.008)*alive_,floor2_*gone_*.42*field_+ember*.02*alive_,many_),metal2_=mix(vec3(.034,.040,.050),vec3(.125,.137,.155),clamp(.2+.5*t1*(1.-many_)+.25*many_,0.,1.))*(.72+.5*wide.r)*(1.-.45*in_);
    glow_=mix(glow_,glow2_,mean_);metal=mix(metal,metal2_,mean_);rough_=mix(rough_,.7,mean_);flat_*=1.-mean_;}
  c=metal;bare=0.;}`;
