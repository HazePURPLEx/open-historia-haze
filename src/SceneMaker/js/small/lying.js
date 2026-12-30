// In bed, under the covers. Each: { key, label, place, pose(p), move, covers: { edge }, wear, view: [point, how far, yaw, pitch] }.
import { tell } from "./alive.js"; import { PROP, REST, hands, legs, lie, link, other } from "./kit.js"; import { STATES } from "./states.js";
// The low one's head stays on the pillow, and the other comes all the way down to it, on the forearms; a hand by the other's head, close by the hair.
const above = (top) => (p) => {
  const low = other(top), x = -.36, z = -1.42; lie(p, low, { x, z }, {}, { nod: 2 }); legs(p, low, x, z, .86, .10, 0); for (const [f, k] of [["footL", 16], ["footR", -16]]) p[low][f].turn = k; lie(p, top, { x, z: z + (top === "him" ? -.03 : .03), up: .03, yaw: 180, lean: 86 }, { lean: 2 }, { nod: 4 }); legs(p, top, x, z, .92, -.05, .02, { lift: 72, knee: 0, turn: 0 }); hands(p, top, { ...PROP, out: .02, up: .46, fwd: .36, elbow: 55, bend: 0 }); if (top === "him") p.him.handR = { ...p.him.handR, out: .32, up: -.46, fwd: .38, elbow: 0 }; hands(p, low, { ...REST, out: .3, up: -.6, fwd: .3, elbow: 20, turn: 0 });
  p.links = [link("kiss", top, null, { style: "peck", tilt: .8, give: 1 }), link("neck", low, "handR"), link("back", low, "handL", { at: [top === "him" ? .5 : 0, 0] })];
};
// On their sides, face to face, on the pillow on the left: he turned to +x, she to -x. Their arms go down along them, but for the hands that are joined to something.
const DOWN = { out: .10, up: -.60, fwd: .30, elbow: 10, turn: 0 }, ALONG = { out: 0, up: -.80, fwd: .22, elbow: 0, turn: 0 }, ARMDOWN = { out: -.10, up: -.78, fwd: .34, elbow: -30, turn: 0 };
const facing = (links, { gap = .36, nod = [6, -4], top = ALONG } = {}) => (p) => {
  const z = -1.42, x = -.40; lie(p, "him", { x: x - gap / 2, z, roll: 80 }, { lean: 4 }, { nod: nod[0] }); lie(p, "her", { x: x + gap / 2, z: z + .02, roll: -80 }, { lean: 4 }, { nod: nod[1] }); legs(p, "him", x - gap / 2 + .02, z, .84, .02, .02); legs(p, "her", x + gap / 2 - .02, z, .80, .02, .02);
  hands(p, "him", REST, { handL: DOWN, handR: top }); hands(p, "her", REST, { handR: DOWN, handL: top }); p.links = links;
};
// Both turned to -x, he behind her, his arm over her and his hand on her shoulder.
const behind = (p) => {
  const z = -1.42, x = -.46; lie(p, "her", { x, z: z + .04, roll: -46 }, { lean: 6 }, { nod: 6, turn: -32 }); lie(p, "him", { x: x + .27, z, roll: -78 }, { lean: 6, side: -14 }, { nod: 10, turn: -4 }); legs(p, "her", x - .02, z, .82, .02, .02); legs(p, "him", x + .26, z, .86, .02, .02);
  hands(p, "her", REST, { handR: { ...DOWN, up: -.8, fwd: .15 }, handL: ARMDOWN }); hands(p, "him", REST, { handR: { out: .1, up: -.85, fwd: .1 }, handL: { out: -.2, up: 0, fwd: .6, elbow: 20 } }); p.links = [link("arm", "him", "handL", { side: "L", at: [-1, 0] })];
};
// He on his back, her head on his shoulder and her hand on his chest.
const chest = (p) => {   // (his arm behind her, his hand on her hair)
  const z = -1.40, x = -.50; lie(p, "him", { x, z }, {}, { nod: 20, turn: 16 }); lie(p, "her", { x: x + .31, z: z + .08, roll: -72 }, { lean: 6, side: 6 }, { nod: 4 }); legs(p, "him", x, z, .88, .10); legs(p, "her", x + .27, z + .02, .80, .02, .04);
  hands(p, "him", { ...REST, out: .25, up: -.88, fwd: .06, elbow: 0 }); p.him.handL.elbow = 80; hands(p, "her", REST, { handR: { out: .1, up: -.8, fwd: .1 } }); p.links = [link("headshoulder", "her", null, { side: "L" }), link("chest", "her", "handL", { side: "R", at: [.5, 0] }), link("hair", "him", "handL", { side: "L", at: [-.5, 0] })];
};
// She more on her front than on her side, her face to -x; he on his side behind her, close enough to kiss her shoulder.
const shoulder = (p) => {
  const z = -1.42, x = -.46; lie(p, "her", { x, z, roll: -96 }, { lean: 4 }, { turn: 14, nod: 4 }); lie(p, "him", { x: x + .28, z: z + .09, roll: -76 }, { lean: 6, side: 8 }, { nod: 16 }); legs(p, "her", x, z, .84, .03, .02); legs(p, "him", x + .27, z + .13, .80, .02, .02);
  hands(p, "her", REST, { handL: ARMDOWN, handR: { out: .1, up: -.8, fwd: .05 } }); hands(p, "him", REST, { handR: { out: .1, up: -.8, fwd: .1 }, handL: ALONG }); p.links = [];
};
// She on her front, her face to -x; he lies on her back, his face by hers. `hand`: his over hers on the pillow.
const back = ({ hand = false } = {}) => (p) => {
  const z = -1.42, x = -.42; lie(p, "her", { x, z, roll: -160 }, { lean: -4 }, { turn: 66, nod: 0 }); legs(p, "her", x, z, .84, -.05, .02, { lift: 60, knee: 0, turn: 0 }); lie(p, "him", { x: x + .06, z: z + .04, up: .10, yaw: 180, lean: 84 }, { lean: -4 }, { nod: 0, turn: 44 }); legs(p, "him", x, z, .92, -.06, .02, { lift: 72, knee: 0, turn: 0 });
  const low = { out: .30, up: -.55, fwd: .35, elbow: 0 }; hands(p, "her", REST, { handL: hand ? { out: .34, up: .16, fwd: .36, elbow: -20 } : ARMDOWN, handR: { out: .2, up: -.8, fwd: .05 } }); hands(p, "him", REST, { handL: hand ? { out: .2, up: .38, fwd: .27, elbow: 40 } : low, handR: low }); p.links = [link("kisscheek", "him", null, { side: "L" })];
};
const nape = (p) => { shoulder(p); Object.assign(p.her.hips, { roll: -140 }); Object.assign(p.her.head, { turn: 50 }); for (const f of ["footL", "footR"]) p.him[f].z += .04; Object.assign(p.him.chest, { side: -20, lean: 8 }); Object.assign(p.him.hips, { x: -.17, z: -1.38, roll: -88 }); Object.assign(p.him.handR, { out: .2, up: -.1, fwd: .3 }); p.links = [link("kisscheek", "him", null, { side: "L" })]; };
const tight = (p) => { above("him")(p); Object.assign(p.him.hips, { x: -.31 }); Object.assign(p.him.head, { turn: 6 }); Object.assign(p.her.head, { turn: -22, nod: 8 }); Object.assign(p.him.handL, { out: .34, up: -.35, fwd: .45, elbow: 0 }); p.links = [link("cheeks", "him", null, { side: "L", give: .9 }), link("neck", "her", "handL"), link("back", "her", "handR", { at: [.6, 0] })]; };
// The one above bends to the side of the other's neck, the other's head turned away from it. `s`: 1 turned to +x, -1 to -x.
const necks = (top, s) => (p) => { const low = other(top); above(top)(p); Object.assign(p[top].hips, { x: -.36 - s * .03, z: -1.36 }); Object.assign(p[top].chest, { lean: 0 }); Object.assign(p[top].head, { turn: -s * 14, nod: 0 }); Object.assign(p[low].head, { turn: s * 40, tilt: 0, nod: 4 }); Object.assign(p[top][s > 0 ? "handR" : "handL"], { out: .30, up: -.50, fwd: .38, elbow: 0 }); Object.assign(p[low][s > 0 ? "handL" : "handR"], { out: .14, up: -.86, fwd: .04, elbow: 0 }); p.links = [link("kisscheek", top, null, { side: s > 0 ? "R" : "L", give: 1 }), link("arm", low, s > 0 ? "handR" : "handL", { side: s > 0 ? "L" : "R", at: [-1, 0] })]; };
// The covers up to their chins, face to face.
const hidden = (p) => { facing([link("brows", "him"), link("waist", "him", "handR", { side: "L" })], { gap: .34 })(p); };
// ── how they move ── A beat: [when, state, how long it takes to get there, what else]. "kiss>look>.2": a fifth of the way from the kiss to the look: the stop just before it. One leads, the other answers a little `late`.
// One of them pulls the covers up a little: the hem goes with it.
const hem = { find: ({ scene }) => { hem.mesh = [...scene.children].reverse().find((o) => o.isMesh && !o.frustumCulled && o.geometry.attributes.color) || null; }, mesh: null };
const lead = (key, long, late, score, more = {}) => tell({ long, late, states: STATES[key], score, ...more });
const scene = (key, label, pose, told, edge, view, more = {}) => ({ key, label, place: "bedroom", pose, ...told, covers: { edge }, view, ...more });
const CHEST = STATES.chest;
export const LYING = [
  scene("above-him", "Close, him above", above("him"), lead("above-him", 22.4, { her: .45 }, [
    [0, "look", 2.4], [2.9, "look", .5, { both: { eyes: 1 } }], [3.8, "kiss>look>.2", 1.5], [6.1, "kiss", 1], [8.5, "rest", 1.7, { as: "kiss" }], [10.6, "brush", 1.7], [13.0, "kiss2>look>.2", 1.4, { him: { smile: .4 } }], [14.6, "kiss2>look>.32", .7, { him: { eyes: 1 }, her: { smile: .5, shut: .3 } }], [15.7, "kiss2", .9], [18.6, "kiss2>look>.5", 1.6, { as: "look", both: { smile: .55, shut: .3 } }],
  ]), -1.84, [[-.34, .86, -1.94], 1.4, 96, 14]),
  scene("above-her", "Close, her above", above("her"), lead("above-her", 20.8, { him: .4 }, [
    [0, "look", 2.2, { her: { smile: .5 } }], [2.6, "look", .5, { her: { eyes: 1 } }], [3.4, "kiss>look>.24", 1.4], [5.4, "kiss>look>.1", .8, { him: { smile: .4 } }], [6.4, "kiss", .9], [9.3, "rest", 1.9, { as: "kiss" }], [11.6, "rest>look>.35", 1.3, { as: "look", both: { laugh: .45, shut: .4 } }], [13.8, "rest>look>.14", 1.2], [15.4, "rest", .8, { as: "kiss" }], [17.6, "kiss", 1.6],
  ]), -1.84, [[-.34, .86, -1.93], 1.5, 92, 13]),
  scene("facing", "Face to face", facing([link("kiss", "him", null, { style: "slow", tilt: .4 }), link("waist", "him", "handR", { side: "L" }), link("neck", "her", "handL")]), lead("facing", 21.6, { her: .4 }, [
    [0, "look", 2.3], [2.8, "look", .6, { both: { eyes: 1, smile: .3 } }], [3.8, "kiss>look>.22", 1.5], [6.0, "kiss", 1], [8.8, "brush", 1.9, { her: { shut: .9, smile: .5 } }], [11.6, "kiss2>look>.2", 1.6], [13.6, "kiss2", 1, { her: { late: -.2 } }], [16.4, "rest", 1.6, { as: "kiss" }], [18.8, "rest>look>.4", 1.4, { as: "look", both: { smile: .6 } }],
  ], { slides: [{ who: "him", k: "R", by: [.05, 0, -.12] }] }), -1.79, [[-.38, .74, -2.0], 1.25, 24, 64]),
  scene("behind", "He holds her from behind", behind, lead("behind", 22.8, { her: .5 }, [
    [0, "draw>look>.6", 2.4, { as: "look", him: { slide: .1 } }], [3.2, "look", 1.6], [6.2, "draw>look>.2", 1.8, { him: { slide: .5 } }], [8.0, "draw", 1, { as: "kiss", him: { slide: .8 }, her: { smile: .5, kiss: 0, shut: .95 } }], [11.2, "kiss>draw>.3", 2, { as: "brush", him: { slide: 1 } }], [13.4, "kiss", 1.2, { him: { slide: 1 }, her: { kiss: 0, smile: .5, shut: .96 } }], [17.0, "rest>draw>.4", 2.2, { him: { slide: .5, shut: .6, grip: .8 }, her: { smile: .5, shut: .4 } }], [20.2, "draw>look>.35", 1.8, { as: "look", him: { slide: .2 } }],
  ], { slides: [{ who: "him", k: "L", to: ["upperarm01.L", "lowerarm01.L", .3] }] }), -1.755, [[-.42, .78, -1.94], 1.4, -50, 48]),
  scene("chest", "Her head on his shoulder", chest, lead("chest", 24, { her: .5 }, [
    [0, "near", 2.4, { him: { smile: .35, slide: .3 }, her: { shut: .55 } }], [3.6, "look", 2.4, { him: { late: .5 }, her: { late: 0 } }], [7.6, "kiss>look>.25", 2, { as: "look" }], [9.4, "kiss", 1.3, { him: { slide: .2, late: .1 }, her: { kiss: 0, smile: .5, shut: .95 } }], [12.8, "near", 2, { him: { slide: 1, grip: .9, shut: .55 }, her: { shut: .9, smile: .5 } }], [16.4, "near>look>.7", 2, { as: "look", him: { slide: .6 }, both: { laugh: .5 } }], [18.8, "look", 1.4, { him: { slide: .4 } }], [21.6, "near>kiss>.5", 2, { him: { slide: .3, shut: .5 }, her: { shut: .7, smile: .4 } }],
  ], { slides: [{ who: "him", k: "L", by: [.04, -.006, .03] }, { who: "her", k: "L", by: [.07, .005, .05] }] }), -1.74, [[-.41, .73, -1.97], 1.35, -8, 60]),
  scene("asleep", "Asleep", chest, tell({ long: 25, states: CHEST, late: { her: .8 }, breathe: 1.5, score: [
    [0, "near", 3, { both: { shut: 1, smile: .15 } }], [8, "near>kiss>.45", 3, { both: { shut: 1, smile: .3 }, him: { grip: .7, slide: .5 } }], [11.5, "kiss", 2, { him: { shut: 1, kiss: .8 }, her: { shut: 1, smile: .4, kiss: 0 } }], [15.4, "near>kiss>.2", 3.4, { both: { shut: 1, smile: .25 }, him: { slide: .8, grip: .5 } }], [20.5, "near", 3.4, { both: { shut: 1, smile: .15 } }],
  ], slides: [{ who: "him", k: "L", by: [.04, -.006, .03] }] }), -1.76, [[-.44, .73, -1.98], 1.35, -22, 62], { light: .55 }),
  scene("brow", "Foreheads together", facing([link("brows", "him")]), lead("brow", 20.4, { her: .35 }, [
    [0, "rest", 2, { both: { shut: .98, smile: .3 } }], [3.6, "rest>look>.35", 1.6, { as: "look" }], [6.0, "look", 1.6, { both: { smile: .5 } }], [8.6, "look", .5, { both: { eyes: 1 } }], [9.4, "kiss>look>.2", 1.6], [11.6, "kiss", 1], [14.4, "kiss>rest>.6", 1.5, { as: "brush", both: { smile: .5, laugh: .3 } }], [16.8, "rest", 1.8, { both: { shut: .9, smile: .45 } }],
  ]), -1.84, [[-.39, .75, -2.03], 1.0, 0, 62]),
  scene("shoulder", "A kiss on her shoulder", shoulder, lead("shoulder", 22, { her: .5 }, [
    [0, "rest", 2.2, { him: { smile: .4 }, her: { smile: .3, shut: .5 } }], [3.2, "kiss>look>.25", 2, { as: "brink" }], [5.2, "kiss", 1.1, { her: { kiss: 0, smile: .5, shut: .95 } }], [8.0, "look", 2.4, { both: { smile: .5 }, her: { late: .1 } }], [13.0, "kiss>look>.3", 1.8, { as: "brink", her: { shut: .8, smile: .5 } }], [14.8, "kiss", 1, { her: { kiss: 0, smile: .4, shut: .95 } }], [18.0, "rest>look>.3", 2.2, { as: "look" }],
  ]), -1.755, [[-.42, .78, -1.94], 1.35, -58, 32]),
  scene("over", "Under the covers", hidden, lead("over", 19.2, { him: .3 }, [
    [0, "look", 1.8, { both: { laugh: .5, smile: .6 } }], [3.0, "nose", 1.3, { both: { laugh: .8, shut: .5, smile: .6 }, her: { slide: .3 } }], [6.0, "look>nose>.5", 1.4, { as: "look", her: { slide: 1, laugh: .4 } }], [8.6, "look", 1.5, { her: { slide: 1 } }], [10.6, "kiss>look>.2", 1.3, { her: { slide: 1 } }], [12.2, "kiss", .8, { her: { slide: 1 } }], [14.2, "nose", 1.4, { both: { laugh: 1, shut: .6, smile: .7 }, her: { slide: .6 } }], [16.8, "look", 1.6, { both: { laugh: .3, smile: .6 }, her: { slide: .1 } }],
  ], { then: hem.find, each: (v) => { if (hem.mesh) hem.mesh.position.z = -.022 * v.her.slide; }, done: () => { hem.mesh = null; } }), -1.815, [[-.38, .76, -2.02], 1.2, 4, 68]),
  scene("fingers", "Fingers together", facing([link("hold", "him", "handL", { side: "R", style: "palm", mid: [.04, -.08, -.24] })], { gap: .54 }), lead("fingers", 20, { her: .5 }, [
    [0, "look", 2.2], [3.6, "look>rest>.6", 1.8, { him: { grip: .7, smile: .5 }, her: { late: .3 } }], [5.4, "rest", 1.4, { her: { grip: .8, smile: .6, late: .4 } }], [8.6, "rest>look>-.35", 2, { both: { shut: .5, smile: .4 }, him: { grip: .3 } }], [12.0, "rest", 1.6, { both: { eyes: 1 } }], [14.4, "look", 1.8, { her: { grip: .7 } }], [17.2, "look", 1, { him: { grip: .8, smile: .55 }, her: { smile: .5 } }],
  ]), -1.80, [[-.37, .71, -2.01], .9, 0, 62]),
  scene("back", "Lying on her back", back(), lead("back", 21.6, { her: .5 }, [
    [0, "rest", 2, { him: { shut: .9, kiss: .5 }, her: { shut: .7, smile: .45 } }], [3.0, "temple", 2, { him: { shut: .8 }, her: { shut: .9, smile: .4 } }], [6.6, "temple>look>.5", 2, { as: "look" }], [9.0, "look", 1.6], [11.6, "kiss>look>.3", 1.8, { as: "brink" }], [13.4, "kiss", 1.1, { her: { kiss: 0, shut: .8, smile: .55 } }], [16.4, "kiss>temple>.3", 1.5, { as: "brush" }], [18.2, "kiss", 1, { her: { kiss: 0, shut: .95, smile: .5 } }],
  ]), -1.87, [[-.40, .83, -2.02], 1.15, -96, 12]),
  scene("back-near", "His hand over hers", back({ hand: true }), lead("back-near", 24, { her: .6 }, [
    [0, "temple", 2.6, { both: { shut: .97, smile: .3 } }], [4.6, "temple", 1, { him: { grip: .9, shut: .8 }, her: { shut: .95, smile: .5, grip: .6 } }], [7.4, "kiss>temple>.3", 2.2, { as: "brink" }], [9.4, "kiss", 1.2, { her: { kiss: 0, shut: .95, smile: .5 } }], [12.8, "kiss>look>.6", 2.4, { as: "look" }], [15.2, "look", 1.5], [18.0, "temple>look>.4", 2, { as: "brush" }], [20.4, "temple", 2, { both: { shut: .9, smile: .4 } }],
  ]), -1.87, [[-.46, .80, -2.03], 1.12, -106, 28]),
  scene("nape", "A kiss on the back of her neck", nape, lead("nape", 22.4, { her: .5 }, [
    [0, "rest", 2, { as: "brush", her: { shut: .5, smile: .4 } }], [3.0, "kiss>rest>.35", 1.8, { as: "brink" }], [5.2, "kiss", 1.2, { her: { kiss: 0, shut: .96, smile: .45 } }], [8.4, "rest>look>.45", 2, { as: "look" }], [10.6, "look", 1.7], [13.6, "rest>look>.3", 1.8, { as: "brush" }], [15.8, "kiss", 1.8, { her: { kiss: 0, shut: .96, smile: .5 } }], [19.4, "kiss>rest>.7", 1.8, { him: { shut: .7 }, her: { shut: .7, smile: .5 } }],
  ]), -1.80, [[-.42, .78, -1.96], 1.2, -74, 22]),
  scene("tight", "Holding each other tight", tight, lead("tight", 23.2, { her: .45 }, [
    [0, "rest", 2.4, { both: { shut: .97, smile: .35 }, her: { grip: .8 } }], [4.4, "rest>look>.5", 2, { as: "brush" }], [6.6, "look", 1.8], [9.2, "look", .5, { both: { eyes: 1 } }], [10.0, "kiss>look>.3", 1.5], [12.0, "kiss", 1.1, { her: { late: .2 } }], [15.4, "cheek>look>.3", 1.8, { as: "brush" }], [17.4, "cheek", 1, { as: "kiss", her: { kiss: 0, smile: .6, shut: .9, grip: .8 } }], [20.4, "cheek>rest>.6", 2, { as: "brush", both: { smile: .5 } }],
  ]), -1.87, [[-.36, .87, -1.95], 1.3, -98, 10]),
  scene("her-kisses", "She kisses his neck", necks("her", 1), lead("her-kisses", 23, { him: .45 }, [
    [0, "look", 2.4, { both: { smile: .5 } }], [4.0, "kiss>look>.4", 1.9, { as: "brink", him: { smile: .4 } }], [5.8, "kiss>look>.12", 1.1, { as: "brink" }], [7.0, "kiss", .9, { him: { kiss: 0, shut: .95, smile: .45, grip: .8 } }], [9.8, "kiss2>brush>.35", 1.5, { as: "brush" }], [11.4, "kiss2", 1, { him: { kiss: 0, shut: .95, smile: .5, grip: .6 } }], [14.2, "brush", 1.8, { her: { smile: .5, shut: .5 }, him: { smile: .5, shut: .6 } }], [17.0, "brush>look>.6", 1.8, { as: "look" }], [19.2, "look", 1.6, { both: { smile: .55, laugh: .25 } }],
  ]), -1.84, [[-.36, .85, -1.97], 1.4, 102, 6], { covers: { edge: -1.84, arms: true } }),
  scene("his-kisses", "He kisses her neck", necks("him", -1), lead("his-kisses", 22, { her: .45 }, [
    [0, "look", 2.4], [3.4, "look", .5, { him: { eyes: 1 } }], [4.4, "kiss>look>.35", 1.9, { as: "brink" }], [6.4, "kiss", 1.1, { her: { kiss: 0, shut: .96, smile: .4, grip: .8 } }], [9.4, "kiss2>rest>.4", 1.6, { as: "brush" }], [11.0, "kiss2", 1, { her: { kiss: 0, shut: .96, smile: .5, grip: 1 } }], [14.0, "rest", 1.8, { him: { shut: .9, kiss: .6 }, her: { shut: .8, smile: .5 } }], [16.8, "rest>look>.6", 1.8, { as: "look" }], [19.0, "look", 1.5, { both: { smile: .5 } }],
  ]), -1.87, [[-.36, .88, -2.0], 1.2, -101, 9]),
];
