/*! Open Historia — what an evening looks like © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The scene maker's ready moves (SceneMaker/js/move/starts.js) for an evening's picture: standing, sitting, dancing, a hug, a kiss. They were made in the living
// room, so sitting is moved to where the bench of a bar is. Two men stand and sit as the man of a move does, one of them as in a looking-glass. Pure.
import { turnBody } from "../../../SceneMaker/js/move/ready.js";
import { STARTS } from "../../../SceneMaker/js/move/starts.js";

const READY = Object.freeze({ stand: "fresh", sit: "talk", dance: "dance", hug: "hug", kiss: "kiss" });
// i18n-ignore: what a screen reader says of the picture is put together in sceneStage.jsx.
const SAID = Object.freeze({ stand: "together", sit: "sitting together", dance: "dancing", hug: "holding each other", kiss: "kissing" });
// How far the bench of a bar is from the sofa of a home (SceneMaker/js/stage/places.js).
const SEAT = Object.freeze({ cafe: { x: -0.15, z: -0.66 } });
// The line two men are mirrored about, sitting and standing.
const MIDDLE = Object.freeze({ sit: 0.23, stand: 0.04 });
const NOBODY = Object.freeze({ shape: {}, look: {}, away: true });
const copy = (value) => JSON.parse(JSON.stringify(value));

const turned = (him, middle) => {
  const p = copy(him); p.hips.x = 2 * middle - p.hips.x; p.hips.yaw *= -1; p.hips.tilt *= -1; p.hips.roll *= -1; p.chest.turn *= -1; p.chest.side *= -1; p.head.turn *= -1; p.head.tilt *= -1;
  [p.handL, p.handR] = [p.handR, p.handL]; [p.footL, p.footR] = [p.footR, p.footL]; for (const foot of [p.footL, p.footR]) { foot.x = 2 * middle - foot.x; foot.turn *= -1; } return p;
};
// Where their hands lie while they sit. (His left arm lay along the sofa's back, which the higher back of a bench swallowed and a lower one left in the air.) At first hers are together in her
// lap and his lie on his thighs, one further forward than the other (together in his lap they tore the hem of a wide shirt); later, when one of them has a hand of the other's, his left one lies on his knee.
const LAP = ["handL", "handR"];
const inLap = (pose, who) => ({ ...pose, [who]: { ...pose[who], ...Object.fromEntries(LAP.map((part) => [part, { ...pose[who][part], shape: "curled" }])) }, links: [...pose.links.filter((one) => one.who !== who || !LAP.includes(one.part)), ...LAP.map((part) => ({ key: "ownhands", who, part, at: [0, 0], give: 0.5 }))] });
const onThighs = (pose) => ({ ...pose, him: { ...pose.him, handL: copy(pose.him.handR), chest: { ...pose.him.chest, lean: 9 } }, links: [...pose.links.filter((one) => one.who !== "him" || !LAP.includes(one.part)), ...[["handL", "L", 0.1], ["handR", "R", -0.5]].map(([part, side, ahead]) => ({ key: "ownknee", who: "him", part, side, at: [ahead, 0.3], give: 0.5 }))] });
const onKnee = (pose, all) => ({ ...pose, him: { ...pose.him, handL: copy(all[0].him.handR) }, links: [...pose.links.filter((one) => !(one.who === "him" && one.part === "handL")), { key: "ownknee", who: "him", give: 0.5, part: "handL", side: "L", at: [0.1, 0] }] });
const handDown = (pose, n, all) => (n ? onKnee(pose, all) : inLap(onThighs(pose), "her"));
// In a hug their hands lie flat on each other's back. (`put`, where a hand had come to lie on the two it was made with, left it in the air beside anybody of another build: it is found afresh.)
const ON_BACK = Object.freeze({ him: { handL: [0, 0.4], handR: [-0.3, -0.2] }, her: { handL: [0.1, 0.6], handR: [-0.3, 0.8] } });
const held = (pose) => ({ ...pose, links: pose.links.map((one) => { if (one.key !== "back") return one; const { put, ...rest } = one; return { ...rest, at: [...ON_BACK[one.who][one.part]] }; }) });
// Standing and talking: half turned to each other and half to whoever looks on, the weight on one leg and then on the other, the hands with something to do, and each of them saying something in turn. [him, her] of each: how
// they stand (degrees round, which leg bears them), where their hands lie, and their faces; `lean`: how the chest goes with it.
const STANDING = Object.freeze([
  { hold: 7, who: "both", hands: 0.6, mood: 0.45, him: { yaw: 58, on: 1, lean: 1, own: [["ownhip", "handL", "L"]], face: "smile" }, her: { yaw: -56, on: 0, lean: 2, own: [["ownhands", "handL"], ["ownhands", "handR"]], face: "smile" } },
  { hold: 6, who: "her", hands: 0.7, mood: 0.55, him: { yaw: 50, on: 0, lean: 4, own: [["ownarm", "handL", "R"], ["ownarm", "handR", "L"]], face: "amused" }, her: { yaw: -60, on: 1, lean: 0, own: [["ownhip", "handR", "R"]], face: "grin" } },
  { hold: 6, who: "him", hands: 0.7, mood: 0.35, him: { yaw: 62, on: 1, lean: 2, own: [], face: "smile" }, her: { yaw: -52, on: 0, lean: 3, own: [["ownarm", "handL", "R"]], face: "smile" } },
]);
const stands = (person, { yaw, on, lean, face }) => {
  const p = copy(person), m = on === 1 ? 1 : -1, a = yaw * Math.PI / 180, put = (k, ahead, out, turn, knee) => { const s = k === "footL" ? 1 : -1; Object.assign(p[k], { x: p.hips.x + Math.sin(a) * ahead + Math.cos(a) * out * s, z: p.hips.z + Math.cos(a) * ahead - Math.sin(a) * out * s, up: 0, turn: turn * s, lift: 0, knee }); };
  turnBody(p, yaw - p.hips.yaw); put(on ? "footR" : "footL", -0.015, 0.07, 9, 2); put(on ? "footL" : "footR", 0.1, 0.15, 24, 13); Object.assign(p.hips, { tilt: -4.6 * m }); Object.assign(p.chest, { turn: -3.5 * m, side: 6 * m, lean }); Object.assign(p.head, { turn: 0, nod: 0, tilt: -3 * m, look: "eyes" }); p.face = { key: face, much: 1 }; return p;
};
const clasped = (person, { own }) => { for (const [key, part] of own) if (key === "ownhands") person[part].shape = "curled"; return person; };   // (hands that hold each other are half closed)
const standing = (move) => ({ ...move, poses: STANDING.map(({ hold, who, hands, mood, him, her }) => { const [from] = move.poses, own = (w, list) => list.map(([key, part, side]) => ({ key, who: w, part, ...(side ? { side } : {}), at: [0, 0], give: 0.5 })); return { ...copy(from), time: 1.7, hold, him: clasped(stands(from.him, him), him), her: clasped(stands(from.her, her), her), links: [...own("him", him.own), ...own("her", her.own)], act: { key: "talk", who, hands, mood } }; }) });
// In a skirt or a dress nobody has a foot up on the seat (its cloth went through the leg of whoever sat beside her): her knees are together and turned to him, both feet on the floor.
const skirted = (look) => { const wear = look?.look?.wear || {}; return /skirt/.test(wear.bottom || "") || Boolean(wear.onepiece && wear.onepiece !== "none"); };
const kneesDown = (pose) => { const her = copy(pose.her), { x, z } = her.hips; Object.assign(her.hips, { yaw: -40, tilt: -2 }); Object.assign(her.chest, { turn: -14, side: 3 }); Object.assign(her.footL, { x: x - 0.12, z: z + 0.49, up: 0, turn: 10, lift: 0, knee: -2 }); Object.assign(her.footR, { x: x - 0.24, z: z + 0.45, up: 0, turn: 4, lift: 0, knee: 0 }); return { ...pose, her }; };
const alone = (pose, him) => ({ ...pose, him, links: pose.links.filter((one) => one.who === "him" && one.key.startsWith("own")), act: pose.act?.key === "talk" ? { ...pose.act, who: "him" } : null });
// (Only the first pose of sitting: in the others he has a hand of hers.)
const twoMen = (move, middle) => ({ ...move, poses: move.poses.slice(0, 1).map((pose) => { const { both, him, her, links, act } = alone(copy(pose), turned(pose.him, middle)); return { ...alone(pose, pose.him), more: { 2: { both, him, her, links, act } } }; }) });

// Through his own eyes: how high the camera looks at somebody of 167 cm, from how far, and how far they are turned to it, sitting in a bar, on a sofa, and standing. `taller`: how much of what they are taller goes into that.
const EYES = Object.freeze({ cafe: { y: 1.07, far: 1.7, yaw: 8, pitch: 1, taller: 0.5 }, living: { y: 1.08, far: 1.75, yaw: 5, pitch: 1, taller: 0.5 }, stand: { y: 1.5, far: 1.7, yaw: 0, pitch: 0, taller: 1 } }), USUAL = Object.freeze({ her: 167, him: 180 });
/** Whoever he is with as he sees them, standing or sitting: only they are in the picture, looking at him. `face`: one of runtime/talk/faces.js, or "" for how they are by themselves; `talks`: they are saying something. */
export const throughHisEyes = ({ doing, room, him, other, drawn, face = "", talks = false }) => {
  // (A man is the man of the move, so that he sits and stands as one.)
  const who = drawn === "her" ? "her" : "him", sits = doing === "sit", { shown } = eveningMove({ doing, room, him: who === "him" ? other : him, other: who === "him" ? him : other, drawn: "her" }), from = (sits && EYES[room.place]) || (sits ? EYES.living : EYES.stand);
  const pose = copy(shown.poses[0]), one = pose[who]; turnBody(one, from.yaw - one.hips.yaw); Object.assign(one.chest, { turn: 0 }); Object.assign(one.head, { look: "camera", turn: 0, nod: 5 }); one.face = { key: face || "calm", much: 1 };
  const poses = [{ ...pose, links: pose.links.filter((link) => link.who === who && link.key.startsWith("own")), act: talks ? { key: "talk", who, hands: 0.35, mood: 0.3 } : null }];
  return { key: `${doing}:${room.place}:${face}:${talks ? "talks" : ""}`, name: "They are in front of you", alone: true, shown: { ...shown, poses, view: [[pose.both.x + one.hips.x, from.y + from.taller * ((other?.shape?.height || USUAL[who]) - USUAL.her) / 100, pose.both.z + one.hips.z], from.far, from.yaw, from.pitch], people: { him: who === "him" ? other : NOBODY, her: who === "her" ? other : NOBODY } } };
};

/** The move of an evening, for sceneStage.jsx: { key, name, shown }. `doing`: "stand", "sit", "dance", "hug" or "kiss"; `room`: runtime/talk/evening.js roomOf; `him`, `other`: how the two look; `drawn`: "her" or "him"; `still`: for Reduce motion, where only the first picture is seen: a hug or a kiss is then seen and not how they come to it. */
export const eveningMove = ({ doing, room, him, other, drawn, still = false }) => {
  const made = STARTS.find((one) => one.key === READY[doing]).make(), seat = doing === "sit" ? SEAT[room.place] : null, men = drawn !== "her", dressed = doing === "sit" && !men && skirted(other) ? { ...made, poses: made.poses.map(kneesDown) } : made, sits = doing === "stand" ? standing(made) : doing === "sit" ? { ...dressed, poses: dressed.poses.map(handDown) } : doing === "hug" ? { ...made, poses: made.poses.map(held) } : dressed, move = men ? twoMen(sits, MIDDLE[doing]) : sits;
  if (seat) for (const pose of move.poses) for (const both of [pose.both, pose.more?.[2]?.both]) if (both) { both.x += seat.x; both.z += seat.z; }
  if (still && ["hug", "kiss"].includes(doing) && move.poses.length > 1) move.poses.shift();
  const me = him || { shape: {}, look: {} };
  return { key: `${doing}:${room.place}`, name: SAID[doing], shown: { ...move, ...room, others: [], people: { him: me, her: men ? NOBODY : other }, ...(men ? { on: "1", more: { 2: { people: { him: other, her: NOBODY } } } } : {}) } };
};
