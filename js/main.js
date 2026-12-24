// Puts the four parts together: the place, the people, the movement and the page. In his game this is the one thing that is called:
//   const maker = await openMaker(element, { base, ask, reach, back });   …   maker.dispose();
import { createMover, ACTS, FACES, FINGERS, LINKS, LOOKS, PARTS, READY, STARTS, blankPose, blankAnimation, copyPose, mend, mendAnimation } from "./move/move.js";
import { createLoading, startPage } from "./page/page.js";
import { loadPeople, COLOURS, DEFAULT_LOOK, EYE_COLOURS, HAIR_COLOURS, SHAPES, SKINS, WARDROBE } from "./people/people.js";
import { createExtras, joinExtras, KINDS as EXTRAS, MOST as EXTRAS_MOST, SLIDERS as EXTRA_SLIDERS, SPOTS as EXTRA_SPOTS, mendAll as mendExtras } from "./parts/parts.js";
import { createPieces, mendPieces, PIECES, PIECES_MOST, PIECE_SLIDERS } from "./parts/pieces.js";
import { loadInside } from "./people/inside.js";
import { createStage } from "./stage/stage.js";

export const lists = { ACTS, FACES, FINGERS, LINKS, LOOKS, PARTS, READY, STARTS, COLOURS, DEFAULT_LOOK, EYE_COLOURS, HAIR_COLOURS, SHAPES, SKINS, WARDROBE, blankPose, blankAnimation, copyPose, mend, mendAnimation, EXTRAS, EXTRAS_MOST, EXTRA_SLIDERS, EXTRA_SPOTS, mendExtras, PIECES, PIECES_MOST, PIECE_SLIDERS, mendPieces };
const weak = () => (globalThis.navigator?.deviceMemory || 8) < 4 || (globalThis.navigator?.hardwareConcurrency || 8) < 4;

export const openMaker = async (root, { base = "assets/", ask = null, reach, back = null, light = weak(), quality = "auto" } = {}) => {
  let canvas = root.querySelector("canvas"); if (!canvas) { canvas = document.createElement("canvas"); root.prepend(canvas); }
  const loading = createLoading(root); let stage = null, cast = null, mover = null, page = null, extras = null, pieces = null, insides = null;
  const dispose = () => { page?.dispose(); mover?.dispose(); pieces?.dispose(); insides?.then((l) => l.forEach((x) => x.dispose())).catch(() => {}); extras?.him.dispose(); extras?.her.dispose(); cast?.dispose(); stage?.dispose(); page = mover = cast = stage = null; };
  try {
    const part = { room: 0, people: 0 }, tell = () => loading.at(part.room * .4 + part.people * .6, part.people < 1 ? "Getting everybody dressed" : "Nearly there");
    loading.at(.02, "Getting the room ready");
    [stage, cast] = await Promise.all([createStage(canvas, { base, quality }).then((s) => { part.room = 1; tell(); return s; }), loadPeople({ light, base, onProgress: (k) => { part.people = k; tell(); } })]);
    const people = { him: cast.create("him"), her: cast.create("her") }; for (const who of ["him", "her"]) stage.setPerson(who, people[who]);
    mover = createMover({ ground: stage.ground, places: () => stage.places }); mover.attach("him", people.him); mover.attach("her", people.her);
    const worn = (who) => createExtras(people[who], { skin: () => people[who].skinHex || "#c99b7d", hair: () => people[who].hairHex || "#4a3022" }); extras = { him: worn("him"), her: worn("her"), join: () => joinExtras(extras.him, extras.her) }; pieces = createPieces(people);
    page = startPage({ root, canvas, stage, people, mover, extras, pieces, lists, xray: () => (insides ||= loadInside({ base }).then((lib) => ["him", "her"].map((w) => lib.attach(people[w], { kind: "human" }))).catch((e) => { insides = null; throw e; })), ask, back, ...(reach ? { reach } : {}) }); loading.done();
  } catch (e) { console.error(e); dispose(); loading.failed(/webgl/i.test(String(e?.message)) ? "This browser can't show 3D. Try Chrome, Edge or Safari." : "Something didn't load. Check your connection and try again.", () => location.reload()); return null; }
  return { dispose, stage, mover, get people() { return cast; }, page };
};
