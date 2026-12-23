// Two people in one shadow run together, so each is drawn apart and a thin line of light is left round whoever is in front.
// `parts`: { him, her, hisArm, herArm }, each a function that draws on what it is given.
const LINE = .0056, NAMES = ["him", "her", "hisArm", "herArm"]; let sheets = null;
export const together = (g, parts) => {
  const { width: W, height: H } = g.canvas, m = g.getTransform(), r = LINE * H / 1.2, from = Math.round(W * .2), wide = Math.round(W * .72);
  if (!sheets || sheets.him.width !== W) sheets = Object.fromEntries(NAMES.map((name) => [name, Object.assign(document.createElement("canvas"), { width: W, height: H })]));
  const on = {}; for (const name of NAMES) { const q = on[name] = sheets[name].getContext("2d"); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = "source-over"; q.clearRect(0, 0, W, H); if (!parts[name]) continue; q.setTransform(m); q.fillStyle = "#fff"; q.lineJoin = "round"; parts[name](q); }
  const cut = (name, by) => { const q = on[name]; q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = "destination-out"; for (let i = 0; i < 8; i += 1) q.drawImage(sheets[by], from, 0, wide, H, from + Math.cos(i * Math.PI / 4) * r, Math.sin(i * Math.PI / 4) * r, wide, H); };
  if (parts.herArm) cut("him", "herArm"); if (parts.hisArm) cut("her", "hisArm"); 
  // (What is under her is cut whole, so his arm across her has light on both sides of it.)
  { const q = sheets.whole ||= document.createElement("canvas"); if (q.width !== W) { q.width = W; q.height = H; } const w = q.getContext("2d"); w.clearRect(0, 0, W, H); w.setTransform(m); w.fillStyle = "#fff"; w.lineJoin = "round"; parts.her(w); w.setTransform(1, 0, 0, 1, 0, 0); cut("him", "whole"); }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); for (const name of NAMES) if (parts[name]) g.drawImage(sheets[name], 0, 0); g.restore();
};
