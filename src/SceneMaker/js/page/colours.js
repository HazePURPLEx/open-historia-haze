// Copying a colour: press anything in the picture to pick its colour up, then press whatever should have it, all of it or only a strip.
import { button, choice, el } from "./ui.js"; import { newId } from "./keep.js"; import { peopleOf } from "./others.js"; import { wordsFor } from "./hold.js"; import { can, setOnHead } from "./heads.js";
import { bandAt, bandOn, mendStrips, MOST, SLIDERS, SLOTS, streakAt, streakOn } from "../people/strips.js"; import { touch } from "../parts/touch.js";
const LISTS = { hair: "HAIR_COLOURS", skin: "SKINS", eyes: "EYE_COLOURS" }, PLAIN = { hair: "hair", skin: "skin", eyes: "eyes" };

export const createColours = (app, crew) => {
  const { over, canvas } = app; let on = false, back = null, held = null, way = "whole", chosen = null, moving = false;   // held: { hex, from }
  const look = (w = app.who) => app.scene.people[w].look, strips = (w = app.who) => mendStrips(look(w).strips);
  const write = (w, f) => { const l = look(w), s = strips(w); f(s); const made = mendStrips(s); if (Object.keys(made).length) l.strips = made; else delete l.strips; };
  const change = (f) => app.edit(() => write(app.who, f), { people: app.who });
  // The strips that can be seen on somebody now; those on something they have taken off wait until it is back on.
  const there = () => { const worn = app.people[app.who].worn, s = strips(); return SLOTS.filter((k) => s[k] && (k === "skin" || worn[k])).flatMap((slot) => s[slot].map((r) => ({ slot, r }))); }, mine = () => there().find(({ r }) => r.id === chosen);
  const wearing = (w, slot) => { const key = app.lookOf(w).wear?.[slot], label = app.WARDROBE[w]?.[slot]?.find((g) => g.key === key)?.label.split(",")[0] || "clothes"; return /^T-/.test(label) ? label : label.toLowerCase(); };
  const whose = (id, w) => { const { name } = peopleOf(app.scene, id)[w]; return name ? `${name}'s` : wordsFor(w).his; };
  const thing = (p, w, hit) => (hit.kind === "extra" ? app.EXTRAS.find((k) => k.key === p.look.extras?.find((r) => r.id === hit.id)?.kind)?.label.toLowerCase() || "extra" : hit.kind === "piece" ? "extra part" : hit.kind === "small" ? (hit.wear && hit.wear !== "necklace" ? wearing(w, hit.wear) : "jewellery") : PLAIN[hit.kind] || wearing(w, hit.slot));
  const named = (id, w, hit) => `${whose(id, w)} ${thing(peopleOf(app.scene, id)[w], w, hit)}`, big = (t) => t.charAt(0).toUpperCase() + t.slice(1);

  // Whoever is in front under this point, and what of them.
  const under = (x, y) => { const ray = app.stage.rayAt(x, y); let best = null; for (const c of crew.all()) for (const w of ["him", "her"]) { const hit = c.people[w].root.visible && touch(c.people[w], ray); if (hit && (!best || hit.far < best.hit.far)) best = { id: c.id, w, hit, person: c.people[w], c }; } return best; };
  const stripAt = ({ id, w, hit, person }) => { const list = mendStrips(peopleOf(app.scene, id)[w].look.strips)[hit.slot]; if (!list) return null; if (hit.kind === "hair") return list[streakOn(person.worn.hair.data, list, hit.v)] || null; const U = (hit.kind === "skin" ? person : person.worn[hit.slot]).bands?.stripU.value; if (U && hit.q) for (let i = list.length - 1; i >= 0; i -= 1) if (bandOn(U, i, hit.q, hit.limbs) > .5) return list[i]; return null; };
  // The colour it was given, not how it is lit.
  const hexOf = ({ id, w, hit, person, c }) => {
    const l = peopleOf(app.scene, id)[w].look, u = (m, k) => `#${m.userData.u[k].value.getHexString()}`; if (hit.kind === "hair") return person.hairHex; if (hit.kind === "skin") return person.skinHex; if (hit.kind === "eyes") return u(person.eyeMat, "iris"); if (hit.kind === "small") return hit.hex; if (hit.kind === "cloth") return u(person.worn[hit.slot].mat, { main: "tint", trim: "tint2", hard: "tint3" }[hit.part]);
    const r = (hit.kind === "extra" ? l.extras : l.pieces?.on)?.find((o) => o.id === hit.id); if (hit.kind === "piece") return r?.colour || c.people[r?.of === "him" ? "him" : "her"].skinHex; return r?.colour === "hair" ? person.hairHex : /^#/.test(r?.colour || "") ? r.colour : person.skinHex;
  };
  // All of what was pressed. A colour that has a name in its own list is kept by that name.
  const whole = (w, hit, hex) => {
    const l = look(w), key = (list) => app[list]?.find((q) => q.hex.toLowerCase() === hex)?.key || hex, head = app.headOn(w); if (head && hit.kind === "skin") { setOnHead(l, head, (r) => { r.skin = key("SKINS"); }); return; }
    if (LISTS[hit.kind]) l[{ hair: "hairColour" }[hit.kind] || hit.kind] = key(LISTS[hit.kind]); else if (hit.paint) l.colours = { ...l.colours, [hit.paint]: key("COLOURS") }; else if (hit.kind === "cloth") l.colours = { ...l.colours, [hit.slot + { main: "", trim: "2", hard: "3" }[hit.part]]: key("COLOURS") };
    else if (hit.kind === "extra") l.extras = app.mendExtras((l.extras || []).map((r) => (r.id === hit.id ? { ...r, colour: hex } : r))); else if (hit.kind === "piece") l.pieces = app.mendPieces({ ...l.pieces, on: l.pieces.on.map((r) => (r.id === hit.id ? { ...r, colour: hex } : r)) });
  };
  const placeOf = (person, hit) => (hit.kind === "hair" ? streakAt(person.worn.hair.data, hit.v) : bandAt(person.rest, Math.max(0, hit.limbs.findIndex((v) => v > .5) + 1), hit.q));
  const press = (x, y) => {
    const at = under(x, y); if (!at) { if (moving || held) over.say("There's nothing there to press."); return; } const { id, w, hit, person } = at;
    if (moving) { const m = mine(); moving = false; if (m && id === app.front() && w === app.who && hit.slot === m.slot) change((s) => { s[m.slot].find((r) => r.id === m.r.id).at = placeOf(person, hit); }); else { over.say(`That strip belongs on ${whose(app.front(), app.who)} ${PLAIN[m?.slot] || (m ? wearing(app.who, m.slot) : "clothes")}. Press Move it, then press there.`); } app.showTool(); return; }
    const on_ = hit.slot && stripAt(at); if (!held) { held = { hex: (on_?.colour || hexOf(at)).toLowerCase(), from: on_ ? `The strip on ${named(id, w, hit)}` : big(named(id, w, hit)) }; app.showTool(); return; }
    if (way === "whole" && hit.kind === "small" && !hit.paint) { over.say("Glasses and jewellery keep their own colour."); return; } if (way === "whole" && hit.kind === "cloth" && app.WARDROBE[w]?.[hit.slot]?.find((g) => g.key === app.lookOf(w).wear?.[hit.slot])?.painted) { over.say("That comes in its own colours. A strip can go on it."); return; } if (way === "whole" && hit.kind === "skin" && !can(app.headOn(w), "skin")) { over.say(`${wordsFor(w).His} skin takes its colour from the head ${wordsFor(w).He.toLowerCase()} has on.`); return; } if (way === "strip" && !hit.slot) { over.say("A strip can go on hair, clothes or skin."); return; }
    if (id !== app.front()) app.turnTo(id, w); else app.who = w;
    if (way === "whole") { app.edit(() => whole(w, hit, held.hex), { people: w }); app.showTool(); return; }
    if (on_) { chosen = on_.id; app.showTool(); return; } if ((strips()[hit.slot]?.length || 0) >= MOST) { over.say(`That's ${MOST} strips on ${named(id, w, hit)}, as many as it can have.`); return; }
    chosen = newId("b"); const made = { id: chosen, at: placeOf(person, hit), colour: held.hex, ...(hit.kind === "hair" ? { width: .025 } : {}) }; change((s) => { (s[hit.slot] ||= []).push(made); }); app.showTool();
  };

  const view = ({ both, group, slide, show }) => {
    const all = there(), m = mine(); if (!m) { chosen = null; moving = false; } const swatch = (hex, size = 24) => el("i", { class: "swatch", style: `background:${hex};width:${size}px;height:${size}px` }), now = () => mine()?.r, set = (v) => change((s) => { Object.assign(s[m.slot].find((r) => r.id === m.r.id), v); });
    const live = (v) => { write(app.who, (s) => { const r = s[m.slot]?.find((q) => q.id === m.r.id); if (r) Object.assign(r, v); }); app.reshape(app.who); }, say = { width: (v) => `${(v * 100).toFixed(v < .1 ? 1 : 0)} cm`, angle: (v) => `${Math.round(v)}\u00b0`, soft: (v) => `${Math.round(v * 100)}%` };
    const first = held ? group("Copy a colour", el("div", { class: "joined" }, swatch(held.hex, 40), el("span", { style: "flex:1" }, held.from), button("Pick another", () => { held = null; moving = false; show(); })), choice("What gets it", [["whole", "The whole part"], ["strip", "A strip"]], () => way, (k) => { way = k; moving = false; show(); }), el("p", {}, way === "whole" ? "Press whatever should have this colour, as often as you like." : "Press hair, clothes or skin where the strip should go. Press a strip to change it."))
      : group("Copy a colour", el("p", {}, "Press anything in the picture to pick up its colour: hair, clothes, skin, eyes or an extra."));
    const rows = app.everybody().some((o) => Object.keys(mendStrips(o.p.look.strips)).length) && group("Strips", both(), all.length ? el("div", { class: "worn" }, all.map(({ slot, r }) => el("button", { "aria-pressed": String(r.id === chosen), onclick: () => { chosen = r.id === chosen ? null : r.id; moving = false; show(); } }, el("span", {}, `On ${wordsFor(app.who).his} ${PLAIN[slot] || wearing(app.who, slot)}`), swatch(r.colour)))) : el("p", {}, "None yet."));
    const one = m && group("This strip", SLIDERS.map((q) => { const fine = q.key === "width", to = fine ? Math.sqrt : Number, from = (v) => (fine ? Math.round(v * v * 1e3) / 1e3 : v); return slide({ label: q.label, min: to(q.min), max: to(q.max), start: to(q.default), step: (to(q.max) - to(q.min)) / 180, get: () => to(now()?.[q.key] ?? q.default), set: (v) => live({ [q.key]: from(v) }), words: (v) => say[q.key](from(v)) }); }), held && held.hex !== m.r.colour && button("Give it the colour you picked up", () => { set({ colour: held.hex }); show(); }, { class: "wide" }),
      el("div", { class: "pair" }, button("Move it", () => { moving = !moving; show(); }, { icon: "move", "aria-pressed": String(moving) }), button("Take off", () => { change((s) => { s[m.slot] = s[m.slot].filter((r) => r.id !== m.r.id); }); chosen = null; moving = false; show(); over.say("The strip is off.", { label: "Undo", act: app.undo }); }, { icon: "bin" })), moving && el("p", {}, `Press ${wordsFor(app.who).his} ${PLAIN[m.slot] || wearing(app.who, m.slot)} where it should go.`));
    return [first, button("Done", () => stop(), { class: "main wide" }), one, rows];
  };
  const off = () => { if (!on) return; on = false; held = null; chosen = null; moving = false; canvas.style.cursor = ""; };
  const start = () => { back = app.tool; on = true; held = null; way = "whole"; chosen = null; moving = false; app.sel = null; app.openTool("clothes"); canvas.style.cursor = "crosshair"; };
  const stop = () => { off(); app.openTool(back || "clothes"); };
  return { view, press, start, stop, off, get on() { return on; }, open: () => button("Copy a colour", start, { icon: "dropper", class: "wide" }) };
};
