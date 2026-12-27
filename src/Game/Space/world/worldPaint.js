/*! Open Historia — the colours of a made-up world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One set for its globe (zoom/madeMaps.js) and for the ground he stands on (ground/soils.js), so that the world he comes down on is the one he saw. Pure.
import { madeGround } from "../../../runtime/space/age/madeGround.js";

// Low ground, middle, high, and what lies on it in patches.
const PAINT = {
  rock: [["#4c3a30", "#9a6a48", "#c79a70", "#6b4636"], ["#3b3a3a", "#7d766c", "#b3aa9a", "#57514b"], ["#5a4a2c", "#a88a52", "#d6bf88", "#7a6238"], ["#2e3336", "#5f6a6c", "#9aa3a0", "#73604c"], ["#5b2f22", "#a45a3a", "#d39a72", "#7a3a28"], ["#4a4038", "#8c8468", "#c8c0a0", "#5c6048"]],
  lava: [["#1a1210", "#2e2320", "#54443c", "#ff6a1a"], ["#14100f", "#3a2520", "#6a4a3a", "#ff8a2a"]],
  ice: [["#8fb0c4", "#d2dfe8", "#f4f8fa", "#7d95a8"], ["#a8a49a", "#ddd6c8", "#f6f2ea", "#9a7a5c"], ["#6f9ab0", "#b8d4dc", "#eef6f8", "#c89a86"]],
  sea: [["#5c5a48", "#8a8264", "#b8ae90", "#4c5a48"], ["#4a4644", "#7c7068", "#aea298", "#5a5046"]],
  green: [["#7a6a48", "#9a8658", "#b8a888", "#86603c"], ["#6a5a48", "#8c7a5c", "#a89c88", "#74523a"]],
};
export const paintOf = ({ key, kind }) => { const looks = PAINT[kind] || PAINT.rock; return looks[Math.floor(madeGround({ key, kind }).paint * looks.length)]; };
