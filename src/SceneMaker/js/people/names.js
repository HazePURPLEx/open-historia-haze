// What can be chosen: body and face sliders, clothes, hair, colours. Words here are what he reads.
import white from "./family/white.js"; import mideast from "./family/mideast.js"; import eastasian from "./family/eastasian.js"; import african from "./family/african.js";
const s = (key, label, group, more) => ({ key, label, group, min: -1, max: 1, default: 0, ...more });

export const SHAPES = [
  { key: "height", label: "Height", group: "Body", min: 160, max: 205, default: 180, who: "him", unit: "cm" },
  { key: "height", label: "Height", group: "Body", min: 150, max: 188, default: 167, who: "her", unit: "cm" },
  s("weight", "Weight", "Body"), s("muscle", "Muscle", "Body"),
  s("neck", "Neck", "Upper body"), s("shoulders", "Shoulders", "Upper body"), s("bust", "Bust", "Upper body", { who: "her" }), s("chest", "Chest", "Upper body", { who: "him" }),
  s("arms", "Arms", "Upper body"), s("waist", "Waist", "Upper body"), s("stomach", "Stomach", "Upper body"), s("abs", "Abs", "Upper body", { min: 0 }),
  s("hips", "Hips", "Lower body"), s("bum", "Bum", "Lower body"), s("thighs", "Thighs", "Lower body"), s("calves", "Calves", "Lower body"), s("legs", "Leg length", "Lower body"),
  s("eyeSize", "Eye size", "Face"), s("eyeSpacing", "Eye spacing", "Face"), s("eyeTilt", "Eye tilt", "Face"),
  s("browHeight", "Brow height", "Face"), s("browThickness", "Brow thickness", "Face"),
  s("noseLength", "Nose length", "Face"), s("noseWidth", "Nose width", "Face"), s("noseBridge", "Nose bridge", "Face"),
  s("lips", "Lip fullness", "Face"), s("mouthWidth", "Mouth width", "Face"),
  s("jaw", "Jaw width", "Face"), s("chin", "Chin", "Face"), s("cheekbones", "Cheekbones", "Face"), s("faceFullness", "Face fullness", "Face"),
  s("eyeHood", "Eyelids", "Face", { ends: ["Wide open", "Heavy"] }), s("eyeDepth", "Eye depth", "Face", { ends: ["Near the front", "Deep-set"] }), s("browAngle", "Brow angle", "Face", { ends: ["Gentle", "Fierce"] }), s("noseTip", "Nose tip", "Face", { ends: ["Down", "Up"] }), s("nostrils", "Nostrils", "Face"),
  s("upperLip", "Upper lip", "Face"), s("lowerLip", "Lower lip", "Face"), s("mouthCorners", "Mouth corners", "Face", { ends: ["Down", "Up"] }), s("chinLength", "Chin length", "Face"), s("chinPoint", "Chin tip", "Face", { ends: ["Square", "Pointed"] }),
  s("jawAngle", "Jaw corners", "Face", { ends: ["Soft", "Square"] }), s("cheekHollow", "Cheeks under the bone", "Face", { ends: ["Full", "Hollow"] }), s("forehead", "Forehead height", "Face"), s("ears", "Ears", "Face"),
  { key: "age", label: "Age", group: "Face", min: 20, max: 65, default: 25, step: 1, unit: "years" },
  // By hand only (tools/scene-maker-faces/hand.py): "Describe" sends the AI nothing of them, and nobody made from a name alone has them, so everybody there is stays as they are.
  ...[s("noseOut", "How far the nose sticks out", "Face", { ends: ["Flat", "Far out"] }), s("noseTipSize", "Nose tip size", "Face", { ends: ["Fine", "Round"] }), s("noseBridgeWidth", "Bridge width", "Face", { ends: ["Narrow", "Wide"] }), s("noseRoot", "Nose between the eyes", "Face", { ends: ["Low", "High"] }),
    s("faceWidth", "Face width", "Face", { ends: ["Narrow", "Wide"] }), s("cheekHeight", "Cheekbone height", "Face", { ends: ["Low", "High"] }), s("jawHeight", "Jaw corner height", "Face", { ends: ["Low", "High"] }), s("underChin", "Under the chin", "Face", { ends: ["Tight", "Full"] }), s("chinCleft", "Chin dimple", "Face", { ends: ["Smooth", "Deep"] })].map((x) => ({ ...x, hand: true })),
];
export const shapesOf = (who) => SHAPES.filter((x) => !x.who || x.who === who);

const o = (key, label) => ({ key, label }), late = (key, label) => ({ key, label, late: true }), painted = (key, label) => ({ ...late(key, label), painted: true });   // (late: chosen by hand only; what an AI is told and whom a name makes stay as they were. painted: late, and in colours and patterns of its own; never in a portrait of somebody else)
/** The families of faces: the colours that go with each. */
export const FAMILIES = [white, mideast, eastasian, african];
// `unsaid`: left out of the lists that "Describe" sends the AI (page/describe.js), as what is `late` is.
export const WARDROBE = {
  him: {
    under: [o("trunks", "Boxer trunks"), o("boxers", "Boxer shorts"), { ...o("boxerbriefs", "Boxer briefs, fitted"), home: true }, { ...o("swimtrunks", "Swim trunks, fitted"), swim: true }],
    top: [o("shirt", "Shirt, sleeves rolled"), o("tee", "T-shirt"), o("jumper", "Jumper"), o("vest", "Vest"), o("shirttie", "Shirt and tie"), o("dressshirt", "Smart shirt"), o("polo", "Polo shirt"), o("turtleneck", "Roll neck"), o("hoodie", "Hoodie"), o("none", "None"), { ...o("rashvest", "Rash vest"), swim: true }],
    bottom: [o("jeans", "Jeans"), o("trousers", "Trousers"), o("chinos", "Chinos"), o("joggers", "Joggers"), o("shorts", "Shorts"), o("none", "None"), { ...o("swimshorts", "Swim shorts"), swim: true }, { ...o("pyjamas", "Pyjama trousers"), home: true }],
    onepiece: [o("none", "None")],
    over: [o("jacket", "Suit jacket"), o("waistcoat", "Waistcoat"), o("leather", "Leather jacket"), o("bomber", "Bomber jacket"), o("coat", "Long coat"), o("none", "None"), { ...o("robe", "Dressing gown"), home: true }],
    shoes: [o("trainers", "Trainers"), o("boots", "Leather boots"), o("smart", "Smart shoes"), o("none", "Barefoot")],
    glasses: [o("none", "None"), o("round", "Round, thin"), o("square", "Square, dark"), o("shades", "Sunglasses"), o("aviator", "Aviators")],
    earrings: [o("none", "None"), o("studs", "Small studs"), late("smallhoops", "Small hoops")],
    necklace: [o("none", "None"), o("chain", "Fine chain"), o("pendant", "Pendant"), late("cross", "Small cross"), late("crucifix", "Crucifix"), late("locket", "Locket"), late("thick", "Heavier chain")],
    hat: [o("none", "None"), late("beanie", "Beanie"), late("cap", "Cap"), late("flatcap", "Flat cap"), late("fedora", "Fedora")],
    scarf: [o("none", "None"), late("wound", "Scarf, wound round"), late("loose", "Scarf, hanging loose")],
    gloves: [o("none", "None"), late("leather", "Leather gloves"), late("knitted", "Knitted gloves")],
    belt: [o("none", "None"), late("leather", "Leather belt"), late("slim", "Slim belt")],
    watch: [o("none", "None"), late("leather", "Watch, leather strap"), late("metal", "Watch, metal strap")],
    hair: [o("short", "Side parting"), o("swept", "Swept back"), o("crop", "Textured crop"), o("slicked", "Slicked back"), o("curly", "Curls"), o("tied", "Tied back"), o("buzz", "Buzz cut"), o("none", "Shaved"), o("tousled", "Medium, tousled"), o("shoulder", "To the shoulders"), o("undercut", "Undercut"), o("fade", "Side fade, parted"), o("afro", "Afro"), { ...o("waves", "Shoulder-length waves"), unsaid: true }, { ...o("longback", "Long, top tied back"), unsaid: true }, late("mullet", "Shaggy mullet"), late("locs", "Short locs"), late("longlocs", "Long locs"), late("cornbun", "Cornrows and a bun"), late("manbun", "Knot, shaved sides"), late("crystal", "Crystal crown"), late("vines", "Living vines"), late("tide", "Tide"), late("ember", "Ember mane"), late("tendrils", "Tendrils"), late("feathers", "Feather crest"), late("veil", "Star veil")],
  },
  her: {
    under: [o("bra", "Bra and briefs"), o("croptop", "Crop top and shorts"), { ...o("swimsuit", "Swimsuit"), swim: true }, { ...o("bikini", "Bikini"), swim: true }, { ...painted("sirensuit", "Halter swimsuit with a gold plate"), swim: true }, { ...o("sporty", "Sporty two-piece"), swim: true }, { ...o("laceset", "Lace-trimmed bra and briefs"), home: true }, { ...o("bralette", "Bralette and briefs"), home: true }, { ...o("bodysuit", "Bodysuit"), home: true }],
    top: [o("tee", "T-shirt"), o("jumper", "Jumper"), o("vest", "Vest top"), o("shirt", "Shirt, sleeves rolled"), o("blouse", "Blouse"), o("turtleneck", "Roll neck"), o("camisole", "Camisole"), o("offshoulder", "Off the shoulder"), o("hoodie", "Hoodie"), o("none", "None"), { ...o("pyjamatop", "Pyjama top"), home: true }, painted("flaretop", "Red top, flared sleeves"), painted("roguetop", "Laced corset, wrapped gloves"), painted("ribbontop", "White top, black ribbon and pearls")],
    bottom: [o("jeans", "Jeans"), o("trousers", "Trousers"), o("skirt", "Skirt"), o("pencilskirt", "Pencil skirt"), o("miniskirt", "Mini skirt"), o("leggings", "Leggings"), o("shorts", "Shorts"), o("none", "None"), { ...o("sarongskirt", "Sarong"), swim: true }, { ...o("pyjamas", "Pyjama trousers"), home: true }, painted("flarejeans", "Flared jeans, red panels"), painted("roguebelt", "Belted briefs with a pouch"), painted("ribbonskirt", "Black pleated skirt"), painted("denimskirt", "Pleated denim skirt"), painted("ridingleathers", "Riding leathers over jeans")],
    onepiece: [o("dress", "Summer dress"), o("evening", "Long dress"), o("cocktail", "Cocktail dress"), o("slip", "Slip dress"), o("jumpsuit", "Jumpsuit"), o("none", "None"), { ...o("chemise", "Chemise"), home: true }, painted("chaindress", "Black evening dress, silver chains")],
    over: [o("blazer", "Blazer"), o("leather", "Leather jacket"), o("coat", "Long coat"), o("none", "None"), { ...o("robe", "Dressing gown"), home: true }, { ...o("uniform", "Long coat with gold trim"), unsaid: true }, { ...o("chaincoat", "Long coat with chains"), unsaid: true }, { ...o("mantle", "Embroidered robe"), unsaid: true }, painted("roguehood", "Hooded cape, silver trim"), painted("denimjacket", "Denim jacket, sleeves turned up")],
    shoes: [o("flats", "Flat shoes"), o("trainers", "Trainers"), o("boots", "Leather boots"), o("heels", "Heels"), o("ankleboots", "Ankle boots"), o("longboots", "Long boots"), o("sandals", "Sandals"), o("none", "Barefoot"), painted("rogueboots", "Stockings with heeled boots")],
    glasses: [o("none", "None"), o("round", "Round, thin"), o("square", "Square, dark"), o("shades", "Sunglasses"), o("aviator", "Aviators")],
    earrings: [o("none", "None"), o("studs", "Small studs"), o("hoops", "Hoops"), o("drops", "Drops"), late("smallhoops", "Small hoops"), late("pearls", "Pearls"), late("long", "Long drops")],
    necklace: [o("none", "None"), o("chain", "Fine chain"), o("pendant", "Pendant"), late("cross", "Small cross"), late("crucifix", "Crucifix"), late("locket", "Locket"), late("pearls", "String of pearls")],
    hat: [o("none", "None"), late("beanie", "Beanie"), late("cap", "Cap"), late("widebrim", "Wide-brimmed hat")],
    scarf: [o("none", "None"), late("wound", "Scarf, wound round"), late("loose", "Scarf, hanging loose")],
    gloves: [o("none", "None"), late("leather", "Leather gloves"), late("knitted", "Knitted gloves")],
    belt: [o("none", "None"), late("leather", "Leather belt"), late("slim", "Slim belt"), late("wide", "Wide belt")],
    watch: [o("none", "None"), late("leather", "Watch, leather strap"), late("metal", "Watch, metal strap")],
    hair: [o("medium", "Shoulder length"), o("wavy", "Long loose waves"), o("straight", "Long and straight"), o("fringe", "Soft fringe"), o("bob", "Sleek bob"), o("ponytail", "High ponytail"), o("halfup", "Half up"), o("bun", "Low bun"), o("pixie", "Pixie cut"), o("curls", "Natural curls"), o("braids", "Box braids"), o("none", "Shaved"), o("loose", "Loose waves, side parting"), o("flowing", "Very long"), o("curtain", "Long, curtain fringe"), o("blunt", "Long, straight fringe"), o("lob", "Tousled bob"), o("braid", "Single braid"), o("sleek", "Sleek low ponytail"), o("topknot", "High messy bun"), o("afro", "Afro"), { ...o("crownbraid", "Braid round the head"), unsaid: true }, late("crystal", "Crystal crown"), late("vines", "Living vines"), late("tide", "Tide"), late("ember", "Ember mane"), late("tendrils", "Tendrils"), late("feathers", "Feather crest"), late("veil", "Star veil"), late("wildtail", "Wild high ponytail"), late("flipped", "Flipped-out layers"), late("rolled", "Very long, rolled back"), late("mullet", "Shaggy mullet"), late("locs", "Short locs"), late("longlocs", "Long locs"), late("cornbun", "Cornrows and a bun"), late("halfshaved", "Long, one side shaved"), { ...o("sidebraids", "Two braids"), unsaid: true }, { ...o("combedwaves", "Long, swept back"), unsaid: true }, { ...o("softwaves", "Wild loose waves"), unsaid: true }, { ...o("glossy", "Sleek, middle parting"), unsaid: true }, { ...o("seraphina", "Seraphina's long waves"), unsaid: true }, { ...o("valeria", "Valeria's long, straight hair"), unsaid: true }, { ...o("sophie", "Sophie's waves with a gold clasp"), unsaid: true }],
  },
};

const c = (key, label, hex) => ({ key, label, hex });
export const COLOURS = [
  c("white", "White", "#ebe8e1"), c("cream", "Cream", "#ddd0b6"), c("oat", "Oat", "#b9a588"), c("camel", "Camel", "#a5794c"), c("rust", "Rust", "#8e4a2b"), c("wine", "Wine", "#5e1f2b"),
  c("red", "Red", "#a32a2a"), c("rose", "Rose", "#c08a86"), c("mustard", "Mustard", "#b98a2e"), c("olive", "Olive", "#5c5f3b"), c("forest", "Forest green", "#27453a"), c("sage", "Sage", "#8d9c84"),
  c("teal", "Teal", "#23555a"), c("sky", "Sky blue", "#8fabc2"), c("denim", "Denim", "#41597a"), c("indigo", "Dark denim", "#27334a"), c("navy", "Navy", "#1f2a40"),
  c("grey", "Grey", "#85868a"), c("charcoal", "Charcoal", "#3a3b3f"), c("black", "Black", "#17171a"), c("brown", "Brown", "#4c3224"),
];
export const SKINS = [
  c("snow", "Snow", "#f1d8cc"),
  c("porcelain", "Porcelain", "#efd0c0"), c("fair", "Fair", "#e6bfa9"), c("light", "Light", "#dfb594"), c("olive", "Olive", "#c1946f"), c("golden", "Golden", "#d8ab86"), c("tan", "Tan", "#aa7a58"), c("brown", "Brown", "#8b5b3e"), c("deep", "Deep", "#583423"), c("dark", "Dark", "#412619"),
  c("sand", "Sand", "#cda685"), c("bronze", "Bronze", "#8f6442"), c("ebony", "Ebony", "#321b0f"), { ...c("cocoa", "Cocoa", "#704630"), unsaid: true },
];
export const HAIR_COLOURS = [
  c("raven", "Raven", "#0b0a0d"), c("black", "Black", "#16120f"), c("espresso", "Dark brown", "#2b1c14"), c("chestnut", "Chestnut", "#4a3020"), c("brown", "Brown", "#5f422b"), c("auburn", "Auburn", "#4d2c1f"), c("ginger", "Ginger", "#80502f"), c("darkblonde", "Dark blonde", "#8b6c47"), c("honey", "Honey blonde", "#a9824f"), c("blonde", "Blonde", "#b99762"), c("platinum", "Platinum", "#d8c8a8"), c("grey", "Grey", "#85817c"),
];
export const EYE_COLOURS = [
  c("darkbrown", "Dark brown", "#3a2214"), c("brown", "Brown", "#5f3a1e"), c("hazel", "Hazel", "#7a5c2e"), c("amber", "Amber", "#94652a"), c("green", "Green", "#5d7446"), c("grey", "Grey", "#76828a"), c("blue", "Blue", "#4f7ea3"), c("emerald", "Bright green", "#5fa377"), c("crimson", "Crimson", "#720f1b"),
];
/** Make-up: look.paint = { liner, shadow, lashes, lips, cheeks: 0..1, lipColour, shadowColour }. What is left out follows look.makeup (0..1), one amount for all. */
export const PAINT = [o("liner", "Eyeliner"), o("shadow", "Eye shadow"), o("lashes", "Mascara"), o("lips", "Lipstick"), o("cheeks", "Blusher")];
export const LIP_COLOURS = [c("nude", "Nude", "#b0705f"), c("rose", "Rose", "#a84d55"), c("coral", "Coral", "#c25a48"), c("berry", "Berry", "#7e2740"), c("red", "Red", "#a8161f"), c("wine", "Wine", "#6e0f1c"), c("brown", "Brown", "#74402f")];
export const LID_COLOURS = [c("taupe", "Taupe", "#80604f"), c("bronze", "Bronze", "#7c4e2c"), c("smoke", "Smoke", "#332e30"), c("plum", "Plum", "#5a3343"), c("gold", "Gold", "#a98048"), c("sage", "Sage", "#5e6a52"), c("navy", "Navy", "#2b3550")];
export const DEFAULT_LOOK = {
  him: { hair: "short", hairColour: "espresso", skin: "light", eyes: "brown", beard: .45, makeup: 0, wear: { under: "trunks", top: "shirt", bottom: "jeans", onepiece: "none", over: "none", shoes: "trainers", glasses: "none", earrings: "none", necklace: "none", hat: "none", scarf: "none", gloves: "none", belt: "none", watch: "none" }, colours: { under: "charcoal", top: "cream", bottom: "indigo", onepiece: "navy", over: "charcoal", shoes: "white", hat: "charcoal", scarf: "grey", gloves: "brown", belt: "brown", watch: "brown" } },
  her: { hair: "medium", hairColour: "chestnut", skin: "fair", eyes: "hazel", makeup: .6, beard: 0, wear: { under: "bra", top: "tee", bottom: "jeans", onepiece: "dress", over: "none", shoes: "flats", glasses: "none", earrings: "none", necklace: "none", hat: "none", scarf: "none", gloves: "none", belt: "none", watch: "none" }, colours: { under: "charcoal", top: "white", bottom: "denim", onepiece: "forest", over: "black", shoes: "black", hat: "camel", scarf: "oat", gloves: "black", belt: "brown", watch: "brown" } },
};
/** What a face can be told to do, 0..1 each; after the first ten, what expressions.js adds. */
export const FACE_KEYS = ["open", "wide", "round", "smile", "press", "tongue", "browUp", "frown", "blinkL", "blinkR", "cheek", "lift", "down", "browIn", "browL", "tuck", "smirk", "teeth", "narrow", "stare"];
