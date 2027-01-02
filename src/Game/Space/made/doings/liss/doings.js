/*! Open Historia — made worlds: what one can do in the city of the Liss, and where © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Only data: doings/ knows what each kind of place does. liss-city.js says where a house was left free (its front, where it looks to, how wide); what is in it is told from there, so a house that moves takes everything along.
// Later, and nothing of it is here yet: the vote in the house of the seven, a court north-east of it, a quiet terrace west of the port.
import { ARMS_SHOWN, FOOD_SHOWN, clubRoom, foodRoom } from "./rooms.js";
import { fillArms } from "../showArms.js";
import { homeOfThe } from "../../../../../runtime/space/age/cityHomes.js";
import { SHOP_WARES } from "../../inside/wares.js";
import { HOME_DOORS } from "./homes.js";
import { BEAMS, HALTS, HOUSES, inside, JOBS, SHOPS } from "./venues.js";

export { inside };
const BACK = Math.PI, NTH = ["First", "Second", "Third", "Fourth", "Fifth", "Sixth"];

/** `shells`: where the shells with food stand along the canal, [{ at: [x, z], turn }] (liss-city.js puts them there). */
export const lissDoings = (houses = HOUSES, shells = []) => {
  const gun = inside(houses.arms), eat = inside(houses.food), dance = inside(houses.club), fruit = inside(SHOPS.grocer), silk = inside(SHOPS.clothes), p = ([x, z]) => [x, z];
  const beam = (id, name, x, z) => ({ id: `beam-${id}`, kind: "beam", name, at: [x, z], turn: 0, reach: 2.2, says: "Step in, choose another one, and you are there. It costs nothing." });
  const train = (id, name, z) => ({ id: `train-${id}`, kind: "train", name, at: [24.6, z], turn: -Math.PI / 2, spots: /* (Before each door of the four carriages.) */ [0, ...[-31.5, -10.5, 10.5, 31.5].flatMap((car) => [-6, 0, 6].map((door) => car + door))].map((k) => [24.6, z + k, -Math.PI / 2]), reach: 3.4, says: "A train comes every few seconds. Riding costs nothing." });
  return [
    { id: "arms", kind: "arms", name: "The Pearl Guard", at: p(gun(0, 12.5)), turn: gun(0, 0)[2] + BACK, reach: 2.6, open: [7, 23], who: "liss", says: "The weapons of the Liss. Nobody else sells them.",
      keeper: { name: "Naerith", who: "sells what the guard carries", says: ["Pick it up. It should feel like less than it is.", "We have not needed most of these for a long time. We keep them ready all the same.", "The gold on it is not for show. It carries the light."] } },
    { id: "food", kind: "food", name: "The Seventh Plate", at: p(eat(0, 12.2)), turn: eat(0, 0)[2] + BACK, reach: 2.6, open: [6, 2], who: "liss", menu: ["tide-broth", "sea-grapes", "glass-eel", "lily-feast", "first-water", "moon-foam", "gold-tide"], says: "Food and drink of the Liss, and what they say at the next table.",
      keeper: { name: "Ilmaren", who: "cooks", says: ["Sit. Guests drink first.", "Everything on it was swimming or growing this morning.", "Eat slowly. We have time, and so do you."] } },
    /* (Shops of inside/, whose x runs the other way.) */
    { id: "grocer", kind: "grocer", name: "The Morning Catch", at: p(fruit(-0.6, 6.0)), turn: fruit(0, 0)[2] + BACK, reach: 1.9, open: [6, 23], who: "liss", menu: ["urchin-fruit", "star-fruit", "drop-fruit", "morning-bread", "sea-preserve", "tide-cake", "morning-fish", "ice-crab", "amber-roe", "grape-wine"], says: "Fruit, bread and fish of the morning. Point at what you want.",
      keeper: { name: "Oleandre", who: "sells what came in this morning", says: ["Take what looks at you. It is usually right.", "The boats came in before sunrise, and so did I.", "The bread is from next door. Don't tell anybody that I said so."] } },
    ...shells.slice(0, NTH.length).map(({ at: [x, z], turn }, n) => ({ id: `shell-${n + 1}`, kind: "grocer", name: `The ${NTH[n]} Shell`, at: [x - Math.sin(turn) * 2.3, z + Math.cos(turn) * 2.3], turn, /* (Behind whoever is being served.) */ reach: 2.6, open: [6, 2], who: "liss", menu: ["sea-grapes", "star-fruit", "urchin-fruit", "drop-fruit", "morning-bread", "tide-cake", "first-water", "gold-tide"], says: "Something small to eat, straight over the counter." })),
    { id: "clothes", kind: "clothes", name: "Silk and Water", at: p(silk(-0.1, 6.3)), turn: silk(0, 0)[2] + BACK, reach: 1.9, open: [8, 23], who: "liss", says: "Gowns, coats and hats of the Liss. Point at what you want.",
      keeper: { name: "Maristelle", who: "cuts and sews", says: ["Hold it to the light. Then decide.", "Nothing here pinches. We gave that up long ago.", "Take the colour you would be afraid of. It is the right one."] } },
    { id: "club", kind: "club", name: "The Low Tide", at: p(dance(-12.6, 10)), turn: dance(0, 0, -Math.PI / 2)[2], reach: 2.4, open: [18, 5], who: "liss", menu: ["moon-foam", "gold-tide", "first-water"], says: "Music, light and drinks from evening until morning. Crews look for work at the bar.",
      keeper: { name: "Sorael", who: "keeps the bar", says: ["The floor listens. Dance badly, it doesn't mind.", "Half the crews on the ring drink here. The better half.", "They sing until the sun is up. Then they sing for the sun."] } },
    ...Object.entries(HOME_DOORS).map(([id, { at, turn }]) => { const { name, says } = homeOfThe("liss", id); return { id, kind: "home", name, at, turn, reach: 2.6, who: "liss", says: `${says} Walk in and look round.` }; }),
    { id: "market", kind: "market", name: "The market hall", at: [-150, -388], turn: 0, reach: 5, says: "Buy and sell by the load, at the prices of the station above." },
    { id: "jobs", kind: "jobs", name: "The job board", at: [JOBS.at[0] - Math.sin(JOBS.turn) * 1.5, JOBS.at[1] + Math.cos(JOBS.turn) * 1.5], turn: JOBS.turn, says: "The same board as up on the station." },
    { id: "port", kind: "port", name: "The space port", at: [0, 100], turn: Math.PI, reach: 6, says: "Back up to the station." },
    { id: "pools", kind: "sight", name: "The garden of pools", at: [165, -692], says: "At noon everybody lies in the shallows." }, { id: "seven", kind: "sight", name: "The house of the seven", at: [0, -1204], says: "The seven Tidemothers meet here." },
    ...BEAMS.map(([id, name, x, z]) => beam(id, name, x, z)), ...HALTS.map(([id, name, z]) => train(id, name, z)),
  ];
};

/** The insides of their houses, for doings/rooms.js. */
export const lissRooms = () => [{ id: "arms", size: [9, 19], house: HOUSES.arms, build: () => ({ size: [9, 6.4, 19], lamps: [], fill: fillArms("liss", ARMS_SHOWN, [0.6, 1.85, 14.2]) }) }, { id: "food", size: [9, 19], house: HOUSES.food, build: foodRoom, wares: FOOD_SHOWN }, { id: "club", size: [19, 21], house: HOUSES.club, build: clubRoom }];
/** The shops of inside/ one buys in, for doings/cityWalk.js: what lies there is where inside/wares.js has it, and only what is sold. */
export const lissShops = () => Object.entries(SHOPS).map(([id, { unit, ...house }]) => ({ id, unit, house, size: [4.9, 10.3], from: 1.9, wares: SHOP_WARES[unit].map(([what, x, y, z, ...size]) => ({ id: what, at: [-x, y, z], size })) }));
