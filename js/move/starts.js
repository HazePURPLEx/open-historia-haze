// Four to begin with, and a blank one. Each is made with the very calls the page makes (see `build`), so whatever they do he can do as well, and
// change. mover.start(key) makes one for the two as they are and the furniture as it stands; make() gives it as it is in the living room.
import { MADE } from "./made.js";
import { blankAnimation, copyPose } from "./pose.js";

const keep = (m, o) => ({ ...m.current(), ...o });
// Standing in the middle of the floor, `gap` apart, him on the left.
const apart = (m, gap, floor) => { m.pose(null); m.together({ gap }); if (floor) m.together({ move: floor }); return m; };
const face = (m, him, her, hl = "eyes", wl = "eyes") => { m.set("him", "face", "key", him); m.set("her", "face", "key", her); m.set("him", "head", "look", hl); m.set("her", "head", "look", wl); };

const LIST = [
  { key: "talk", label: "Talk", what: "Sitting on the sofa, talking and laughing", words: ["talk", "chat", "sit down with me"], place: "living", spot: "sofa-middle", build: (m, at) => {
    m.pose(null); if (at.seat) m.place("both", at.seat); else { apart(m, .95, at.floor); }
    if (at.seat) { m.ready("sitlegs", "her"); m.ready("sitturned", "him"); m.set("her", "hips", "yaw", m.get("her", "hips", "yaw") - 20); m.set("her", "chest", "turn", -16); } face(m, "smile", "smile"); m.act("talk", { who: "both", hands: .6, mood: .45 }); const a = keep(m, { hold: 8, time: 1.3 });
    // She leans in and touches his arm; he goes on.
    m.act("talk", { who: "him", hands: .4, mood: .75 }); m.set("her", "chest", "lean", 14); m.set("her", "chest", "turn", -22); m.link("arm", "her", { part: "handR", stay: true, give: .8 }); face(m, "grin", "grin"); const b = keep(m, { hold: 5, time: 1.4 });
    // He takes her hand.
    m.link("hold", "him", { part: "handL", side: "R", stay: true }); m.act("talk", { who: "her", hands: .5, mood: .3 }); m.set("him", "chest", "lean", 12); face(m, "tender", "smile", "eyes", "eyes"); const c = keep(m, { hold: 6, time: 1.6 }); return [a, b, c]; } },
  { key: "hug", label: "Hug", what: "She comes into his arms and they hold each other", words: ["hug", "hold me", "come here"], place: "living", spot: "middle", build: (m, at) => {
    apart(m, 1.05, at.floor); m.ready("standhip", "her"); face(m, "smile", "smile"); m.set("him", "handL", "turn", -35); const a = keep(m, { hold: .9, time: 1.9 });
    apart(m, .5, at.floor); m.link("chests", "him"); m.link("back", "him", { part: "handL", at: [.45, 0], stay: true }); m.link("back", "him", { part: "handR", at: [-.55, 0], stay: true }); m.link("neck", "her", { part: "handL", at: [.2, 0], stay: true }); m.link("back", "her", { part: "handR", at: [.5, 0], stay: true }); m.link("headshoulder", "her", { side: "R", stay: true }); face(m, "closed", "closed", "ahead", "ahead"); m.act("sway", { size: .35, tempo: 15 }); const b = keep(m, { hold: 4.2, time: 1.4 });
    apart(m, .52, at.floor); m.link("waist", "him", { part: "handL", side: "R" }); m.link("waist", "him", { part: "handR", side: "L", stay: true }); m.link("shoulder", "her", { part: "handL", side: "R", stay: true }); m.link("chest", "her", { part: "handR", side: "L", stay: true }); face(m, "tender", "smile"); const c = keep(m, { hold: 2.2, time: 1.8 }); return [a, b, c]; } },
  { key: "dance", label: "Dance", what: "A slow dance, close, turning on the spot", words: ["dance", "dance with me", "slow dance"], place: "living", spot: "middle", build: (m, at) => {
    apart(m, .6, at.floor); m.act("dance", { steps: "slow", holding: "close", tempo: 76, size: .45, hips: .5, near: .85, between: true, spin: .7, bounce: .12 }); face(m, "tender", "smile"); const a = keep(m, { hold: 12.6, time: 1.8 });
    m.act("dance", { steps: "side", holding: "neck", tempo: 76, size: .3, hips: .75, near: 1, between: true, spin: .35, bounce: .1 }); face(m, "smile", "closed", "eyes", "ahead"); const b = keep(m, { hold: 12.6, time: 1.9 }); return [a, b]; } },
  { key: "kiss", label: "Kiss", what: "He draws her in; a slow kiss that deepens, then forehead to forehead", words: ["kiss", "kiss me"], place: "living", spot: "middle", build: (m, at) => {
    apart(m, .62, at.floor); m.link("hold", "him", { part: "handL", side: "R", stay: true }); m.link("hold", "him", { part: "handR", side: "L", stay: true }); face(m, "tender", "tender"); const a = keep(m, { hold: 1.1, time: 1.5 });
    apart(m, .42, at.floor); m.link("waist", "him", { part: "handR", side: "L" }); m.link("cheek", "him", { part: "handL", side: "R", stay: true }); m.link("chest", "her", { part: "handR", side: "L", stay: true }); m.link("shoulder", "her", { part: "handL", side: "R", stay: true }); face(m, "tender", "tender", "lips", "lips"); const b = keep(m, { hold: .5, time: 1 });
    m.link("kiss", "him", { style: "slow", strength: .55 }); const c = keep(m, { hold: 3.6, time: 1 });
    m.changeLink(m.current().links.findIndex((l) => l.key === "kiss"), { style: "deep", strength: .75 }); m.link("small", "him", { part: "handR", at: [.4, 0], stay: true }); m.link("neck", "her", { part: "handL", stay: true }); m.link("hair", "her", { part: "handR", side: "L", stay: true }); const d = keep(m, { hold: 4.8, time: 1.1 });
    m.link("brows", "him", { stay: true }); m.link("cheek", "him", { part: "handL", side: "R", stay: true }); m.link("chest", "her", { part: "handR", side: "L", stay: true }); face(m, "tender", "smile", "ahead", "ahead"); const e = keep(m, { hold: 2.2, time: 1.6 }); return [a, b, c, d, e]; } },
  { key: "fresh", label: "Start fresh", what: "", words: [], place: "living", spot: "middle", build: (m, at) => { apart(m, .84, at.floor); return [keep(m, { hold: 1, time: 1.4 })]; } },
];
// `at`: { seat: a spot to sit on or null, floor: [x, z] where there is room to stand }.
export const buildStart = (m, key, at = {}) => { const s = LIST.find((l) => l.key === key) || LIST.at(-1); return { ...blankAnimation(), name: s.key === "fresh" ? "" : s.label, what: s.what, words: [...s.words], place: at.place || s.place, poses: s.build(m, at) }; };
export const STARTS = LIST.map(({ key, label, what, words, place, spot }) => ({ key, label, what, words, place, spot, make: () => { const a = MADE[key]; return a ? copyPose(a) : { ...blankAnimation(), name: key === "fresh" ? "" : label, what, words: [...words], place }; } }));
