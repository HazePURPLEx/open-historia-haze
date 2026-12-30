/*! Open Historia — a star like no other, in the sky over the ground © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The pulsars, the stars that touch and the rest of runtime/space/age/oddStars.js aren't round, so heavensOn.js doesn't draw a round sun for them. zoom/oddSuns.js draws the same star as on the map
// and round his ship (fly/star.js) into a small picture, and the sky of the ground has that where its sun stands: behind the clouds, and exactly over the one that is seen from space while he comes down.
import { LinearFilter, LinearMipmapLinearFilter, OrthographicCamera, Scene, Vector2, Vector4, WebGLRenderTarget } from "three";
import { wideOf } from "../fly/star.js";
import { createOddSuns, ODD_SUNS } from "../zoom/oddSuns.js";

/** GLSL, inside heavensOn.js's `beyond`: `eye`, the way w as the camera has it, and what of the star lies there. (Its colours are a screen's; the sky's are light. By day much of the bright air is before it, so its dark parts are never black.) */
export const ODD_HEAD = "uniform sampler2D skOdd;uniform vec4 skOddAt;", ODD_DRAWN = `if(skOddAt.w>0.&&ball>0.){vec3 eye=mat3(viewMatrix)*was;if(eye.z<-.01){vec2 p=(eye.xy/-eye.z-skOddAt.xy)*skOddAt.w;if(max(abs(p.x),abs(p.y))<1.){vec4 o=texture2D(skOdd,p*.5+.5);vec3 s=pow(max(o.rgb,0.),vec3(2.2));s=max(mix(vec3(dot(s,vec3(.333))),s,1.35),0.);c=c*(1.-o.a*mix(.9,1.,skSpace))+s*skOddAt.z*mix(2.3,1.,skSpace);}}}`;
// How much brighter each is than a sheet of paper in its light: bright enough for a day's sky, and no brighter, or the eye would see a white hole and nothing of its colours.
const BRIGHT = Object.freeze({ ember: 2.2, touching: 1.2, jewel: 1.3, jewel2: 1.3, hyper: 2.4, pulsar: 4, magnet: 2.4, spiral: 3, blue: 1.6, flat_: 1.5 }), LEAST = 128, MOST = 1024;
/** Null for a plain round star. `sun`: { look, wide } (heavens.js). Gives { own: what ODD_HEAD asks for, before(renderer, camera, toSun, seconds): to call ahead of each picture, dispose }. */
export const createOddSky = (sun) => {
  if (!ODD_SUNS[sun?.look]) return null;
  const suns = createOddSuns(0), scene = new Scene(), flat = new OrthographicCamera(-1, 1, 1, -1, 0, 1), { reach } = ODD_SUNS[sun.look], wide = Math.tan(wideOf(sun)), size = new Vector2(), at = new Vector4();
  const to = new WebGLRenderTarget(LEAST, LEAST, { minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, generateMipmaps: true, depthBuffer: false }), own = { skOdd: { value: to.texture }, skOddAt: { value: at } }; let then = null; scene.add(suns.group);
  return {
    own,
    before(renderer, camera, toSun, seconds) {
      camera.updateMatrixWorld(); const eye = toSun.clone().transformDirection(camera.matrixWorldInverse); if (eye.z > -0.01) { at.w = 0; return; }
      at.set(eye.x / -eye.z, eye.y / -eye.z, BRIGHT[sun.look], 1 / (wide * reach)); renderer.getDrawingBufferSize(size);
      // As many dots as it has on his screen, and never fewer again: a wider or a narrower look doesn't make it anew.
      const dots = Math.min(MOST, Math.max(to.width, 2 ** Math.ceil(Math.log2(wide * reach * camera.projectionMatrix.elements[5] * size.y)))); if (dots === to.width && then === seconds) return;
      then = seconds; to.setSize(dots, dots); suns.draw({ look: sun.look, x: 0, y: 0, px: dots / 2 / reach, w: dots, h: dots, much: 1, seconds });
      const was = renderer.getRenderTarget(), clears = renderer.autoClear; renderer.autoClear = true; renderer.setRenderTarget(to); renderer.setClearColor(0, 0); renderer.render(scene, flat); renderer.setClearColor(0, 1); renderer.autoClear = clears; renderer.setRenderTarget(was);
    },
    dispose() { suns.dispose(); to.dispose(); },
  };
};
