// Four to begin with, and a blank one. Each is made with the very calls the page makes (see `build`), so whatever they do he can do as well, and
// change. mover.start(key) makes one for the two as they are and the furniture as it stands; make() gives it as it is in the living room.
import { MADE } from "./made.js";
import { blankAnimation, copyPose } from "./pose.js";
import { moveBody } from "./ready.js";

const keep = (m, o) => ({ ...m.current(), ...o });
// Standing in the middle of the floor, `gap` apart, him on the left.
const apart = (m, gap, floor) => { m.pose(null); m.together({ gap: gap + Math.max(0, m.touch() - .24) }); if (floor) m.together({ move: floor }); return m; };
// A little further from each other than arms round somebody ask for, so that there is room for a hand between them.
const room = (m, by) => { const p = m.current(); moveBody(p.him, -by / 2, 0); moveBody(p.her, by / 2, 0); m.pose(p); };
// Where they stood in an earlier pose, whatever has been joined since.
const asIn = (m, was) => { const p = m.current(); for (const w of ["him", "her"]) moveBody(p[w], was[w].hips.x - p[w].hips.x, was[w].hips.z - p[w].hips.z); m.pose(p); };
const face = (m, him, her, hl = "eyes", wl = "eyes") => { m.set("him", "face", "key", him); m.set("her", "face", "key", her); m.set("him", "head", "look", hl); m.set("her", "head", "look", wl); };

const LIST = [
  { key: "talk", label: "Talk", what: "Sitting on the sofa, talking and laughing", words: ["talk", "chat", "sit down with me"], place: "living", spot: "sofa-middle", build: (m, at) => {
    m.pose(null); if (at.seat) m.place("both", at.seat); else { apart(m, .95, at.floor); }
    if (at.seat) { m.together({ gap: .84 }); m.ready("sitback", "him"); m.ready("sitknee", "her"); m.together({ gap: .84 }); m.ready("feetdown", "her");   /* (apart before she turns to him as well as after: too near, her far foot was sent off his leg and into the seat) */ m.set("him", "hips", "yaw", m.get("him", "hips", "yaw") + 24); m.ready("feetdown", "him"); m.set("him", "chest", "turn", 14); m.set("him", "chest", "side", -4); m.ready("armback", "him"); } face(m, "smile", "smile"); m.act("talk", { who: "both", hands: .7, mood: .45 }); const a = keep(m, { hold: 8, time: 1.5 });
    // She leans in, a hand on his knee; he goes on.
    m.act("talk", { who: "him", hands: .45, mood: .75 }); m.set("her", "chest", "lean", 10); m.link(at.seat ? "knee" : "arm", "her", { part: "handL", side: "L", stay: true, give: .9 }); face(m, "grin", "grin"); const b = keep(m, { hold: 5, time: 1.6 });
    // He turns in and takes it.
    m.link("hold", "him", { part: "handR", side: "L", stay: true }); m.act("talk", { who: "her", hands: .55, mood: .3 }); m.set("him", "chest", "lean", 17); m.set("him", "chest", "turn", 22); face(m, "tender", "smile", "eyes", "eyes"); const c = keep(m, { hold: 6, time: 1.8 }); return [a, b, c]; } },
  { key: "hug", label: "Hug", what: "She comes into his arms and they hold each other", words: ["hug", "hold me", "come here"], place: "living", spot: "middle", build: (m, at) => {
    apart(m, 1.05, at.floor); m.ready("standhip", "her"); { const p = m.current(); moveBody(p.him, .2, 0); moveBody(p.her, .4, 0); m.pose(p); }   /* (he waits for her, and she has room for real steps) */ face(m, "smile", "smile"); m.set("him", "handL", "turn", -35); const a = keep(m, { hold: .9, time: 2.4 });
    apart(m, .5, at.floor); m.set("him", "chest", "lean", 9); m.set("him", "head", "nod", 12); m.set("him", "head", "tilt", 7); m.set("her", "chest", "lean", 5);   /* (he bends to her, and her head is on the side away from the arm she puts over his) */ const small = m.pair.b[1].stand < m.pair.b[0].stand * .85; /* (much shorter: her head on his chest, and her arms round his waist, as she can't reach his shoulder) */ m.link(small ? "headchest" : "headshoulder", "her", { side: "L" }); { const p = m.current(); moveBody(p.her, 0, .07); m.pose(p); }   /* (not so far to that side that both her arms go round the same side of him) */ m.link("chests", "him"); m.link("back", "him", { part: "handL", at: [-.05, 0], stay: true }); m.link("back", "him", { part: "handR", at: [-.75, 0], stay: true }); m.link(small ? "waist" : "back", "her", { part: "handL", side: "R", at: small ? [.6, .9] : [.1, 0], stay: true }); m.link(small ? "waist" : "back", "her", { part: "handR", side: "L", at: small ? [.3, .9] : [-.4, 0], stay: true }); face(m, "closed", "closed", "ahead", "ahead"); m.act("sway", { size: .5, tempo: 15 }); const b = keep(m, { hold: 4.2, time: 1.6 });
    apart(m, .52, at.floor); { const g = m.grab("her", "body"); if (g) m.drag([g[0], g[1], g[2] + .1]); m.release(); } m.link("waist", "him", { part: "handL", side: "R", stay: true }); m.link("waist", "him", { part: "handR", side: "L", stay: true }); m.link("shoulder", "her", { part: "handL", side: "R", stay: true }); m.link("chest", "her", { part: "handR", side: "L", stay: true }); face(m, "tender", "smile"); const c = keep(m, { hold: 2.2, time: 1.8 }); return [a, b, c]; } },
  { key: "dance", label: "Dance", what: "A slow dance, close, turning on the spot", words: ["dance", "dance with me", "slow dance"], place: "living", spot: "middle", build: (m, at) => {
    apart(m, .6, at.floor); m.act("dance", { steps: "slow", holding: "close", tempo: 76, size: .45, hips: .5, near: .85, between: true, spin: .7, bounce: .12 }); face(m, "tender", "smile"); const a = keep(m, { hold: 12.6, time: 1.8 });
    m.act("dance", { steps: "side", holding: "neck", tempo: 76, size: .3, hips: .75, near: 1, between: true, spin: .35, bounce: .1 }); m.link("shoulder", "her", { part: "handR", side: "L", stay: true }); face(m, "smile", "closed", "eyes", "ahead"); const b = keep(m, { hold: 12.6, time: 1.9 }); return [a, b]; } },
  { key: "kiss", label: "Kiss", what: "He draws her in; a slow kiss that deepens, then forehead to forehead", words: ["kiss", "kiss me"], place: "living", spot: "middle", build: (m, at) => {
    apart(m, .5, at.floor); m.link("waist", "him", { part: "handR", side: "L", stay: true }); m.link("hold", "him", { part: "handL", side: "R", stay: true }); m.link("arm", "her", { part: "handL", side: "R", stay: true }); face(m, "tender", "tender", "lips", "eyes"); const a = keep(m, { hold: .35, time: 1.25 });
    // Both his arms round her, and the kiss.
    apart(m, .42, at.floor); m.link("waist", "him", { part: "handR", side: "L", at: [0, .5] }); m.link("back", "him", { part: "handL", at: [.2, 0], stay: true }); m.link("chest", "her", { part: "handR", side: "L", stay: true }); m.link("shoulder", "her", { part: "handL", side: "R", stay: true }); face(m, "tender", "tender", "lips", "lips"); m.link("kiss", "him", { style: "slow", strength: .6 }); room(m, .05); const b = keep(m, { hold: 5, time: 1.1 });
    m.changeLink(m.current().links.findIndex((l) => l.key === "kiss"), { style: "deep", strength: .75 }); m.link("small", "him", { part: "handR", at: [.4, 0], stay: true }); m.link("neck", "her", { part: "handL", at: [-.5, 0], stay: true }); asIn(m, b); const c = keep(m, { hold: 6.2, time: 1.2 });
    // Out of breath, forehead to forehead.
    apart(m, .42, at.floor); m.link("brows", "him"); m.link("small", "him", { part: "handR", at: [.4, 0], stay: true }); m.link("cheek", "him", { part: "handL", side: "R", stay: true }); m.link("neck", "her", { part: "handL", at: [-.5, 0], stay: true }); m.link("chest", "her", { part: "handR", side: "L", stay: true }); face(m, "tender", "smile", "ahead", "ahead"); const d = keep(m, { hold: 1.5, time: 1.5 }); return [a, b, c, d]; } },
  { key: "fresh", label: "Start fresh", what: "", words: [], place: "living", spot: "middle", build: (m, at) => { apart(m, .84, at.floor); return [keep(m, { hold: 1, time: 1.4 })]; } },
];
// `at`: { seat: a spot to sit on or null, floor: [x, z] where there is room to stand }.
export const buildStart = (m, key, at = {}) => { const s = LIST.find((l) => l.key === key) || LIST.at(-1); return { ...blankAnimation(), name: s.key === "fresh" ? "" : s.label, what: s.what, words: [...s.words], place: at.place || s.place, poses: s.build(m, at) }; };
export const STARTS = LIST.map(({ key, label, what, words, place, spot }) => ({ key, label, what, words, place, spot, make: () => { const a = MADE[key]; return a ? copyPose(a) : { ...blankAnimation(), name: key === "fresh" ? "" : label, what, words: [...words], place }; } }));
