/*! Open Historia — sea lilies as high as towers © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For a world whose theme has `lilies` (runtime/space/age/worldThemes.js). They are built as the small ones of our own deep sea are: a stalk of rings one on another, whorls of thin tendrils up it, a cup of plates, and arms that fork and bear a comb on either side, spread into one great bowl. All of them hold it into the wind, to sift it.
// They stand off the rocks in loose groves. Where each stands follows from its place on the globe alone, so it is the same each time. `along` of a point: how far up its stalk or out its arm, in metres; `kind`: 0 the stalk, 1 a tendril, 2 an arm, 3 its comb.
import { BufferAttribute, BufferGeometry, DoubleSide, Group, InstancedMesh, Matrix4, MeshStandardMaterial, Quaternion, Vector3 } from "three";
import { hash } from "../ground/land.js";
import { FAR, SKY } from "./air.js";

const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z), mix = (a, b, t) => a + (b - a) * t, soft = (from, to, v) => { const t = Math.max(0, Math.min(1, (v - from) / (to - from))); return t * t * (3 - 2 * t); };
/** How far off they are drawn whole, plainer, plainer still, and at all, in metres; how high each kind grows, how many arms it has, how far its crown is turned over into the wind, in radians, how long its arms are, in its height, and how far it is shut, 0 to 1: one that has fed holds its arms up, their ends rolled in. */
export const FULL = 620, SOME = 1900, PLAIN = 4200, SEEN = 9500, KINDS = [[250, 14, 1.02, 0.40, 0.1], [205, 13, 1.25, 0.46, 0.25], [150, 12, 0.5, 0.44, 0.85], [230, 14, 0.85, 0.44, 0.4]];
const build = ([high, many, over, arms_, shut], seed, level) => {
  const at = [], normal = [], more = [], comb = [], index = [], r0 = high * 0.024;
  let head = null; const put = (p, n, along, out, kind, u = 0, v = 0) => { if (head) { p = p.clone().applyMatrix4(head); n = n.clone().transformDirection(head); } at.push(p.x, p.y, p.z); normal.push(n.x, n.y, n.z); more.push(along, out, kind); comb.push(u, v); return at.length / 3 - 1; };
  /** A round thing along `line`, `wide(t)` thick. */
  const tube = (line, wide, sides, kind, { from = 0, out = () => 0, across = null } = {}) => {
    let u = across?.clone() || V(1, 0, 0), run = from, last = -1; const way = V(), w = V(), n = V(), p = V();
    line.forEach((q, k) => { way.copy(line[Math.min(line.length - 1, k + 1)]).sub(line[Math.max(0, k - 1)]).normalize(); u.addScaledVector(way, -u.dot(way)).normalize(); w.crossVectors(way, u); if (k) run += q.distanceTo(line[k - 1]); const t = k / (line.length - 1), r = wide(t), first = at.length / 3;
      for (let s = 0; s <= sides; s += 1) { const a = (s / sides) * Math.PI * 2; n.copy(u).multiplyScalar(Math.cos(a)).addScaledVector(w, Math.sin(a)); p.copy(q).addScaledVector(n, r); put(p, n, run, out(t), kind, s / sides, t); }
      if (last >= 0) for (let s = 0; s < sides; s += 1) index.push(last + s, first + s, last + s + 1, last + s + 1, first + s, first + s + 1); last = first; });
  };
  // The stalk: it leans a little, rights itself, and stands on a foot that holds the rock like roots.
  const BITS = 60, way_ = [], steep = (t) => 0.10 * Math.sin(t * 4.2 + seed) + over * soft(0.80, 1, t) ** 1.2, lean = 0; { const p = V(); for (let k = 0; k <= BITS; k += 1) { way_.push(p.clone()); const a = steep(k / BITS), b = 0.05 * Math.sin((k / BITS) * 5 + seed * 2); p.add(V(Math.sin(a), Math.cos(a), b).multiplyScalar((high * 0.8) / BITS)); } }
  const stem = (t) => { const at_ = Math.min(BITS - 1e-6, t * BITS), k = Math.floor(at_); return way_[k].clone().lerp(way_[k + 1], at_ - k); }, top = stem(1), rows = [44, 16, 7, 5][level];
  tube(Array.from({ length: rows + 1 }, (_, k) => stem(k / rows)), (t) => r0 * (mix(1, 0.52, soft(0, 0.8, t)) + 0.9 * (1 - soft(0, 0.07, t))), [20, 10, 6, 4][level], 0);
  if (level < 2) for (let q = 0; q < 9; q += 1) { const a = (q / 9) * 6.283 + hash(q, seed, 8), l = r0 * (3 + 2.2 * hash(q, seed, 9)), out = V(Math.cos(a), 0, Math.sin(a)); tube([0, 0.3, 0.65, 1].map((t) => out.clone().multiplyScalar(r0 * 0.7 + l * t).setY(r0 * 2.2 * (1 - t) ** 2 - 2 * t)), (t) => r0 * mix(0.55, 0.12, t), level ? 5 : 8, 0); }
  // Its tendrils, in whorls that get closer towards the top.
  if (level < 2) for (let k = 0; k < [26, 11][level]; k += 1) {
    const t = 0.16 + 0.80 * ((k + 0.5) / [26, 11][level]) ** 0.8, from = stem(t), l = high * (0.013 + 0.022 * hash(k, seed, 11)) * (0.6 + 0.6 * t); for (let q = 0; q < [6, 4][level]; q += 1) { const a = q * 1.047 * (level ? 1.5 : 1) + k * 0.8 + 0.4 * hash(q, k, seed + 12), out = V(Math.cos(a), 0, Math.sin(a)), droop = 0.5 + 0.7 * hash(q, k, seed + 13); tube([0, 0.2, 0.42, 0.66, 0.86, 1].map((s) => from.clone().addScaledVector(out, r0 * 0.4 + l * Math.sin(s * 1.45)).add(V(0, l * (0.35 * s - droop * s * s + 0.42 * Math.max(0, s - 0.7)), 0))), (s) => r0 * mix(0.055, 0.012, s), level ? 3 : 5, 1, { out: (s) => s }); }
  }
  // The cup, and all that is above it: made upright, then turned over with the end of the stalk.
  head = new Matrix4().makeTranslation(top.x, top.y, top.z).multiply(new Matrix4().makeRotationZ(-over)).multiply(new Matrix4().makeTranslation(-top.x, -top.y, -top.z));
  const cup = [5, 4, 3, 1][level], cr = r0 * 1.5, ch = r0 * 3.4; tube(Array.from({ length: cup + 1 }, (_, k) => top.clone().add(V(0, -r0 * 0.3 + (k / cup) * ch, 0))), (t) => mix(r0 * 0.5, cr, Math.sin(t * 1.5)) , [20, 10, 6, 4][level], 0, { from: 1000 });
  // The arms. They rise from the rim of the cup, open into one wide bowl, and curl in at their ends; each forks twice.
  const long = high * arms_, steps = [34, 18, 9, 5][level], rim = top.clone().add(V(0, ch * 0.9 - r0 * 0.3, 0));
  const arm = (a, tilt, reach, salt) => {
    const line = [rim.clone().add(V(Math.cos(a) * cr * 0.85, 0, Math.sin(a) * cr * 0.85))], ways = [], step = (long * reach) / steps; let turn = a; for (let k = 0; k < steps; k += 1) { const t = k / steps, up = mix(1.35, 0.16 + tilt * 0.5 + 0.8 * shut, soft(0, 0.3, t)) + 0.5 * soft(0.25, 0.8, t) + (2.4 + 2.2 * hash(salt, 3, 34) + 1.2 * shut) * Math.max(0, (t - 0.62) / 0.38) ** 1.5, way = V(Math.cos(turn) * Math.cos(up), Math.sin(up), Math.sin(turn) * Math.cos(up)); ways.push(way); turn += (hash(k >> 2, salt, 21) - 0.5) * 0.05 * (34 / steps); line.push(line[k].clone().addScaledVector(way, step)); } ways.push(ways[steps - 1]); return { line, ways };
  };
  const forks = level === 3 ? [[0, 0]] : level === 2 ? [[-0.5, 0], [0.5, 0]] : [[-0.75, 0.05], [-0.25, -0.05], [0.25, 0.05], [0.75, -0.05]], each = 6.283 / many;
  for (let q = 0; q < many; q += 1) for (const [f, [side, lift]] of forks.entries()) {
    const salt = seed * 97 + q * 11 + f, own = (hash(salt, 1, 31) - 0.5), a0 = q * each + lean, reach = 0.88 + 0.16 * hash(salt, 2, 32), { line, ways } = arm(a0 + side * each * 0.86 + own * 0.08, lift + 0.14 * (hash(q, seed, 33) - 0.5) + 0.08 * own, reach, salt), l = long * reach;
    // (Where it forks: the arms of one begin as one, and part on the way.)
    const whole = arm(a0, 0.1, reach, seed * 97 + q * 11), pair = arm(a0 + Math.sign(side) * each * 0.42, 0.05, reach, seed * 97 + q * 11 + (f >> 1)); line.forEach((p, k) => { const t = k / steps; p.lerp(pair.line[k], 1 - soft(0.18, 0.42, t)); p.lerp(whole.line[k], 1 - soft(0.03, 0.2, t)); }); for (let k = 0; k <= steps; k += 1) ways[k].copy(line[Math.min(steps, k + 1)]).sub(line[Math.max(0, k - 1)]).normalize();
    if (level < 3) tube(line, (t) => r0 * mix(0.36, 0.035, t ** 0.6), [7, 5, 3, 3][level], 2, { out: (t) => t, across: V(-Math.sin(a0), 0, Math.cos(a0)) });
    // Its comb: a strip on either side, cut into teeth by the program that draws it.
    for (const hand of [-1, 1]) { let last = -1, run = 0; for (let k = 0; k <= steps; k += 1) { const t = k / steps, p = line[k], way = ways[k], flat = V(way.z, 0, -way.x).normalize(), inner = V().crossVectors(flat, way).normalize(); if (inner.y < 0 && t < 0.6) inner.negate(); if (k) run += p.distanceTo(line[k - 1]); const w = l * (level === 3 ? 0.17 : 0.082) * soft(0.05, 0.62, t) * (1 - 0.8 * soft(0.76, 1, t)), out = flat.multiplyScalar(hand * 0.96).addScaledVector(inner, 0.28).normalize(), n = V().crossVectors(out, way).normalize(); const i = put(p, n, run, t, 3, 0, w); put(p.clone().addScaledVector(out, w * 0.55).addScaledVector(way, w * 0.16), n, run, t, 3, 0.55, w); put(p.clone().addScaledVector(out, w).addScaledVector(way, w * 0.42), n, run, t, 3, 1, w); if (last >= 0) index.push(last, i, last + 1, last + 1, i, i + 1, last + 1, i + 1, last + 2, last + 2, i + 1, i + 2); last = i; } }
  }
  const shape = new BufferGeometry(); for (const [name, list, size] of [["position", at, 3], ["normal", normal, 3], ["more", more, 3], ["comb", comb, 2]]) shape.setAttribute(name, new BufferAttribute(new Float32Array(list), size)); shape.setIndex(index); return shape;
};
const lilyStuff = (all) => {
  const m = new MeshStandardMaterial({ roughness: 0.6, metalness: 0, side: DoubleSide, alphaTest: 0.5, alphaToCoverage: true });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, all); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 more;attribute vec2 comb;uniform float seconds;varying vec3 vAt,vMore;varying vec2 vComb;varying float vUp,vLuck;")
      // (A slow sway, and the arms breathe: each a little after the last.)
      .replace("#include <begin_vertex>", "vec3 transformed=position;{float a=dot(instanceMatrix[3].xz,vec2(.0131,.0117)),h=max(0.,position.y)*.01;transformed.xz+=vec2(sin(seconds*.23+a),cos(seconds*.19+a*1.7))*h*h*.55;if(more.z>1.5){float t=more.y*more.y,b=atan(position.z,position.x);transformed.y+=sin(seconds*.42+a+b*2.)*t*5.;transformed.xz*=1.+.035*t*sin(seconds*.31+a*2.);}else if(more.z>.5)transformed.xz+=vec2(sin(seconds*.8+position.y),cos(seconds*.7+position.y*1.3))*more.y*.35;}")
      .replace("#include <project_vertex>", "#include <project_vertex>\nvAt=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;vMore=more;vComb=comb;vUp=(modelMatrix*instanceMatrix*vec4(transformed,1.)).y-(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).y;vLuck=fract(sin(dot(instanceMatrix[3].xz,vec2(12.9898,78.233)))*43758.5);");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vAt,vMore;varying vec2 vComb;varying float vUp,vLuck;uniform sampler2D grain;float thin_=0.,wet_=0.;${SKY}${FAR}`)
      .replace("#include <color_fragment>", `float along=vMore.x,part=vMore.z,off=length(vAt-cameraPosition);vec3 lean_=vec3(0.);
        const vec3 DEEP=vec3(.012,.055,.072),GLASS=vec3(.055,.27,.27),PALE=vec3(.42,.50,.40),GOLD=vec3(.78,.62,.34),BONE=vec3(.30,.29,.25);
        if(part<.5){
          // (Rings of the stalk, every fifth of them wider; weathered pale on top, dark and grown over where the tide reaches.)
          bool cup_=along>900.;float px=fwidth(along),r=fract(along/1.6),e=min(r,1.-r)*1.6,ring=(1.-smoothstep(.06+px,.16+px,e))*smoothstep(1.4,.3,px),big_=fract(along/8.),knot=1.-smoothstep(.05,.13,min(big_,1.-big_));vec4 a=texture2D(grain,vec2(vComb.x*3.,along*.021)),b=texture2D(grain,vec2(vComb.x*9.,along*.09)),d=texture2D(grain,vec2(vComb.x*28.,along*.31));
          float age=smoothstep(.36,.64,a.r*.5+b.r*.35+d.g*.15);vec3 c=mix(mix(DEEP,GLASS,.55),BONE*.75,age*.55);c*=.72+.55*b.g+.35*(d.r-.5);if(cup_){float p=abs(fract(vComb.x*5.)-.5);c=mix(GLASS*.8,PALE*.9,smoothstep(.2,.9,vComb.y)*.7+.3*b.r)*(.6+.5*smoothstep(.02,.07,p)*smoothstep(.02,.07,.5-p));}
          c=mix(c,c*1.35+.02,knot*.6);c*=1.-.55*ring;float tide=vUp-22.+5.*(a.g-.5)+2.5*(b.b-.5);float shells=smoothstep(3.,5.,tide)*smoothstep(15.,8.,tide)*smoothstep(.42,.58,b.r*.5+d.b*.5);c=mix(c,vec3(.50,.48,.42)*(.55+.75*d.g),shells*.85);wet_=smoothstep(5.,2.,tide);c=mix(c,vec3(.016,.040,.036)*(.5+1.4*d.r),wet_*.9);diffuseColor.rgb=c;lean_=vec3((b.ba-.5)*.7+(d.ba-.5)*.5,0.).xzy+vec3(0.,(r-.5)*ring*1.3,0.);
        }else if(part<1.5){diffuseColor.rgb=mix(GLASS*.6,GOLD*.7,vMore.y);thin_=.3;}
        else{float t=vMore.y;vec4 a=texture2D(grain,vec2(along*.013+vLuck,t*.4));vec3 c=mix(mix(DEEP,GLASS,.35),GLASS,smoothstep(.15,.8,t+.3*(a.r-.5)));c=mix(c,GOLD,smoothstep(.62,.98,t)*.85);
          if(part>2.5){float w=vComb.y,out_=vComb.x,u=along-out_*w*.42,cell=.95,px=fwidth(u)/cell,k=abs(fract(u/cell)-.5),half_=mix(.36,.15,out_),teeth=1.-smoothstep(half_-px*.6,half_+px*.6,k);teeth=mix(teeth,half_*2.,smoothstep(.45,1.1,px));float ends=1.-smoothstep(.86,1.,out_+.35*(texture2D(grain,vec2(floor(u/cell)*.137,.3)).r-.5));diffuseColor.a=max(teeth,1.-smoothstep(.02,.10,out_))*ends;c=mix(c*.7,mix(c,GOLD,.30+.45*t),smoothstep(.5,1.,out_));thin_=1.;}else{float r=fract(along/1.1),px=fwidth(along);c*=1.-.45*(1.-smoothstep(.05+px,.2+px,min(r,1.-r)*1.1))*smoothstep(1.,.2,px);c*=.75;thin_=.12;}
          diffuseColor.rgb=c;}`)
      // (How much of a point far off its teeth cover is what it hides: no more, no less.)
      .replace("#include <alphatest_fragment>", "if(diffuseColor.a<.04)discard;").replace("#include <roughnessmap_fragment>", "float roughnessFactor=mix(roughness,.22,wet_);").replace("#include <normal_fragment_maps>", "normal=normalize(normal-(viewMatrix*vec4(lean_,0.)).xyz);")
      // (The Sun shines through what is thin.)
      .replace("#include <opaque_fragment>", `{vec3 to=normalize(vAt-cameraPosition),n_=inverseTransformDirection(normal,viewMatrix);float back=max(0.,-dot(n_,toSun)),near_=pow(max(0.,dot(to,toSun)),6.);outgoingLight+=diffuseColor.rgb*sunTint*thin_*(.55*back+(.12+1.5*near_)*(1.-late))*airy.y;}outgoingLight=seenFar(outgoingLight,vAt,cameraPosition);\n#include <opaque_fragment>`);
  }; m.customProgramCacheKey = () => "sea-lilies"; return m;
};
const CELL = 185, RAD = Math.PI / 180;
/** The lilies round a point of the globe. `at`: three numbers, one long; `radius`: half across the world, in metres. Gives [{ at: [x, y, z] on the globe, kind, size, turn }]; whether the sea is deep enough there is for the caller to ask. */
export const liliesRound = (at, radius, far = SEEN) => {
  const out = [], la = Math.asin(at[1]), lo = Math.atan2(at[0], at[2]), step = CELL / radius, rows = Math.ceil(far / CELL) + 1, mj = Math.round(la / step);
  for (let j = mj - rows; j <= mj + rows; j += 1) {
    const b0 = j * step; if (Math.abs(b0) > 84 * RAD) continue; const round = Math.round((2 * Math.PI * Math.cos(b0)) / step), mi = Math.round((lo / (2 * Math.PI)) * round);
    for (let i = mi - rows - 1; i <= mi + rows + 1; i += 1) { const n = ((i % round) + round) % round, luck = hash(n, j, 401); if (luck > 0.78) continue; const b = b0 + (hash(n, j, 402) - 0.5) * 0.8 * step, a = ((i + (hash(n, j, 403) - 0.5) * 0.8) / round) * 2 * Math.PI, c = Math.cos(b), p = [Math.sin(a) * c, Math.sin(b), Math.cos(a) * c]; if (Math.hypot(p[0] - at[0], p[1] - at[1], p[2] - at[2]) * radius > far) continue; out.push({ at: p, luck: luck / 0.78, kind: Math.floor(hash(n, j, 404) * KINDS.length), size: 0.62 + 0.62 * hash(n, j, 405) ** 1.5, turn: 0.78 + 0.7 * (hash(n, j, 406) - 0.5) }); }
  } return out;
};
/** `all`: what the rest of the picture is drawn with (scene.js); `heights`: open/height.js; `grove(x, y, z)`: how thick they stand there, 0 to 1. Put `group` in the scene and say with `from({ site })` where everything is counted from (land/way.js siteOn). */
export const createLilies = (all, heights, grove) => {
  const group = new Group(), stuff = lilyStuff(all), ROOMS = [6, 26, 60, 420], shapes = KINDS.map((kind, n) => [0, 1, 2, 3].map((level) => build(kind, n + 1, level))), made = shapes.map((row) => row.map((shape, level) => { const mesh = new InstancedMesh(shape, stuff, ROOMS[level]); mesh.frustumCulled = false; mesh.count = 0; mesh.receiveShadow = false; group.add(mesh); return mesh; })), turn = new Quaternion(), own = new Quaternion(), UP = V(0, 1, 0), up = V(), size = V(); let rows = [], last = null;
  return {
    group,
    from({ site }) {
      const back = site.turn.clone().invert(), down = V(0, site.radius, 0); last = null;
      rows = liliesRound([site.up.x, site.up.y, site.up.z], heights.radius).flatMap((one) => { if (one.luck > grove(...one.at)) return []; const it = heights.at(...one.at, 30, false), deep = it.water - it.high; if (deep < 5 || deep > 60) return []; const p = V(...one.at).multiplyScalar(heights.radius + it.water - Math.min(22, deep + 1)).applyQuaternion(back).sub(down); up.copy(p).add(down).normalize(); turn.setFromUnitVectors(UP, up).multiply(own.setFromAxisAngle(UP, one.turn)); return [{ x: p.x, y: p.y, z: p.z, kind: one.kind, high: KINDS[one.kind][0] * one.size, put: new Matrix4().compose(p, turn, size.setScalar(one.size)) }]; });
    },
    /** Somebody looks on from x, z: which of them are drawn whole. */
    near(x, z) {
      if (last && Math.hypot(x - last.x, z - last.z) < 40) return; last = { x, z }; for (const row of made) for (const mesh of row) mesh.count = 0;
      for (const one of rows.map((row) => [Math.hypot(row.x - x, row.z - z), row]).sort((a, b) => a[0] - b[0])) { const [off, row] = one, level = off < FULL ? 0 : off < SOME ? 1 : off < PLAIN ? 2 : 3, mesh = made[row.kind].slice(level).find((it) => it.count < it.instanceMatrix.count); if (mesh) { mesh.setMatrixAt(mesh.count, row.put); mesh.count += 1; } }
      for (const row of made) for (const mesh of row) mesh.instanceMatrix.needsUpdate = true;
    },
    get rows() { return rows; }, faces: shapes.map((row) => row.map((shape) => shape.index.count / 3)),
    dispose() { for (const row of made) for (const mesh of row) mesh.dispose(); for (const row of shapes) for (const shape of row) shape.dispose(); stuff.dispose(); },
  };
};
