/*! Open Historia — London: the three he has been, and he himself, who stop him at midnight © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// His own face three times, each with a life behind it: the Warlord in broken plate and a burnt cloak, the Architect in a long dark coat with the ways it could go over his palm, the Paragon in white and gold with his hand held out.
// They are partly light: it shows through them in veins (ofLight in folk.js), and below the knee they come apart into it. What they wear besides the game's clothes is shaped here, on their own bones.
import { BufferAttribute, BufferGeometry, Color, CylinderGeometry, DoubleSide, Group, InstancedBufferAttribute, InstancedBufferGeometry, LatheGeometry, Matrix4, Mesh, MeshStandardMaterial, Quaternion, ShaderMaterial, SkinnedMesh, SphereGeometry, AdditiveBlending, Vector2, Vector3 } from "three";
import { skinned } from "../../../SceneMaker/js/people/skeleton.js";
import { hand } from "../arms/gait.js";
import { CL, CT, HY, LEAN, LEG, FX, FZ, NN, NT, NK } from "../../../SceneMaker/js/move/rig.js";
import { MADE } from "./look.js";
import { oneOf, solidOf } from "./place.js";

export const GOLDEN = [1, .52, .10], AZURE = [.12, .38, 1], PALE = [1, .74, .36];
const D = Math.PI / 180, mix = (a, b, t) => a + (b - a) * t, soft = (t) => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k); };
const dice = (seed) => () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };

// --- What is laid on their bones.
const rest = new Matrix4(), laid = (person, geometry, material) => { const one = new SkinnedMesh(geometry, material); one.bind(person.skeleton, rest); one.frustumCulled = false; person.root.add(one); return one; };
/** `on(x, y, z)`: which bones move a point: [[bone, how much], …]. */
const boned = (g, bones, on) => { const p = g.attributes.position, at = new Uint8Array(p.count * 4), w = new Uint8Array(p.count * 4); for (let i = 0; i < p.count; i += 1) on(p.getX(i), p.getY(i), p.getZ(i)).forEach(([name, much], k) => { at[i * 4 + k] = bones.indexOf(name); w[i * 4 + k] = Math.round(much * 255); }); g.setAttribute("skinIndex", new BufferAttribute(at, 4)); g.setAttribute("skinWeight", new BufferAttribute(w, 4, true)); return g; };
const NOISE = "float h_(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float nz_(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h_(i),h_(i+vec3(1,0,0)),f.x),mix(h_(i+vec3(0,1,0)),h_(i+vec3(1,1,0)),f.x),f.y),mix(mix(h_(i+vec3(0,0,1)),h_(i+vec3(1,0,1)),f.x),mix(h_(i+vec3(0,1,1)),h_(i+vec3(1,1,1)),f.x),f.y),f.z);}";
/** A stuff of their bones; `head`, `body`: GLSL that knows `r` (where on him, as he was made) and may change diffuseColor, normal, roughnessFactor and metalnessFactor. */
const stuff = (key, how, { grow = 0, wider = "0.", head = "", body = "", uniforms = {} } = {}) => {
  const m = new MeshStandardMaterial({ side: DoubleSide, ...how }); m.onBeforeCompile = (s) => {
    skinned(s); Object.assign(s.uniforms, uniforms); s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\nvarying vec3 vMade;${head.includes("vOver") ? "varying vec2 vOver;" : ""}`).replace("#include <begin_vertex>", `#include <begin_vertex>\nvMade=position;${head.includes("vOver") ? "vOver=uv;" : ""}transformed+=normal*(${grow.toFixed(4)}+${wider});`);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vMade;${NOISE.replaceAll("h_(", "g_(").replaceAll("nz_(", "grain_(")}${head}`).replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>\n{vec3 r=vMade;${body}}`);
  }; m.customProgramCacheKey = () => `selves-${key}-${grow}`; return m;
};

// --- The Warlord's plates: his own shape, a little larger, cut along lines worked out at every point, with worn edges, dents and soot.
const PLATES = `
float bar_(float v,float a,float b){return min(v-a,b-v);}
vec2 limb_(vec3 p,vec3 a,vec3 b){vec3 d=b-a;float t=dot(p-a,d)/dot(d,d);return vec2(t,length(d));}
/* How far inside a plate a point lies (metres; below 0 between them), and which plate. */
vec2 plate_(vec3 r){vec3 p=vec3(abs(r.x),r.yz);float best=-1.,id=0.;
bool arm=p.x>.215-.10*smoothstep(1.52,1.30,p.y)&&p.y>1.02&&p.x>.2;
if(!arm&&p.y>.98){float v=p.x*.32;float chest=bar_(p.y,1.265+(r.z>0.?v*.9:0.),1.500-.10*smoothstep(.05,.0,p.x)*step(0.,r.z)-.35*max(0.,p.x-.14));chest=min(chest,.205-p.x);if(chest>best){best=chest;id=1.;}
for(int i=0;i<4;i++){float y=1.225-float(i)*.062;float b=bar_(p.y+v*.55*step(0.,r.z),y-.026,y+.028);if(b>best){best=b;id=2.+float(i);}}}
if(p.x<.25&&p.y<1.05){float b=max(bar_(p.y,.972,1.024),min(bar_(p.y,.880+.10*p.x,.962),abs(p.x-.052)-.006));if(b>best){best=b;id=6.;}}
if(arm){vec2 u=limb_(p,vec3(.229,1.445,.002),vec3(.360,1.31,.001)),f=limb_(p,vec3(.360,1.31,.001),vec3(.488,1.186,.185));float a=bar_(u.x,.30,.84)*u.y,b=bar_(f.x,.10,.46)*f.y,c=bar_(f.x,.50,.92)*f.y;if(f.x<.02&&a>best){best=a;id=7.;}if(f.x>0.){if(b>best){best=b;id=8.;}if(c>best){best=c;id=9.;}}}
if(p.y<1.0){vec2 t=limb_(p,vec3(.107,1.02,-.003),vec3(.1475,.568,.032)),s=limb_(p,vec3(.1475,.568,.032),vec3(.193,.1165,.017));float a=min(bar_(t.x,.22,.80)*t.y,(r.z+.035)*.8),k=min(bar_(p.y,.505,.632),(r.z-.02)*.9),b=min(bar_(s.x,.17,.86)*s.y,(r.z+.045));if(a>best){best=a;id=10.;}if(k>best){best=k;id=11.;}if(b>best){best=b;id=12.;}}
return vec2(best,id+(r.x<0.?20.:0.));}`;
const plates = (person) => {
  const { data } = person.figure, from = person.body.geometry, shell = new BufferGeometry(); for (const [k, one] of Object.entries(from.attributes)) shell.setAttribute(k, one); /* (Not over his hands.) */ const J = from.attributes.skinIndex, W = from.attributes.skinWeight, held = new Set(data.meta.bones.flatMap((name, n) => (/wrist|finger|toe|head|neck/.test(name) ? [n] : []))), bare = (i) => { let much = 0; for (let k = 0; k < J.itemSize; k += 1) if (held.has(J.getComponent(i, k))) much += W.getComponent(i, k); return much > .3; }, all = data.bodyI, I = []; for (let t = 0; t < all.length; t += 3) if (!bare(all[t]) && !bare(all[t + 1]) && !bare(all[t + 2])) I.push(all[t], all[t + 1], all[t + 2]); shell.setIndex(new BufferAttribute(Uint32Array.from(I), 1));
  for (const [grow, shade] of [[.020, .25], [.0245, .45], [.029, 1]]) laid(person, shell, stuff(`plate${shade}`, { color: "#ffffff", roughness: .42, metalness: .92 }, { grow, wider: "(mix(.016,.036,smoothstep(1.02,1.16,position.y))*smoothstep(.76,.88,position.y)*(1.-smoothstep(1.49,1.55,position.y))*(1.-smoothstep(.17,.235,abs(position.x))))", head: PLATES, body: `vec2 k=plate_(r);if(k.x<0.)discard;float dent=grain_(r*31.),fine=grain_(r*190.),big=grain_(r*8.+k.y),edge=smoothstep(.0075,.0,k.x),line=smoothstep(.0012,.0,abs(k.x-.0125));
vec3 steel=mix(vec3(.17,.165,.16),vec3(.075,.07,.07),smoothstep(.35,.7,big));steel*=.82+.4*fine;float scratch=smoothstep(.035,.0,abs(grain_(vec3(r.x*60.+r.y*46.,r.y*7.,r.z*7.)-k.y)-.5));steel=mix(steel,vec3(.42,.40,.37),.55*scratch*smoothstep(.45,.7,dent));steel=mix(steel,vec3(.50,.36,.17),edge*.85*smoothstep(.2,.45,dent));steel*=1.-.75*line;
diffuseColor.rgb=steel*${shade.toFixed(2)};roughnessFactor=mix(.34,.72,smoothstep(.4,.75,big))-.12*edge;vec3 px=dFdx(vViewPosition),py=dFdy(vViewPosition);float hx=dFdx(-edge*.004+dent*.0030-line*.0015),hy=dFdy(-edge*.004+dent*.0030-line*.0015);float most=.45*length(px),most2=.45*length(py);hx=clamp(hx,-most,most);hy=clamp(hy,-most2,most2);vec3 c1=cross(py,normal),c2=cross(normal,px);float dt=dot(px,c1);normal=normalize(abs(dt)*normal+sign(dt)*(hx*c1+hy*c2)*1.0);` }));
};
// Where his skin is, seen from in front or from above, near (a, b): what is laid on him fits whoever he is.
const front = (person, x, y) => { const p = person.body.geometry.attributes.position; let z = 0; for (let i = 0; i < p.count; i += 1) if (Math.hypot(p.getX(i) - x, p.getY(i) - y) < .022) z = Math.max(z, p.getZ(i)); return z; };
const joint = (person, name) => { const k = person.figure.data.meta.bones.indexOf(name) * 6, J = person.figure.joints; return [J[k], J[k + 1], J[k + 2]]; };
// Rounded plates one over the other on his shoulders, and a standing collar.
const shoulders = (person) => {
  const { bones } = person.figure.data.meta, metal = (key) => stuff(key, { color: "#ffffff", roughness: .4, metalness: .92 }, { body: "float big=grain_(r*9.),dent=grain_(r*34.),fine=grain_(r*180.);vec3 steel=mix(vec3(.19,.185,.175),vec3(.075,.07,.07),smoothstep(.4,.7,big))*(.8+.4*fine);float scratch=smoothstep(.03,.0,abs(grain_(vec3(r.x*50.+r.y*50.,r.y*8.,r.z*8.))-.5));steel=mix(steel,vec3(.42,.40,.37),.5*scratch*smoothstep(.45,.7,dent));diffuseColor.rgb=steel;roughnessFactor=mix(.32,.7,smoothstep(.4,.75,big));" });
  const brass = () => stuff("brass", { color: "#7a5526", roughness: .38, metalness: 1 }, { body: "float dent=grain_(r*60.);diffuseColor.rgb*=.55+.8*dent;roughnessFactor=mix(.3,.6,dent);" });
  const [ax, ay, az] = joint(person, "upperarm01.L"), high = joint(person, "neck01")[1] - 1.574;
  for (const side of [1, -1]) for (let n = 0; n < 4; n += 1) {
    const R = .121 + n * .0075 - (n === 3 ? .004 : 0), from = n * .30, to = from + .56 + (n ? 0 : .10), P = []; for (let i = 0; i <= 14; i += 1) { const a = mix(from, to, i / 14); P.push(new Vector2(Math.max(.0001, Math.sin(a) * R), Math.cos(a) * R * 1.02)); } const rim = P.at(-1).clone();
    for (const [shape, m] of [[new LatheGeometry(P, 44, 0, Math.PI * 2), metal("lame")], [new LatheGeometry([0, 1, 2, 3, 4, 5, 6].map((i) => { const a = (i / 6) * Math.PI * 2; return new Vector2(rim.x + Math.cos(a) * .0042, rim.y + Math.sin(a) * .0042); }), 44), brass()]]) {
      shape.scale(1.0, 1, 1.12); shape.applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), new Vector3(side * (.62 + n * .05), .78 - n * .04, .04).normalize())); shape.translate(side * (Math.abs(ax) + .006 + n * .004), ay - .012 - n * .006, az); shape.computeVertexNormals(); const s = side > 0 ? "L" : "R"; boned(shape, bones, () => [[`shoulder01.${s}`, 1 - n * .16], [`upperarm01.${s}`, n * .16]]); laid(person, shape, m);
    }
  }
  const P = [[.105, 1.500], [.098, 1.525], [.090, 1.55], [.088, 1.575], [.093, 1.600], [.0965, 1.603], [.0955, 1.597]].map(([r, y]) => new Vector2(r, y)), gorget = new LatheGeometry(P, 48); gorget.scale(1.02, 1, 1.02); gorget.rotateX(.13); gorget.translate(0, .012 + high, -.205); gorget.computeVertexNormals(); boned(gorget, bones, () => [["spine01", 1]]); laid(person, gorget, metal("lame"));
};
/** A cloak or a mantle from the shoulders down his back. `around`: how far it comes round him, in degrees to each side; `low`: how far down; `open`: how much it leans off him. */
const cloak = (person, { around = 116, low = .24, wide = 1, colour = "#3a1410", folds = 9, seed = 3, burnt = 1, trim = null, over = 0, neck = 0 }) => {
  const { bones } = person.figure.data.meta, [shoulder, , ] = joint(person, "upperarm01.L"), up = joint(person, "neck01")[1] - .004 + over * .45, broad = Math.abs(shoulder) + .074 + over, go = dice(seed), waves = [0, 1, 2, 3].map(() => [go() * 6.28, .7 + go() * .8]), ACROSS = 150, DOWN = 80, P = [], U = [], T = [];
  for (let j = 0; j <= DOWN; j += 1) for (let i = 0; i <= ACROSS; i += 1) {
    const u = (i / ACROSS) * 2 - 1, v = j / DOWN, a = Math.PI + u * around * D * (1 - .42 * soft(v / .8)), at = soft(v / .13), lie = soft(v / .95), fold = (Math.sin(u * folds * 2.1 + waves[0][0]) * .55 + Math.sin(u * folds * 3.7 + waves[1][0]) * .30 + Math.sin(u * folds * 1.1 + waves[2][0]) * .45) * mix(.004, .050, lie), x = mix(mix(.088 + neck, broad, at), .39 * wide, lie), z = mix(mix(.092 + neck, .186 + over * .8, at), .30 * wide, lie);
    const y = mix(up - .034 * at * (1 - .25 * Math.abs(Math.cos(a))) - .004, low + .05 * Math.sin(u * 3 + 1), Math.max(0, (v - .10) / .90) ** 1.02), back = mix(-.012, -.030, at) - .10 * lie * lie;
    P.push(Math.sin(a) * (x + fold), y, Math.cos(a) * (z + fold) + back); U.push(u, v); if (i < ACROSS && j < DOWN) { const c = j * (ACROSS + 1) + i; T.push(c, c + ACROSS + 1, c + 1, c + 1, c + ACROSS + 1, c + ACROSS + 2); }
  }
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(P), 3)); g.setAttribute("uv", new BufferAttribute(new Float32Array(U), 2)); g.setIndex(T); g.computeVertexNormals(); boned(g, bones, (x, y) => { const k = Math.min(1, Math.max(0, (1.25 - y) / .5)) * .45; return [["spine01", 1 - k], ["root", k]]; });
  const c = new Color(colour), t = new Color(trim ?? colour); return laid(person, g, stuff(`cloak${burnt}${trim ?? ""}`, { color: "#ffffff", roughness: .92, metalness: 0 }, { uniforms: { dyed: { value: new Vector3(c.r, c.g, c.b) }, trimmed: { value: new Vector3(t.r, t.g, t.b) } }, head: `uniform vec3 dyed,trimmed;varying vec2 vOver;`, body: `float down=1.-smoothstep(${low.toFixed(2)},1.5,r.y),weave=.5+.5*sin(r.y*2100.)*sin((r.x+r.z)*2100.),old=grain_(r*13.);diffuseColor.rgb=dyed*(.70+.5*old)*(.9+.2*weave);
${burnt ? `float tear=grain_(vec3(r.x*19.,r.y*5.,r.z*19.))*.20+grain_(r*46.)*.055,edge=r.y-${(low + .04).toFixed(3)}-tear;float hole=grain_(r*8.5+4.)-.80+.12*down;if(edge<0.||hole>.0)discard;float near=min(edge,-hole*.22);diffuseColor.rgb*=smoothstep(.0,.13,near)*.95+.05;totalEmissiveRadiance+=vec3(1.,.28,.04)*(smoothstep(.010,.0,near)*3.2+smoothstep(.045,.0,near)*.22*grain_(r*60.));` : `float in_=min((1.-abs(vOver.x))*.55,(1.-vOver.y)*1.2),band=max(smoothstep(.030,.026,in_),smoothstep(.004,.002,abs(in_-.040)));diffuseColor.rgb=mix(diffuseColor.rgb,trimmed*(.7+.5*weave),band);roughnessFactor=mix(roughnessFactor,.42,band);metalnessFactor=band*.8;`}` }));
};
/** Bound in gold wherever his coat ends: at every edge of it, a band and a thread beside it. */
const gilded = (person) => {
  const { mat } = person.worn.over, meshes = []; person.root.traverse((one) => { if (one.isMesh && [one.material].flat().includes(mat)) meshes.push(one); }); const was = mat.onBeforeCompile, key = mat.customProgramCacheKey?.() ?? "";
  for (const { geometry: g } of meshes) {
    const { position: p } = g.attributes, I = g.index.array, same = new Map(), one = Int32Array.from({ length: p.count }, (_, i) => { const k = [p.getX(i), p.getY(i), p.getZ(i)].map((v) => Math.round(v * 2e4)).join(); if (!same.has(k)) same.set(k, i); return same.get(k); }), many = new Map(); for (let t = 0; t < I.length; t += 3) for (let k = 0; k < 3; k += 1) { const a = one[I[t + k]], b = one[I[t + (k + 1) % 3]]; if (a !== b) { const e = a < b ? a * p.count + b : b * p.count + a; many.set(e, (many.get(e) || 0) + 1); } }
    // (How far each point is from an edge that only one triangle has, along the cloth.)
    const far = new Float32Array(p.count).fill(9), next = new Map(), long = (a, b) => Math.hypot(p.getX(a) - p.getX(b), p.getY(a) - p.getY(b), p.getZ(a) - p.getZ(b)); let round = []; for (const [e, n] of many) { const b = e % p.count, a = (e - b) / p.count; for (const [u, v] of [[a, b], [b, a]]) { if (!next.has(u)) next.set(u, []); next.get(u).push(v); } if (n === 1) { far[a] = far[b] = 0; round.push(a, b); } }
    while (round.length) { const then = []; for (const a of round) for (const b of next.get(a)) { const d = far[a] + long(a, b); if (d < far[b] - 1e-5 && d < .09) { far[b] = d; then.push(b); } } round = then; } /* (His buttons too.) */ for (let i = 0; i < p.count; i += 1) far[i] = g.attributes.part?.getX(i) > 0 ? 0 : far[one[i]]; g.setAttribute("rim", new BufferAttribute(far, 1));
  }
  mat.onBeforeCompile = function (s, r) { was?.call(this, s, r); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float rim;varying float vRim;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvRim=rim;"); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vRim;").replace("#include <lights_physical_fragment>", "{float px=max(fwidth(vRim)*.7,.0002),band=max(smoothstep(.014+px,.014-px,vRim),smoothstep(.0016+px,.0016-px,abs(vRim-.021)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.50,.16),band);roughnessFactor=mix(roughnessFactor,.30,band);metalnessFactor=mix(metalnessFactor,.92,band);}\n#include <lights_physical_fragment>"); }; mat.customProgramCacheKey = () => `${key}-gilded`; mat.needsUpdate = true;
};
/** A clasp at each shoulder and the chain between them. */
const clasps = (person) => {
  const { bones } = person.figure.data.meta, gold = () => stuff("gold", { color: "#d9a441", roughness: .26, metalness: 1 }, {}), put = (g) => laid(person, boned(g, bones, () => [["spine01", 1]]), gold());
  const y = joint(person, "neck01")[1] - .098, z = front(person, .098, y) + .046; for (const s of [-1, 1]) { put(new SphereGeometry(.024, 24, 16).scale(1, 1, .45).translate(s * .104, y, z + .006)); put(new CylinderGeometry(.031, .031, .005, 28).rotateX(Math.PI / 2).translate(s * .104, y, z)); }
  for (let n = 0; n <= 28; n += 1) { const u = n / 14 - 1, low = y - .006 - .062 * (1 - u * u); put(new SphereGeometry(.0052, 10, 8).translate(u * .096, low, front(person, u * .096, low) + .042)); }
};
/** A stiff standing collar, open in front, with a thread of light along its edge. */
const standing = (person) => {
  const { bones } = person.figure.data.meta, P = [], T = [], ACROSS = 60, UP = 8; for (let j = 0; j <= UP; j += 1) for (let i = 0; i <= ACROSS; i += 1) { const u = (i / ACROSS) * 2 - 1, v = j / UP, a = Math.PI + u * 150 * D, r = mix(.074, .082, v), high = .058 * (1 - .25 * u * u * u * u); P.push(Math.sin(a) * r * 1.04, joint(person, "neck01")[1] - .044 + v * high - .030 * Math.cos(a), Math.cos(a) * r * 1.0 + .004 - .010 * v); if (i < ACROSS && j < UP) { const c = j * (ACROSS + 1) + i; T.push(c, c + 1, c + ACROSS + 1, c + 1, c + ACROSS + 2, c + ACROSS + 1); } }
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(P), 3)); g.setIndex(T); g.computeVertexNormals(); laid(person, boned(g, bones, () => [["spine01", .6], ["neck01", .4]]), stuff("collar", { color: "#0c0f15", roughness: .55 }, { body: "diffuseColor.rgb*=.8+.4*grain_(r*400.);" }));
};

/** The ways it could go, a tree of thin light over his palm; one of them is gold. */
const waysOn = (solid) => {
  const all = new Group(), go = dice(11), up = new Vector3(0, 1, 0), glow = (c, k) => ({ mat: MADE.GLOW, glow: c.map((v) => v * k) }), rod = (a, b, r, how) => { const d = b.clone().sub(a), one = new Mesh(solidOf(new CylinderGeometry(r * .8, r, d.length(), 5).applyQuaternion(new Quaternion().setFromUnitVectors(up, d.clone().normalize())).translate(...a.clone().add(b).multiplyScalar(.5).toArray()), how), solid); all.add(one); }, dot = (p, r, how) => all.add(new Mesh(solidOf(new SphereGeometry(r, 10, 8).translate(...p.toArray()), how), solid));
  const grows = (at, way, long, deep, gold) => { const end = at.clone().addScaledVector(way, long), hue = gold ? glow(GOLDEN, 26) : glow(AZURE, 7 + deep * 2); rod(at, end, gold ? .0019 : .0010, hue); dot(end, gold ? .0036 : .0026, hue); if (!deep) { if (gold) dot(end, .0085, glow(GOLDEN, 42)); return; } const many = 2 + (go() < .55 ? 1 : 0), one = gold ? Math.floor(go() * many) : -1; for (let n = 0; n < many; n += 1) { const a = (n / many) * 6.28 + go() * 1.6, off = .42 + go() * .32; grows(end, way.clone().add(new Vector3(Math.cos(a) * off, .12, Math.sin(a) * off)).normalize(), long * (.68 + .22 * go()), deep - 1, n === one); } };
  grows(new Vector3(0, .02, 0), up.clone(), .075, 4, true); return oneOf(all, solid);
};

// --- How they stand, and the one thing each does while he speaks. (`says`: 0 to 1, how far he is in it; `lives`: his own seconds.)
const stands = (x, [l, r], down, lean) => { LEG.forEach((i, k) => { const at = k ? r : l; x[i + FX] += (k ? -1 : 1) * at[0]; x[i + FZ] += at[1]; }); x[HY] -= down; x[LEAN] += lean * D; };
const HOW = {
  /* He has a foot forward and his palm before your chest: no further. */
  warlord(x, { row, lives = 0 }) { const s = soft(row.says ?? 0), b = Math.sin(lives * 1.7) * .012; stands(x, [[.05, .24], [.05, -.20]], .045, 7 + 3 * s); x[CT] += -16 * D; x[NT] = 14 * D; x[NN] = 1 * D; x[NK] = -2 * D; const r = row.rests ?? 0; hand(x, 0, [mix(.14, .12, r), mix(-.02 + b, -.72, r), mix(.72 + .10 * s, .12, r)], { elbow: 16, bend: mix(-30, 4, r), palm: mix(88, 0, r), shape: r > .5 ? "relaxed" : "open" }); hand(x, 1, [.30, -.62, -.04], { elbow: 34, bend: 12, palm: 10, shape: "fist" }); },
  /* Upright; the ways turn over his palm, and he looks up from them at you. */
  architect(x, { row, lives = 0 }) { const s = soft(row.says ?? 0), b = Math.sin(lives * 1.1) * .010; stands(x, [[.0, .05], [.02, -.04]], 0, 0); x[NT] = 4 * D; x[NN] = mix(15, 3, s) * D; hand(x, 0, [.06, mix(-.26, -.10, s) + b, .52 + .08 * s], { elbow: 14, bend: -4, palm: -82, shape: "open" }); hand(x, 1, [.16, -.79, .05], { elbow: 6, bend: 5, palm: 0, shape: "relaxed" }); },
  /* His hand is held out to you, the other is open at his side. */
  paragon(x, { row, lives = 0 }) { const s = soft(row.says ?? 0), b = Math.sin(lives * 1.3) * .012; stands(x, [[.02, -.05], [.02, .14]], .012, 4 + 2 * s); x[CL] += 3 * D; x[NT] = -5 * D; x[NN] = -2 * D; x[NK] = 7 * D; hand(x, 1, [.04, -.16 + b, .74 + .10 * s], { elbow: 18, bend: -6, palm: -74, shape: "open" }); hand(x, 0, [.17, -.68 + .10 * s, .12 + .06 * s], { elbow: 16, bend: -2, palm: -30, shape: "relaxed" }); },
  /* Himself. He only stands there. */
  self(x, { row, lives = 0 }) { const s = soft(row.says ?? 0); stands(x, [[0, .02], [0, -.02]], 0, 0); x[NN] = mix(6, 1, s) * D; x[NT] = Math.sin(lives * .5) * 1.5 * D; hand(x, 0, [.12, -.765, .06], { elbow: 4, bend: 6, palm: 0, shape: "relaxed" }); hand(x, 1, [.12 - .04 * s, -.765 + .22 * s, .05 + .32 * s], { elbow: 5 + 5 * s, bend: 2 - 8 * s, palm: 120 * s, shape: "relaxed" }); },
};

/** Sparks that lift off him: `many` of them, from where he is. (Three's clock doesn't stand still for them: `seconds`.) */
const sparksOf = (view, seconds, much, [a, b]) => {
  const go = dice(view.row.x * 977 + 5), found = [], p = new Vector3(), g = new InstancedBufferGeometry(); view.person.root.updateMatrixWorld(true); view.person.root.traverse((mesh) => { if (!mesh.isSkinnedMesh || !mesh.visible) return; const { count } = mesh.geometry.attributes.position; for (let n = 0; n < 34; n += 1) { mesh.getVertexPosition(Math.floor(go() * count), p); if (Number.isFinite(p.x) && p.y > .02 && p.y < view.group.position.y + 1.42) found.push(p.clone()); } }); if (!found.length) return null;
  const aside = (v) => (Math.abs(v) < .17 ? Math.sign(v || 1) * (.17 + Math.abs(v)) : v); /* (none before his face) */ const MANY = 260, at = new Float32Array(MANY * 4), hue = new Float32Array(MANY * 3), { x, z } = view.group.position; for (let n = 0; n < MANY; n += 1) { const q = found[Math.floor(go() * found.length)], low = go() < .55; at.set([aside(q.x - x) + (go() - .5) * .08, low ? view.group.position.y + go() * .55 : q.y, q.z - z + (go() - .5) * .08, go()], n * 4); hue.set(go() < .6 ? a : b, n * 3); }
  g.setAttribute("position", new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute("at", new InstancedBufferAttribute(at, 4)); g.setAttribute("hue", new InstancedBufferAttribute(hue, 3)); g.instanceCount = MANY;
  const mesh = new Mesh(g, new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false, uniforms: { seconds, much }, vertexShader: "attribute vec4 at;attribute vec3 hue;uniform float seconds,much;varying vec2 vOn;varying vec3 vHue;void main(){float t=fract(at.w+seconds*(.10+.12*fract(at.w*7.3))),k=at.w*43.;vec3 p=at.xyz+vec3(sin(k+t*5.)*.10*t,t*(.35+.75*fract(k)),cos(k*1.3+t*4.)*.10*t);vec4 c=modelViewMatrix*vec4(p,1.);float s=(.0022+.0040*pow(fract(k*3.7),3.))*(1.-t*.6);s=max(s,.0009*-c.z);vOn=position.xy;vHue=hue*much*smoothstep(0.,.12,t)*smoothstep(1.,.45,t);c.xy+=position.xy*s*4.*vec2(.8,1.25);gl_Position=projectionMatrix*c;}", fragmentShader: "varying vec2 vOn;varying vec3 vHue;void main(){float d=length(vOn)*4.;vec3 c=vHue*(exp(-d*d*1.4)*7.+exp(-d*1.7)*1.1);gl_FragColor=vec4(c/(1.+.12*max(c.r,max(c.g,c.b))),1.);}" })); mesh.frustumCulled = false; mesh.renderOrder = 8; view.group.add(mesh); return mesh;
};

const WHO = {
  warlord: { years: 47, light: [GOLDEN, AZURE], arc: .9, high: 1.50, shape: { height: 193, muscle: 1, shoulders: .8, chest: .7, arms: .6, neck: .6, waist: .15 }, hair: "buzz", hairColour: "grey", beard: .46, scar: true, wear: { top: "turtleneck", over: "none", bottom: "trousers", shoes: "boots", under: "trunks", belt: "leather" }, colours: { belt: "black", top: "black", bottom: "black", shoes: "black" }, face: { browDown: .55, frown: .35, narrow: .25 }, dress(person) { plates(person); shoulders(person); cloak(person, { colour: "#8a2414", low: .14, around: 146, wide: 1.75, over: .046, neck: .014 }); } },
  architect: { years: 54, light: [AZURE, GOLDEN], arc: .3, high: 1.42, shape: { height: 183, muscle: .1 }, hair: "slicked", hairColour: "grey", wear: { top: "turtleneck", over: "coat", bottom: "trousers", shoes: "smart", under: "trunks" }, colours: { top: "black", over: "navy", bottom: "black", shoes: "black" }, face: { narrow: .30, browL: .25, press: .15 }, dress(person) { standing(person); } },
  paragon: { years: 38, light: [PALE, AZURE], arc: .22, high: 1.42, eyes: .12, shape: { height: 184, muscle: .3 }, hair: "swept", hairColour: "darkblonde", beard: .22, wear: { top: "turtleneck", over: "coat", bottom: "trousers", shoes: "boots", under: "trunks" }, colours: { top: "white", over: "cream", bottom: "cream", shoes: "camel" }, face: { smile: .48, cheek: .45, browIn: 1, browUp: .35, blinkL: .10, blinkR: .10 }, dress(person) { gilded(person); cloak(person, { colour: "#d8cdb4", low: .12, around: 156, wide: 1.25, over: .034, neck: .022, folds: 8, seed: 8, burnt: 0, trim: "#c8963a" }); clasps(person); } },
};
/** Rows for folk.js: the three round (x, z), who looks to +z at them, and he himself between them. `me`: his own row. */
export const selvesOf = (me, { x, z }) => {
  const far = { architect: [-1.10, -1.50], warlord: [0, -1.50], paragon: [1.10, -1.50] }, row = (kind, dx, dz, more) => ({ ...me, kind, other: null, reach: null, x: x + dx, z: z + dz, turn: Math.atan2(-dx, -dz), arms: [], head: null, luck: .3, ownHand: false, wet: 0, ...more, shape: { ...more.shape, age: more.years }, acts: HOW[kind], shines: { value: 1 }, veins: more.veins ?? { value: 1 }, clock: { value: 7 }, seed: dx * 7 + (more.plain ? 9 : 3) });
  return [...["warlord", "architect", "paragon"].map((kind) => row(kind, ...far[kind], WHO[kind])), row("self", 0, -1.18, { light: [GOLDEN, AZURE], arc: 0, plain: true, years: me.age, face: { browIn: .8, browUp: .2, smile: .14, blinkL: .2, blinkR: .2 }, veins: { value: 0 }, colours: { ...me.colours } })];
};
/** What they are besides themselves: `view.sparks`, and the Architect's tree on his hand. After they stand as they should. */
export const lightsOff = ({ folk, held, solid }) => {
  for (const view of folk.people) { const { row } = view; if (!row.kind) continue; if (!row.plain) view.sparks = sparksOf(view, row.clock, row.shines, row.light);
    if (row.kind === "architect") { const tree = waysOn(solid), a = folk.where(view, "finger3-1.L"), b = folk.where(view, "wrist.L"); tree.scale.setScalar(1.6); tree.position.set((a[0] + b[0]) / 2, a[1] + .035, (a[2] + b[2]) / 2); held.add(tree); tree.userData.stays = true; view.tree = tree; folk.carries(view, "wrist.L", tree); } }
};
