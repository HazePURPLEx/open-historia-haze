// What can be chosen: body and face sliders, clothes, hair, colours. Words here are what he reads.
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
];
export const shapesOf = (who) => SHAPES.filter((x) => !x.who || x.who === who);

const o = (key, label) => ({ key, label });
export const WARDROBE = {
  him: {
    under: [o("trunks", "Boxer trunks"), o("boxers", "Boxer shorts")],
    top: [o("shirt", "Shirt, sleeves rolled"), o("tee", "T-shirt"), o("jumper", "Jumper"), o("vest", "Vest"), o("none", "None")],
    bottom: [o("jeans", "Jeans"), o("trousers", "Trousers"), o("none", "None")],
    onepiece: [o("none", "None")],
    shoes: [o("trainers", "Trainers"), o("boots", "Leather boots"), o("none", "Barefoot")],
    glasses: [o("none", "None"), o("round", "Round, thin"), o("square", "Square, dark")],
    earrings: [o("none", "None"), o("studs", "Small studs")],
    necklace: [o("none", "None"), o("chain", "Fine chain")],
    hair: [o("short", "Side parting"), o("swept", "Swept back"), o("crop", "Textured crop"), o("slicked", "Slicked back"), o("curly", "Curls"), o("tied", "Tied back"), o("buzz", "Buzz cut"), o("none", "Shaved")],
  },
  her: {
    under: [o("bra", "Bra and briefs"), o("croptop", "Crop top and shorts")],
    top: [o("tee", "T-shirt"), o("jumper", "Jumper"), o("vest", "Vest top"), o("shirt", "Shirt, sleeves rolled"), o("none", "None")],
    bottom: [o("jeans", "Jeans"), o("trousers", "Trousers"), o("skirt", "Skirt"), o("none", "None")],
    onepiece: [o("dress", "Summer dress"), o("evening", "Long dress"), o("none", "None")],
    shoes: [o("flats", "Flat shoes"), o("trainers", "Trainers"), o("boots", "Leather boots"), o("none", "Barefoot")],
    glasses: [o("none", "None"), o("round", "Round, thin"), o("square", "Square, dark")],
    earrings: [o("none", "None"), o("studs", "Small studs")],
    necklace: [o("none", "None"), o("chain", "Fine chain")],
    hair: [o("medium", "Shoulder length"), o("wavy", "Long loose waves"), o("straight", "Long and straight"), o("fringe", "Soft fringe"), o("bob", "Sleek bob"), o("ponytail", "High ponytail"), o("halfup", "Half up"), o("bun", "Low bun"), o("pixie", "Pixie cut"), o("curls", "Natural curls"), o("braids", "Box braids"), o("none", "Shaved")],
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
  c("porcelain", "Porcelain", "#edc9b4"), c("fair", "Fair", "#e3b498"), c("light", "Light", "#d6a07f"), c("olive", "Olive", "#c08c66"), c("golden", "Golden", "#d8a57d"), c("tan", "Tan", "#a87450"), c("brown", "Brown", "#845539"), c("deep", "Deep", "#5f3a27"), c("dark", "Dark", "#412619"),
];
export const HAIR_COLOURS = [
  c("raven", "Raven", "#0b0a0d"), c("black", "Black", "#16120f"), c("espresso", "Dark brown", "#2b1c14"), c("chestnut", "Chestnut", "#4a3020"), c("brown", "Brown", "#5f422b"), c("auburn", "Auburn", "#6b2d1a"), c("ginger", "Ginger", "#a2532a"), c("darkblonde", "Dark blonde", "#8b6c47"), c("honey", "Honey blonde", "#a9824f"), c("blonde", "Blonde", "#b99762"), c("platinum", "Platinum", "#d8c8a8"), c("grey", "Grey", "#85817c"),
];
export const EYE_COLOURS = [
  c("darkbrown", "Dark brown", "#3a2214"), c("brown", "Brown", "#5f3a1e"), c("hazel", "Hazel", "#7a5c2e"), c("amber", "Amber", "#94652a"), c("green", "Green", "#5d7446"), c("grey", "Grey", "#76828a"), c("blue", "Blue", "#4f7ea3"), c("emerald", "Bright green", "#4f9a5e"), c("crimson", "Crimson", "#6e0f19"),
];
export const DEFAULT_LOOK = {
  him: { hair: "short", hairColour: "espresso", skin: "light", eyes: "brown", beard: .30, makeup: 0, wear: { under: "trunks", top: "shirt", bottom: "jeans", onepiece: "none", shoes: "trainers", glasses: "none", earrings: "none", necklace: "none" }, colours: { under: "charcoal", top: "cream", bottom: "indigo", onepiece: "navy", shoes: "white" } },
  her: { hair: "medium", hairColour: "chestnut", skin: "fair", eyes: "hazel", makeup: .35, beard: 0, wear: { under: "bra", top: "tee", bottom: "jeans", onepiece: "dress", shoes: "flats", glasses: "none", earrings: "none", necklace: "none" }, colours: { under: "charcoal", top: "white", bottom: "denim", onepiece: "forest", shoes: "black" } },
};
export const FACE_KEYS = ["open", "wide", "round", "smile", "press", "tongue", "browUp", "frown", "blinkL", "blinkR"];
