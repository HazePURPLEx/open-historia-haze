// Body parts: any part of either of them pulled off, copied, and stuck on anywhere, on either of them. Kept with the person (look.pieces).
import { button, choice, el } from "./ui.js"; import { copy } from "./scene.js"; import { newId } from "./keep.js";
const ALL = (list) => list.flatMap((p) => (p.pair ? [[`${p.key}.L`, `Left ${p.label.toLowerCase()}`], [`${p.key}.R`, `Right ${p.label.toLowerCase()}`]] : [[p.key, p.label]]));

export const createLimbsPanel = (app) => {
  const { over, pieces } = app; let chosen = null, stay = false, whose = null, part = "arm.L", redraw = null;
  const of = (w) => app.scene.people[w].look.pieces || { off: [], on: [] }, names = ALL(app.PIECES), label = (k) => names.find(([key]) => key === k)?.[1] || k, his = (w) => (w === "him" ? "his" : "her");
  const write = (w, f) => { const l = app.scene.people[w].look, p = copy(l.pieces || { off: [], on: [] }); f(p); const made = app.mendPieces(p); if (made.off.length || made.on.length) l.pieces = made; else delete l.pieces; };
  const change = (f, w = app.who) => app.edit(() => write(w, f), { people: w });
  const live = (id, v) => { write(app.who, (p) => { p.on = p.on.map((r) => (r.id === id ? { ...r, ...v } : r)); }); app.reshape(app.who); };
  const name = (r) => `${r.of === app.who ? "" : r.of === "him" ? "His " : "Her "}${r.of === app.who ? label(r.part) : label(r.part).toLowerCase()}`;
  const stick = (from, pull) => { const w = app.who, id = newId("p"), to = pieces.start(w, part); if (!to) return; app.edit(() => { if (pull) write(from, (p) => { p.off.push(part); }); write(w, (p) => { p.on.push({ id, part, of: from, to }); }); }, { people: from === w ? w : null }); if (from !== w) app.reshape(from), app.reshape(w); chosen = id; over.say("Drag it where it should go."); redraw?.(); };
  const view = ({ both, group, chips, slide, colours, show }) => {
    redraw = show; const w = app.who, mine = of(w), r = mine.on.find((x) => x.id === chosen) || null; if (!r) chosen = null; const other = w === "him" ? "her" : "him", alone = app.isAway(other); if (alone) whose = null; const from = whose || w, gone = of(from).off.includes(part), full = mine.on.length >= app.PIECES_MOST, there = names.filter(([k]) => pieces.has(from, k)); if (!there.some(([k]) => k === part)) part = there[0]?.[0]; if (!stay) app.aim(["whole", 0, 20]); stay = false;
    const rows = mine.on.length > 0 && group(`Stuck on ${w === "him" ? "him" : "her"}`, el("div", { class: "worn" }, mine.on.map((x) => el("button", { "aria-pressed": String(x.id === chosen), onclick: () => { chosen = x.id === chosen ? null : x.id; show(); } }, el("span", {}, name(x)), el("small", {}, x.id === chosen ? "Drag it to move it" : "")))));
    const now = () => of(w).on.find((x) => x.id === r.id);
    const one = r ? [group("Where and how", el("p", {}, `Drag it, or press where it should go: anywhere on ${his(w)} body, on other parts and limbs.`), app.PIECE_SLIDERS.map((q) => slide({ label: q.label, min: q.min, max: q.max, start: q.default, step: (q.max - q.min) / 200, get: () => now()?.[q.key] ?? q.default, set: (v) => live(r.id, { [q.key]: v }), words: q.key === "size" ? null : (v) => `${Math.round(v)}\u00b0` })), app.toggle("Moves like the real one", () => !now()?.still, (v) => { change((p) => { const x = p.on.find((y) => y.id === r.id); if (v) delete x.still; else x.still = true; }); show(); })),
      group("Colour", colours("Colour", [{ key: "own", label: "Its own", hex: app.skinHex(r.of) }], () => now()?.colour || "own", (v, how) => { const c = v === "own" ? undefined : v; if (how?.live) live(r.id, { colour: c }); else change((p) => { p.on.find((x) => x.id === r.id).colour = c; }); })),
      el("div", { class: "pair" }, button("Copy", () => { const id = newId("p"); change((p) => { p.on.push({ ...copy(r), id }); }); chosen = id; over.say("Drag the copy where it should go."); show(); }, { icon: "copy", disabled: full }), button("Take off", () => { change((p) => { p.on = p.on.filter((x) => x.id !== r.id); }); chosen = null; show(); over.say(`${name(r)} taken off.`, { label: "Undo", act: app.undo }); }, { icon: "bin" }))] : [];
    const missing = mine.off.length > 0 && group(`Taken off ${w === "him" ? "him" : "her"}`, mine.off.map((k) => el("div", { class: "joined" }, el("span", {}, label(k)), button("Put back", () => { change((p) => { p.off = p.off.filter((x) => x !== k); }); show(); }))));
    const pick = group("Pull off or copy", !alone && choice("Whose", [["him", "His"], ["her", "Hers"]], () => from, (k) => { whose = k === w ? null : k; show(); }, { cls: "seg" }), chips("Part", there, () => part, (k) => { part = k; show(); }),
      full ? el("p", {}, `That's ${app.PIECES_MOST}, as many as one person can have.`) : el("div", { class: "pair" }, button("Pull it off", () => stick(from, true), { disabled: gone }), button("Use a copy", () => stick(from, false))), button(gone ? `Put ${his(from)} ${label(part)?.toLowerCase()} back` : "Just take it off", () => { change((p) => { p.off = gone ? p.off.filter((x) => x !== part) : [...p.off, part]; }, from); show(); }, { class: "wide" }));
    return [both(() => { chosen = null; whose = null; show(); }), rows, ...one, missing, pick].flat();
  };
  return {
    view, forget() { chosen = null; whose = null; }, get chosen() { return chosen; }, choose(id) { chosen = id; stay = true; redraw?.(); },
    // A press on the picture while something is chosen: it goes there.
    press(x, y) { if (!chosen) return false; const at = app.carry.under(x, y, chosen); if (!at) return false; change((p) => { const o = p.on.find((r) => r.id === chosen); if (o) o.to = at.to; }); stay = true; redraw?.(); return true; },
  };
};
