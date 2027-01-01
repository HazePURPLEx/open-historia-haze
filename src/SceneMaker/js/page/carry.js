// Carrying a part: an extra or a body part taken with the mouse or a finger, straight off the body or out of the list, and put down wherever it is dragged: on
// the skin, on a limb that was put on, on another part, drawn or ready, or on the end that is left where something was taken off. It goes along while it is
// dragged, and one Undo takes it back.
import { el } from "./ui.js"; import { copy } from "./scene.js"; import { restingOn } from "../parts/on-part.js";
const WIDE = { touch: [14, 26], mouse: [5] };   // (how far beside a thin part one can still take it, in points of the screen)

export const createCarry = (app, crew) => {
  const look = () => app.scene.people[app.who].look, extras = () => crew.extras[app.who], rayAt = (x, y) => app.stage.rayAt(x, y), limbs = () => app.toolTab("extras") === "parts", on = () => app.tool === "extras" && !app.colours?.on && !app.playing && !app.closed;
  let held = null;
  // What is nearest under the pointer that a part can be put on, past that part itself and whatever stands on it: { to, middle } or null.
  const under = (x, y, id) => {
    const ray = rayAt(x, y), l = look(), skip = id ? restingOn(id, l.extras, l.pieces?.on) : null, skin = app.pieces.at(app.who, ray, skip), part = extras().at(ray, { skip, carry: true });
    if (part && !(skin?.far < part.far)) return { to: app.placeFrom(part.to), middle: false }; return skin && { to: app.placeFrom(skin), middle: Math.abs(skin.x ?? 1) < .012 };
  };
  // Which of their parts is under it, if none of the body is before it.
  const taken = (x, y, touch) => {
    const ray = rayAt(x, y), skin = app.pieces.at(app.who, ray); if (limbs()) return skin?.on ? { id: skin.on } : null; const hit = extras().at(ray); if (hit && !(skin?.far < hit.far)) return { id: hit.r.id };
    for (const r of WIDE[touch ? "touch" : "mouse"]) for (let k = 0; k < 8; k += 1) { const a = k * Math.PI / 4, near = extras().at(rayAt(x + Math.cos(a) * r, y + Math.sin(a) * r)); if (near && !(skin?.far < near.far - .06)) return { id: near.r.id }; } return null;
  };
  const listOf = () => (limbs() ? look().pieces?.on : look().extras) || [], find = (id) => listOf().find((r) => r.id === id);
  // Put down where the pointer is: shown at once, and written into who they are.
  const put = (at) => {
    const { id, was } = held, r = find(id); if (!r) return; held.at = at; if (held.ghost) held.ghost.hidden = true; r.to = at.to;
    if (held.limb) { crew.pieces.move(app.who, id, r.to); return; } if (!was.pair) r.both = at.middle ? false : was.both; extras().one(r, true);
  };
  const begin = (id, fresh = null) => { app.begin(); if (fresh) { const l = look(); l.extras = app.mendExtras([...copy(l.extras || []), fresh]); } held = { id, limb: limbs(), was: copy(find(id)), fresh: Boolean(fresh), at: null, go: null }; app.canvas.classList.add("held"); };
  const end = (keep = true) => {
    const h = held; if (!h) return; if (keep && h.go) step(); held = null; app.canvas.classList.remove("held"); const l = look(), left = h.fresh && !(keep && h.at);
    if (left) { l.extras = (l.extras || []).filter((r) => r.id !== h.id); if (!l.extras.length) delete l.extras; } else if (!keep) { const list = h.limb ? l.pieces.on : l.extras; list[list.findIndex((r) => r.id === h.id)] = h.was; } if (!h.limb && l.extras) l.extras = app.mendExtras(l.extras);
    app.reshape(app.who); app.done(); (h.limb ? app.limbsPanel : app.extrasPanel).choose(left ? null : h.id);
  };
  const step = () => { if (!held?.go) return false; const at = under(...held.go, held.id); held.go = null; if (at) put(at); return true; };
  return {
    /** A press on the picture: whether a part was taken. Nothing moves till the pointer does. */
    down(x, y, touch) { if (!on()) return false; const got = taken(x, y, touch); this.may = got?.id || null; return Boolean(got); }, may: null,
    start() { if (this.may) begin(this.may); }, move(x, y) { if (held) held.go = [x, y]; }, step, end, get held() { return Boolean(held); },
    /** Pressed and let go without moving: that one is chosen, or the chosen one goes there. */
    tap(x, y) { const panel = limbs() ? app.limbsPanel : app.extrasPanel; if (panel.chosen && panel.chosen !== this.may) { panel.press(x, y); return; } if (!panel.chosen) panel.choose(this.may); },
    under, over: (x, y) => on() && !limbs() && Boolean(extras().at(rayAt(x, y))),
    /** A picture in the list that can be dragged onto the body as well as pressed. `made`: gives a new record. */
    from(tile, made) {
      let from = null, ghost = null; const stop = () => { from = null; ghost?.remove(); ghost = null; removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", lost); };
      const move = (e) => {
        if (e.pointerId !== from.id) return; if (!ghost) { if (Math.hypot(e.clientX - from.x, e.clientY - from.y) < 8) return; const r = made(); begin(r.id, r); held.ghost = ghost = el("div", { class: "carried" }); const pic = tile.querySelector(".tile"); if (pic) ghost.append(pic.cloneNode(true)); app.root.append(ghost); }
        const box = app.canvas.getBoundingClientRect(), x = e.clientX - box.left, y = e.clientY - box.top, root = app.root.getBoundingClientRect(), there = document.elementFromPoint(e.clientX, e.clientY) === app.canvas; ghost.style.transform = `translate(${e.clientX - root.left}px,${e.clientY - root.top}px)`; if (there) held.go = [x, y]; ghost.hidden = Boolean(held.at && there); app.wake();
      };
      const up = (e) => { if (e.pointerId !== from.id) return; const went = Boolean(ghost), there = document.elementFromPoint(e.clientX, e.clientY) === app.canvas; stop(); if (went) { tile.addEventListener("click", hush, { capture: true, once: true }); setTimeout(() => tile.removeEventListener("click", hush, { capture: true }), 50); end(there); } }, lost = () => { const went = Boolean(ghost); stop(); if (went) end(false); }, hush = (e) => { e.stopImmediatePropagation(); e.preventDefault(); };
      tile.addEventListener("pointerdown", (e) => { if (e.button || from) return; from = { id: e.pointerId, x: e.clientX, y: e.clientY }; addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("pointercancel", lost); }); tile.addEventListener("dragstart", (e) => e.preventDefault()); return tile;
    },
  };
};
