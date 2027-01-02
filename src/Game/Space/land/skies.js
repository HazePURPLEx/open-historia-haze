/*! Open Historia — the same sky from space and from the ground © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What hangs over a world is worked out once (walk/heavens.js), for the place its city stands at. From space it is a ball round his eye, in place of the stars and the Sun fly/ has;
// on the ground walk/scene.js draws it, through as much air as there is.
import { Group, Vector3, WebGLRenderTarget } from "three";
import { createStar } from "../fly/star.js";
import { twinAt, twinOf, twinSkin } from "../fly/twins.js";
import { createShell, paintHeavens } from "../walk/heavensOn.js";
import { heavensOf } from "../walk/heavens.js";
import { createGrain } from "../walk/stuff.js";
import { smallGiant } from "../world/worldMaps.js";
import { siteOn } from "./way.js";

const LEANS = [0.31, 0.2, 0.93], V = (at = [0, 0, 0]) => new Vector3(...at), Y = V([0, 1, 0]);
/** How the ball beside a world hangs over a place of it. `at`: where it is from that world's middle, and `r` how large, both as large as `ball` is; `pole`: its north, there; `turn`: how the ball itself is turned, and `lies` the north of its picture as it has it (a giant's, planet.js createGiant; null: a world's);
    `up`: over which place (a way, one long); `here`: turns a way from there to the sky's own. Gives { dir, wide, pole, spin } as walk/heavens.js has them, the same side of it to him as from space. */
export const hangs = ({ at, r, pole = Y, turn = null, lies = null }, ball, up, here) => {
  const to = here(at.clone().addScaledVector(up, -ball.r)), north = here(pole.clone()).normalize(), ex = north.clone().cross(V(LEANS)).normalize(), own = here(ex.clone(), true); if (turn) own.applyQuaternion(turn.clone().invert());
  const [side, back] = lies ? (() => { const side_ = V([0, 0, 1]).cross(lies).normalize(); return [side_, lies.clone().cross(side_).negate()]; })() : [V([1, 0, 0]), V([0, 0, 1])];
  return { dir: to.clone().normalize().toArray(), wide: Math.asin(Math.min(0.999, r / to.length())), pole: north.toArray(), spin: 0.5 + Math.atan2(own.dot(side), own.dot(back)) / (2 * Math.PI) };
};

/** The other of two worlds over a city he walks into, just where it hangs when he lands there: `twin` for heavensOf and `pictures` for paintHeavens; {} where there is none. `marks`: what he can land at there (fly/marks.js), `key`: the city's. */
export const twinOver = async (place, marks, key) => {
  const other = twinOf(place), mark = marks.find((one) => one.key === key) || marks[0]; if (!other || !mark) return {}; const { at, r } = twinAt(other, marks.find(({ dock }) => !dock) || mark), { skin, rim } = await twinSkin(other), { up, turn } = siteOn({ lng: mark.lng, lat: mark.lat, r: 1, km: 1, low: 1 }), away = turn.clone().invert();
  return { twin: { ...hangs({ at: V(at), r }, { r: 1 }, up, (way, out = false) => way.applyQuaternion(out ? turn : away)), skin: other.key, rim }, pictures: { [other.key]: skin } };
};

/** `made`: what fly/places.js placeToFly gave; `mark`: where his city is; `bars`: the four of the world. Gives { painted (for walk/scene.js), sky (for createFly's `heavens`), sunAt(way) (its sun has gone on, as fly/ has it), dispose }. */
export const createSkies = ({ made, mark, bars }) => {
  const [ball] = made.balls, site = siteOn({ lng: mark.lng, lat: mark.lat, ...ball }), away = site.turn.clone().invert(), here = (way, out = false) => way.applyQuaternion(out ? site.turn : away), toSun = here(V(made.sun).normalize()), beside = made.giant || made.twin;
  // (The giant beside the moon he comes to, or the other of two worlds, is there already as a ball: here it hangs just where that one does, wherever he lands and as long as he stays.)
  const now = () => ({ at: V(made.balls[1].at), r: made.balls[1].r, pole: V(made.giant?.pole || [0, 1, 0]), lies: made.giant ? V(made.giant.pole).normalize() : null, ...made.besideNow?.() }), over = (up) => hangs(now(), ball, up, here), rings = made.giant?.rings;
  const first = beside && over(site.up), sky = heavensOf(made.place, bars, made.giant ? { over: { ...first, rings: rings ? [rings.colour, rings.from, rings.to, rings.much] : null } } : first ? { twin: { ...first, skin: made.twin.key, faced: true } } : {});
  const painted = paintHeavens(sky, { pictures: made.giant?.skin.winds ? { [sky.bodies[0].skin]: smallGiant(made.giant.skin, 1024, 512) } : {} }); if (made.giant) painted.over = (up) => painted.hang(over(up));
  // (The other of two worlds is so near, and so large, that he would see any difference: the sky over the ground has the picture his ship has of it, made anew when he has gone some way or the Sun has. `shown`: how bright finish.js makes this picture.)
  const face = made.twin ? new WebGLRenderTarget(1024, 1024, { depthBuffer: false }) : null, from = V(), lit = V(); if (face) painted.over = (up, fly, shown) => { const { own } = painted; own.skShown.value.copy(shown); if (own.skFaceX.value.w && up.angleTo(from) < 0.002 && fly.lit.sun.angleTo(lit) < 0.01) return; from.copy(up); lit.copy(fly.lit.sun); const { right, above, near } = fly.portrait(up.clone().multiplyScalar(ball.r), face); own.skFace.value = face.texture; own.skFaceX.value.set(...here(right).toArray(), near); own.skFaceY.value.copy(here(above)); };
  const grain = { value: createGrain() }, shell = createShell(painted, { grain, without: beside ? 1 : 0 }); shell.mesh.quaternion.copy(site.turn); shell.place(toSun); const star = createStar(painted.heavens.suns[0], new Vector3(...made.sun)), group = new Group(); group.add(shell.mesh, ...(star ? [star.group] : []));
  return { painted, sunAt(way) { shell.place(here(way.clone().normalize())); star?.place(way); }, sky: { group, set: (seen) => star?.set(seen), dispose() {} }, dispose() { star?.dispose(); shell.dispose(); painted.dispose(); face?.dispose(); grain.value.dispose(); } };
};
