/*! Open Historia — what an evening looks like © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The scene maker's ready moves (SceneMaker/js/move/starts.js) for an evening's picture: standing, sitting, dancing, a hug, a kiss. They were made in the living
// room, so sitting is moved to where the bench of a bar is. Two men stand and sit as the man of a move does, one of them as in a looking-glass. Pure.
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
// (Made for a sofa, his left arm lay along its back; the back of a bench is higher and swallowed it. The hand lies on his knee instead.)
const handDown = (pose, n, all) => ({ ...pose, him: { ...pose.him, handL: copy(all[0].him.handR) }, links: [...pose.links.filter((one) => !(one.who === "him" && one.part === "handL")), { key: "ownknee", who: "him", give: 0.5, part: "handL", side: "L", at: [0.1, 0] }] });
const alone = (pose, him) => ({ ...pose, him, links: pose.links.filter((one) => one.who === "him" && one.key.startsWith("own")), act: pose.act?.key === "talk" ? { ...pose.act, who: "him" } : null });
// (Only the first pose of sitting: in the others he has a hand of hers.)
const twoMen = (move, middle) => ({ ...move, poses: move.poses.slice(0, 1).map((pose) => { const { both, him, her, links, act } = alone(copy(pose), turned(pose.him, middle)); return { ...alone(pose, pose.him), more: { 2: { both, him, her, links, act } } }; }) });

/** The move of an evening, for sceneStage.jsx: { key, name, shown }. `doing`: "stand", "sit", "dance", "hug" or "kiss"; `room`: runtime/talk/evening.js roomOf; `him`, `other`: how the two look; `drawn`: "her" or "him". */
export const eveningMove = ({ doing, room, him, other, drawn }) => {
  const made = STARTS.find((one) => one.key === READY[doing]).make(), seat = doing === "sit" ? SEAT[room.place] : null, men = drawn !== "her", sits = doing === "sit" ? { ...made, poses: made.poses.map(handDown) } : made, move = men ? twoMen(sits, MIDDLE[doing]) : sits;
  if (seat) for (const pose of move.poses) for (const both of [pose.both, pose.more?.[2]?.both]) if (both) { both.x += seat.x; both.z += seat.z; }
  const me = him || { shape: {}, look: {} };
  return { key: `${doing}:${room.place}`, name: SAID[doing], shown: { ...move, ...room, others: [], people: { him: me, her: men ? NOBODY : other }, ...(men ? { on: "1", more: { 2: { people: { him: other, her: NOBODY } } } } : {}) } };
};
