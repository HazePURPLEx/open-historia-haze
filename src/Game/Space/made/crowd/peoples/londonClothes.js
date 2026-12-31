/*! Open Historia — made worlds, crowds: Londoners out on a wet winter night © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The game's own people (scene maker), each a grown-up with a name of their own, so that their face, hair and build are always the same; and winter clothes the game has: coats, leather and bomber jackets, scarves, hats, gloves, boots. Dark and plain, one warm colour here and there.
const P = (name, age, over, colour, wear = {}, colours = {}, more = {}) => ({ name, age, wear: { over, onepiece: "none", top: "jumper", bottom: "jeans", shoes: "boots", necklace: "none", earrings: "none", glasses: "none", ...wear }, colours: { over: colour, top: "charcoal", bottom: "indigo", shoes: "black", hat: "charcoal", scarf: "grey", gloves: "black", ...colours }, ...more });
export const LONDONERS = {
  her: [
    P("Priya Nair", 31, "coat", "camel", { scarf: "wound", bottom: "trousers", shoes: "ankleboots" }, { scarf: "wine", bottom: "black", shoes: "brown" }, { hair: "wavy" }),
    P("Grace Okafor", 27, "coat", "forest", { hat: "beanie", scarf: "wound", shoes: "boots" }, { hat: "cream", scarf: "cream", bottom: "black" }, { hair: "braids" }),
    P("Hannah Lowe", 44, "coat", "charcoal", { scarf: "loose", bottom: "trousers", shoes: "ankleboots", gloves: "leather" }, { scarf: "teal", bottom: "charcoal" }, { hair: "bob" }),
    P("Zoe Kim", 25, "leather", "black", { top: "hoodie", shoes: "trainers" }, { top: "grey", bottom: "black", shoes: "white" }, { hair: "straight" }),
    P("Sofia Marchetti", 29, "coat", "black", { top: "turtleneck", bottom: "trousers", shoes: "longboots", scarf: "wound" }, { top: "black", bottom: "black", scarf: "red" }, { hair: "lob" }),
    P("Margaret Ellis", 63, "coat", "navy", { scarf: "wound", bottom: "trousers", shoes: "flats", gloves: "knitted" }, { scarf: "grey", bottom: "charcoal", gloves: "wine" }, { hair: "pixie", hairColour: "grey" }),
    P("Amara Bello", 34, "coat", "wine", { hat: "beanie", bottom: "jeans", shoes: "longboots" }, { hat: "black", bottom: "black" }, { hair: "curls" }),
  ],
  him: [
    P("Daniel Osei", 33, "coat", "navy", { top: "turtleneck", bottom: "trousers", shoes: "smart" }, { bottom: "charcoal" }, { hair: "fade" }),
    P("Marek Nowak", 38, "leather", "black", { top: "hoodie", hat: "beanie" }, { top: "grey", hat: "charcoal" }, { hair: "buzz" }),
    P("Oliver Pryce", 45, "coat", "grey", { top: "shirttie", bottom: "trousers", scarf: "loose", shoes: "smart" }, { top: "white", bottom: "charcoal", scarf: "navy" }, { hair: "short" }),
    P("Yusuf Demir", 26, "bomber", "olive", { top: "hoodie", shoes: "trainers" }, { top: "charcoal", bottom: "black", shoes: "white" }, { hair: "crop" }),
    P("Alan Reid", 61, "coat", "brown", { top: "shirt", bottom: "trousers", hat: "flatcap", scarf: "wound", shoes: "smart" }, { top: "white", bottom: "charcoal", hat: "grey", scarf: "forest" }, { hair: "short", hairColour: "grey" }),
    P("Kofi Mensah", 29, "bomber", "navy", { top: "hoodie", hat: "beanie", shoes: "trainers", gloves: "knitted" }, { top: "grey", hat: "mustard", bottom: "indigo" }, { hair: "buzz" }),
    P("Tom Ashworth", 36, "coat", "charcoal", { scarf: "wound", bottom: "jeans", gloves: "leather" }, { top: "cream", scarf: "camel" }, { hair: "swept" }),
  ],
};
/** The look (as races/looks.js gives it) of number `nth`: even numbers are women, odd ones men. */
export const dressed = async ({ drawn, nth }) => {
  const { newcomer } = await import("../../../../../SceneMaker/js/people/newcomer.js"), all = LONDONERS[drawn], it = all[Math.floor(nth / 2) % all.length], own = newcomer(drawn, it.name, { age: it.age });
  Object.assign(own.look, { wear: { ...own.look.wear, ...it.wear }, colours: { ...own.look.colours, ...it.colours } }); if (it.hair) own.look.hair = it.hair; if (it.hairColour) own.look.hairColour = it.hairColour; return own;
};
