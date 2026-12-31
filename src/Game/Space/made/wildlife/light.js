/*! Open Historia — made worlds: how animals are lit, in water and in the air © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Animals have looks of their own (fish.js, bells.js, birds.js), but the light, the air and the water of the world they live in (look.js). Each kind is one net of points, drawn once for all of it.
import { InstancedBufferGeometry, InstancedInterleavedBuffer, InterleavedBufferAttribute, BufferAttribute, Mesh, ShaderMaterial, Vector3 } from "three";
import { AIR } from "../look.js";
import { rgb } from "../noise.js";

/** Twelve numbers for each animal, in three fours: `at` (x, y, z, where it heads), `how`, `own` (each look says what). */
export const EACH = 12;
/** The light of a world, summed up for whatever is drawn by itself: from its suns and from all round. */
export const lightOf = ({ sky }) => { const vec = (hex, k) => new Vector3(...rgb(hex).map((v) => v * k)); return { wlSun: { value: vec(sky.light.colour, (sky.light.strong * (sky.light.dim ?? 1)) / Math.PI) }, wlUp: { value: vec(sky.shade[0], (sky.shade[2] * 1.25) / Math.PI) }, wlDown: { value: vec(sky.shade[1], (sky.shade[2] * 0.75) / Math.PI) } }; };

// Where a thing under water is seen from above it: lifted by what the water bends, and moving with its waves. Water one can't see through (a canal, the sea at dusk) hides nothing of it either: there it is laid on the water's face,
// just where the look from the eye to it goes in, so that a bank, a bridge or a boat before it covers it as it should. `closed`: such water.
export const SEEN = `uniform float seconds,film;uniform vec3 eye,mfTeal;varying vec3 vAt;varying vec3 vWet;
vec4 seen_(vec3 p,float water,float closed){vAt=p;float down=water-p.y;vWet=vec3(down,closed,0.);if(eye.y<=water||down<=0.){vWet.x=min(down,0.);return projectionMatrix*viewMatrix*vec4(p,1.);}
vec3 a=p;a.y=water-down*.78;float wide=min(down,2.5)*.014;a.xz+=vec2(sin(p.x*1.3+seconds*1.9)+sin(p.z*2.3-seconds*2.6),sin(p.z*1.5-seconds*1.7)+sin(p.x*2.1+seconds*2.2))*wide;
if(closed<.5&&(film<.5||mfTeal.g<.001))return projectionMatrix*viewMatrix*vec4(a,1.);
float k=(eye.y-water)/(eye.y-a.y),run=(1.-k)*distance(a,eye);vec3 q=eye+(a-eye)*k;q=mix(q,eye,.005*(1.-min(run,70.)/80.));return projectionMatrix*viewMatrix*vec4(q,1.);}`;
// What the water leaves of a colour (`solid`: how much one sees of what lies behind): red goes first, then all fades into the water's own colour, which is already there; and at a low angle the water only mirrors.
export const WET = `varying vec3 vAt;varying vec3 vWet;uniform vec3 wlSun,wlUp,wlDown,mfTeal;
vec3 around_(vec3 n){return mix(wlDown,wlUp,n.y*.5+.5);}
float net_(vec3 at){return netted(at.xz*.10+vec2(seconds*.020,-seconds*.014))+.6*netted(at.xz*.047-vec2(seconds*.010,seconds*.012));}
void wet_(inout vec3 c,inout vec3 glow,inout float solid){if(vWet.x<=0.||eye.y<=vAt.y+vWet.x){return;}vec3 v=normalize(vAt-eye);float up=max(abs(v.y),.05),run=vWet.x*(1.+.75*(1.-up)),shut=vWet.y;vec3 take=mix(drink,max(drink,vec3(.20,.040,.030)),shut);vec3 left=exp(-take*run*1.3);float veil=exp(-mix(.036,.10,shut)*run);float f=.03+.97*pow(1.-up,5.);if(shut>.5)f=mix(f,1.,.06);else if(film>.5&&mfTeal.g>.001)veil*=.72;
veil*=1.-min(f*1.15,.97);c*=left;glow*=mix(vec3(1.),left,.6)*veil;solid*=veil;}
// (The last step: \`c\` is laid over what is there as far as it is \`solid\`, \`glow\` is light on top of it.)
vec4 out_(vec3 c,vec3 glow,float solid){vec3 d=vAt-eye;float off=length(d),air=exp(-pow(off*thick.x,1.35));vec3 a=shown(hazed(c,vAt)),g=glow*air;g=film>.5?g/(1.+.4*max(g.r,max(g.g,g.b))):g*thick.z/(1.+.6*max(g.r,max(g.g,g.b)));vec4 o=vec4(a*solid+g,solid);if(!(o.r+o.g+o.b+o.a<1e5))o=vec4(0.);return o;}`;

const PLACES = [["at", 0], ["how", 4], ["own", 8]];
/** One kind to draw: `shapes`: its nets from fine to plain, each [geometry, to how many metres]; `most`: how many at once. `show(list, many, eye)` lays each animal into the net for its distance. */
export const createDrawn = ({ shapes, look, most, order = 11, name }) => {
  const nets = shapes.map(([shape, to], n) => {
    const g = new InstancedBufferGeometry(); for (const [key, one] of Object.entries(shape.attributes)) g.setAttribute(key, one); g.setIndex(shape.index); const list = new Float32Array(most * EACH), buffer = new InstancedInterleavedBuffer(list, EACH); buffer.setUsage(35048); for (const [key, from] of PLACES) g.setAttribute(key, new InterleavedBufferAttribute(buffer, 4, from));
    const mesh = new Mesh(g, look); mesh.name = `${name}/${n}`; mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.renderOrder = order; mesh.visible = false; g.instanceCount = 0; return { g, mesh, list, buffer, to, from: n ? shapes[n - 1][1] : 0, many: 0 };
  });
  return {
    meshes: nets.map((net) => net.mesh), get many() { return nets.reduce((sum, net) => sum + net.many, 0); },
    begin() { for (const net of nets) net.many = 0; },
    /** Lays `many` of `list` in; those the lens can't see (`seen(x, y, z)` false) are left out. */
    add(list, many, eye, seen) { for (let n = 0; n < many; n += 1) { const o = n * EACH, d = Math.hypot(list[o] - eye.x, list[o + 1] - eye.y, list[o + 2] - eye.z); for (const net of nets) { if (d >= net.to || d < net.from) continue; if (net.many < most && list[o + 6] > 0 && seen(list[o], list[o + 1], list[o + 2])) { const to = net.many * EACH; for (let k = 0; k < EACH; k += 1) net.list[to + k] = list[o + k]; net.many += 1; } break; } } },
    end() { for (const net of nets) { net.mesh.visible = net.many > 0; net.g.instanceCount = net.many; if (net.many) { net.buffer.clearUpdateRanges(); net.buffer.addUpdateRange(0, net.many * EACH); net.buffer.needsUpdate = true; } } },
    dispose() { for (const net of nets) net.g.dispose(); look.dispose(); },
  };
};
/** A look for animals: colours laid over what is there (alpha already in them), so that clear skin, solid bodies and light go in one. */
export const animalLook = (uniforms, { vertex, fragment, writes = true, two = true }) => new ShaderMaterial({ uniforms, vertexShader: vertex, fragmentShader: `precision highp float;${AIR}${WET}${fragment}`, transparent: true, premultipliedAlpha: true, blending: 5, blendSrc: 201, blendDst: 205, depthWrite: writes, side: two ? 2 : 0, forceSinglePass: true, toneMapped: false });

/** Nets of points for animals. `on`: four numbers of each point that its look reads. */
export const clay = () => {
  const pos = [], nor = [], on = [], index = [];
  const net = {
    point(p, n, own) { pos.push(...p); nor.push(...n); on.push(...own); return pos.length / 3 - 1; },
    /** A sheet of nu by nv squares: at(u, v) a place, own(u, v) its four numbers, `out`: a place inside, away from which it faces. */
    sheet(at, nu, nv, own, out = null) {
      const first = pos.length / 3, e = 1e-3, less = (p, q) => p.map((v, k) => v - q[k]);
      for (let j = 0; j <= nv; j += 1) for (let i = 0; i <= nu; i += 1) { const u = i / nu, v = j / nv, p = at(u, v), s = less(at(Math.min(1, u + e), v), at(Math.max(0, u - e), v)), t = less(at(u, Math.min(1, v + e)), at(u, Math.max(0, v - e))); let n = [s[1] * t[2] - s[2] * t[1], s[2] * t[0] - s[0] * t[2], s[0] * t[1] - s[1] * t[0]]; const l = Math.hypot(...n); if (l < 1e-13) n = out ? less(p, out(u, v)) : [0, 1, 0]; const m = Math.hypot(...n) || 1, k = out && n.reduce((sum, c, q) => sum + c * (p[q] - out(u, v)[q]), 0) < 0 ? -1 / m : 1 / m; net.point(p, n.map((c) => c * k), own(u, v)); }
      const row = nu + 1; for (let j = 0; j < nv; j += 1) for (let i = 0; i < nu; i += 1) { const a = first + j * row + i, b = a + 1, c = a + row, d = c + 1; index.push(a, b, c, b, d, c); } return net;
    },
    done() { const g = new InstancedBufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute("normal", new BufferAttribute(new Float32Array(nor), 3)); g.setAttribute("on", new BufferAttribute(new Float32Array(on), 4)); g.setIndex(new BufferAttribute(new Uint16Array(index), 1)); return g; },
    get pos() { return pos; }, get nor() { return nor; }, get many() { return index.length / 3; },
  };
  return net;
};
