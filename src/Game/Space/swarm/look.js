/*! Open Historia — a swarm: how hundreds of animals are drawn at once © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// All of one kind that are seen from about as far are one piece for the graphics card: near by the full animal, further off lighter ones (bring.js `fine`). Each is moved there, by the picture of
// its bones (bake.js). Their shadows are thrown on the ground the same way, on the land's own heights, each place darkened once however many lie over it.
import { BufferAttribute, BufferGeometry, CustomBlending, DataTexture, DstColorFactor, FloatType, Frustum, InstancedBufferGeometry, InstancedInterleavedBuffer, InterleavedBufferAttribute, KeepStencilOp, Matrix4, Mesh, MeshLambertMaterial, NearestFilter, NotEqualStencilFunc, Quaternion, RedFormat, ReplaceStencilOp, ShaderChunk, ShaderMaterial, Sphere, Vector3, ZeroFactor } from "three";
import { skyLook } from "../made/look.js";
import { bakeMoves, partsOf } from "./bake.js";
import { DEAD, KINDS, NONE } from "./swarm.js";

const ROW = 16, LIST = Object.values(KINDS), FULL = 0.24, HALF = 0.03, AWAY = 0.0022;
// How high the middle it turns about lies, and how far its back is from there, by look.
const TURNS = { beetle: [0.2, 0.17], reaper: [0.42, 0.2] };
// The air of this world, as its own sky has it (made/look.js), so that both stay the same.
const airOf = (all) => { const text = skyLook(all).fragmentShader, from = text.indexOf("uniform float seconds"), to = text.indexOf("vec3 hangs("); return text.slice(from, to); };
const PLACE = `attribute vec4 aAt,aTurn,aMove,aTone;vec3 turned_(vec3 v){return v+2.*cross(aTurn.xyz,cross(aTurn.xyz,v)+aTurn.w*v);}`;
const BONES = `attribute vec4 skinIndex,skinWeight;uniform sampler2D moves;uniform vec2 movesIn;vec4 bone_(float n,float r,float y){return textureLod(moves,vec2((n*3.+r+.5)*movesIn.x,(y+.5)*movesIn.y),0.);}
vec4 line_(float r,float y){return bone_(skinIndex.x,r,y)*skinWeight.x+bone_(skinIndex.y,r,y)*skinWeight.y+bone_(skinIndex.z,r,y)*skinWeight.z+bone_(skinIndex.w,r,y)*skinWeight.w;}
void posed_(out vec4 X_,out vec4 Y_,out vec4 Z_){float all_=1./max(.001,dot(skinWeight,vec4(1.)));X_=line_(0.,aMove.x);Y_=line_(1.,aMove.x);Z_=line_(2.,aMove.x);if(aMove.z>.004){X_=mix(X_,line_(0.,aMove.y),aMove.z);Y_=mix(Y_,line_(1.,aMove.y),aMove.z);Z_=mix(Z_,line_(2.,aMove.y),aMove.z);}X_*=all_;Y_*=all_;Z_*=all_;}`;
const SHADOWS = ShaderChunk.shadowmap_pars_fragment.replaceAll("interleavedGradientNoise( gl_FragCoord.xy ) * PI2", "0.7");
/** The skin of one look. `near`: with its bumps; `torn`: for a piece of it, which has no bones any more. */
const skinOf = (all, air, it, moves, { near = false, torn = false }) => {
  const m = new MeshLambertMaterial(); m.toneMapped = false;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, all, { moves: { value: moves.picture }, movesIn: { value: [1 / moves.wide, 1 / moves.many] }, own_: { value: it.map }, slopes: { value: it.slopes } });
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\n${PLACE}\n${torn ? "" : BONES}varying vec3 vAt;varying vec2 vOn;varying vec4 vTone;varying float vBurnt;`)
      .replace("#include <beginnormal_vertex>", torn ? "vec3 objectNormal=turned_(normal);" : "vec4 X_,Y_,Z_;posed_(X_,Y_,Z_);vec3 objectNormal=turned_(normalize(vec3(dot(X_.xyz,normal),dot(Y_.xyz,normal),dot(Z_.xyz,normal))));")
      .replace("#include <begin_vertex>", `${torn ? "vec3 p_=position;" : "vec4 q_=vec4(position,1.);vec3 p_=vec3(dot(X_,q_),dot(Y_,q_),dot(Z_,q_));"}vec3 transformed=turned_(p_*aAt.w)+aAt.xyz;vAt=transformed;vOn=uv;vTone=aTone;vBurnt=aMove.w;`);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\n${air}\nuniform sampler2D own_,slopes;varying vec3 vAt;varying vec2 vOn;varying vec4 vTone;varying float vBurnt;`).replace("#include <shadowmap_pars_fragment>", SHADOWS)
      .replace("#include <color_fragment>", `vec3 look_=texture2D(own_,vOn).rgb;${near ? "vec3 bump_=texture2D(slopes,vOn).rgb;" : ""}look_*=vTone.rgb;look_=mix(look_,vec3(.018,.015,.013),vBurnt*.86);diffuseColor.rgb=look_;`)
      .replace("#include <normal_fragment_maps>", near ? "{vec3 a_=dFdx(-vViewPosition),b_=dFdy(-vViewPosition);vec2 s_=dFdx(vOn),t_=dFdy(vOn);vec3 c1=cross(b_,normal),c2=cross(normal,a_),x_=c1*s_.x+c2*t_.x,y_=c1*s_.y+c2*t_.y;float big=max(dot(x_,x_),dot(y_,y_));if(big>0.)normal=normalize(normal+(x_*(bump_.r-.5)+y_*(bump_.g-.5))*inversesqrt(big)*1.7);}" : "")
      // (Its shell shines a little where the Sun falls on it, and the bright sand lights it from below.)
      .replace("#include <opaque_fragment>", `{vec3 N_=inverseTransformDirection(normal,viewMatrix),v_=normalize(vAt-eye),h_=normalize(toSun-v_);float lit_=clamp(dot(reflectedLight.directDiffuse,vec3(1.))/max(.001,dot(diffuseColor.rgb,vec3(1.))*max(.05,dot(N_,toSun))*1.2),0.,1.),g_=pow(max(dot(N_,h_),0.),${near ? "mix(70.,14.,bump_.b)" : "26."});outgoingLight+=sunlit*g_*lit_*${near ? "mix(.95,.16,bump_.b)" : ".4"}*(1.-vBurnt*.7);outgoingLight+=look_*vec3(.62,.42,.28)*(.12+.88*(.5-.5*N_.y))*.75;float rim_=pow(1.-max(0.,-dot(N_,v_)),3.);outgoingLight+=skyAt(reflect(v_,N_))*rim_*.16;
outgoingLight*=1.+vTone.a*.55;outgoingLight+=vTone.a*vec3(1.,.55,.22)*.07;outgoingLight+=vec3(2.6,.55,.06)*smoothstep(.55,.95,vBurnt)*pow(texture2D(grain,vOn*7.+seconds*.02).r,7.)*3.*max(0.,1.-vTone.a);}outgoingLight=shown(hazed(outgoingLight,vAt));\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `swarm-${near}-${torn}`; return m;
};
const shadeOf = (all, moves, field, high) => new ShaderMaterial({
  uniforms: { toSun: all.toSun, eye: all.eye, moves: { value: moves.picture }, movesIn: { value: [1 / moves.wide, 1 / moves.many] }, high: { value: high }, from: { value: [field.x0, field.z0] } }, transparent: true, depthWrite: false, side: 2, polygonOffset: true, polygonOffsetFactor: -1.5, polygonOffsetUnits: -6,
  blending: CustomBlending, blendSrc: DstColorFactor, blendDst: ZeroFactor, stencilWrite: true, stencilRef: 1, stencilFunc: NotEqualStencilFunc, stencilFail: KeepStencilOp, stencilZFail: KeepStencilOp, stencilZPass: ReplaceStencilOp,
  vertexShader: `${PLACE}${BONES}uniform vec3 toSun,eye;uniform highp sampler2D high;uniform vec2 from;varying float vMuch;float land(vec2 g){vec2 q=clamp(g-from,vec2(0.),vec2(${field.side - 2}.));ivec2 i=ivec2(q);vec2 f=q-vec2(i);return mix(mix(texelFetch(high,i,0).r,texelFetch(high,i+ivec2(1,0),0).r,f.x),mix(texelFetch(high,i+ivec2(0,1),0).r,texelFetch(high,i+ivec2(1,1),0).r,f.x),f.y);}
  void main(){vec4 X_,Y_,Z_;posed_(X_,Y_,Z_);vec4 q_=vec4(position,1.);vec3 p=turned_(vec3(dot(X_,q_),dot(Y_,q_),dot(Z_,q_))*aAt.w)+aAt.xyz,o=p;vec3 s=toSun/max(.2,toSun.y);p=o-s*max(0.,o.y-land(o.xz));p=o-s*max(0.,o.y-land(p.xz));p.y=land(p.xz)+.02;float d=distance(p,eye);p+=normalize(eye-p)*min(.12,d*.004);vMuch=(1.-smoothstep(70.,150.,d))*(1.-smoothstep(3.,14.,aAt.y-land(aAt.xz)));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader: "precision highp float;varying float vMuch;void main(){if(vMuch<.02)discard;gl_FragColor=vec4(mix(vec3(1.),vec3(.47,.44,.47),vMuch),1.);}",
});

/** The animal cut into its parts, each about its own middle: [{ g, at }]. */
const tornOf = (it) => {
  const { names, of } = partsOf(it.bones), g = it.fine[1], pos = g.attributes.position, index = g.index.array, bone = g.attributes.skinIndex, much = g.attributes.skinWeight, part = new Uint8Array(pos.count); for (let n = 0; n < pos.count; n += 1) { let best = 0; for (let k = 1; k < 4; k += 1) if (much.getComponent(n, k) > much.getComponent(n, best)) best = k; part[n] = of[bone.getComponent(n, best)]; }
  return names.map((name, id) => {
    const own = new Map(), order = []; for (let n = 0; n < index.length; n += 3) { const three = [index[n], index[n + 1], index[n + 2]]; if (three.filter((v) => part[v] === id).length < 2) continue; for (const v of three) { if (!own.has(v)) own.set(v, own.size); order.push(own.get(v)); } } if (order.length < 24) return null;
    const mid = new Vector3(), one = new Vector3(), p = new Float32Array(own.size * 3), n_ = new Float32Array(own.size * 3), u = new Float32Array(own.size * 2); for (const v of own.keys()) mid.add(one.fromBufferAttribute(pos, v)); mid.multiplyScalar(1 / own.size); for (const [v, to] of own) { one.fromBufferAttribute(pos, v).sub(mid).toArray(p, to * 3); one.fromBufferAttribute(g.attributes.normal, v).toArray(n_, to * 3); u[to * 2] = g.attributes.uv.getX(v); u[to * 2 + 1] = g.attributes.uv.getY(v); }
    const out = new BufferGeometry(); out.setAttribute("position", new BufferAttribute(p, 3)); out.setAttribute("normal", new BufferAttribute(n_, 3)); out.setAttribute("uv", new BufferAttribute(u, 2)); out.setIndex(order); return { name, g: out, at: mid };
  }).filter(Boolean);
};

const PIECES = 420;
/** `looks`: { name: bring.js's animal }; `it`: made/scene.js's world; `field`: field.js. */
export const createCrowd = ({ it: world, looks, field, most }) => {
  const { scene, camera, all } = world, air = airOf(all), held = [], group = [], high = new DataTexture(field.high, field.side, field.side, RedFormat, FloatType); high.minFilter = high.magFilter = NearestFilter; high.needsUpdate = true; held.push(high);
  const many = (g, room, material, { order = 0, shadow = true } = {}) => { const own = new InstancedBufferGeometry(); for (const [key, value] of Object.entries(g.attributes)) own.setAttribute(key, value); own.setIndex(g.index); const list = new Float32Array(room * ROW), buffer = new InstancedInterleavedBuffer(list, ROW); buffer.setUsage(35048); ["aAt", "aTurn", "aMove", "aTone"].forEach((key, n) => own.setAttribute(key, new InterleavedBufferAttribute(buffer, 4, n * 4))); own.instanceCount = 0; const mesh = new Mesh(own, material); mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.receiveShadow = shadow; mesh.renderOrder = order; mesh.visible = false; scene.add(mesh); group.push(mesh); held.push(own); return { mesh, own, list, buffer, room, n: 0 }; };
  const sets = Object.fromEntries(Object.entries(looks).map(([name, it]) => {
    const moves = bakeMoves(it), near = skinOf(all, air, it, moves, { near: true }), far = skinOf(all, air, it, moves, {}), bits = skinOf(all, air, it, moves, { torn: true }), shade = shadeOf(all, moves, field, high); held.push(moves.picture, near, far, bits, shade);
    return [name, { name, it, moves, nets: [many(it.fine[0], 40, near), many(it.fine[1], most, far), many(it.fine[2], most, far)], shades: [many(it.fine[1], 40, shade, { order: 2, shadow: false }), many(it.fine[2], most, shade, { order: 2, shadow: false })], torn: tornOf(it).map((one) => ({ ...one, set: many(one.g, 120, bits) })) }];
  }));
  const TONES = { 0: [1.55, 1.12, 0.92], 1: [0.72, 0.98, 0.84], 2: [0.55, 0.72, 0.62] };
  const seen = new Frustum(), both = new Matrix4(), ball = new Sphere(), q = new Quaternion(), q1 = new Quaternion(), basis = new Matrix4(), up = new Vector3(), ahead = new Vector3(), side = new Vector3(), at = new Vector3(), X = new Vector3(1, 0, 0), Z = new Vector3(0, 0, 1), low = new Vector3();
  const put = (to, x, y, z, s, turn, a, b, m, burnt, tone, hue, hit) => { if (to.n >= to.room) return; const o = to.n * ROW, { list } = to; list[o] = x; list[o + 1] = y; list[o + 2] = z; list[o + 3] = s; list[o + 4] = turn.x; list[o + 5] = turn.y; list[o + 6] = turn.z; list[o + 7] = turn.w; list[o + 8] = a; list[o + 9] = b; list[o + 10] = m; list[o + 11] = burnt; list[o + 12] = tone[0] * hue; list[o + 13] = tone[1] * hue; list[o + 14] = tone[2] * hue; list[o + 15] = hit; to.n += 1; };
  let bits = [], drawn = { near: 0, middle: 0, far: 0 };
  /** How one of them stands: into `q` and `at`. */
  const stands = (one, i) => {
    const { look } = LIST[one.kind[i]], s = one.size[i], [mid, back] = TURNS[look]; up.set(one.upX[i], one.upY[i], one.upZ[i]).normalize(); ahead.set(Math.sin(one.head[i]), 0, Math.cos(one.head[i])); ahead.addScaledVector(up, -ahead.dot(up)).normalize(); side.crossVectors(up, ahead); q.setFromRotationMatrix(basis.makeBasis(side, up, ahead)); const roll = one.roll[i], tip = one.tip[i]; at.set(one.x[i], one.y[i], one.z[i]);
    if (roll || tip) { if (tip) q.multiply(q1.setFromAxisAngle(X, tip)); if (roll) q.multiply(q1.setFromAxisAngle(Z, roll)); const over = (1 - Math.cos(roll) * Math.cos(tip)) / 2, high_ = mid + (back - mid) * over; at.addScaledVector(up, high_ * s).sub(low.set(0, mid * s, 0).applyQuaternion(q)); } at.y -= one.sunk[i];
  };
  return {
    sets, get drawn() { return drawn; },
    /** One flies to pieces: `way` [x, y, z] and how hard. */
    tears(one, i, way, hard) {
      const { look } = LIST[one.kind[i]], s = one.size[i], tone = TONES[one.kind[i]], hue = 0.8 + 0.45 * one.luck[i]; stands(one, i); const spun = q.clone(), from = at.clone();
      for (const part of sets[look].torn) { low.copy(part.at).multiplyScalar(s).applyQuaternion(spun); const out = 1.5 + Math.random() * 3.4, l = low.length() || 1; if (bits.length >= PIECES) bits.shift(); bits.push({ part, s, x: from.x + low.x, y: from.y + low.y, z: from.z + low.z, vx: (low.x / l) * out + way[0] * hard * (0.5 + Math.random() * 0.8), vy: 1.6 + Math.random() * 3.6 + Math.max(0, way[1]) * hard * 0.5, vz: (low.z / l) * out + way[2] * hard * (0.5 + Math.random() * 0.8), q: spun.clone(), axis: new Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize(), spin: 5 + Math.random() * 16, age: 0, life: 7 + Math.random() * 5, still: false, thick: 0.05 * s, tone, hue, burnt: one.burnt[i] }); }
    },
    show(one, top, dt) {
      camera.updateMatrixWorld(); seen.setFromProjectionMatrix(both.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); const eye = camera.position, lists = Object.values(sets); for (const set of lists) { for (const to of [...set.nets, ...set.shades]) to.n = 0; for (const part of set.torn) part.set.n = 0; } drawn = { near: 0, middle: 0, far: 0 };
      for (let i = 0; i < top; i += 1) {
        if (one.state[i] === NONE) continue; const s = one.size[i], d = Math.hypot(one.x[i] - eye.x, one.y[i] - eye.y, one.z[i] - eye.z) || 0.1, k = s / d; if (k < AWAY) continue; ball.center.set(one.x[i], one.y[i] + s * 0.4, one.z[i]); ball.radius = s * 2.2; if (!seen.intersectsSphere(ball)) continue;
        stands(one, i); const kind = one.kind[i], set = sets[LIST[kind].look], tone = TONES[kind], hue = 0.8 + 0.45 * one.luck[i], net = k > FULL && set.nets[0].n < set.nets[0].room ? 0 : k > HALF ? 1 : 2, m = one.m[i], hit = one.state[i] === DEAD ? 0 : one.hit[i] * (kind === 2 ? 0.35 : 1); drawn[["near", "middle", "far"][net]] += 1;
        put(set.nets[net], at.x, at.y, at.z, s, q, one.a[i], one.b[i], m, one.burnt[i], tone, hue, hit); if (d < 150) put(set.shades[net === 0 || (kind === 2 && k > 0.05) ? 0 : 1], at.x, at.y, at.z, s, q, one.a[i], one.b[i], m, 0, tone, 1, 0);
      }
      bits = bits.filter((bit) => bit.age < bit.life); for (const bit of bits) {
        bit.age += dt; if (!bit.still) { bit.vy -= 9.8 * dt; bit.x += bit.vx * dt; bit.y += bit.vy * dt; bit.z += bit.vz * dt; bit.q.premultiply(q1.setFromAxisAngle(bit.axis, bit.spin * dt)); const g = field.at(bit.x, bit.z) + bit.thick; if (bit.y < g) { bit.y = g; bit.vy = Math.abs(bit.vy) * 0.3; bit.vx *= 0.55; bit.vz *= 0.55; bit.spin *= 0.45; if (bit.vy < 0.35) bit.still = true; } }
        const goes = Math.max(0, bit.age - bit.life + 1.5); put(bit.part.set, bit.x, bit.y - goes * bit.s * 0.4, bit.z, bit.s, bit.q, 0, 0, 0, bit.burnt, bit.tone, bit.hue, 0);
      }
      for (const set of lists) for (const to of [...set.nets, ...set.shades, ...set.torn.map((part) => part.set)]) { to.own.instanceCount = to.n; to.mesh.visible = to.n > 0; if (to.n) { to.buffer.clearUpdateRanges(); to.buffer.addUpdateRange(0, to.n * ROW); to.buffer.needsUpdate = true; } }
    },
    /** Before the first of them comes the graphics card is shown each kind of piece once, so that nothing stops later. */
    all(on) { for (const mesh of group) mesh.visible = on; },
    clear() { bits = []; }, dispose() { for (const mesh of group) mesh.removeFromParent(); for (const one of held) one.dispose(); },
  };
};
