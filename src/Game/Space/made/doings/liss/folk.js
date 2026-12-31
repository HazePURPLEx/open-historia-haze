/*! Open Historia — made worlds: who lives in the island towns of the Liss, and what they do there © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One entry for each town, in the words of crowd/ofIsland.js. The wild islands have none: nobody lives there. `kept`: the net of its ways as it was worked out before; after a change to a town run scripts/space-age/liss-planet/folk.mjs again (until then it is worked out anew each time, which takes seconds).
const BACK = Math.PI, RIGHT = Math.PI / 2, LEFT = -Math.PI / 2;
/** Beside a long thing, on whichever side one can get to: so far off, and so far along it. */
const beside = (off, along) => along.flatMap((a) => [[a, -off, BACK], [a, off, 0]]), round = (off) => [[0, -off, BACK], [0, off, 0], [-off, 0, RIGHT], [off, 0, LEFT]], doors = (z) => ({ does: "door", at: [[0, z, 0], [0, z - 0.5, 0], [0, z - 1, 0]] });
const BENCH = { does: "seat", all: true, at: [[-0.5, -0.05, 0], [0.5, -0.05, 0]] }, END = { does: "view", all: true, at: [[4.6, 2.6, RIGHT], [-4.6, 2.6, LEFT], [4.4, -3, RIGHT]] }, RINGS = { place: [[4.6, 2.2], [-4.4, -2.6]], jettyend: [[-1.6, 2.8]] };
const COTTAGE = doors(-4.4);
export const FOLK = Object.freeze({
  // (The catch hangs to dry, nets are mended, fish is gutted on the long tables.)
  seyara: { many: 46, kept: () => import("./folk/seyara.js"), work: { fishrack: { does: "tend", at: beside(1.25, [-1.3, 1.3]), all: true }, netpoles: { does: "tend", at: beside(0.95, [-2.4, 1.6]), all: true }, longtable: { does: "stall", at: [[-1.55, 0.5, RIGHT], [1.55, -0.5, LEFT]], all: true }, traps: { does: "tend", at: round(1.5) }, crates: { does: "tend", at: round(1.5) }, shell: doors(-3.7), jettyend: END }, rings: RINGS },
  // (Fruit is dried and sold; somebody looks after each few beds.)
  velisse: { many: 48, kept: () => import("./folk/velisse.js"), work: { stall: { does: "stall", at: [[0, 1.35, 0], [0, -1.45, BACK]] }, fruitdrying: { does: "tend", at: beside(1.35, [-1.3, 1.3]), all: true }, vines: { does: "tend", at: round(1.7), most: 9 }, orchard: { does: "tend", at: round(1.6), most: 9 }, greens: { does: "tend", at: round(1.7), most: 6 }, crates: { does: "tend", at: round(1.5) }, home: doors(-3.3), bench: BENCH, jettyend: END }, rings: RINGS },
  // (Dockers at the crates and racks, between the halls and the ships.)
  oravel: { many: 52, kept: () => import("./folk/oravel.js"), work: { cases: { does: "tend", at: round(2.3) }, roe: { does: "tend", at: round(1.8) }, rack: { does: "stall", at: beside(1.8, [-1.8, 1.8]), most: 12 }, cottage: COTTAGE, bench: BENCH }, rings: RINGS },
  // (Salt is raked, sacked and carted.)
  neritha: { many: 40, kept: () => import("./folk/neritha.js"), work: { heap: { does: "tend", at: round(3.4) }, rakes: { does: "tend", at: round(1.1) }, sacks: { does: "tend", at: round(1.35) }, saltcart: { does: "tend", at: round(1.6) }, sluice: { does: "tend", at: beside(0.8, [0]) }, crates: { does: "tend", at: round(1.5) }, cottage: COTTAGE, bench: BENCH, jettyend: END }, rings: RINGS },
  // (Pilots and boat people: nets, goods, and long looks out to sea.)
  auralis: { many: 38, kept: () => import("./folk/auralis.js"), work: { nets: { does: "tend", at: round(1.5) }, crates: { does: "tend", at: round(1.5), all: true }, barrel: { does: "tend", at: round(0.9) }, clockwork: { does: "screen", at: round(3.2), all: true }, cottage: COTTAGE, bench: BENCH, jettyend: END }, rings: RINGS },
});
/** The two real cities: how much of each belongs to its people (crowd/ofCity.js `near`), and the ways as they were worked out before; after a change to either run scripts/space-age/city-life/folk.mjs. */
export const CITY_FOLK = Object.freeze({ capital: { near: { x: 0, z: -500, r: 760 }, kept: () => import("./folk/capital.js") }, ismere: { near: { x: 0, z: 40, r: 210 }, kept: () => import("./folk/ismere.js") } });
/** The people of the capital (crowd/peoples/liss.js) as they live out here: work from first light until the evening, which they stay at for longer; then they sit together and look out to sea. */
export const ofTown = (people) => ({ ...people, pairs: 0.2,
  day: [
    { till: 6, does: { door: 6, view: 2, stroll: 1, seat: 1, tend: 1 } }, { till: 17, does: { tend: 12, stall: 4, screen: 1, seat: 3, talk: 3, view: 2, door: 1.5, stroll: 1 } },
    { till: 21, does: { tend: 4, stall: 2, seat: 6, talk: 6, view: 5, door: 2, stroll: 2 } }, { till: 24, does: { seat: 5, talk: 5, view: 5, door: 4, stroll: 2, tend: 1 } },
  ],
  doing: { ...people.doing, tend: { ...people.doing.tend, long: [90, 260] }, talk: { ...people.doing.talk, long: [70, 200] }, view: { ...people.doing.view, long: [60, 180] } } });
/** What crowd/ofIsland.js asks of a town. */
export const townOf = ({ say, folk, box, doings }) => ({ say, folk, box, goals: doings.map(({ at }) => at) });
/** The people of such a town, for cityWalk.js `crowd`. `city`: as doings/liss/<town>.js has it; the rest as lissCrowd's in city.js. */
export const townCrowd = ({ city, file, residents = null, whole = 3, kept = 5 }) => async ({ made, clear, hour, tell }) => {
  const [{ createCrowd }, { placeOfIslandBy }, { default: people }] = await Promise.all([import("../../crowd/crowd.js"), import("../../crowd/ofIsland.js"), import("../../crowd/peoples/liss.js")]);
  const place = placeOfIslandBy({ land: made.land, clear, kept: (await city.folk.kept()).default, ...townOf(city) }), [pack, folk] = await Promise.all([file(people.pack), residents ? residents(made, people.dressed) : null]);
  return createCrowd({ made, place, people: ofTown(people), file: pack, most: city.folk.many, hour, whole: folk ? whole : 0, kept, folk, tell });
};
