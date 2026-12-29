/*! Open Historia — the blades of glass that stand on a world of it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Where the floor broke, along lines that run across the land, pieces of it stand up: most as tall as he is, some as houses, a few as towers. Each is cut by flat breaks on all sides, so that light can be
// followed through it from break to break. Those that fill much of the picture are drawn so; one far off is drawn by what it looks like as a whole. Two small pictures are made before his own: the blades
// from below the floor, for its mirror, and what stands behind the near ones, to be seen through them.
import { BufferGeometry, DataTexture, Float32BufferAttribute, FloatType, FrontSide, HalfFloatType, InstancedBufferAttribute, InstancedMesh, LinearFilter, LinearMipmapLinearFilter, Matrix4, PerspectiveCamera, Quaternion, RGBAFormat, ShaderMaterial, Vector2, Vector3, WebGLRenderTarget } from "three";
import { hash, step } from "../ground/land.js";
import { FAR, SKY } from "./air.js";
import { GLASS, starInGlass } from "./glass.js";
import { createField } from "./strewn.js";

const MOST = 14, SHAPES = 12, V = (x, y, z) => new Vector3(x, y, z), UP = V(0, 1, 0);
const dice = (seed) => { let n = 0; return () => hash((n += 1), seed, 907); };
// What is left of a great block when each of the breaks has taken its side away.
const cutOut = (planes) => {
  const pos = [], nor = [], face = [];
  planes.forEach(([n, d], which) => {
    const a = Math.abs(n.y) < 0.9 ? V(0, 1, 0) : V(1, 0, 0), u = a.cross(n).normalize(), v = n.clone().cross(u); let poly = [[-9, -9], [9, -9], [9, 9], [-9, 9]].map(([x, y]) => n.clone().multiplyScalar(d).addScaledVector(u, x).addScaledVector(v, y));
    planes.forEach(([m, e], other) => { if (other === which) return; const out = []; for (let k = 0; k < poly.length; k += 1) { const p = poly[k], q = poly[(k + 1) % poly.length], s = m.dot(p) - e, t = m.dot(q) - e; if (s <= 0) out.push(p); if (s * t < 0) out.push(p.clone().lerp(q, s / (s - t))); } poly = out; });
    for (let k = 1; k < poly.length - 1; k += 1) for (const p of [poly[0], poly[k], poly[k + 1]]) { pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); face.push(which); }
  });
  return { pos, nor, face };
};
/** One blade, one metre high or so: the breaks that bound it, [which way, how far from its middle]. Thin, its two great sides never quite alongside each other, its outline long slanting cuts, and chips off its edges. */
export const bladeOf = (seed) => {
  const r = dice(seed), all = [], add = (x, y, z, d) => { const n = V(x, y, z), w = n.length(); all.push([n.divideScalar(w), d / w]); }, thin = r() < 0.7 ? 0.035 + r() * 0.03 : 0.08 + r() * 0.05, t = thin * (0.75 + r() * 0.5), wide = 0.17 + r() * 0.16, lean = (r() - 0.5) * 0.5;
  add((r() - 0.5) * 0.12, (r() * 0.5 + 0.15) * thin, 1, t); add((r() - 0.5) * 0.16, (r() * 0.5 + 0.15) * thin, -1, t); add(1, lean + 0.1 + r() * 0.16, (r() - 0.5) * 0.7, wide); add(-1, -lean + 0.1 + r() * 0.16, (r() - 0.5) * 0.7, wide);
  add(0.75 + r() * 1.2, 1, (r() - 0.5) * 0.5, 0.92 + r() * 0.1); if (r() < 0.75) add(-0.5 - r() * 2.4, 1, (r() - 0.5) * 0.6, 0.86 + r() * 0.22); add(0, -1, 0, 0.35);
  if (r() < 0.7) add(1, 0.55 + r() * 0.5, 0.8 + r(), wide * 1.15 + 0.32); if (r() < 0.6) add(-1, 0.4 + r() * 0.7, -0.9 - r(), wide * 1.1 + 0.36);
  const { pos } = cutOut(all), base = all.length; for (let n = 0; n < 5 && all.length < MOST; n += 1) { const a = all[Math.floor(r() * 2)], b = all[2 + Math.floor(r() * (base - 2))], k = 0.35 + r() * 0.9, m = a[0].clone().multiplyScalar(k).add(b[0]).normalize(); m.y += (r() - 0.5) * 0.25; m.normalize(); if (m.y < -0.5) continue; let most = -9; for (let i = 0; i < pos.length; i += 3) most = Math.max(most, m.x * pos[i] + m.y * pos[i + 1] + m.z * pos[i + 2]); all.push([m, most - 0.006 - 0.035 * r()]); }
  return all;
};

const VERTEX = `precision highp float;attribute float face,shape;varying vec3 vP,vAt;flat varying vec3 vEye,vSun;flat varying mat3 vTurn;flat varying vec4 vIts;flat varying float vFace;uniform vec3 toSun;
void main(){mat3 m=mat3(instanceMatrix);float s=length(m[0]);vTurn=m/s;vec3 o=instanceMatrix[3].xyz;vP=position;vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);vAt=w.xyz;vEye=transpose(vTurn)*(cameraPosition-o)/s;vSun=transpose(vTurn)*toSun;vIts=vec4(o,s);vFace=face+shape*32.;gl_Position=projectionMatrix*viewMatrix*w;}`;
const HEAD = `precision highp float;precision highp int;precision highp sampler2D;uniform sampler2D cuts;varying vec3 vP,vAt;flat varying vec3 vEye,vSun;flat varying mat3 vTurn;flat varying vec4 vIts;flat varying float vFace;uniform float glLit;${SKY}${FAR}${GLASS}
vec4 cut(int k){return texelFetch(cuts,ivec2(k,int(vFace)/32),0);}
float leave(vec3 p,vec3 d,out vec3 n,out int which){float t=9.;which=0;n=d;for(int k=0;k<${MOST};k++){vec4 c=cut(k);if(c.w>50.)break;float v=dot(c.xyz,d);if(v>1e-4){float s=(c.w-dot(c.xyz,p))/v;if(s<t){t=max(s,0.);n=c.xyz;which=k;}}}return t;}
float toRim(vec3 p,int own){float e=9.;vec3 o=cut(own).xyz;for(int k=0;k<${MOST};k++){if(k==own)continue;vec4 c=cut(k);if(c.w>50.)break;float s=length(c.xyz-o*dot(o,c.xyz));e=min(e,(c.w-dot(c.xyz,p))/max(s,.05));}return e;}
vec3 three(vec3 p,float k){return vec3(folds(p.xy+p.z*vec2(.37,.61),k,0.).r,folds(p.yz+p.x*vec2(.53,.41),k,0.).g,folds(p.zx+p.y*vec2(.29,.71),k,0.).b);}
// Its layers of colour at a place in it, as the floor has them, but standing up.
vec3 inside(vec3 p,float px,out float much){float S=vIts.w;vec3 big=p*pow(S,.45)*2.2+fract(vIts.xyz*.137)*40.;vec4 a=folds(big.yz*vec2(.55,1.)+big.x*.2,.42,0.),b=folds(big.yx*vec2(.4,1.)+7.,1.1,0.);float at=big.x*.18+1.25*a.r+.36*b.g+.05*big.z+.05*folds(big.yx+3.,3.7,0.).b;vec3 c=band(at,.0014+px*.13*2.2/pow(S,.55));c*=c*1.15;much=smoothstep(.34,.64,a.b*.75+b.a*.25)*1.7*smoothstep(.015,.28,bright(c));return c;}
vec3 floor_(vec3 at){vec3 c=band(.31+2.2*folds(at.xz,.05,.3).r,.03);return c*c*.42;}
// What lies all round: the sky, and under it the floor, which mirrors it.
vec3 round_(vec3 d,vec3 at){float down_=smoothstep(.02,-.05,d.y);vec3 c=skyward(vec3(d.x,abs(d.y),d.z),.02);if(down_<=0.)return c;float t=min(260.,max(at.y-glMuch.z,.2)/max(.02,-d.y));return mix(c,floor_(at+d*t)*glLit+c*.06,down_);}`;
// Light follows its way through a near one, from side to side, three times at most.
const NEAR = `${HEAD}uniform sampler2D glBehind;uniform mat4 glBehindAt;
// A break in glass runs out from where it was struck in rings, like a shell; the great flat sides are only a little uneven.
vec3 shell(vec3 p,vec3 n,int k){float S=vIts.w;vec3 hit=(h3(ivec3(int(vFace)/32,k,5))-.5)*vec3(.7,1.8,.3)+vec3(0.,.4,0.),r=p-hit;r-=n*dot(r,n);float d=length(r)+1e-4,flat_=k<2?1.:0.;vec3 w=p*pow(S,.35)*1.1+vec3(float(k)*7.);float ring=cos(pow(d*4.,.8)*16.+6.*folds(p.xy+p.z,7.,0.).a)*.16*mix(1.,.034,flat_);return normalize(n+r/d*ring+(three(w,1.)-.5)*mix(.34,.10,flat_)+(three(w+3.,5.)-.5)*mix(.10,.03,flat_));}
vec3 through(vec3 d,vec3 at){vec3 sky=round_(d,at);if(glMuch.y<=0.)return sky;vec4 q=glBehindAt*vec4(at+d*(4.+vIts.w*2.5),1.);vec2 u=q.xy/q.w*.5+.5;if(q.w<=0.)return sky;vec2 e=min(u,1.-u);float k=smoothstep(0.,.04,min(e.x,e.y))*glMuch.y;if(k<=0.)return sky;vec4 s=textureLod(glBehind,clamp(u,0.,1.),0.);return mix(sky,s.rgb+sky*(1.-min(1.,s.a)),k);}
void main(){
  int own=int(vFace)&31;float S=vIts.w;vec3 P=vP,D=normalize(vP-vEye),N=cut(own).xyz,M=shell(P,N,own);if(dot(M,D)>-.02)M=normalize(M-D*(dot(M,D)+.03));
  float F=.04+.96*pow(1.-max(0.,-dot(M,D)),5.),lit_=glLit;vec3 lit=round_(vTurn*reflect(D,M),vAt)*F,T=vec3(1.-F);D=refract(D,M,1./1.5);
  float px=length(fwidth(vP))*S,w=clamp(.006+.004*S,.006,.10),e=toRim(P,own)*S,kin=1./pow(S,.72);vec3 soak=vec3(1.7,1.45,.55)*kin,sunL=normalize(vSun*.667+vec3(0.,0.,sign(vSun.z)*.62));
  for(int b=0;b<3;b++){vec3 n;int k;float t=leave(P+D*1e-4,D,n,k)+1e-4,ds=t/3.;vec3 n2;int k2;float in_=leave(P+D*t*.5,sunL,n2,k2);vec3 come=exp(-soak*in_*S*.5)*(.5+1.6*pow(1.-abs(dot(n2,sunL)),2.))*lit_;for(int i=0;i<3;i++){vec3 p=P+D*(float(i)+.5)*ds;float much;vec3 c=inside(p,px,much);float hold=1.-exp(-ds*S*kin*3.6*(.10+much));lit+=T*c*(come*1.5+.05*lit_+.004)*hold;T*=exp(-soak*ds*S)*(1.-hold*.72);}
    P+=D*t;vec3 m=shell(P,n,k);if(dot(m,D)<.02)m=normalize(m+D*(.03-dot(m,D)));vec3 out_=refract(D,-m,1.5);float f=1.;if(dot(out_,out_)>0.)f=.04+.96*pow(1.-dot(out_,m),5.);
    float rim=toRim(P,k)*S;if(f<.999)lit+=T*(1.-f)*through(vTurn*out_,vIts.xyz+vTurn*P*S);lit+=T*smoothstep(w*1.4,.0,rim)*vec3(.20,.24,.52)*lit_*.45*w/(w+px*2.);T*=f;D=reflect(D,-m);if(max(T.x,max(T.y,T.z))<.03)break;}
  // Pale where it broke: along every edge the glass is crushed fine, and catches the light.
  vec3 g=vAt*(.9/w);float chip=folds(g.xy+g.z*.7,1.,0.).r*.6+folds(g.zy+g.x*.6,4.,0.).g*.4,edge=smoothstep(w*(.1+2.2*chip*chip)+px*.5,.0,e)*w/(w+px*1.6)*smoothstep(.30,.60,folds(vAt.xy+vAt.z,1.6/(.4+S*.10),0.).a);lit=mix(lit,(vec3(.60,.64,.98)*(.25+1.5*max(0.,dot(N,vSun)*.6+.4))*lit_+vec3(.004,.005,.014)),edge*.62);
  gl_FragColor=vec4(seenFar(lively(lit,.86),vAt,cameraPosition),1.);}`;
// One far off, or in the mirror: how much of its colour the light meets on the way through, and the rest is what lies behind.
const PLAIN = `${HEAD}
void main(){if(glMuch.z>vAt.y+.02&&cameraPosition.y<glMuch.z)discard;int own=int(vFace)&31;float S=vIts.w;vec3 D=normalize(vP-vEye),N=cut(own).xyz;vec3 M=normalize(N+(three(vP*3.+float(own),1.)-.5)*(own<2?.08:.3));if(dot(M,D)>-.02)M=normalize(M-D*(dot(M,D)+.03));float F=.04+.96*pow(1.-max(0.,-dot(M,D)),5.),px=length(fwidth(vP))*S,w=clamp(.006+.004*S,.006,.10),kin=1./pow(S,.72);vec3 lit=round_(vTurn*reflect(D,M),vAt)*F,T=vec3(1.-F),d=refract(D,M,1./1.5),n;int k;
  float t=leave(vP+d*1e-4,d,n,k),much;vec3 soak=vec3(1.7,1.45,.55)*kin,sunL=normalize(vSun*.667+vec3(0.,0.,sign(vSun.z)*.62));for(int i=0;i<2;i++){vec3 p=vP+d*t*(.25+.5*float(i)),n2;int k2;float in_=leave(p,sunL,n2,k2);vec3 c=inside(p,px,much),come=exp(-soak*in_*S*.5)*(.5+1.6*pow(1.-abs(dot(n2,sunL)),2.))*glLit;float hold=1.-exp(-t*S*kin*2.4*(.10+much));lit+=T*c*(come*1.6+.05*glLit+.004)*hold;T*=exp(-soak*t*S*.5)*(1.-hold*.72);}
  vec3 out_=refract(d,-n,1.5);bool all_=dot(out_,out_)<=0.;vec3 on=all_?reflect(d,-n):out_;lit+=T*round_(vTurn*on,vAt)*(all_?.35:.95);
  float e=toRim(vP,own)*S;lit=mix(lit,vec3(.60,.64,.98)*(.25+1.5*max(0.,dot(N,vSun)*.6+.4))*glLit,smoothstep(w+px*.5,.0,e)*w/(w+px*1.6)*.42);gl_FragColor=vec4(seenFar(lively(lit,.86),vAt,cameraPosition),1.);}`;

const soft = (i, j, x, y, salt) => { const a = hash(i, j, salt), b = hash(i + 1, j, salt), c = hash(i, j + 1, salt), d = hash(i + 1, j + 1, salt); return (a + (b - a) * x) * (1 - y) + (c + (d - c) * x) * y; };
const wave = (x, z, salt) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j; return soft(i, j, u * u * (3 - 2 * u), v * v * (3 - 2 * v), salt); };
/** How broken the floor is at a place, 0 to 1: long lines, with wide level ground between them. */
export const brokenAt = (x, z, seed = 0) => step(0.075, 0.012, Math.abs(wave(x * 0.0085, z * 0.0085, 611 + seed) + 0.35 * wave(x * 0.026, z * 0.026, 612 + seed) - 0.675));
const MAIN = 0, BEHIND = 5, BELOW = 6;
const put = new Matrix4(), where = new Vector3(), big = new Vector3(), way_ = new Vector3(), q0 = new Quaternion(), q1 = new Quaternion();

/**
 * What stands on a world of glass and lies about on it. It is asked the same things as outdoors.js, which it goes on from: `others` is that one, and what this gives is both of them together (null: there is no other).
 * `all`: with walk/glass.js glassOf() in it; `ms`: how long it may work at each picture.
 */
export const withBlades = (others, { all, ms = 2 }) => {
  const outdoors = others || { meshes: [], strewn: null, from() {}, ahead() {}, hole() {}, seen() {}, near: () => false, clear: (x, z) => ({ x, z }), leaves: () => false, dispose() {} };
  const cuts = Array.from({ length: SHAPES }, (_, n) => bladeOf(n + 1)), table = new Float32Array(MOST * SHAPES * 4).fill(99); cuts.forEach((planes, s) => planes.forEach(([n, d], k) => table.set([n.x, n.y, n.z, d], (s * MOST + k) * 4))); const picture = new DataTexture(table, MOST, SHAPES, RGBAFormat, FloatType); picture.needsUpdate = true;
  const uniforms = { ...all, cuts: { value: picture }, glLit: { value: 1 } }; delete uniforms.glassy; const near_ = new ShaderMaterial({ uniforms, vertexShader: VERTEX, fragmentShader: NEAR, side: FrontSide }), plain = new ShaderMaterial({ uniforms, vertexShader: VERTEX, fragmentShader: PLAIN, side: FrontSide });
  const ROOM = [260, 900], sets = cuts.map((planes, s) => {
    const { pos, nor, face } = cutOut(planes), shape = new BufferGeometry(); shape.setAttribute("position", new Float32BufferAttribute(pos, 3)); shape.setAttribute("normal", new Float32BufferAttribute(nor, 3)); shape.setAttribute("face", new Float32BufferAttribute(face, 1)); shape.setAttribute("shape", new InstancedBufferAttribute(new Float32Array(ROOM[1]).fill(s), 1));
    const made = (material, room, layers) => { const mesh = new InstancedMesh(shape, material, room); mesh.frustumCulled = false; mesh.count = 0; mesh.layers.disableAll(); for (const one of layers) mesh.layers.enable(one); return mesh; }, near = made(near_, ROOM[0], [MAIN]), far = made(plain, ROOM[1], [MAIN, BEHIND, BELOW]), under = made(plain, ROOM[0], [BELOW]); under.instanceMatrix = near.instanceMatrix; near.castShadow = far.castShadow = true; return { shape, near, far, under };
  });
  const meshes = sets.flatMap(({ near, far, under }) => [near, far, under]); let its = { height: () => 0, seed: 0, keepOff: () => 1e9, sea: () => -1e9 }, fields = [], last = null, busy = true, hole = null, high = 0, close = [];
  const row = (x, z, i, j, salt, size, { flat = false } = {}) => {
    if (its.keepOff(x, z) < 4 + size * 1.2) return null; const y = its.height(x, z); if (y < its.sea(x, z) + 0.3) return null; const h = (n) => hash(i, j, salt + n), wave_ = (wave(x * 0.011, z * 0.011, 613 + its.seed) - 0.5) * 7, way = flat ? h(1) * 6.28 : wave_ + (h(1) - 0.5) * 0.9, lean = flat ? 1.45 + 0.12 * h(2) : 0.18 + 0.75 * h(2) ** 1.5, round = flat ? h(3) * 6.28 : way + (h(3) - 0.5) * 0.9 + (h(4) < 0.2 ? 1.3 : 0);
    q0.setFromAxisAngle(way_.set(Math.cos(way), 0, -Math.sin(way)), lean).multiply(q1.setFromAxisAngle(UP, round)); if (!flat) q0.multiply(q1.setFromAxisAngle(way_.set(0, 0, 1), (h(5) - 0.5) * 0.5)); put.compose(where.set(x, y + (flat ? 0.02 : -0.05) * size, z), q0, big.setScalar(size)); return { x, z, y, size, flat, shape: Math.floor(h(6) * SHAPES), at: Float32Array.from(put.elements) };
  };
  const begin = () => {
    const { seed } = its, broken = (x, z) => brokenAt(x, z, seed), luck = (i, j, salt) => hash(i, j, salt + seed);
    fields = [
      // (Chips that flew off, lying about; those as tall as he is; further off only the larger; and here and there one like a tower.)
      createField({ cell: 0.85, reach: 24, seed: 700, make: (x, z, i, j) => { if (luck(i, j, 701) > 0.03 + 0.8 * broken(x, z) + 0.35 * step(0.66, 0.84, wave(x * 0.35, z * 0.35, 614 + seed))) return null; return row(x, z, i, j, 702 + seed, 0.03 + 0.26 * luck(i, j, 703) ** 3, { flat: true }); } }),
      createField({ cell: 2.3, reach: 130, seed: 710, make: (x, z, i, j) => { const cut = broken(x, z), r = luck(i, j, 712); if (luck(i, j, 711) > cut * cut * 0.8) return null; return row(x, z, i, j, 713 + seed, 0.35 + 1.4 * r + 7.5 * luck(i, j, 714) ** 5 * cut); } }),
      createField({ cell: 9, reach: 640, seed: 720, make: (x, z, i, j) => { const cut = broken(x, z); if (luck(i, j, 721) > cut * cut * 0.85) return null; return row(x, z, i, j, 723 + seed, 1.6 + 2.2 * luck(i, j, 722) + 9 * luck(i, j, 724) ** 4); } }),
      createField({ cell: 95, reach: 2600, seed: 730, make: (x, z, i, j) => { const cut = broken(x, z); if (luck(i, j, 731) > 0.05 + 0.6 * cut) return null; return row(x, z, i, j, 733 + seed, 13 + 14 * luck(i, j, 732) + 34 * luck(i, j, 734) ** 5); } }),
    ];
  };
  const open_ = ({ x, z, size }) => !hole || Math.hypot(x - hole.x, z - hole.z) > hole.r + size * 0.7, fill = (x, z) => {
    const lots = sets.map(() => [[], []]); close = []; for (const field of fields) for (const one of field.round(x, z)) if (open_(one)) { const near = Math.hypot(one.x - x, one.z - z) < 12 + one.size * 9; lots[one.shape][near ? 0 : 1].push(one); if (near) close.push(one); }
    sets.forEach(({ near, far, under }, s) => { [near, far].forEach((mesh, k) => { const many = Math.min(ROOM[k], lots[s][k].length), to = mesh.instanceMatrix.array; for (let n = 0; n < many; n += 1) to.set(lots[s][k][n].at, n * 16); mesh.count = many; mesh.instanceMatrix.clearUpdateRanges(); mesh.instanceMatrix.addUpdateRange(0, many * 16); mesh.instanceMatrix.needsUpdate = true; }); under.count = near.count; });
  };
  const half = (mips) => new WebGLRenderTarget(4, 4, { type: HalfFloatType, minFilter: mips ? LinearMipmapLinearFilter : LinearFilter, generateMipmaps: mips }), mirror = half(true), behind = half(false), below = new PerspectiveCamera(), same = new PerspectiveCamera(), size = new Vector2(), look = new Vector3(); below.layers.set(BELOW); same.layers.set(BEHIND); same.matrixAutoUpdate = false;
  const work = (x, z, until, clock) => { for (const one of fields) if (!one.work(x, z, until, clock)) return false; return true; }, clock = () => performance.now();
  const itself = {
    ...outdoors, meshes: [...outdoors.meshes, ...meshes], get strewn() { return outdoors.strewn; },
    from(how) { outdoors.from(how); its = { ...how, sea: typeof how.sea === "function" ? how.sea : () => how.sea ?? -1e9, seed: how.seed || 0, keepOff: how.keepOff || (() => 1e9) }; begin(); last = null; busy = true; },
    ahead(x, z, more) { outdoors.ahead(x, z, more); if (busy) work(x, z, clock() + more, clock); },
    hole(at) { outdoors.hole(at); if (at === hole || (at && hole && Math.hypot(at.x - hole.x, at.z - hole.z) < 0.01)) return; hole = at; last = null; },
    near(x, z, now = false) { let changed = outdoors.near(x, z, now); const was = busy; busy = !work(x, z, now ? Infinity : clock() + ms, clock); if (now || !last || (was && !busy) || Math.hypot(x - last.x, z - last.z) > 5) { last = { x, z }; high = its.height(x, z); fill(x, z); changed = true; } return changed; },
    clear(x, z, r = 0.4) { let to = outdoors.clear(x, z, r); const all_ = fields.slice(1).flatMap((one, n) => one.round(to.x, to.z, n === 2 ? 16 : 5)).filter((one) => one.size > 0.7 && open_(one)); for (let again = 0; again < 4; again += 1) { let moved = false; for (const one of all_) { const dx = to.x - one.x, dz = to.z - one.z, d = Math.hypot(dx, dz), w = one.size * 0.2 + r; if (d < w - 1e-6 && d > 1e-9) { to = { x: one.x + (dx / d) * w, z: one.z + (dz / d) * w }; moved = true; } } if (!moved) break; } return to; },
    /** Those that stand in somebody's way, all round where he was last. */
    posts: () => (last ? fields.slice(1).flatMap((one) => one.round(last.x, last.z)).filter((one) => one.size > 0.7 && open_(one)) : []),
    leaves(at) { return outdoors.leaves(at) || fields.slice(1).some((one) => one.round(at.x, at.z, 14).some((b) => open_(b) && b.size > 1.5 && at.y < b.y + b.size && Math.hypot(at.x - b.x, at.z - b.z) < b.size * 0.4 + 0.5)); },
    /** The small pictures, before his own. `over`: how high he is; `also`: more that is to be seen in the floor's mirror. */
    before(renderer, scene, camera, light, over = 2) {
      starInGlass(all); uniforms.glLit.value = (light.intensity / 5) * (0.35 + 0.65 * step(0, 0.3, all.toSun.value.y)); const much = all.glMuch.value, seen = 1 - step(120, 400, over); much.set(0, 0, high); if (seen <= 0 || !meshes.some((one) => one.visible && one.count)) return;
      renderer.getDrawingBufferSize(size); const w = Math.max(2, size.x >> 1), h = Math.max(2, size.y >> 1), was = renderer.getRenderTarget(), { shadowMap } = renderer, fresh = shadowMap.needsUpdate, clears = renderer.autoClear; for (const to of [mirror, behind]) if (to.width !== w || to.height !== h) to.setSize(w, h); shadowMap.needsUpdate = false; renderer.autoClear = true; renderer.setClearColor(0, 0);
      const finish = () => { shadowMap.needsUpdate = fresh; renderer.autoClear = clears; renderer.setClearColor(0, 1); renderer.setRenderTarget(was); }, lights = scene.children.filter((one) => one.isLight); for (const one of lights) { one.layers.enable(BEHIND); one.layers.enable(BELOW); }
      const { position: at } = camera; camera.getWorldDirection(look); below.position.set(at.x, 2 * high - at.y, at.z); below.up.copy(UP); look.y *= -1; if (Math.abs(look.y) > 0.98) below.up.set(1, 0, 0); below.lookAt(where.copy(below.position).add(look)); Object.assign(below, { fov: Math.min(115, camera.fov * 1.35), aspect: camera.aspect, near: Math.max(0.1, camera.near), far: 9000 }); below.updateProjectionMatrix(); below.updateMatrixWorld(true); all.glMirrorAt.value.multiplyMatrices(below.projectionMatrix, below.matrixWorldInverse);
      all.glMirror.value = null; all.glBehind.value = null; renderer.setRenderTarget(mirror); renderer.clear(); renderer.render(scene, below); all.glMirror.value = mirror.texture; much.x = seen;
      // (Only where a near one is in the picture.)
      camera.getWorldDirection(look); if (!close.some(({ x, y, z, size: s }) => { where.set(x - at.x, y + s * 0.5 - at.y, z - at.z); const far = where.length(); return far < s * 1.5 || where.dot(look) > far * 0.45; })) { finish(); return; }
      same.projectionMatrix.copy(camera.projectionMatrix); same.projectionMatrixInverse.copy(camera.projectionMatrixInverse); same.matrixWorld.copy(camera.matrixWorld); same.matrix.copy(camera.matrixWorld); same.matrix.decompose(same.position, same.quaternion, same.scale); Object.assign(same, { near: camera.near, far: camera.far }); same.updateMatrixWorld(true); all.glBehindAt.value.multiplyMatrices(same.projectionMatrix, same.matrixWorldInverse);
      renderer.setRenderTarget(behind); renderer.clear(); renderer.render(scene, same); all.glBehind.value = behind.texture; much.y = seen; finish();
    },
    dispose() { outdoors.dispose(); for (const { shape, near, far, under } of sets) { shape.dispose(); near.dispose(); far.dispose(); under.dispose(); } near_.dispose(); plain.dispose(); picture.dispose(); mirror.dispose(); behind.dispose(); },
  };
  return itself;
};
/** What is to be seen through the blades as well (the ground), or in the floor's mirror too. */
export const seenThrough = (mesh) => mesh.layers.enable(BEHIND);
export const seenBelow = (mesh) => mesh.layers.enable(BELOW);
