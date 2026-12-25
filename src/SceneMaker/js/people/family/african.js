// The African faces to start from (tools/scene-maker-faces/family_african.py makes them): keys and the names he reads, the first the best-looking of them.
// `skins`, `hair`, `eyes`: the colours of names.js that go with them, said more than once where they are commoner.
// `styles`: the hair that suits tight curls, likewise.
const o = (key, label) => ({ key, label });
export default { key: "african", label: "African",
  her: [o("africanOval", "Oval, high cheekbones"), o("africanLong", "Long and fine, narrow nose"), o("africanHeart", "Heart-shaped, wide cheekbones"), o("africanStrong", "Strong jaw, straight nose"), o("africanRound", "Round and soft, full lips")],
  him: [o("africanSquare", "Square jaw, high cheekbones"), o("africanLean", "Lean and long, narrow nose"), o("africanBroad", "Broad and strong, full lips"), o("africanSharp", "Wide cheekbones, narrow chin")],
  skins: ["tan", "brown", "brown", "brown", "deep", "deep", "bronze", "dark", "ebony"], hair: ["raven", "raven", "black", "black", "black", "espresso"], eyes: ["darkbrown", "darkbrown", "darkbrown", "brown", "brown", "amber"],
  styles: { her: ["afro", "afro", "curls", "curls", "braids", "braids", "braid", "bun", "sleek", "topknot", "none"], him: ["afro", "curly", "buzz", "buzz", "buzz", "none", "fade"] },
};
