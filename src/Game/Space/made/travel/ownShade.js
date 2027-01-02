/*! Open Historia — the shadow his ship throws on itself as it comes down in a made place © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The place has one picture of what its sun sees, a quarter of a kilometre wide and thrown anew in pieces (made/scene.js): on a ship under way the ship's own shadow would be where it was a moment before, and a hand wide at its edge. So the ship
// has one of its own, no larger than itself, with every picture in which it or the sun has moved. What stands round it still shades it as always: only what is nearer to it than it is long is left out there.
import { DepthTexture, DoubleSide, FloatType, Matrix4, MeshBasicMaterial, OrthographicCamera, Scene, Vector3, WebGLRenderTarget } from "three";

const DOTS = 2048;
// (`#if UNROLLED_LOOP_INDEX == 0`: the sun is the first light of a made place, the sky's own from above the second.)
const LIT = /(vDirectionalShadowCoord\[ i \] \) : 1\.0;)/, HEAD = `
uniform highp sampler2D osMap;uniform mat4 osAt;uniform float osLong;
float osUnshaded(vec3 at,vec3 face){vec3 q=(osAt*vec4(at+face*osLong*.0025,1.)).xyz*.5+.5;if(min(min(q.x,q.y),min(1.-q.x,1.-q.y))<0.)return 1.;
vec2 s=q.xy*${DOTS.toFixed(1)}-.5,part=fract(s),from=(floor(s)+.5)/${DOTS.toFixed(1)};float sum=0.;
for(int x=-1;x<=2;x++)for(int y=-1;y<=2;y++)sum+=(x<0?1.-part.x:x>1?part.x:1.)*(y<0?1.-part.y:y>1?part.y:1.)*step(q.z-.0008,textureLod(osMap,from+vec2(x,y)/${DOTS.toFixed(1)},0.).r);return sum/9.;}`;

/** `group`: the ship, `long` metres from nose to tail; `lights`: the two of the place that throw shadows, the sun first. `fits(material)`: to call for each of its materials, after look.js `fitted`. `draw(renderer, toSun)`: before each picture. */
export const createOwnShade = ({ group, long, lights }) => {
  const target = new WebGLRenderTarget(DOTS, DOTS, { depthTexture: new DepthTexture(DOTS, DOTS, FloatType) }), half = long * 0.75, camera = new OrthographicCamera(-half, half, half, -half, 0, half * 4), flat = new MeshBasicMaterial({ side: DoubleSide, colorWrite: false }), alone = new Scene(), middle = new Vector3(), was = new Matrix4().makeScale(0, 0, 0), sun = new Vector3(), all = { osMap: { value: target.depthTexture }, osAt: { value: new Matrix4().makeTranslation(9, 9, 9) }, osLong: { value: long }, osOff: { value: [0, 0] } }, done = new Set(); let clear = null; alone.overrideMaterial = flat; alone.matrixWorldAutoUpdate = false;
  return {
    fits(material) {
      if (!material?.isMeshStandardMaterial || done.has(material)) return; done.add(material); const does = material.onBeforeCompile, key = material.customProgramCacheKey();
      material.onBeforeCompile = (s, r) => {
        does.call(material, s, r); Object.assign(s.uniforms, all);
        s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float osOff[2];").replace("#include <shadowmap_vertex>", "#include <shadowmap_vertex>\n#if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>1\nvDirectionalShadowCoord[0].z-=osOff[0];vDirectionalShadowCoord[1].z-=osOff[1];\n#endif");
        s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>${HEAD}`).replace(LIT, "$1\n#if UNROLLED_LOOP_INDEX == 0\ndirectLight.color*=osUnshaded(mw_at,inverseTransformDirection(normal,viewMatrix));\n#endif");
      };
      material.customProgramCacheKey = () => `${key}-own-shade`; material.needsUpdate = true;
    },
    draw(renderer, toSun) {
      lights.forEach(({ shadow: { camera: { near, far } } }, n) => { all.osOff.value[n] = (long * 1.5) / (far - near); }); group.updateMatrixWorld(true);
      if (was.equals(group.matrixWorld) && sun.distanceToSquared(toSun) < 1e-7) return; was.copy(group.matrixWorld); sun.copy(toSun);
      middle.setFromMatrixPosition(group.matrixWorld); camera.position.copy(middle).addScaledVector(sun, half * 2); camera.up.set(0, Math.abs(sun.y) > 0.9 ? 0 : 1, Math.abs(sun.y) > 0.9 ? 1 : 0); camera.lookAt(middle); camera.updateMatrixWorld(true); all.osAt.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      // (`children` by hand: `add` would take the ship out of the place. And the place's own shadows are not thrown for this.)
      const before = renderer.getRenderTarget(), { shadowMap } = renderer, { autoUpdate, needsUpdate } = shadowMap, clears = renderer.autoClear; Object.assign(shadowMap, { autoUpdate: false, needsUpdate: false }); renderer.autoClear = true; /* (Glass throws none.) */ if (!clear) { clear = []; group.traverse((one) => { if (one.isMesh && !one.castShadow) clear.push(one); }); } const hidden = clear.filter((one) => one.visible); for (const one of hidden) one.visible = false; alone.children = [group]; renderer.setRenderTarget(target); renderer.render(alone, camera); renderer.setRenderTarget(before); alone.children = []; for (const one of hidden) one.visible = true; renderer.autoClear = clears; Object.assign(shadowMap, { autoUpdate, needsUpdate });
    },
    dispose() { target.depthTexture.dispose(); target.dispose(); flat.dispose(); },
  };
};
