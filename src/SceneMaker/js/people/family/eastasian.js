// The East Asian faces to start from (tools/scene-maker-faces/family_eastasian.py makes them): keys and the names he reads, the first the best-looking of them.
// `skins`, `hair`, `eyes`: the colours of names.js that go with them, said more than once where they are commoner.
const o = (key, label) => ({ key, label });
export default {
  key: "eastasian", label: "East Asian",
  her: [o("eastasianOval", "Oval and fine"), o("eastasianSoft", "Soft, smooth eyelids"), o("eastasianHigh", "High, wide cheekbones"), o("eastasianHeart", "Heart-shaped, slim nose"), o("eastasianWarm", "Broad nose, full lips")],
  him: [o("eastasianClean", "Clean jaw, straight nose"), o("eastasianBroad", "Wide cheekbones, smooth eyelids"), o("eastasianLean", "Long and lean"), o("eastasianOpen", "Open and friendly, broad nose")],
  skins: ["fair", "light", "light", "golden", "golden", "olive", "tan"], hair: ["raven", "black", "black", "black", "espresso"], eyes: ["darkbrown", "darkbrown", "darkbrown", "brown"],
};
