// The small pieces every part of the page is built from: elements, icons, sliders, choices, little menus, messages and questions.
export const el = (tag, set = {}, ...kids) => {
  const node = document.createElement(tag); if (tag === "button") node.type = "button";
  for (const [k, v] of Object.entries(set)) { if (v === undefined || v === null || v === false) continue; if (k === "class") node.className = v; else if (k.startsWith("on")) node.addEventListener(k.slice(2), v); else if (k in node && k !== "list" && typeof v !== "object" && !k.startsWith("aria")) node[k] = v; else node.setAttribute(k, v === true ? "" : v); }
  node.append(...kids.flat(9).filter((x) => x !== null && x !== undefined && x !== false)); return node;
};
const PATHS = {
  play: "M8 5.5v13l10.5-6.5z", stop: "M7 7h10v10H7z", plus: "M12 5v14M5 12h14", close: "M6.5 6.5l11 11M17.5 6.5l-11 11", back: "M14.5 6l-6 6 6 6", down: "M6.5 9.5l5.5 5.5 5.5-5.5", more: "M6 12h.01M12 12h.01M18 12h.01",
  move: "M12 4v16M4 12h16M12 4l-2.5 2.5M12 4l2.5 2.5M12 20l-2.5-2.5M12 20l2.5-2.5M4 12l2.5-2.5M4 12l2.5 2.5M20 12l-2.5-2.5M20 12l-2.5 2.5",
  undo: "M9 6L4.5 10.5 9 15M5 10.5h9a5 5 0 010 10h-2", redo: "M15 6l4.5 4.5L15 15M19 10.5h-9a5 5 0 000 10h2", copy: "M9 9h10v10H9zM5 15V5h10", bin: "M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12", round: "M18.5 9A7 7 0 105 13M18.5 4.5V9H14", check: "M5.5 12.5l4.5 4.5 9-10",
  xray: "M12 3v18M12 6.5C8.5 5 5.5 6.6 5.2 9.4M12 6.5c3.5-1.5 6.500.1 6.8 2.900M12 11C8.700 9.600 6 11 5.600 13.600M12 11c3.300-1.400 6 0 6.400 2.600M12 15.400c-2.700-1.200-4.700-.2-5.200 2M12 15.400c2.700-1.200 4.700-.2 5.200 2",
  scenes: "M4 5h7v6H4zM13 5h7v6h-7zM4 13h7v6H4zM13 13h7v6h-7z", view: "M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6zM12 9.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5z", file: "M12 4v11M8 11l4 4 4-4M5 19h14", open: "M12 15V4M8 8l4-4 4 4M5 19h14", pen: "M5 19l1-4L16 5l3 3L9 18z", turnL: "M7 5L3.5 8.5 7 12M4 8.5h10a5.5 5.5 0 010 11H9", turnR: "M17 5l3.5 3.5L17 12M20 8.5H10a5.5 5.5 0 000 11h5",
  dropper: "M14.5 5.5l1.8-1.8a2.2 2.2 0 013.1 3.1l-1.8 1.8M12.5 6l5.5 5.5M14 8l-8.5 8.5L4.5 20 8 19l8.5-8.5",
  pose: "M12 3.5a2 2 0 100 4 2 2 0 000-4zM12 8v6M12 10L6 8M12 10l6-2M12 14l-4 6.5M12 14l4 6.5", together: "M8 4a2 2 0 100 4 2 2 0 000-4zM16 4a2 2 0 100 4 2 2 0 000-4zM8 9v11M16 9v11M8 13h8", people: "M12 5a3.5 3.5 0 100 7 3.5 3.5 0 000-7zM5 20c0-4 3-6 7-6s7 2 7 6", body: "M12 3a2 2 0 100 4 2 2 0 000-4zM8 9h8l-1.5 5 1.5 7M8 9l1.5 5L8 21M9.5 14h5", extras: "M6.5 20c-2.5-6-1.5-12.5 4-16.5-.5 3.5.5 6 3 8M17.5 20c2.5-6 1.5-12.5-4-16.5 .5 3.5-.5 6-3 8M9 20a3 3 0 016 0", clothes: "M9 4l-5 3 2 4 2-1v10h8V10l2 1 2-4-5-3a3 3 0 01-6 0z", place: "M4 11l8-7 8 7M6 10v10h12V10M10 20v-6h4v6", words: "M4 5h16v11h-9l-4 4v-4H4zM8 9h8M8 12h5",
};
// What is in it, whatever was left out.
export const fill = (node, ...kids) => { node.replaceChildren(...kids.flat(9).filter((x) => x !== null && x !== undefined && x !== false)); return node; };
export const icon = (name, size = 20) => { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"), p = document.createElementNS("http://www.w3.org/2000/svg", "path"); for (const [k, v] of Object.entries({ viewBox: "0 0 24 24", width: size, height: size, "aria-hidden": "true", class: `icon i-${name}` })) s.setAttribute(k, v); p.setAttribute("d", PATHS[name] || ""); s.append(p); return s; };
export const button = (label, onclick, { icon: ic, only = false, ...set } = {}) => el("button", { onclick, "aria-label": only ? label : undefined, title: only ? label : undefined, ...set, class: `${only ? "only " : ""}${set.class || ""}`.trim() || undefined }, ic && icon(ic), !only && el("span", {}, label));

// One of several: big enough to press, the chosen one lit. `get` says which it is; call `.show()` when that may have changed.
export const choice = (label, options, get, pick, { cls = "seg", none = false } = {}) => {
  const box = el("div", { class: cls, role: "group", "aria-label": label }, options.map(([key, words, extra]) => el("button", { "data-key": String(key), onclick: () => { pick(none && get() === key ? null : key); box.show(); } }, extra || null, el("span", {}, words))));
  box.show = () => { const now = get(); [...box.children].forEach((b, i) => b.setAttribute("aria-pressed", String(options[i][0] === now))); }; box.show(); return box;
};
// Colours: the ready ones, and any other from the browser's own picker. `pick(key or "#rrggbb", { live })`.
export const isHex = (v) => /^#[0-9a-f]{6}$/i.test(v || "");
export const colours = (label, list, get, pick, { begin, end } = {}) => {
  const box = el("div", { class: "swatches", role: "group", "aria-label": label }, list.map((c) => el("button", { "data-key": c.key, onclick: () => { pick(c.key); box.show(); } }, el("i", { class: "swatch", style: `background:${isHex(c.hex) ? c.hex : "#888888"}` }), el("span", {}, c.label)))), mine = el("i", { class: "swatch any" }), input = el("input", { type: "color", "aria-label": `${label}: any colour` }), any = el("label", { class: "any" }, mine, el("span", {}, "Any colour"), input); let live = false; box.append(any);
  input.addEventListener("input", () => { if (!live) { live = true; begin?.(); } pick(input.value, { live: true }); box.show(); }); input.addEventListener("change", () => { if (!live) begin?.(); live = false; pick(input.value, { live: true }); end?.(); box.show(); });
  box.show = () => { const now = get(); let hit = false; for (const b of box.querySelectorAll("button")) { const on = b.dataset.key === now; hit ||= on; b.setAttribute("aria-pressed", String(on)); } const own = !hit && isHex(now); any.classList.toggle("on", own); if (own) { mine.style.background = now; input.value = now; } else mine.style.background = ""; }; box.show(); return box;
};
// A small baked picture out of one big one: `sheet` { url, cells: [names], cols }. Nothing when there's none for it.
export const tile = (sheet, name) => { const i = sheet ? sheet.cells.indexOf(name) : -1; if (i < 0) return null; const rows = Math.ceil(sheet.cells.length / sheet.cols), x = i % sheet.cols, y = Math.floor(i / sheet.cols); return el("i", { class: "tile", style: `background-image:url("${sheet.url}");background-size:${sheet.cols * 100}% ${rows * 100}%;background-position:${sheet.cols > 1 ? x / (sheet.cols - 1) * 100 : 0}% ${rows > 1 ? y / (rows - 1) * 100 : 0}%` }); };
export const toggle = (label, get, set) => { const b = el("button", { class: "toggle", role: "switch", onclick: () => { set(!get()); b.show(); } }, el("span", {}, label), el("i")); b.show = () => b.setAttribute("aria-checked", String(Boolean(get()))); b.show(); return b; };
// A slider with its words. `start`: where it is to begin with, marked on it, and where a double press puts it back. begin/end wrap one pull.
export const slider = ({ label, min, max, step = .01, start, get, set, begin, end, words, ends }) => {
  const input = el("input", { type: "range", min, max, step, "aria-label": label }), fill = el("i", { class: "fill" }), out = el("output"), put = el("button", { class: "put", title: "Put back", "aria-label": `Put ${label.toLowerCase()} back`, onclick: () => back() }, icon("undo", 14)), at = (v) => (max === min ? 0 : (Math.min(max, Math.max(min, v)) - min) / (max - min)); let live = false, pulled = false;
  const row = el("div", { class: "slider" }, el("div", { class: "head" }, el("span", {}, label), start !== undefined && put, words && out), el("div", { class: "bar" }, start !== undefined && start > min && start < max && el("i", { class: "mark", style: `left:${at(start) * 100}%` }), fill, input), ends && el("div", { class: "ends" }, el("span", {}, ends[0]), el("span", {}, ends[1])));
  const show = () => { const v = Number(get()), a = at(start ?? min), b = at(v); input.value = v; fill.style.left = `${Math.min(a, b) * 100}%`; fill.style.width = `${Math.abs(b - a) * 100}%`; row.style.setProperty("--at", b); if (words) { out.textContent = words(v); input.setAttribute("aria-valuetext", out.textContent); } row.classList.toggle("moved", start !== undefined && Math.abs(v - start) > step / 2 + 1e-9); };
  const go = () => { if (!live) { live = true; begin?.(); } }, stop = () => { if (live) { live = false; end?.({ same: `slide ${label}` }); show(); } }, back = () => { if (start === undefined) return; go(); set(start); show(); stop(); };
  input.addEventListener("pointerdown", () => { pulled = true; }); input.addEventListener("keydown", () => { pulled = false; }); input.addEventListener("input", () => { go(); const v = Number(input.value); set(pulled && start !== undefined && Math.abs(v - start) < (max - min) * .02 ? start : v); show(); if (input.value !== String(v)) input.value = v; }); input.addEventListener("change", stop); input.addEventListener("blur", stop); input.addEventListener("dblclick", back);
  // Two quick taps on a phone do the same, as a double press never comes there.
  let last = 0; input.addEventListener("pointerup", (e) => { if (e.pointerType !== "touch") return; if (e.timeStamp - last < 320) back(); last = e.timeStamp; });
  row.show = show; show(); return row;
};
// The things that can only be there once at a time: a little menu by something, a message, a question.
export const createOver = (root, signal) => {
  let open = null; const said = el("div", { class: "said", role: "status" }); root.append(said); let quiet = 0;
  const shut = (focus = true) => { if (!open) return; const { box, from, closed } = open; open = null; box.remove(); from?.setAttribute?.("aria-expanded", "false"); if (focus && from?.isConnected && box.contains(document.activeElement)) from.focus({ preventScroll: true }); closed?.(); };
  root.addEventListener("pointerdown", (e) => { if (open && !open.box.contains(e.target) && !open.from?.contains?.(e.target)) shut(false); }, { capture: true, signal });
  const place = () => { if (!open) return; const { box, from } = open; if (!from.isConnected) { shut(false); return; } const R = root.getBoundingClientRect(), a = from.getBoundingClientRect(), w = box.offsetWidth, h = box.offsetHeight, up = a.top - R.top > h + 12 && (open.up || a.bottom - R.top + h + 12 > R.height); box.style.left = `${Math.max(8, Math.min(R.width - w - 8, a.left - R.left + (open.end ? a.width - w : open.mid ? a.width / 2 - w / 2 : 0)))}px`; box.style.top = `${Math.max(8, Math.min(R.height - h - 8, up ? a.top - R.top - h - 8 : a.bottom - R.top + 8))}px`; };
  return {
    get open() { return Boolean(open); }, shut, place,
    menu(from, label, kids, { up = false, mid = false, end = false, cls = "", closed } = {}) { if (open?.from === from) { shut(); return null; } shut(false); const box = el("div", { class: `menu ${cls}`, role: "dialog", "aria-label": label }, kids); open = { box, from, up, mid, end, closed }; from.setAttribute("aria-expanded", "true"); root.append(box); place(); box.querySelector("[aria-pressed=true],button,input")?.focus?.({ preventScroll: true }); return box; },
    say(words, { label, act, long = 4500 } = {}) { clearTimeout(quiet); said.replaceChildren(...(words ? [el("span", {}, words), act && el("button", { class: "quiet", onclick: () => { said.replaceChildren(); act(); } }, label)].filter(Boolean) : [])); if (words) quiet = setTimeout(() => said.replaceChildren(), act ? 12000 : long); },
    // A question with a card of its own: `build(done)` gives what's in it; the answer is what `done` is given, or null when he leaves it.
    ask(title, build, { cls = "" } = {}) { shut(false); if (root.querySelector("dialog")) return Promise.resolve(null); return new Promise((answer) => { let given = null; const done = (v) => { given = v; card.close(); }, card = el("dialog", { class: `card ${cls}`, "aria-label": title }); card.append(el("h2", {}, title), ...[build(done)].flat()); card.addEventListener("close", () => { card.remove(); answer(given); }); card.addEventListener("pointerdown", (e) => { if (e.target === card) card.close(); }); root.append(card); card.showModal(); }); },
    dispose() { clearTimeout(quiet); shut(false); root.querySelectorAll("dialog").forEach((d) => d.close()); },
  };
};
