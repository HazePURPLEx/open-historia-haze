/*! Open Historia — made worlds, crowds: how hundreds of people are drawn at once © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Everybody of one look who is seen from about as far is one piece for the graphics card, in four finenesses that pass into each other dot by dot. What their bones do is read from a picture
// (pack.js), two moments of it at once, so that one clip passes into another. Their shadows are thrown flat on what they stand on, once however many lie over each other, and not where it is dark already.
import { BufferAttribute, BufferGeometry, CustomBlending, DstColorFactor, Frustum, InstancedBufferGeometry, InstancedInterleavedBuffer, InterleavedBufferAttribute, KeepStencilOp, Matrix4, Mesh, MeshLambertMaterial, NotEqualStencilFunc, PlaneGeometry, Quaternion, ReplaceStencilOp, ShadowMaterial, Sphere, Vector3, ZeroFactor } from "three";
import { fitted } from "../look.js";

export const ROW = 12;
// How far off each fineness ends, in metres, for somebody of a man's height on a screen of 1,080 lines; beyond the last there is nobody.
export const FAR = [13, 32, 85, 420], SHADE = 75, BLEND = 0.3;
const HEAD = `attribute vec4 aAt,aHow,aRows,bone,much;attribute float heady;uniform sampler2D moves;uniform vec2 movesIn;uniform vec3 neck;uniform float chest;
vec4 bone_(float n,float r,float y){return textureLod(moves,vec2((n*3.+r+.5)*movesIn.x,(y+.5)*movesIn.y),0.);}
void line_(float n,out vec4 X,out vec4 Y,out vec4 Z){X=bone_(n,0.,aRows.x);Y=bone_(n,1.,aRows.x);Z=bone_(n,2.,aRows.x);if(aRows.z>.004){X=mix(X,bone_(n,0.,aRows.y),aRows.z);Y=mix(Y,bone_(n,1.,aRows.y),aRows.z);Z=mix(Z,bone_(n,2.,aRows.y),aRows.z);}}
void posed_(inout vec3 p,inout vec3 w){vec4 X,Y,Z,a,b,c;line_(bone.x,a,b,c);X=a*much.x;Y=b*much.x;Z=c*much.x;
#if BONES > 1
if(much.y>.01){line_(bone.y,a,b,c);X+=a*much.y;Y+=b*much.y;Z+=c*much.y;}if(much.z>.01){line_(bone.z,a,b,c);X+=a*much.z;Y+=b*much.z;Z+=c*much.z;}if(much.w>.01){line_(bone.w,a,b,c);X+=a*much.w;Y+=b*much.w;Z+=c*much.w;}
#else
float all_=1./much.x;X*=all_;Y*=all_;Z*=all_;
#endif
vec4 q=vec4(p,1.);p=vec3(dot(X,q),dot(Y,q),dot(Z,q));w=vec3(dot(X.xyz,w),dot(Y.xyz,w),dot(Z.xyz,w));
#if BONES > 1
float k_=heady/32767.;if(k_>.01&&abs(aHow.y)>.01){line_(chest,a,b,c);vec4 n_=vec4(neck,1.);vec2 m_=vec2(dot(a,n_),dot(c,n_));float t_=aHow.y*k_,s_=sin(t_),o_=cos(t_);p.xz=m_+vec2(o_*(p.x-m_.x)+s_*(p.z-m_.y),-s_*(p.x-m_.x)+o_*(p.z-m_.y));w.xz=vec2(o_*w.x+s_*w.z,-s_*w.x+o_*w.z);}
#endif
float s=-sin(aHow.x),o=-cos(aHow.x);p=vec3(o*p.x-s*p.z,p.y,s*p.x+o*p.z)*aAt.w;w=vec3(o*w.x-s*w.z,w.y,s*w.x+o*w.z);}`;
const DOTS = "float dot_(){return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));}";
const base = (s, uniforms) => { Object.assign(s.uniforms, uniforms); s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\n${HEAD}\nattribute vec4 dyed;attribute vec2 onto;varying vec2 vOnto;varying vec3 vDyed;varying float vFade;`); };
/** What comes from the sky comes from above and from where the Sun stands, as on the game's own people (arms/people.js). */
const SIDED = "{vec3 side_=normalize((viewMatrix*vec4(normalize(skySide*vec3(1.,.35,1.)+vec3(0.,.75,0.)),0.)).xyz);float k_=dot(normal,side_)*.5+.5;k_=mix(.62,1.95,k_*k_*(3.-2.*k_));reflectedLight.indirectDiffuse*=k_;reflectedLight.indirectDiffuse+=.8*diffuseColor.rgb*vec3(1.,.95,.87)*(.10+.12*max(0.,dot(normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz)*.7+normal.z*.5));}";
const skinOf = (all, look, bones) => {
  const m = new MeshLambertMaterial(), { moves } = look, own = { moves: { value: moves.picture }, movesIn: { value: [1 / moves.wide, 1 / moves.many] }, neck: { value: moves.neck }, chest: { value: moves.chest }, sheet: { value: look.sheet }, skySide: all.toSun }; m.defines = { BONES: bones };
  m.onBeforeCompile = (s) => {
    base(s, own); s.vertexShader = s.vertexShader.replace("#include <beginnormal_vertex>", "vec3 at_=position.xyz/8192.,objectNormal=normal;posed_(at_,objectNormal);").replace("#include <begin_vertex>", "vec3 transformed=at_+aAt.xyz;vOnto=onto;vDyed=dyed.rgb*dyed.rgb;vFade=aHow.w;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nuniform sampler2D sheet;uniform vec3 skySide;varying vec2 vOnto;varying vec3 vDyed;varying float vFade;${DOTS}`)
      .replace("#include <map_fragment>", "if(vFade<1.){float d_=dot_();if(vFade>0.?d_>vFade:d_<=-vFade)discard;}diffuseColor.rgb=vOnto.x>.999?vDyed:texture2D(sheet,vOnto*1.0000153).rgb;").replace("#include <lights_fragment_end>", `#include <lights_fragment_end>\n${SIDED}`);
  };
  m.customProgramCacheKey = () => `crowd-${bones}`; fitted(m, all); return m;
};
const shadeOf = (all, look) => {
  const m = new ShadowMaterial({ transparent: true, depthWrite: false, side: 2, polygonOffset: true, polygonOffsetFactor: -1.5, polygonOffsetUnits: -6 }), { moves } = look; Object.assign(m, { toneMapped: false, defines: { BONES: 1 }, blending: CustomBlending, blendSrc: DstColorFactor, blendDst: ZeroFactor, stencilWrite: true, stencilRef: 1, stencilFunc: NotEqualStencilFunc, stencilFail: KeepStencilOp, stencilZFail: KeepStencilOp, stencilZPass: ReplaceStencilOp });
  m.onBeforeCompile = (s) => {
    base(s, { moves: { value: moves.picture }, movesIn: { value: [1 / moves.wide, 1 / moves.many] }, neck: { value: moves.neck }, chest: { value: moves.chest }, sunAt: all.toSun, eyeAt: all.eye });
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform vec3 sunAt,eyeAt;varying float vThere;").replace("#include <beginnormal_vertex>", "vec3 at_=position.xyz/8192.,objectNormal=normal;posed_(at_,objectNormal);objectNormal=vec3(0.,1.,0.);").replace("#include <begin_vertex>", `vec3 transformed=at_+aAt.xyz;{vec3 s_=sunAt/max(.2,sunAt.y);transformed-=s_*max(0.,transformed.y-aAt.y);transformed.y=aAt.y+.015;float d_=distance(transformed,eyeAt);transformed+=normalize(eyeAt-transformed)*min(.15,d_*.004);vThere=1.-smoothstep(${SHADE * 0.6}.,${SHADE}.,d_);}`);
    s.fragmentShader = s.fragmentShader.replace("uniform vec3 color;", "uniform vec3 color;varying float vThere;").replace(/gl_FragColor = [^;]*;/, "float lit_=getShadowMask()*vThere;if(lit_<.03)discard;gl_FragColor=vec4(mix(vec3(1.),vec3(.45,.47,.55),lit_),1.);").replace("#include <colorspace_fragment>", "").replace("#include <tonemapping_fragment>", "");
  };
  m.customProgramCacheKey = () => "crowd-shade"; return m;
};

// What people carry hangs on the bone of a hand. How it lies there comes from the movement it is held in: a case between both hands, a pane of light on the left one.
const HELD = { carries: "case", holds: "case", reads: "pane", pane: "pane", sitsPane: "pane" };
const sqrt = (hex) => [1, 3, 5].map((n) => Math.round(255 * (parseInt(hex.slice(n, n + 2), 16) / 255) ** 1.1));
const heldOn = (moves, what) => {
  const clip = moves.clips[what === "case" ? "holds" : "pane"], side = what === "case" ? 1 : 0, handAt = (k) => { const o = (clip.from * moves.bones + moves.hands[k]) * 7, t = moves.turns, m = new Matrix4().compose(new Vector3(t[o + 4], t[o + 5], t[o + 6]).divideScalar(4096), new Quaternion(t[o], t[o + 1], t[o + 2], t[o + 3]).normalize(), new Vector3(1, 1, 1)); return { m, at: new Vector3(moves.wrist[0] * (k ? 1 : -1), moves.wrist[1], moves.wrist[2]).applyMatrix4(m) }; }, [l, r] = [handAt(0), handAt(1)], mid = l.at.clone().add(r.at).multiplyScalar(0.5), back = (side ? r : l).m.clone().invert(), at = [], nor = [], dye = [], order = [];
  const box = (c, [w, h, d], hex, lean = 0) => { const s = Math.sin(lean), o = Math.cos(lean); for (const [ax, u, v] of [[0, 1, 2], [1, 2, 0], [2, 0, 1]]) for (const way of [-1, 1]) { const first = at.length / 3, half = [w / 2, h / 2, d / 2]; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const p = [0, 0, 0], n = [0, 0, 0]; p[ax] = way * half[ax]; p[u] = a * half[u]; p[v] = b * half[v]; n[ax] = way; const q = new Vector3(p[0], o * p[1] - s * p[2], s * p[1] + o * p[2]).add(c).applyMatrix4(back), e = new Vector3(n[0], o * n[1] - s * n[2], s * n[1] + o * n[2]).transformDirection(back); at.push(...q.toArray()); nor.push(...e.toArray()); dye.push(...sqrt(hex), 255); } if (way > 0) order.push(first, first + 1, first + 2, first, first + 2, first + 3); else order.push(first, first + 2, first + 1, first, first + 3, first + 2); } };
  if (what === "case") { const wide = Math.abs(r.at.x - l.at.x) - 0.05, c = mid.clone().add(new Vector3(0, 0.05, 0.10)); box(c, [wide, 0.21, 0.27], "#e9ecea"); box(c.clone().add(new Vector3(0, 0.03, 0)), [wide + 0.012, 0.022, 0.282], "#b07b3e"); box(c.clone().add(new Vector3(0, 0.112, 0)), [wide * 0.86, 0.014, 0.22], "#2b6f86"); } else { const c = l.at.clone().add(new Vector3(l.at.x < 0 ? 0.09 : -0.09, 0.06, 0.09)); box(c, [0.27, 0.012, 0.19], "#2a4450", 0.55); box(c.clone().add(new Vector3(0, 0.008, -0.003)), [0.245, 0.006, 0.165], "#a8f1ff", 0.55); }
  const many = at.length / 3, g = new BufferGeometry(), set = (key, list, Kind, size, normal) => g.setAttribute(key, new BufferAttribute(new Kind(list), size, normal)); set("position", at.map((v) => Math.round(v * 8192)), Int16Array, 3); set("heady", new Array(many).fill(0), Int16Array, 1); set("normal", nor.map((v) => Math.round(v * 127)), Int8Array, 3, true); set("onto", new Array(many * 2).fill(65535), Uint16Array, 2, true); set("dyed", dye, Uint8Array, 4, true); set("bone", Array.from({ length: many }, () => [moves.hands[side], 0, 0, 0]).flat(), Uint8Array, 4); set("much", Array.from({ length: many }, () => [255, 0, 0, 0]).flat(), Uint8Array, 4, true); g.setIndex(order); return g;
};

/** `made`: made/scene.js's world (its renderer with a stencil, for the shadows); `pack`: pack.js's; `most`: how many people at most. */
export const createFigures = ({ made, pack, most }) => {
  const { scene, camera, all } = made, held = [], group = [];
  const many = (g, room, material, { order = 0, takes = true } = {}) => { const own = new InstancedBufferGeometry(); for (const [key, value] of Object.entries(g.attributes)) own.setAttribute(key, value); own.setIndex(g.index); const it = { own, room: 0, n: 0, list: null, buffer: null, mesh: new Mesh(own, material) }; grow(it, room); Object.assign(it.mesh, { frustumCulled: false, matrixAutoUpdate: false, receiveShadow: takes, renderOrder: order, visible: false }); scene.add(it.mesh); group.push(it.mesh); held.push(own); return it; };
  const grow = (it, room) => { const list = new Float32Array(room * ROW); if (it.list) list.set(it.list); const buffer = new InstancedInterleavedBuffer(list, ROW); buffer.setUsage(35048); ["aAt", "aHow", "aRows"].forEach((key, n) => it.own.setAttribute(key, new InterleavedBufferAttribute(buffer, 4, n * 4))); Object.assign(it, { list, buffer, room }); it.own.instanceCount = 0; };
  const sets = pack.looks.map((look) => { const near = skinOf(all, look, 4), far = skinOf(all, look, 1), shade = shadeOf(all, look); held.push(near, far, shade); return { look, nets: look.levels.map((g, n) => many(g, 8, n < 3 ? near : far)), shades: [many(look.levels[1], 8, shade, { order: 2 }), many(look.levels[2], 8, shade, { order: 2 })] }; });
  const carried = {}; for (const moves of Object.values(pack.moves)) if (moves.hands) { const material = skinOf(all, { moves, sheet: pack.looks[0].sheet }, 1); held.push(material); for (const what of ["case", "pane"]) { const g = heldOn(moves, what); held.push(g); carried[moves.name + what] = many(g, 8, material); } } const holds = Object.values(carried);
  // The dim place under whoever stands there, where the sky's own light doesn't come.
  const flat = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), dim = new ShadowMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 }); dim.toneMapped = false; dim.onBeforeCompile = (s) => { Object.assign(s.uniforms, { eyeAt: all.eye }); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 aAt,aHow;uniform vec3 eyeAt;varying vec2 vOn;varying float vThere;").replace("#include <begin_vertex>", "vOn=uv*2.-1.;vec3 transformed=position*.95+aAt.xyz+vec3(0.,.012,0.);vThere=1.-smoothstep(30.,55.,distance(transformed,eyeAt));transformed+=normalize(eyeAt-transformed)*.02;"); s.fragmentShader = s.fragmentShader.replace("uniform vec3 color;", "uniform vec3 color;varying vec2 vOn;varying float vThere;").replace(/gl_FragColor = [^;]*;/, "float r_=1.-length(vOn);if(r_<0.)discard;gl_FragColor=vec4(.03,.035,.05,.52*pow(r_,1.5)*vThere);").replace("#include <colorspace_fragment>", "").replace("#include <tonemapping_fragment>", ""); }; dim.customProgramCacheKey = () => "crowd-dim"; held.push(flat, dim);
  const feet = many(flat, 64, dim, { order: 1, takes: false });
  const seen = new Frustum(), both = new Matrix4(), ball = new Sphere(), put = (to, one, f) => { if (to.n >= to.room) grow(to, Math.min(most + 8, to.room * 2)); const o = to.n * ROW, { list } = to; list[o] = one.x; list[o + 1] = one.y; list[o + 2] = one.z; list[o + 3] = one.tall; list[o + 4] = one.turn; list[o + 5] = -one.look; list[o + 6] = 0; list[o + 7] = f; list[o + 8] = one.rowA; list[o + 9] = one.rowB; list[o + 10] = one.mix; list[o + 11] = 0; to.n += 1; };
  let drawn = [0, 0, 0, 0], triangles = 0;
  return {
    sets, get drawn() { return drawn; }, get triangles() { return triangles; },
    /** `list`: whoever is there: { which: number of the look, x, y, z, tall, turn, look, rowA, rowB, mix, own: how much (0 to 1) a body of the game's own stands in for them }; `fine`: 1, more where the computer has room. */
    show(list, dt, fine = 1) {
      camera.updateMatrixWorld(); seen.setFromProjectionMatrix(both.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); const eye = camera.position; for (const set of sets) for (const to of [...set.nets, ...set.shades]) to.n = 0; for (const to of holds) to.n = 0; feet.n = 0; drawn = [0, 0, 0, 0]; triangles = 0;
      for (const one of list) {
        if (one.away) { one.net = -1; continue; } const d = Math.hypot(one.x - eye.x, one.y + 1 - eye.y, one.z - eye.z); one.off = d; if (d > FAR[3] * fine) { one.net = -1; continue; }
        // (Each fineness is held a little longer than it was taken, so that nobody goes to and fro between two.)
        let net = 0; while (net < 3 && d > FAR[net] * fine * (one.net > net ? 0.94 : 1.04)) net += 1; if (one.net === undefined || one.net < 0) { one.net = one.was = net; one.part = 1; } else if (net !== one.net && one.part >= 1) { one.was = one.net; one.net = net; one.part = 0; } if (one.part < 1) one.part = Math.min(1, one.part + dt / BLEND);
        ball.center.set(one.x, one.y + 1, one.z); ball.radius = 1.3; const set = sets[one.which], there = seen.intersectsSphere(ball); if (d < SHADE) { ball.radius = 4.2; if (there || seen.intersectsSphere(ball)) put(set.shades[d < 16 ? 0 : 1], one, 1); } if (!there) continue; if (d < 55) put(feet, one, 1);
        if (d < 45 && HELD[one.name]) { const to = carried[set.look.moves.name + HELD[one.name]]; if (to) put(to, one, 1); } const own = one.own || 0; if (own >= 1) continue; drawn[one.net] += 1; if (own > 0) { put(set.nets[one.net], one, -own); continue; } if (one.part < 1) { put(set.nets[one.net], one, Math.max(0.001, one.part)); put(set.nets[one.was], one, -Math.max(0.001, one.part)); } else put(set.nets[one.net], one, 1);
      }
      for (const to of [feet, ...holds, ...sets.flatMap((set) => [...set.nets, ...set.shades])]) { to.own.instanceCount = to.n; to.mesh.visible = to.n > 0; if (to.n) { triangles += (to.n * to.own.index.count) / 3; to.buffer.clearUpdateRanges(); to.buffer.addUpdateRange(0, to.n * ROW); to.buffer.needsUpdate = true; } }
    },
    /** Shows the graphics card each kind of piece once, so that nothing stops later. */
    all(on) { for (const mesh of group) mesh.visible = on; }, dispose() { for (const mesh of group) mesh.removeFromParent(); for (const one of held) one.dispose(); },
  };
};
