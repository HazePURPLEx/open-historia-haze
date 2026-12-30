/*! Open Historia — what is seen out of a ship's windows © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The world he is at and its sky, just as they are when he flies there (fly/), or the ground his ship stands on (ground.js), drawn as a picture that the windows look into (look.js paneStuff).
import { CanvasTexture, LinearFilter, Matrix4, Mesh, MeshBasicMaterial, PerspectiveCamera, PlaneGeometry, Quaternion, Scene, Vector3, WebGLRenderTarget } from "three";
import { createBeside } from "../fly/beside.js";
import { createEarth, createSky } from "../fly/earth.js";
import { EARTH } from "../fly/flight.js";
import { createGiant, createWorld } from "../fly/planet.js";

const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);
/** `place`: fly/places.js placeToFly's; `between`: no world is near. */
export const createOutside = (renderer, place, { between = false } = {}) => {
  const far = new Scene(), camera = new PerspectiveCamera(60, 1, 0.12, 24000), balls = place.balls.map((one) => ({ ...one, at: V(...(one.at || [0, 0, 0])) })), sun = V(...place.sun).normalize(), own = new Quaternion(), at = V(...place.begin.at), start = at.clone(), axis = V(), target = new WebGLRenderTarget(4, 4, { minFilter: LinearFilter, magFilter: LinearFilter });
  const worlds = [place.earth ? createEarth(place.earth.maps, place.earth.towns, EARTH) : createWorld({ ...place.world, sunny: place.sunny }, balls[0].r), ...(place.giant ? [createGiant({ ...place.giant, sunny: place.sunny }, balls[1].r, balls[1].at)] : place.twin ? [createWorld({ ...place.twin, sunny: place.sunny }, balls[1].r, balls[1].at)] : [])], sky = createSky(renderer, sun, { size: place.sunSize, ours: Boolean(place.earth), star: place.star, balls }), beside = place.beside && !between ? createBeside(place.beside, balls) : null; if (beside) far.add(beside.group);
  far.add(sky.group, ...worlds.map((one) => one.shell)); if (between) for (const one of worlds) one.shell.visible = false; own.setFromRotationMatrix(new Matrix4().lookAt(V(), V(...place.begin.ahead), at.clone().normalize())); const begun = own.clone(); axis.copy(V(...place.begin.ahead).normalize()).cross(at.clone().normalize()).normalize().negate();
  let gone = 0;
  return {
    picture: target.texture, scene: far, camera, sun: sun.clone(), /** Which way the sun is, as the ship lies. */ sunAboard: () => sun.clone().applyQuaternion(own.clone().invert()),
    /** The ship goes on round the world, `quick` radians a second, leaning to its left by `bank`, its nose up by `dive`: the world below stands in its windows. */
    go(dt, { quick = 0.0012, bank = -0.2, dive = -0.24 } = {}) { gone += dt * quick; const turn = new Quaternion().setFromAxisAngle(axis, -gone); at.copy(start).applyQuaternion(turn); own.copy(turn).multiply(begun).multiply(new Quaternion().setFromAxisAngle(V(1, 0, 0), dive)).multiply(new Quaternion().setFromAxisAngle(V(0, 0, 1), bank)); },
    render(eye, seconds, width, height) {
      if (target.width !== width || target.height !== height) target.setSize(width, height); camera.fov = eye.fov; camera.aspect = eye.aspect; camera.zoom = eye.zoom; camera.updateProjectionMatrix(); camera.quaternion.copy(own).multiply(eye.quaternion); camera.position.copy(at); camera.updateMatrixWorld(true);
      const seen = { eye: camera.position, tall: height, aspect: camera.aspect, lens: (camera.fov * Math.PI) / 180, seconds }; for (const one of worlds) one.set({ ...seen, sun }); sky.set({ ...seen, ratio: renderer.getPixelRatio() }); beside?.set({ camera, sun, seconds, much: 1 });
      const was = renderer.getRenderTarget(); renderer.setRenderTarget(target); renderer.setClearColor(0, 1); renderer.clear(); renderer.render(far, camera); renderer.setRenderTarget(was);
    },
    dispose() { for (const one of worlds) one.dispose(); beside?.dispose(); sky.dispose(); target.dispose(); },
  };
};
/** The same for a ship that stands: `sides` is what ground.js gave. */
export const createStood = (renderer, sides) => {
  const far = new Scene(), camera = new PerspectiveCamera(60, 1, 0.1, 10), target = new WebGLRenderTarget(4, 4, { minFilter: LinearFilter, magFilter: LinearFilter }), sheet = new PlaneGeometry(2, 2);
  const walls = sides.map(({ turn, picture }) => { const map = new CanvasTexture(picture); map.generateMipmaps = false; map.minFilter = LinearFilter; const wall = new Mesh(sheet, new MeshBasicMaterial({ map, toneMapped: false })); wall.quaternion.copy(turn); wall.position.set(0, 0, -1).applyQuaternion(turn); far.add(wall); return wall; });
  return {
    picture: target.texture, scene: far, camera, go() {},
    render(eye, seconds, width, height) {
      if (target.width !== width || target.height !== height) target.setSize(width, height); camera.fov = eye.fov; camera.aspect = eye.aspect; camera.zoom = eye.zoom; camera.updateProjectionMatrix(); camera.quaternion.copy(eye.quaternion);
      const was = renderer.getRenderTarget(); renderer.setRenderTarget(target); renderer.setClearColor(0, 1); renderer.clear(); renderer.render(far, camera); renderer.setRenderTarget(was);
    },
    dispose() { for (const { material } of walls) { material.map.dispose(); material.dispose(); } sheet.dispose(); target.dispose(); },
  };
};
