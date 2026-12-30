/*! Open Historia — a crowd: what ordinary Liss wear in the streets © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The owner's choice of 30 December 2026: more clothes, of those the game has, in white, gold, turquoise and deep blue. Each: what is worn and in which colour; `drape`: with the cloth over the
// shoulder; `gold`: which pieces have the thin gold edge their other clothes have. Whoever has long sleeves has no bronze on the arms.
const WHITE = "#e9e6de", SAND = "#cdb98c", GOLD = "#a8833f", TEAL = "#125468", AQUA = "#4f9a9b", BLUE = "#173a5e", NIGHT = "#10233a";
const NONE = { over: "none", earrings: "none", necklace: "none", onepiece: "none", top: "none", bottom: "none" };
export const WARDROBE = {
  her: [
    { wear: { onepiece: "jumpsuit", under: "bra", over: "coat", shoes: "flats" }, colours: { onepiece: TEAL, over: WHITE, shoes: WHITE }, gold: ["over"] },
    { wear: { top: "turtleneck", bottom: "leggings", under: "bra", shoes: "longboots" }, colours: { top: WHITE, bottom: NIGHT, shoes: WHITE }, gold: ["top"] },
    { wear: { top: "turtleneck", bottom: "trousers", over: "uniform", under: "bra", shoes: "ankleboots" }, colours: { top: WHITE, bottom: WHITE, over: BLUE, shoes: NIGHT } },
    { wear: { top: "turtleneck", bottom: "leggings", over: "uniform", under: "bra", shoes: "longboots" }, colours: { top: NIGHT, bottom: NIGHT, over: WHITE, shoes: NIGHT } },
    { wear: { onepiece: "jumpsuit", under: "bra", shoes: "flats" }, colours: { onepiece: WHITE, shoes: WHITE } },
    { wear: { onepiece: "evening", under: "bra", shoes: "sandals" }, colours: { onepiece: TEAL }, drape: WHITE },
    { wear: { top: "turtleneck", bottom: "trousers", under: "bra", shoes: "flats" }, colours: { top: BLUE, bottom: WHITE, shoes: NIGHT }, gold: ["top"] },
    { wear: { top: "turtleneck", bottom: "leggings", over: "coat", under: "bra", shoes: "longboots" }, colours: { top: AQUA, bottom: WHITE, over: NIGHT, shoes: NIGHT }, gold: ["over"] },
    { wear: { top: "turtleneck", bottom: "leggings", over: "coat", under: "bra", shoes: "longboots" }, colours: { top: WHITE, bottom: WHITE, over: TEAL, shoes: WHITE }, gold: ["over"] },
    { wear: { onepiece: "jumpsuit", under: "bra", shoes: "flats" }, colours: { onepiece: BLUE, shoes: SAND } },
    { wear: { onepiece: "evening", under: "bra", shoes: "flats" }, colours: { onepiece: WHITE, shoes: WHITE }, drape: BLUE },
    { wear: { top: "turtleneck", bottom: "leggings", under: "bra", shoes: "longboots" }, colours: { top: TEAL, bottom: NIGHT, shoes: NIGHT }, gold: ["top"] },
  ],
  him: [
    { wear: { top: "turtleneck", bottom: "trousers", over: "coat", under: "trunks", shoes: "boots" }, colours: { top: NIGHT, bottom: NIGHT, over: WHITE, shoes: NIGHT }, gold: ["over"] },
    { wear: { top: "turtleneck", bottom: "trousers", under: "trunks", shoes: "boots" }, colours: { top: WHITE, bottom: BLUE, shoes: NIGHT }, gold: ["top"] },
    { wear: { top: "turtleneck", bottom: "trousers", over: "bomber", under: "trunks", shoes: "boots" }, colours: { top: WHITE, bottom: WHITE, over: TEAL, shoes: NIGHT }, gold: ["over"] },
    { wear: { top: "turtleneck", bottom: "trousers", over: "coat", under: "trunks", shoes: "smart" }, colours: { top: SAND, bottom: WHITE, over: BLUE, shoes: NIGHT }, gold: ["over"] },
    { wear: { top: "turtleneck", bottom: "trousers", under: "trunks", shoes: "smart" }, colours: { top: TEAL, bottom: NIGHT, shoes: NIGHT }, drape: WHITE, gold: ["top"] },
    { wear: { top: "turtleneck", bottom: "trousers", over: "coat", under: "trunks", shoes: "boots" }, colours: { top: WHITE, bottom: WHITE, over: TEAL, shoes: NIGHT }, gold: ["over"] },
    { wear: { top: "turtleneck", bottom: "trousers", under: "trunks", shoes: "smart" }, colours: { top: NIGHT, bottom: WHITE, shoes: WHITE }, gold: ["top"] },
    { wear: { top: "turtleneck", bottom: "trousers", over: "bomber", under: "trunks", shoes: "boots" }, colours: { top: BLUE, bottom: NIGHT, over: WHITE, shoes: NIGHT }, gold: ["over"] },
    { wear: { top: "turtleneck", bottom: "trousers", over: "coat", under: "trunks", shoes: "smart" }, colours: { top: AQUA, bottom: WHITE, over: WHITE, shoes: WHITE }, gold: ["over"] },
    { wear: { top: "turtleneck", bottom: "trousers", under: "trunks", shoes: "boots" }, colours: { top: AQUA, bottom: NIGHT, shoes: NIGHT }, gold: ["top"] },
    { wear: { top: "turtleneck", bottom: "trousers", over: "bomber", under: "trunks", shoes: "boots" }, colours: { top: SAND, bottom: WHITE, over: NIGHT, shoes: NIGHT }, gold: ["over"] },
    { wear: { top: "turtleneck", bottom: "trousers", under: "trunks", shoes: "smart" }, colours: { top: WHITE, bottom: WHITE, shoes: SAND }, drape: BLUE, gold: ["top"] },
  ],
};
/** Gold along the hem, the cuffs and the front of a piece; where those are is measured on the piece itself. */
const edged = (trim, piece, open) => {
  const { array } = piece.mesh.geometry.attributes.position, way = [0.62, -0.7, 0.2]; let low = 9, out = -9; for (let n = 0; n < array.length; n += 3) { const x = Math.abs(array[n]), along = x * way[0] + array[n + 1] * way[1] + array[n + 2] * way[2]; if (x < 0.16) low = Math.min(low, array[n + 1]); if (x > 0.36) out = Math.max(out, along); }
  const lines = `gold = max(gold, step(q.x, .30) * smoothstep(${(low + 0.024).toFixed(4)}, ${(low + 0.02).toFixed(4)}, q.y)); gold = max(gold, step(.33, q.x) * smoothstep(${(out - 0.036).toFixed(4)}, ${(out - 0.032).toFixed(4)}, dot(q, vec3(${way})))); ${open ? "gold = max(gold, step(0., q.z) * step(q.y, 1.32) * smoothstep(.012, .009, q.x));" : ""}`, key = piece.mat.customProgramCacheKey();
  trim(piece, lines); piece.mat.customProgramCacheKey = () => `${key}-${lines}`;
};
/** The look (as races/looks.js gives it) of the Liss `row` in number `which` of these. */
export const dressed = async ({ drawn, name, nth }, which = Math.floor(nth / 2)) => {
  const { dressAsLiss, lissLook, trim } = await import("../../../src/Game/Space/races/liss.js"), as = lissLook(drawn, name, nth), it = WARDROBE[drawn][which % WARDROBE[drawn].length], sleeves = it.wear.over || it.wear.top;
  as.look.wear = { ...as.look.wear, ...NONE, ...it.wear }; as.look.colours = { ...it.colours }; as.drape = it.drape || "";
  return { shape: as.shape, look: as.look, dress: (person) => { dressAsLiss(person, as); for (const key of it.gold || []) edged(trim, person.worn[key], it.wear[key] === "coat"); if (sleeves) for (const mesh of [...person.root.children]) if (mesh.material?.customProgramCacheKey().startsWith("bronze-")) mesh.visible = false; } };
};
