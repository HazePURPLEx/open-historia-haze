// Hair seen close: the nearest solid lock at every point, looked for before the picture is painted, so that the locks behind it needn't be lit (`FRONT` in people/materials.js). The picture is the same.
//   const locks = createLocks(renderer, scene, camera); locks.find(); …paint…; locks.done();
import { DepthTexture, NearestFilter, Scene, UnsignedIntType, Vector2, WebGLRenderTarget } from "three";
import { FRONT } from "../people/materials.js";
export const createLocks = (renderer, scene, camera) => {
  let t = null; const size = new Vector2(), alone = new Scene(), free = () => { t?.depthTexture.dispose(); t?.dispose(); t = null; };
  const find = () => {
    const hair = []; scene.traverseVisible((o) => { if (o.material?.userData?.first && !o.material.transparent) hair.push(o); }); if (!hair.length) return;
    renderer.getDrawingBufferSize(size); if (t?.width !== size.x || t.height !== size.y) { free(); t = new WebGLRenderTarget(size.x, size.y, { minFilter: NearestFilter, magFilter: NearestFilter, depthTexture: new DepthTexture(size.x, size.y, UnsignedIntType) }); }
    const own = hair.map((o) => o.material), shade = renderer.shadowMap.needsUpdate, to = renderer.getRenderTarget(), kids = alone.children; FRONT.size.value = 0; FRONT.front.value = null; renderer.shadowMap.needsUpdate = false; alone.matrixWorldAutoUpdate = false;
    scene.updateMatrixWorld(); hair.forEach((o, i) => { o.material = own[i].userData.first; }); alone.children = hair; renderer.setRenderTarget(t); renderer.render(alone, camera);
    renderer.setRenderTarget(to); alone.children = kids; hair.forEach((o, i) => { o.material = own[i]; }); renderer.shadowMap.needsUpdate = shade; FRONT.front.value = t.depthTexture; FRONT.size.value = 1;
  };
  return { find, done: () => { FRONT.size.value = 0; FRONT.front.value = null; }, dispose: free };
};
