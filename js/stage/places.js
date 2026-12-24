// The places, and what stands in them. A piece's own spots are in its own space: +Z is its front, y is how high.
const seat = (id, label, x, y, z, yaw = 0) => ({ id, label, kind: "seat", at: [x, y, z], yaw }), lie = (id, label, x, y, z, yaw) => ({ id, label, kind: "lie", at: [x, y, z], yaw });
// `top`: where somebody can sit or lie on it, [x0, x1, z0, z1, how high]; `solid`: where nobody can stand.
export const PIECES = {
  sofa: { label: "Sofa", top: [[-1.05, 1.05, -.26, .46, .43]], spots: [seat("sofa-left", "Left end of the sofa", -.56, .43, .10), seat("sofa-middle", "Middle of the sofa", 0, .43, .10), seat("sofa-right", "Right end of the sofa", .56, .43, .10), lie("sofa-lie", "Lying on the sofa", 0, .43, .10, 90)] },
  armchair: { label: "Armchair", top: [[-.31, .31, -.26, .46, .42]], spots: [seat("armchair", "Armchair", 0, .42, .10)] },
  table: { label: "Coffee table", top: [[-.30, .30, -.30, .30, .397]], spots: [] },
  pouf: { label: "Footstool", top: [[-.22, .22, -.22, .22, .34]], spots: [seat("pouf", "Footstool", 0, .34, 0)] },
  rug: { label: "Rug", flat: true, spots: [] }, rugB: { label: "Rug", flat: true, spots: [] },
  lamp: { label: "Standing lamp", spots: [], lamp: [0, 1.50, 0, 10, 5.5] }, plant: { label: "Plant", spots: [] }, shelf: { label: "Bookcase", spots: [] },
  bed: { label: "Bed", top: [[-.80, .80, -1.0, 1.02, .55]], spots: [lie("bed-left", "Left side of the bed", -.38, .55, .05, 0), lie("bed-right", "Right side of the bed", .38, .55, .05, 0), seat("bed-end", "End of the bed", 0, .55, .82), seat("bed-side-left", "Side of the bed, left", -.62, .55, .1, -90), seat("bed-side-right", "Side of the bed, right", .62, .55, .1, 90)] },
  bedside: { label: "Bedside table", spots: [], lamp: [.02, .78, -.03, 3.6, 3.2] }, bedsideB: { label: "Bedside table", as: "bedside", spots: [], lamp: [.02, .78, -.03, 3.6, 3.2] },
};
const stand = (id, label, x, z, yaw = 0) => ({ id, label, kind: "stand", at: [x, 0, z], yaw });
export const PLACES = [
  { id: "living", label: "Living room", tint: "#cdbfaa", room: "living", pieces: [["rug", 0, .30, 0], ["sofa", .15, -1.62, 0], ["lamp", -1.55, -1.92, 0], ["armchair", -2.42, -.42, 62], ["table", 1.86, -.10, 0], ["plant", 2.15, -2.02, 0], ["shelf", 3.12, .75, -90], ["pouf", -1.75, 1.05, 20]], spots: [stand("middle", "Middle of the room", 0, .35), stand("window", "At the window", -1.9, -2.12, 180)] },
  { id: "bedroom", label: "Bedroom", tint: "#a7a89a", room: "bedroom", pieces: [["rugB", 0, .55, 0], ["bed", 0, -1.34, 0], ["bedside", -1.20, -2.28, 0], ["bedsideB", 1.20, -2.28, 0], ["armchair", 2.45, -.35, -58], ["plant", -2.75, -2.05, 40], ["shelf", -3.12, .5, 90], ["pouf", 1.75, 1.25, 0]], spots: [stand("middle", "Middle of the room", 0, .75), stand("window", "At the window", 2.0, -2.1, 180)] },
  { id: "plain", label: "Plain", tint: "#8a8073", room: null, pieces: [], extra: ["sofa", "armchair", "pouf", "table", "bed", "rug", "lamp", "plant"], spots: [stand("middle", "Middle", 0, .2)] },
];
