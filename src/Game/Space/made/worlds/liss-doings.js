/*! Open Historia — made worlds: what one can do in the city of the Liss, and where © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Only data: doings/ knows what each kind of place does. liss-city.js says where a house was left free (its front, where it looks to, how wide); what is in it is told from there, so a house that moves takes everything along.
// Later, and nothing of it is here yet: the vote in the house of the seven, a court north-east of it, a quiet terrace west of the port.
import { ARMS_SHOWN, armsRoom } from "../doings/kitDoings.js";
import { fillArms } from "../doings/showArms.js";

const VENUES = { arms: { at: [-42, -140], turn: Math.PI / 2, wide: 20 }, food: { at: [40, -200], turn: -Math.PI / 2, wide: 20 }, club: { at: [40, -560], turn: -Math.PI / 2, wide: 40 } };

/** Of a house: a point `a` metres to the right of its middle and `b` behind its front, as somebody coming in sees it. */
export const inside = ({ at: [x, z], turn }) => { const c = Math.cos(turn), s = Math.sin(turn); return (a, b, look = 0) => [x + a * c - b * s, z + a * s + b * c, turn + look]; };
const BACK = Math.PI;

export const lissDoings = (houses = VENUES) => {
  const gun = inside(houses.arms), eat = inside(houses.food), dance = inside(houses.club), p = ([x, z]) => [x, z];
  const beam = (id, name, x, z) => ({ id: `beam-${id}`, kind: "beam", name, at: [x, z], turn: 0, reach: 2.2, says: "Step in, choose another one, and you are there. It costs nothing." });
  const train = (id, name, z) => ({ id: `train-${id}`, kind: "train", name, at: [24.6, z], turn: -Math.PI / 2, spots: [-6, 0, 6].map((k) => [24.6, z + k, -Math.PI / 2]), reach: 3.4, says: "A train comes every few seconds. Riding costs nothing." });
  return [
    { id: "arms", kind: "arms", name: "The Pearl Guard", at: p(gun(0, 14)), turn: gun(0, 0)[2] + BACK, reach: 3, open: [7, 23], who: "liss", says: "The weapons of the Liss. Nobody else sells them.",
      keeper: { name: "Naerith", who: "sells what the guard carries", says: ["Pick it up. It should feel like less than it is.", "We have not needed most of these for a long time. We keep them ready all the same.", "The gold on it is not for show. It carries the light."] } },
    { id: "food", kind: "food", name: "The Seventh Plate", at: p(eat(0, 13)), turn: eat(0, 0)[2] + BACK, reach: 2, open: [6, 2], who: "liss", says: "Food and drink of the Liss, and what they say at the next table.",
      keeper: { name: "Ilmaren", who: "cooks", says: ["Sit. Guests drink first.", "Everything on it was swimming or growing this morning.", "Eat slowly. We have time, and so do you."] } },
    { id: "club", kind: "club", name: "The Low Tide", at: p(dance(0, 17)), turn: dance(0, 0)[2] + BACK, reach: 2.6, open: [18, 5], who: "liss", menu: ["moon-foam", "gold-tide", "first-water"], says: "Music, light and drinks from evening until morning. Crews look for work at the bar.",
      keeper: { name: "Sorael", who: "keeps the bar", says: ["The floor listens. Dance badly, it doesn't mind.", "Half the crews on the ring drink here. The better half.", "They sing until the sun is up. Then they sing for the sun."] } },
    { id: "market", kind: "market", name: "The market hall", at: [-150, -388], turn: 0, reach: 5, says: "Buy and sell by the load, at the prices of the station above." },
    { id: "jobs", kind: "jobs", name: "The job board", at: [18, -34], turn: 0.6, says: "The same board as up on the station." },
    { id: "port", kind: "port", name: "The space port", at: [0, 100], turn: Math.PI, reach: 6, says: "Back up to the station." },
    { id: "pools", kind: "sight", name: "The garden of pools", at: [165, -700], says: "At noon everybody lies in the shallows." }, { id: "seven", kind: "sight", name: "The house of the seven", at: [0, -1090], says: "The seven Tidemothers meet here." },
    beam("arrival", "The arrival square", -22, -34), beam("market", "By the market hall", -34, -452), beam("club", "Before the Low Tide", 34, -604), beam("pools", "By the garden of pools", 34, -742), beam("seven", "Before the house of the seven", -30, -1000), beam("port", "The space port", -26, 108),
    train("south", "The square", -110), train("market", "The market", -410), train("pools", "The pools", -710), train("seven", "The house of the seven", -1010),
  ];
};

/** The insides of their houses, for doings/rooms.js. */
export const lissRooms = () => [{ id: "arms", size: [9, 19], house: { at: [-42, -140], turn: Math.PI / 2 }, build: () => ({ ...armsRoom(), fill: fillArms("liss", ARMS_SHOWN) }) }];
