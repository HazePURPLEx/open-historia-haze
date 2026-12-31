/*! Open Historia — made worlds, crowds: Londoners out on a wet winter night © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The game's own people (scene maker), each a grown-up with a name of their own, so that their face, hair and build are always the same; and winter clothes the game has: coats, leather and bomber jackets, scarves, hats, gloves, boots. Dark and plain, one warm colour here and there.
const P = (name, age, over, colour, wear = {}, colours = {}, more = {}) => ({ name, age, wear: { over, onepiece: "none", top: "jumper", bottom: "jeans", shoes: "boots", necklace: "none", earrings: "none", glasses: "none", ...wear }, colours: { over: colour, top: "charcoal", bottom: "indigo", shoes: "black", hat: "charcoal", scarf: "grey", gloves: "black", ...colours }, ...more });
export const LONDONERS = {
  her: [
    P("Priya Nair", 31, "coat", "camel", { scarf: "wound", bottom: "trousers", shoes: "ankleboots" }, { scarf: "wine", bottom: "black" }, { hair: "wavy" }),
    P("Grace Okafor", 27, "coat", "forest", { hat: "beanie", scarf: "wound", shoes: "boots" }, { hat: "cream", scarf: "cream", bottom: "black" }, { hair: "braids" }),
    P("Hannah Lowe", 44, "coat", "charcoal", { scarf: "loose", bottom: "trousers", shoes: "ankleboots", gloves: "leather" }, { scarf: "teal", bottom: "charcoal" }, { hair: "bob" }),
    P("Zoe Kim", 25, "leather", "black", { top: "hoodie", shoes: "trainers" }, { top: "grey", bottom: "black", shoes: "white" }, { hair: "straight" }),
    P("Sofia Marchetti", 29, "coat", "black", { top: "turtleneck", bottom: "trousers", shoes: "longboots", scarf: "wound" }, { top: "black", bottom: "black", scarf: "red" }, { hair: "lob" }),
    P("Margaret Ellis", 63, "coat", "navy", { scarf: "wound", bottom: "trousers", shoes: "boots", gloves: "knitted" }, { scarf: "grey", bottom: "charcoal", gloves: "wine" }, { hair: "pixie", hairColour: "grey" }),
    P("Amara Bello", 34, "coat", "wine", { hat: "beanie", bottom: "jeans", shoes: "longboots" }, { hat: "black", bottom: "black" }, { hair: "curls" }),
    // (On their way to a party.)
    P("Chloe Barnes", 28, "leather", "black", { onepiece: "cocktail", bottom: "none", top: "none", shoes: "longboots", earrings: "hoops" }, { onepiece: "gold" }, { hair: "ponytail" }),
    P("Ines Duarte", 33, "coat", "camel", { onepiece: "evening", bottom: "none", top: "none", shoes: "ankleboots", scarf: "loose" }, { onepiece: "black", scarf: "cream" }, { hair: "bun" }),
    P("Leila Haddad", 30, "blazer", "black", { top: "blouse", bottom: "trousers", shoes: "ankleboots", hat: "widebrim" }, { top: "gold", bottom: "black", hat: "black" }, { hair: "straight" }),
    P("Ruth Adeyemi", 41, "coat", "navy", { onepiece: "jumpsuit", bottom: "none", top: "none", shoes: "ankleboots", hat: "beanie", gloves: "leather" }, { onepiece: "teal", hat: "wine" }, { hair: "afro" }),
  ],
  him: [
    P("Daniel Osei", 33, "coat", "navy", { top: "turtleneck", bottom: "trousers", shoes: "smart" }, { bottom: "charcoal" }, { hair: "fade" }),
    P("Marek Nowak", 38, "leather", "black", { top: "hoodie", hat: "beanie" }, { top: "grey", hat: "charcoal" }, { hair: "buzz" }),
    P("Oliver Pryce", 45, "coat", "grey", { top: "shirttie", bottom: "trousers", scarf: "loose", shoes: "smart" }, { top: "white", bottom: "charcoal", scarf: "navy" }, { hair: "short" }),
    P("Yusuf Demir", 26, "bomber", "olive", { top: "hoodie", shoes: "trainers" }, { top: "charcoal", bottom: "black", shoes: "white" }, { hair: "crop" }),
    P("Alan Reid", 61, "coat", "brown", { top: "shirt", bottom: "trousers", hat: "beanie", scarf: "wound", shoes: "smart" }, { top: "white", bottom: "charcoal", hat: "charcoal", scarf: "forest" }, { hair: "buzz", hairColour: "grey" }),
    P("Kofi Mensah", 29, "bomber", "navy", { top: "hoodie", hat: "beanie", shoes: "trainers", gloves: "knitted" }, { top: "grey", hat: "charcoal", bottom: "indigo" }, { hair: "buzz" }),
    P("Tom Ashworth", 36, "coat", "charcoal", { scarf: "wound", bottom: "jeans", gloves: "leather" }, { top: "cream", scarf: "camel" }, { hair: "swept" }),
    P("Jamal Wright", 28, "jacket", "charcoal", { top: "turtleneck", bottom: "trousers", shoes: "smart", scarf: "wound" }, { top: "black", bottom: "charcoal", scarf: "gold" }, { hair: "fade" }),
    P("Callum Price", 31, "leather", "brown", { top: "dressshirt", hat: "cap" }, { top: "wine", hat: "navy", bottom: "black" }, { hair: "tousled" }),
    P("Ravi Menon", 35, "jacket", "navy", { top: "dressshirt", bottom: "trousers", shoes: "smart", scarf: "loose" }, { top: "white", bottom: "navy", scarf: "wine" }, { hair: "slicked" }),
    P("Piotr Zielinski", 47, "coat", "olive", { top: "jumper", hat: "beanie", gloves: "knitted" }, { top: "cream", hat: "grey" }, { hair: "short" }),
  ],
};
/** Whether they have something on their head: whoever has not is under an umbrella or in a hurry. */
export const covered = ({ drawn, nth }) => (LONDONERS[drawn][Math.floor(nth / 2) % LONDONERS[drawn].length].wear.hat ?? "none") !== "none";
/** The look (as races/looks.js gives it) of number `nth`: even numbers are women, odd ones men. */
export const dressed = async ({ drawn, nth }) => {
  const { newcomer } = await import("../../../../../SceneMaker/js/people/newcomer.js"), all = LONDONERS[drawn], it = all[Math.floor(nth / 2) % all.length], own = newcomer(drawn, it.name, { age: it.age });
  Object.assign(own.look, { wear: { ...own.look.wear, ...it.wear }, colours: { ...own.look.colours, ...it.colours } }); /* (Winter coats lie close here: broad arms and a full chest under one look swollen.) */ for (const key of ["weight", "muscle", "stomach", "chest", "arms", "shoulders", "bust"]) if (own.shape[key] > 0.22) own.shape[key] = 0.22 + (own.shape[key] - 0.22) * 0.3; if (it.hair) own.look.hair = it.hair; if (it.hairColour) own.look.hairColour = it.hairColour; return own;
};
