/*! Open Historia — the skin of a star, drawn once © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What a star on the map is covered with (sunSkin.js) takes some fifteen looks at its picture for each dot. So it is drawn once, a piece with every picture of the game, on the six sides of a box round the
// star, and turned with it: then a dot asks once, however much of the screen the star fills. It boils all the same: two lots of cells lie there, and each place goes from one to the other in its own time.
import { Camera, GLSL3, LinearFilter, LinearMipmapLinearFilter, Mesh, NoBlending, PlaneGeometry, Scene, ShaderMaterial, WebGLCubeRenderTarget } from "three";
import { BOILS } from "./sunSkin.js";

// How many dots each side has across, for a star that is so many dots wide from its middle at most; and how many of them are drawn with one picture.
const SIDES = [[60, 128], [130, 256], [290, 512], [Infinity, 1024]], FIRST = 64, PIECE = 512;
const DRAWN = `precision highp float; precision highp int; uniform int side; uniform float face; in vec2 at; out vec4 done; ${BOILS}
  void main() { vec3 d = side == 0 ? vec3(1., -at.y, -at.x) : side == 1 ? vec3(-1., -at.y, at.x) : side == 2 ? vec3(at.x, 1., at.y) : side == 3 ? vec3(at.x, -1., -at.y) : side == 4 ? vec3(at.x, -at.y, 1.) : vec3(-at.x, -at.y, -1.), n = normalize(d); float foot = 1.7 / face; vec4 broad; vec2 net = nets(n, n, foot, 0., broad); done = vec4(net.x, broad.g, net.y, broad.b);`;
/** GLSL for whoever wears it. `worn(d, foot, t)`: what lies in the direction `d` from the middle of the star, as it is turned; `foot`: how far apart two dots of the screen are there, in halves of its width; `t`: seconds. x: its light, y: the broad cloud over it, z: a net of fine threads. `bare`: the four numbers as they lie there. */
export const WORN = `uniform highp samplerCube coat; uniform float face;
  vec4 bare(vec3 d, float foot) { return textureLod(coat, d, log2(max(foot * face * .55, 1.))); }
  vec3 worn(vec3 d, float foot, float t) { vec4 c = bare(d, foot); return vec3(mix(c.r, c.b, smoothstep(.2, .8, .5 + .5 * sin(t * .16 + c.g * 16.))), c.ga); }`;

let plane = null; const eye = new Camera(), once = { on: false };
/** What `draws` draws is drawn once and kept: its stars wear their finest skin at once, and don't begin with a coarse one. */
export const drawnOnce = (draws) => { once.on = true; try { draws(); } finally { once.on = false; } };
/** `skin`: skinNumbers() of the star that wears it; `more`: what else is to be laid down there (GLSL, after `done`, `n` and `broad` are known). Gives { uniforms, dress(renderer, px): to call before each picture, `px`: half the star's width in points; dispose }. */
export const createCoat = (skin, more = "") => {
  const uniforms = { coat: { value: null }, face: { value: 1 } }, side = { value: 0 }, face = { value: 1 }, m = new ShaderMaterial({ glslVersion: GLSL3, blending: NoBlending, depthTest: false, depthWrite: false, uniforms: { ...skin.uniforms, side, face }, vertexShader: "out vec2 at; void main() { at = position.xy; gl_Position = vec4(position.xy, 0., 1.); }", fragmentShader: `${DRAWN} ${more} }` });
  const scene = new Scene(), sheet = new Mesh((plane ??= new PlaneGeometry(2, 2)), m); sheet.frustumCulled = false; scene.add(sheet);
  let has = null, job = null, key = "", tile = null; const begin = (size) => { const to = new WebGLCubeRenderTarget(size, { minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, generateMipmaps: true, depthBuffer: false }); to.scissorTest = true; return { size, to, n: 0, many: 6 * Math.max(1, size / PIECE) ** 2 }; }, drop = (one) => one?.to.dispose();
  // One piece of it. (Its smaller copies are made after the last.)
  const piece = (renderer, one) => {
    const across = Math.max(1, one.size / PIECE), each = one.size / across, k = one.n % (across * across), { to } = one; if (!one.n) renderer.initRenderTarget(to); one.n += 1; to.texture.generateMipmaps = one.n === one.many;
    side.value = Math.floor((one.n - 1) / (across * across)); face.value = one.size; to.scissor.set((k % across) * each, Math.floor(k / across) * each, each, each); renderer.setRenderTarget(to, side.value); renderer.render(scene, eye);
  };
  const wear = (one) => { drop(has); has = one; uniforms.coat.value = one.to.texture; uniforms.face.value = one.size; };
  return {
    uniforms, sheet,
    dress: (renderer, px) => {
      const now = skin.key(), size = SIDES.find(([most]) => px <= most)[1], other = now !== key || tile !== skin.uniforms.tile.value; if (!other && !job && (has.size === size || (has.size > size && has.size < size * 4))) return;
      const was = renderer.getRenderTarget(), at = renderer.getActiveCubeFace(), level = renderer.getActiveMipmapLevel(), clears = renderer.autoClear; renderer.autoClear = false;
      // (Another star: a coarse one at once, and then as fine as it is wide.)
      if (other) { key = now; tile = skin.uniforms.tile.value; drop(job); job = null; const first = begin(FIRST); while (first.n < first.many) piece(renderer, first); wear(first); }
      if (once.on) { drop(job); job = null; if (has.size < size) { const all = begin(size); while (all.n < all.many) piece(renderer, all); wear(all); } }
      else if (!other) { if (job && job.size < size) { drop(job); job = null; } job ??= begin(size); piece(renderer, job); if (job.n === job.many) { wear(job); job = null; } }
      renderer.setRenderTarget(was, at, level); renderer.autoClear = clears;
    },
    dispose: () => { drop(has); drop(job); has = job = null; m.dispose(); },
  };
};
