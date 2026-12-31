/*! Open Historia — the man who is being chosen, from the chest up © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The Editor's own figure and light, without its room: he alone, in front of what the page has behind him. Used by the screen (ChooseYou.jsx) and by
// what draws its small pictures (tools/choose-you/pictures.mjs), so that both show the same man.
import { ClampToEdgeWrapping, Color, DataTexture, DataUtils, HalfFloatType, ImageLoader, LinearFilter, LinearSRGBColorSpace, Matrix3, RGBAFormat, Vector3 } from "three";
import { blankPose } from "../../../SceneMaker/js/move/pose.js";
import { openPlayer } from "../../../SceneMaker/js/player.js";

// A lamp on one side of him, and the street's light on his shoulders from behind.
const MOOD = { key: [22, "#ffe2c2"], face: [.95, "#fff0e2"], fill: [.16], side: [.25, "#8fb4d8"], rim: [4, "#ffd0a0"] };
const SMALL_MOOD = { ...MOOD, key: [26, "#ffe2c2"], face: [1.15, "#fff0e2"], fill: [.3], rim: [3, "#ffd0a0"] };
export const VIEW = Object.freeze({ far: 1.16, low: -.075, yaw: 9, pitch: -1 });

// Upright, at ease, facing out.
const standing = () => {
  const pose = blankPose(), me = pose.him; pose.both = { x: 0, z: .1, yaw: 0 };
  Object.assign(me.hips, { x: 0, z: 0, yaw: 0, up: .992, tilt: -3 }); Object.assign(me.footL, { x: .1, z: .02, turn: 8 }); Object.assign(me.footR, { x: -.1, z: -.02, turn: -8 });
  for (const hand of ["handL", "handR"]) me[hand].out = Math.max(me[hand].out ?? .2, .205);
  Object.assign(me.chest, { side: 4, turn: -3 }); Object.assign(me.head, { look: "ahead", tilt: -2, turn: 3 }); return pose;
};

// The stage draws everything by a film's curve (three's ACES), which would grey the lights of a picture that is one already. So it is handed the light
// that this curve turns into the picture: the curve, backwards. And what lies behind a face seen near is drawn darker and greyer (stage/close.js), by how
// near he is seen here (VIEW.far): that backwards, too.
const NEAR = .77, DARKER = 1 - .62 * NEAR, GREYER = .42 * NEAR, GREY = [.93, 1, 1.09].map((tint) => [.3, .59, .11].map((share) => tint * share * GREYER));
const LIVELY = new Matrix3().set(...GREY.flatMap((row, at) => row.map((v, i) => v + (at === i ? 1 - GREYER : 0)))).invert();
const [INTO, OUT] = [[.59719, .35458, .04823, .076, .90834, .01566, .0284, .13383, .83777], [1.60475, -.53108, -.07367, -.10208, 1.10813, -.00605, -.00327, -.07276, 1.07602]].map((rows) => new Matrix3().set(...rows).invert());
const NONE = new Vector3();
const lightOf = (colour, exposure) => {
  const v = colour.applyMatrix3(OUT);
  for (const k of ["x", "y", "z"]) { const y = Math.min(.97, Math.max(0, v[k])), a = 1 - .983729 * y, b = .0245786 - .432951 * y, c = -.000090537 - .238081 * y; v[k] = (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a); }
  return v.applyMatrix3(INTO).multiplyScalar(.6 / exposure / DARKER).applyMatrix3(LIVELY).max(NONE);
};
/** The picture behind the page, for him to stand before. (It is out of focus: small is enough.) */
export const behindHim = async (url, exposure = .78) => {
  const image = await new ImageLoader().loadAsync(url), canvas = document.createElement("canvas"), w = canvas.width = 480, h = canvas.height = Math.round(w * image.height / image.width), pen = canvas.getContext("2d"); pen.drawImage(image, 0, 0, w, h);
  const from = pen.getImageData(0, 0, w, h).data, to = new Uint16Array(w * h * 4), c = new Color(), v = new Vector3(), rgb = [];
  for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) { const i = (y * w + x) * 4, o = ((h - 1 - y) * w + x) * 4; c.setRGB(from[i] / 255, from[i + 1] / 255, from[i + 2] / 255, "srgb"); lightOf(v.set(c.r, c.g, c.b), exposure).toArray(rgb); for (const n of [0, 1, 2]) to[o + n] = DataUtils.toHalfFloat(rgb[n]); to[o + 3] = DataUtils.toHalfFloat(1); }
  const picture = new DataTexture(to, w, h, RGBAFormat, HalfFloatType); Object.assign(picture, { colorSpace: LinearSRGBColorSpace, magFilter: LinearFilter, minFilter: LinearFilter, wrapS: ClampToEdgeWrapping, wrapT: ClampToEdgeWrapping, needsUpdate: true }); return picture;
};
/** Lays it behind him just as the page lays it out (object-fit: cover over `whole`), so that where his picture ends can't be seen. Both are boxes on the page. */
export const layBehind = (picture, box, whole) => {
  const { width, height } = picture.image, s = Math.max(whole.width / width, whole.height / height), w = width * s, h = height * s;
  const x = box.left - whole.left - (whole.width - w) / 2, y = box.top - whole.top - (whole.height - h) / 2;
  picture.repeat.set(box.width / w, box.height / h); picture.offset.set(x / w, 1 - (y + box.height) / h);
};

/** `behind`: a three.js texture or colour to stand before. Gives null where it was shut meanwhile. */
export const openStand = async (box, { base, behind = null, small = false }) => {
  const player = await openPlayer(box, { base, still: true }); if (!player) return null;
  const { stage } = player, { scene, lights } = stage, moves = [{ poses: [standing()] }]; let head = null, body = null;
  const alone = () => {
    for (const part of scene.children) { let bones = false; part.traverse((one) => { bones ||= Boolean(one.isBone); if (one.isBone && one.name === "head" && part.visible) { head = one; body = part; } }); if (!bones) part.traverse((one) => { if (one.isMesh || one.isPoints || one.isLine) one.layers.set(31); }); }
    if (behind) scene.background = behind;
    for (const [key, [power, colour]] of Object.entries(small ? SMALL_MOOD : MOOD)) { lights[key].intensity = power; if (colour) lights[key].color.set(colour); }
  };
  const at = (view) => { body.updateMatrixWorld(true); const e = head.matrixWorld.elements; return [[e[12], e[13] + view.low, e[14]], view.far, view.yaw, view.pitch]; };
  return {
    stage, Color, again: () => stage.render(0), shut: () => player.dispose(), at,
    /** Gives false where somebody else was asked for meanwhile. */
    show: async ({ shape, look }, view = VIEW) => {
      if (await player.show({ place: "living", stay: true, moves, people: { him: { shape, look }, her: { shape: {}, look: {}, away: true } } }) === false) return false;
      alone(); stage.lookAt(...at(view)); stage.snap(); stage.render(0); return true;
    },
  };
};
