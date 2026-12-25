// The furniture: press a piece, pull it over the floor, turn it, put it away. What he does to it is kept with the scene.
import { button, el } from "./ui.js";
export const createThings = (app) => {
  const { stage, over } = app; let held = null; const pin = el("i", { class: "pin" });
  const all = () => { try { const mine = new Set((app.scene?.furniture || []).filter((f) => f.auto).map((f) => f.id)); return (stage.furniture?.() || []).filter((t) => !(t.comes && t.away)).map((t) => ({ ...t, label: t.label || t.id, ...(mine.has(t.id) ? { auto: true } : {}) })); } catch { return []; } }, find = (id) => all().find((t) => t.id === id);
  const set = (id, change, how) => app.edit(() => { app.scene.furniture = all().map(({ id: i, x, z, yaw, away, auto }) => ({ id: i, x, z, yaw, away: Boolean(away), ...(i === id ? change : auto ? { auto } : {}) })); }, { place: true, ...how });
  return {
    all, set,
    at(x, y) { let hit = null; try { hit = stage.pick(x, y, { only: "furniture" }); } catch { return null; } return hit?.furniture !== undefined ? find(hit.furniture) || null : null; },
    take(t, x, y) { const f = stage.toFloor(x, y); held = f && { id: t.id, x: t.x, z: t.z, from: f }; app.begin(); },
    move(x, y) { const f = held && stage.toFloor(x, y); if (!f) return; const to = { x: Math.max(-4, Math.min(4, held.x + f[0] - held.from[0])), z: Math.max(-3, Math.min(3, held.z + f[2] - held.from[2])) }; stage.moveFurniture(held.id, to); held.to = to; },
    drop() { const h = held; held = null; if (h?.to) set(h.id, h.to); else app.done(); },
    // Pressed without pulling: what can be done with it, beside it.
    press(t) { if (!t) return; const [x, y] = stage.toScreen([t.x, .5, t.z]); pin.style.left = `${x}px`; pin.style.top = `${y}px`; app.root.append(pin); const turn = (by) => () => { const now = find(t.id); set(t.id, { yaw: ((now.yaw + by) % 360 + 360) % 360 }, { same: `turn${t.id}` }); }; over.menu(pin, t.label, [el("h3", {}, t.label), el("div", { class: "pair" }, button("Turn left", turn(-15), { icon: "turnL" }), button("Turn right", turn(15), { icon: "turnR" })), button("Put away", () => { over.shut(false); set(t.id, { away: true }); app.showTool(); over.say(`${t.label} is put away. Bring it back in the Place panel.`); })], { mid: true, closed: () => pin.remove() }); },
  };
};
