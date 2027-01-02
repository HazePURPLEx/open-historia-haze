/*! Open Historia — made worlds: those who float along a street that was lit beforehand © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A few large figures without steps: each is one shape with its own light laid on (scripts/space-age/made-worlds/ouranth/folk.py), drawn with the street's own surfaces, and its petals or its hem trail as it goes.
// They drift slowly up and down, each on a line of its own, and every while all of them stop together. Whoever he comes near to stops, turns to him, and gives way rather than be walked through.
import { BufferAttribute, BufferGeometry, CubeCamera, Group, HalfFloatType, LinearMipmapLinearFilter, Mesh, PlaneGeometry, ShaderMaterial, Sphere, Vector2, Vector3, WebGLCubeRenderTarget } from "three";
import { noted } from "../look.js";
import { cutOf } from "./plainer.js";
import { textsOf } from "./street.js";
import { headOf, whole } from "./unpack.js";

/** How long they go before they stop together, and how long they stand, in seconds; how near he is when one turns to him, and when it gives way; metres a second. */
export const GOES = 34, STANDS = 9, SEES = 7.5, GIVES = 1.5, PACE = 0.62;
const TAU = Math.PI * 2, soft = (t) => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k); }, round = (a) => a - TAU * Math.round(a / TAU);
/** How much of their way they go at that second: 1, or 0 while they stand together. Pure. */
export const going = (seconds) => { const t = seconds % (GOES + STANDS); return soft(t / 2.5) * (1 - soft((t - GOES + 2.5) / 2.5)); };

/** What moves them, without drawing. `rows`: [{ kind, x, z, to: [x, z] the other end of its way (none: it stays), turn: where it looks while it stays (0 towards +z), tall }]. */
export const createDrift = (rows) => {
  const list = rows.map((row, n) => { const dx = row.to ? row.to[0] - row.x : 0, dz = row.to ? row.to[1] - row.z : 0, long = Math.hypot(dx, dz); return { ...row, n, from: [row.x, row.z], long, way: long ? [dx / long, dz / long] : [0, 0], at: long * (row.part ?? 0), back: false, turn: row.turn ?? Math.atan2(dx, dz), rests: row.turn ?? 0, pace: 0, aside: [0, 0], y: 0, lean: 0 }; });
  return {
    list,
    step(dt, seconds, him = null) {
      const all = going(seconds);
      for (const one of list) {
        const ox = him ? him.x - one.x : 1e9, oz = him ? him.z - one.z : 1e9, off = Math.hypot(ox, oz), sees = off < SEES, wants = sees ? 0 : all * (one.long ? PACE : 0), ease = 1 - Math.exp(-dt * 1.4);
        one.pace += (wants - one.pace) * ease; one.at += one.pace * dt * (one.back ? -1 : 1); if (one.at > one.long) { one.at = one.long; one.back = true; } else if (one.at < 0) { one.at = 0; one.back = false; }
        // (It slows before it turns round.)
        const end = Math.min(1, 0.15 + (one.back ? one.at : one.long - one.at) / 2), keep = GIVES * (one.wide ?? 1), push = off < keep ? (keep - off) / Math.max(off, 0.01) : 0, k = 1 - Math.exp(-dt * (push ? 9 : 0.5)); if (one.long) one.at -= one.pace * dt * (one.back ? -1 : 1) * (1 - end);
        one.aside[0] += ((push ? one.aside[0] - ox * push : 0) - one.aside[0]) * k; one.aside[1] += ((push ? one.aside[1] - oz * push : 0) - one.aside[1]) * k;
        one.x = one.from[0] + one.way[0] * one.at + one.aside[0]; one.z = one.from[1] + one.way[1] * one.at + one.aside[1];
        const to = sees ? Math.atan2(ox, oz) : one.long ? Math.atan2(one.way[0], one.way[1]) + (one.back ? Math.PI : 0) : one.rests; one.turn += round(to - one.turn) * (1 - Math.exp(-dt * (sees ? 1.5 : 0.8)));
        one.y = (one.over ?? 0.3) + 0.055 * Math.sin(seconds * 0.8 + one.n * 2.1); one.lean += ((one.pace / PACE) * 0.055 - one.lean) * ease;
      }
    },
  };
};

const VERTEX = `attribute vec4 way,dye,light;attribute vec2 stuff;varying vec3 vAt,vWay,vLight,vMine;varying vec4 vDye;varying vec2 vOn;varying float vKind;uniform float seconds,tall_,lean_,own_;uniform vec3 low_,size_,at_;uniform vec2 turn_;
vec3 turned(vec3 v){float c=cos(lean_),s=sin(lean_);v=vec3(v.x,c*v.y-s*v.z,s*v.y+c*v.z);return vec3(turn_.y*v.x+turn_.x*v.z,v.y,-turn_.x*v.x+turn_.y*v.z);}
void main(){vec3 p=low_+position*size_;vMine=p;float t=seconds*.9+own_,w=stuff.x;/* (Each end swings a little after the one beside it, and all of them trail while it goes.) */ float a=atan(p.x,p.z);p+=w*vec3(sin(t+a*2.)*.060,sin(t*.8+a*3.+p.y)*.042,cos(t*.9+a*2.+1.)*.060);p.z-=w*lean_*3.6*(1.-.25*p.y);
vAt=turned(p*tall_)+at_;vWay=turned(way.xyz);vKind=stuff.y*255.;vDye=vec4(DYED,way.w);vec3 l=light.rgb*light.a*8.;vLight=l*l;vOn=vec2(0.);gl_Position=projectionMatrix*viewMatrix*vec4(vAt,1.);}`;
// What lies on them goes with them: every pattern is asked for at its place on the body (vMine), only where one looks from, the air and the mirrors at its place in the world.
// (A petal has two sides with a light of their own, a hair apart: only the one that looks here is drawn.)
const onBody = (text) => { const at = text.indexOf("void main(){"); return text.slice(0, at).replace("varying vec3 vAt,", "varying vec3 vMine,vAt,").replace("uniform float over_,", "uniform vec3 lit_;uniform float over_,") + text.slice(at).replaceAll("vAt", "vMine").replace("vMine.y<over_", "vAt.y<over_").replaceAll("vMine-eye", "vAt-eye").replace("hazed(c,vMine)", "hazed(c,vAt)").replace("if(dot(n,look)>0.)n=-n;", "if(dot(n,look)>0.){if(DRAWN&&kind==10.)discard;n=-n;}").replace("vec3 c=vLight;", "vec3 c=vLight*lit_;"); };
const SHADE = `varying vec2 vOn;uniform vec3 eye;void main(){float r=length(vOn);if(r>1.||eye.y<0.)discard;float k=1.-r;gl_FragColor=vec4(.012,.008,.020,.62*k*k*(3.-2.*k));}`, UNDER = `varying vec2 vOn;uniform vec3 at_;uniform float wide_;void main(){vOn=position.xz*2.;gl_Position=projectionMatrix*viewMatrix*vec4(position.x*wide_+at_.x,.012,position.z*wide_+at_.z,1.);}`;

/** `made`: made/scene.js's world, ready; `kinds`: { name: { file, surfaces: the street's or its own (none: the engine's), drawn: whether a point's colour says where on its petal it lies, wide: metres of shade under it } }; `rows`: createDrift's; `spots`: where what they mirror is looked at from. */
export const createDrifters = async ({ made, kinds, rows, base = "/", spots = [[0, 1.9, -6], [0, 1.9, -46], [22, 1.9, -62]], lit = () => [1, 1, 1] }) => {
  const { scene, all, renderer } = made, group = new Group(), held = [], drift = createDrift(rows), around = { around0: { value: null }, around1: { value: null }, around2: { value: null }, probed: { value: 0 }, over_: { value: -1e4 }, spots: { value: new Vector3(4, 30, 52) } }, shapes = {}; let gone = false;
  await Promise.all(Object.entries(kinds).map(async ([name, { file, surfaces }]) => {
    const { rows: cut, blocks } = cutOf(await whole(await fetch(`${base}${file}`))), bytes = cut.file.buffer, { say, from } = headOf(bytes);
    shapes[name] = { text: onBody(textsOf(surfaces).solid), parts: say.parts.map(({ at, many, low, size }, n) => { const g = new BufferGeometry(), start = from + at, one = (o, wide, Type = Uint8Array) => new BufferAttribute(new Type(bytes, start + many * o, many * wide), wide, true); g.setAttribute("position", new BufferAttribute(new Uint16Array(bytes, start, many * 3), 3, true)); g.setAttribute("stuff", one(6, 2)); g.setAttribute("way", one(8, 4, Int8Array)); g.setAttribute("dye", one(12, 4)); g.setAttribute("light", one(16, 4)); g.setIndex(new BufferAttribute(cut[n], 1)); g.boundingSphere = new Sphere(new Vector3(0, 1.8, 0), 3); held.push(g); return { g, low, size, blocks: blocks[n] }; }) };
  }));
  if (gone) return null; const flat = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2); held.push(flat);
  const looks = {}; for (const [name, { text }] of Object.entries(shapes)) { looks[name] = noted(new ShaderMaterial({ side: 2, toneMapped: false, defines: { DRAWN: String(Boolean(kinds[name].drawn)), DYED: kinds[name].drawn ? "dye.rgb" : "dye.rgb*dye.rgb" }, vertexShader: VERTEX, fragmentShader: text, uniforms: { ...all, ...around, tall_: { value: 1 }, lean_: { value: 0 }, own_: { value: 0 }, lit_: { value: new Vector3(1, 1, 1) }, low_: { value: new Vector3() }, size_: { value: new Vector3() }, at_: { value: new Vector3() }, turn_: { value: new Vector2() } } }), all); held.push(looks[name]); }
  const shade = new ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, vertexShader: UNDER, fragmentShader: SHADE, uniforms: { eye: all.eye, at_: { value: new Vector3() }, wide_: { value: 1 } } }); held.push(shade);
  for (const one of drift.list) {
    const look = looks[one.kind], under = new Mesh(flat, shade), tall = one.tall ?? 1; one.meshes = [under];
    under.frustumCulled = false; under.renderOrder = 4; under.onBeforeRender = () => { shade.uniforms.at_.value.set(one.x, one.y, one.z); shade.uniforms.wide_.value = (kinds[one.kind].wide ?? 1.6) * tall; shade.uniformsNeedUpdate = true; };
    for (const { g, low, size, blocks } of shapes[one.kind].parts) {
      const mesh = new Mesh(g, look); mesh.matrixAutoUpdate = false; one.meshes.push(mesh);
      mesh.onBeforeRender = (_, __, camera) => {
        // (As plain as it may be from there: no cube wider than a point and a half of the screen.)
        const { uniforms: u } = look, high = renderer.getRenderTarget()?.height || renderer.domElement.height, off = Math.max(0.5, Math.hypot(one.x - all.eye.value.x, one.y + 1.6 - all.eye.value.y, one.z - all.eye.value.z) - 1.5), may = (off * 2 * 1.4) / (camera.projectionMatrix.elements[5] * high) / tall; let step = blocks[0].steps[0]; if (blocks.length === 1) { for (const next of blocks[0].steps) if (next[2] <= may) step = next; g.setDrawRange(step[0], step[1]); }
        u.tall_.value = tall; u.lean_.value = one.lean; u.own_.value = one.n * 1.7; u.lit_.value.set(...lit(one)); u.low_.value.set(...low); u.size_.value.set(...size); u.at_.value.set(one.x, one.y, one.z); u.turn_.value.set(Math.sin(one.turn), Math.cos(one.turn)); look.uniformsNeedUpdate = true;
      };
    }
    group.add(...one.meshes);
  }
  const places = () => { for (const one of drift.list) for (const mesh of one.meshes.slice(1)) { mesh.matrix.makeTranslation(one.x, one.y, one.z); mesh.matrixWorldNeedsUpdate = true; } };
  drift.step(0.001, 0); places();
  // What gold and pearl mirror: the street, looked at once from three spots. (The street's own such pictures are its own.)
  const look = () => { const was = all.eye.value.clone(), film = all.film.value, shadows = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false; all.film.value = 1; spots.forEach((spot, n) => { const t = new WebGLCubeRenderTarget(128, { type: HalfFloatType, generateMipmaps: true, minFilter: LinearMipmapLinearFilter }), c = new CubeCamera(0.1, 16000, t); c.position.set(...spot); all.eye.value.set(...spot); c.update(renderer, scene); held.push(t); around[`around${n}`].value = t.texture; }); all.eye.value.copy(was); all.film.value = film; renderer.shadowMap.autoUpdate = shadows; around.probed.value = 1; };
  look(); scene.add(group);
  return {
    list: drift.list, group,
    /** `him`: { x, z }, or null. */ step(dt, seconds, him) { drift.step(dt, seconds, him); places(); },
    /** Which kinds are there to be seen. */ only(names) { for (const one of drift.list) { const on = !one.choice || names.includes(one.choice); for (const mesh of one.meshes) mesh.visible = on; } },
    dispose() { gone = true; group.removeFromParent(); for (const one of held) one.dispose(); },
  };
};
