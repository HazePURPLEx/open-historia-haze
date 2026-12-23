import { createRoom } from "./room.js"; import { createMoves } from "./moves.js";
const $ = (id) => document.getElementById(id), still = matchMedia("(prefers-reduced-motion:reduce)");
const NAMES = [["dance", "Dance with her"], ["kiss", "Kiss her"], ["dip", "Dip her"], ["hands", "Hold her hand"], ["lap", "In your lap"], ["her", "Her over you"], ["him", "You over her"], ["held", "Hold her"], ["front", "She sits in front of you"]];
let room = null; try { room = createRoom($("c")); } catch { room = null; }
if (!room) $("none").hidden = false; else {
  const moves = createMoves("dance"); room.stand("moves", { moves }); room.jump({ together: 0, close: 1, lit: 1 });
  const row = $("row"); for (const [key, label] of NAMES) { const b = document.createElement("button"); b.type = "button"; b.textContent = label; b.dataset.k = key; b.setAttribute("aria-pressed", String(key === moves.name)); b.onclick = () => { moves.play(key); for (const one of row.children) one.setAttribute("aria-pressed", String(one === b)); }; row.append(b); }
  const push = $("push"), ends = () => { const at = moves.at; for (const b of push.children) b.setAttribute("aria-disabled", String(at !== null && at === (Number(b.dataset.w) > 0 ? 1 : 0))); };
  for (const b of push.children) b.onclick = () => { moves.push(Number(b.dataset.w)); ends(); };
  row.addEventListener("click", ends); addEventListener("keydown", (e) => { const w = { "+": 1, "=": 1, "-": -1 }[e.key]; if (w && !e.ctrlKey && !e.metaKey) { moves.push(w); ends(); } });
  const frame = (t) => { requestAnimationFrame(frame); if (document.hidden) return; room.set({ lit: moves.light }); room.pull([Math.sin(t / 1100) * .04, Math.sin(t / 1600) * .04]); room.frame(t, { quiet: still.matches }); };
  requestAnimationFrame(frame);
}
