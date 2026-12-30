// The places, and what stands in them. A piece's own spots are in its own space: +Z is its front, y is how high.
const seat = (id, label, x, y, z, yaw = 0) => ({ id, label, kind: "seat", at: [x, y, z], yaw }), lie = (id, label, x, y, z, yaw) => ({ id, label, kind: "lie", at: [x, y, z], yaw }), stand_ = (id, label, x, z, yaw) => ({ id, label, kind: "stand", at: [x, 0, z], yaw });
// `back`: how high an arm lies along the top of its back, and how far behind its middle. `top`: where somebody can sit or lie on it, [x0, x1, z0, z1, how high]; `solid`: where nobody can stand.
export const PIECES = {
  sofa: { label: "Sofa", back: [.92, -.35], top: [[-1.05, 1.05, -.26, .46, .43]], spots: [seat("sofa-left", "Left end of the sofa", -.56, .43, .10), seat("sofa-middle", "Middle of the sofa", 0, .43, .10), seat("sofa-right", "Right end of the sofa", .56, .43, .10), lie("sofa-lie", "Lying on the sofa", 0, .43, .10, 90)] },
  armchair: { label: "Armchair", back: [.92, -.35], top: [[-.31, .31, -.26, .46, .42]], spots: [seat("armchair", "Armchair", 0, .42, .10)] },
  table: { label: "Coffee table", top: [[-.30, .30, -.30, .30, .397]], spots: [] },
  pouf: { label: "Footstool", top: [[-.22, .22, -.22, .22, .34]], spots: [seat("pouf", "Footstool", 0, .34, 0)] },
  rug: { label: "Rug", flat: true, spots: [] }, rugB: { label: "Rug", flat: true, spots: [] },
  lamp: { label: "Standing lamp", spots: [], lamp: [0, 1.50, 0, 10, 5.5] }, plant: { label: "Plant", spots: [] }, shelf: { label: "Bookcase", spots: [] },
  bed: { label: "Bed", top: [[-.80, .80, -1.0, 1.02, .55]], spots: [lie("bed-left", "Left side of the bed", -.38, .55, .05, 0), lie("bed-right", "Right side of the bed", .38, .55, .05, 0), seat("bed-end", "End of the bed", 0, .55, .82), seat("bed-side-left", "Side of the bed, left", -.62, .55, .1, -90), seat("bed-side-right", "Side of the bed, right", .62, .55, .1, 90)] },
  counter: { label: "Counter", spots: [{ id: "counter-front", label: "At the counter", kind: "stand", at: [.0, 0, .62], yaw: 180 }, { id: "counter-behind", label: "Behind the counter", kind: "stand", at: [.0, 0, -.56], yaw: 0 }] },
  bench: { label: "Bench", back: [1.09, -.22], top: [[-.95, .95, -.18, .27, .437]], spots: [seat("bench-left", "Left end of the bench", -.62, .437, .02), seat("bench-middle", "Middle of the bench", 0, .437, .02), seat("bench-right", "Right end of the bench", .62, .437, .02)] },
  ...Object.fromEntries(["", "B", "C"].map((k) => [`cafetable${k}`, { label: "Café table", board: { round: .35, high: .736 }, spots: [] }])),
  ...Object.fromEntries(["", "B", "C", "D"].map((k) => [`chair${k}`, { label: "Chair", as: "chair", back: [.85, -.25], top: [[-.19, .19, -.17, .19, .47]], spots: [seat(`chair${k}`, "Chair", 0, .47, .0)] }])),
  ...Object.fromEntries(["", "B"].map((k) => [`hanging${k}`, { label: "Hanging lamp", as: "hanging", flat: true, spots: [], lamp: [0, 1.80, 0, 5, 4.2] }])),
  ...Object.fromEntries(["", "B"].map((k) => [`desk${k}`, { label: "Desk", board: { wide: .75, deep: .37, high: .738 }, top: [[-.75, -.26, -.10, .37, .738]], spots: [seat(`desk${k}-edge`, "Edge of the desk", -.50, .738, .25)]   /* (only where one sits on it: feet go under the rest) */ }])),
  ...Object.fromEntries(["", "B", "C"].map((k) => [`officechair${k}`, { label: "Office chair", as: "officechair", back: [1.06, -.32], top: [[-.23, .23, -.20, .23, .488]], spots: [seat(`officechair${k}`, "Office chair", 0, .488, .10)] }])),
  cabinet: { label: "Cabinet", spots: [] },
  ...Object.fromEntries(["", "B"].map((k) => [`helm${k}`, { label: "Helm", spots: [] }])),
  ...Object.fromEntries(["", "B", "C"].map((k) => [`captain${k}`, { label: k ? "Pilot's chair" : "Captain's chair", as: "captain", back: [1.10, -.28], top: [[-.27, .27, -.18, .31, .47]], spots: [seat(`captain${k}`, k ? "Pilot's chair" : "Captain's chair", 0, .47, .10)] }])),
  starchart: { label: "Star chart", spots: [stand_("starchart", "At the star chart", 0, .80, 180)] },
  // (`comes`: a seat of Plain's own, that comes out under whoever sits there and goes when they get up: see page/seats.js)
  block: { label: "Seat for two", comes: true, top: [[-.95, .95, -.37, .37, .43]], spots: [seat("block-left", "Left end of the seat", -.56, .43, .01), seat("block-middle", "Middle of the seat", 0, .43, .01), seat("block-right", "Right end of the seat", .56, .43, .01)] },
  ...Object.fromEntries(["", "B", "C", "D"].map((k) => [`cube${k}`, { label: "Seat", as: "cube", comes: true, top: [[-.26, .26, -.33, .33, .43]], spots: [seat(`cube${k}`, "Seat", 0, .43, -.03)] }])),
  bedside: { label: "Bedside table", spots: [], lamp: [.02, .78, -.03, 3.6, 3.2] }, bedsideB: { label: "Bedside table", as: "bedside", spots: [], lamp: [.02, .78, -.03, 3.6, 3.2] },
};
const stand = (id, label, x, z, yaw = 0) => ({ id, label, kind: "stand", at: [x, 0, z], yaw });
// Away from the Earth a home has what a home has, each thing where it stands on the Earth, so that whoever sits, lies or stands somewhere does it there too: only the room is another, and what is outside.
const LIVING = [["rug", 0, .30, 0], ["sofa", .15, -1.62, 0], ["lamp", -1.55, -1.92, 0], ["armchair", -2.42, -.42, 62], ["table", 1.86, -.10, 0], ["plant", 2.15, -2.02, 0], ["shelf", 3.12, .75, -90], ["pouf", -1.75, 1.05, 20]], BEDROOM = [["rugB", 0, .55, 0], ["bed", 0, -1.34, 0], ["bedside", -1.20, -2.28, 0], ["bedsideB", 1.20, -2.28, 0], ["armchair", 2.45, -.35, -58], ["plant", -2.75, -2.05, 40], ["shelf", -3.12, .5, 90], ["pouf", 1.75, 1.25, 0]];
const CAFE = [["bench", 0, -2.28, 0], ["counter", -2.25, -.05, 90], ["cafetable", 2.45, .60, 0], ["chair", 2.45, -.18, 0], ["chairB", 2.45, 1.38, 180], ["cafetableB", -.70, -1.42, 0], ["chairC", -1.40, -1.40, 90], ["cafetableC", .70, -1.42, 0], ["chairD", 1.42, -1.40, -90], ["hanging", 0, -1.45, 0], ["hangingB", 2.45, .60, 0], ["plant", 2.95, -2.12, 20]], CAFE_SPOTS = [stand("middle", "Middle of the room", 0, .35), stand("window", "At the window", 1.75, -2.15, 180)];
const LIVING_SPOTS = [stand("middle", "Middle of the room", 0, .35), stand("window", "At the window", -1.9, -2.12, 180)], BEDROOM_SPOTS = [stand("middle", "Middle of the room", 0, .75), stand("window", "At the window", 2.0, -2.1, 180)];
export const PLACES = [
  { id: "living", label: "Living room", tint: "#cdbfaa", room: "living", pieces: LIVING, spots: LIVING_SPOTS },
  { id: "bedroom", label: "Bedroom", tint: "#a7a89a", room: "bedroom", pieces: BEDROOM, spots: BEDROOM_SPOTS },
  { id: "cafe", label: "Café", tint: "#ffffff", room: "cafe", pieces: CAFE, spots: CAFE_SPOTS },
  { id: "office", label: "Office", tint: "#ffffff", room: "office", fill: .55, pieces: [["desk", -1.75, -1.55, 0], ["officechair", -1.85, -.74, 172], ["deskB", 1.75, -1.55, 0], ["officechairB", 1.65, -.74, 188], ["sofa", -2.88, .80, 90], ["cabinet", 3.12, -1.88, -90], ["shelf", 3.12, 2.45, -90], ["plant", 0, -2.18, 60]], spots: [stand("middle", "Middle of the room", 0, .55), stand("window", "At the window", .75, -2.15, 180), stand("board", "At the whiteboard", 2.75, .55, 90)] },
  { id: "dome", label: "Home under a dome", tint: "#ffffff", room: "dome", outside: "ground", dome: 1, pieces: LIVING, spots: LIVING_SPOTS },
  { id: "domebed", label: "Bedroom under a dome", tint: "#ffffff", room: "dome", outside: "ground", dome: 1, pieces: BEDROOM, spots: BEDROOM_SPOTS },
  { id: "domebar", label: "Bar under a dome", tint: "#ffffff", room: "domebar", outside: "ground", dome: 1, pieces: CAFE, spots: CAFE_SPOTS },
  { id: "cabin", label: "Ship's cabin", tint: "#ffffff", room: "cabin", outside: "space", fill: .5, pieces: BEDROOM, spots: BEDROOM_SPOTS },
  { id: "lounge", label: "Ship's lounge", tint: "#ffffff", room: "cabin", outside: "space", fill: .5, pieces: LIVING, spots: LIVING_SPOTS },
  { id: "bridge", label: "Ship's bridge", tint: "#ffffff", room: "bridge", outside: "space", fill: .8, pieces: [["helm", -1.75, -1.95, 0], ["captainB", -1.75, -1.02, 180], ["helmB", 1.75, -1.95, 0], ["captainC", 1.75, -1.02, 180], ["captain", -2.15, .75, 165], ["starchart", 2.35, 1.30, 0]], spots: [stand("middle", "Middle of the bridge", 0, .45), stand("window", "At the window", 0, -2.12, 180)] },
  { id: "plain", label: "Plain", tint: "#8a8073", room: null, pieces: [], extra: ["sofa", "armchair", "pouf", "table", "bed", "rug", "lamp", "plant", "block", "cube", "cubeB", "cubeC", "cubeD"], spots: [stand("middle", "Middle", 0, .2)] },
];
