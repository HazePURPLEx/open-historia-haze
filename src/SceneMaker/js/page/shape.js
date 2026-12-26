// Shaping somebody by hand: the brushes that pull, swell, shrink, smooth and flatten them anywhere, and parts drawn straight onto them.
// What the brushes did is kept with the person as look.sculpt (sculpt.js); what is drawn is one of their extras (parts.js, `free`).
// The mouse comes from hold.js: down, move, step (once for each picture drawn) and up; hover while nothing is pressed.
import { button, choice, el } from "./ui.js"; import { copy } from "./scene.js"; import { newId } from "./keep.js"; import { wordsFor } from "./hold.js"; import { can, headWords } from "./heads.js"; import { packSculpt } from "../people/sculpt.js";
const BRUSHES = [["pull", "Pull", "Drag to pull it out or push it in, the way you drag."], ["swell", "Swell", "Hold and move over it: it grows."], ["shrink", "Shrink", "Hold and move over it: it gets thinner."], ["smooth", "Smooth", "Rub over it to take lumps and creases out."], ["flatten", "Flatten", "Rub over it to press it flat."]];
const SVG = "http://www.w3.org/2000/svg", AROUND = 48;

// A line drawn by hand made even: no two points on top of each other, the shake taken out, and only as many as it needs. `most` is far more than any line shows.
export const evenLine = (raw, most = 64) => {
  const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); let pts = raw.filter((p, i) => !i || far(p, raw[i - 1]) > .002); if (pts.length < 2) return raw.length ? [raw[0], raw.at(-1)] : []; const long = [0]; for (let i = 1; i < pts.length; i += 1) long.push(long[i - 1] + far(pts[i], pts[i - 1])); const L = long.at(-1), n = Math.max(2, Math.min(most, Math.ceil(L / .012) + 1)), out = []; let k = 1;
  for (let i = 0; i < n; i += 1) { const s = L * i / (n - 1); while (k < pts.length - 1 && long[k] < s) k += 1; const u = Math.min(1, Math.max(0, (s - long[k - 1]) / (long[k] - long[k - 1] || 1))); out.push([0, 1, 2].map((c) => pts[k - 1][c] + (pts[k][c] - pts[k - 1][c]) * u)); }
  for (let go = 0; go < 3; go += 1) { pts = out.map((p) => [...p]); for (let i = 1; i < n - 1; i += 1) for (let c = 0; c < 3; c += 1) out[i][c] = (pts[i - 1][c] + 2 * pts[i][c] + pts[i + 1][c]) / 4; } return out.map((p) => p.map((v) => Math.round(v * 1e4) / 1e4));
};

export const createShapePanel = (app, crew) => {
  const { over, stage, canvas } = app, brush = { key: "pull", size: .07, both: true, much: { pull: 1, swell: .5, shrink: .5, smooth: .5, flatten: .5 } }, next = { thick: .02, taper: .5, tip: "round", colour: "skin", both: false }; let chosen = null, redraw = null, stroke = null, rings = [], mouse = null;
  const person = () => app.people[app.who], look = () => app.scene.people[app.who].look, extras = () => crew.extras[app.who], tab = () => app.toolTab("shape"), drawn = () => (look().extras || []).filter((r) => r.kind === "free"), mine = () => drawn().find((r) => r.id === chosen) || null;
  const svg = document.createElementNS(SVG, "svg"), lines = [0, 1].map(() => { const p = document.createElementNS(SVG, "path"); svg.append(p); return p; }); svg.setAttribute("class", "ring"); svg.setAttribute("aria-hidden", "true");

  // --- The ring on the skin: a round line that lies on whatever is under the brush, and another on the other side ----------------------------------------
  const ringAt = (clay, hit) => {
    const { ids } = clay.under(hit, brush.size), P = clay.room, few = ids.length > 700 ? ids.filter((_, i) => i % Math.ceil(ids.length / 700) === 0) : ids, face = few.map((i) => clay.out(i)), n = hit.out, a = Math.abs(n[1]) < .9 ? [n[2], 0, -n[0]] : [0, -n[2], n[1]], l = Math.hypot(...a), X = a.map((v) => v / l), Y = [n[1] * X[2] - n[2] * X[1], n[2] * X[0] - n[0] * X[2], n[0] * X[1] - n[1] * X[0]], up = [];
    const flat = Array.from({ length: AROUND }, (_, k) => { const t = k / AROUND * Math.PI * 2, c = Math.cos(t) * brush.size, s = Math.sin(t) * brush.size; return [0, 1, 2].map((e) => hit.point[e] + X[e] * c + Y[e] * s); });
    flat.forEach((p) => { let best = -1, far = 1e9; few.forEach((i, k) => { const x = P[i * 3] - p[0], y = P[i * 3 + 1] - p[1], z = P[i * 3 + 2] - p[2], h = x * n[0] + y * n[1] + z * n[2], d = x * x + y * y + z * z - h * h * .8; if (d < far) { far = d; best = k; } }); if (best < 0) { up.push(0); return; } const i = few[best], f = face[best], on = f[0] * n[0] + f[1] * n[1] + f[2] * n[2], d = (P[i * 3] - p[0]) * f[0] + (P[i * 3 + 1] - p[1]) * f[1] + (P[i * 3 + 2] - p[2]) * f[2], h = (P[i * 3] - p[0]) * n[0] + (P[i * 3 + 1] - p[1]) * n[1] + (P[i * 3 + 2] - p[2]) * n[2]; up.push(Math.max(-brush.size, Math.min(brush.size, on > .35 ? d / on : h))); });
    for (let go = 0; go < 6; go += 1) { const was = [...up]; up.forEach((_, i) => { up[i] = (was[(i + AROUND - 1) % AROUND] + 2 * was[i] + was[(i + 1) % AROUND]) / 4; }); } return flat.map((p, i) => p.map((v, c) => v + n[c] * (up[i] + .001)));
  };
  const ringFor = (hit) => { const clay = hit?.clay; rings = hit ? [ringAt(clay, hit)] : []; if (hit && brush.both) { const i = hit.from.reduce((a, b) => { const d = (q) => Math.hypot(...[0, 1, 2].map((c) => clay.room[q * 3 + c] - hit.point[c])); return d(b) < d(a) ? b : a; }), o = clay.net.twin[i]; if (o >= 0 && o !== i && (!clay.has || clay.has[o])) { const near = clay.net.faces.of[clay.net.faces.start[o]] * 3; rings.push(ringAt(clay, { point: [...clay.room.subarray(o * 3, o * 3 + 3)], out: clay.out(o), from: [...clay.net.tri.subarray(near, near + 3)] })); } } place(); };
  const place = () => { lines.forEach((p, k) => { const r = api.on && !app.playing ? rings[k] : null; p.setAttribute("d", r ? `M${r.map((q) => stage.toScreen(q).slice(0, 2).map((v) => v.toFixed(1)).join(" ")).join("L")}Z` : ""); }); };
  const clear = () => { rings = []; place(); };

  // --- A stroke of the brush --------------------------------------------------------------------------------------------------------------------------------
  // Whatever of them is in front there: their own skin, or a limb that was put on them. `only`: a stroke stays on what it began on.
  const meet = (x, y, only = null) => { const ray = stage.rayAt(x, y); let best = null; for (const clay of only ? [only] : [person().clay, ...app.pieces.clays(app.who)]) { const hit = clay.hit(ray); if (hit && (!best || hit.far < best.far)) best = { ...hit, clay }; } return best && !(best.clay === person().clay && onHead(best)) ? best : null; };
  // (with one of his whole heads on, our own is still there underneath, unseen: nothing to take hold of)
  const onHead = (hit) => { if (can(app.headOn(app.who), "shape")) return false; const d = person().figure.data; d.headOnly ??= (() => { const body = new Set(d.bodyV); return new Set([...d.headV].filter((v) => !body.has(v))); })(); return hit.from.some((v) => d.headOnly.has(v)); };
  const press = (x, y) => {
    const hit = meet(x, y); if (!hit) return false; const { clay } = hit; app.begin();
    stroke = { kind: "brush", hit, clay, start: clay.off?.slice() || null, at: [x, y], to: [x, y], last: performance.now(), took: brush.key === "pull" ? clay.under(hit, brush.size) : null, free: true, did: false }; ringFor(hit); return true;
  };
  const go = () => {
    const s = stroke, { clay } = s, much = brush.much[brush.key], how = { much, size: brush.size, both: brush.both }; let free = true;
    if (brush.key === "pull") { if (s.to === s.was) return true; s.was = s.to; const a = stage.toWorld(...s.at, s.hit.point), b = stage.toWorld(...s.to, s.hit.point); if (!a || !b || (!s.did && s.to === s.at)) return true; const by = b.map((v, c) => v - a[c]); free = clay.pull(s.took, s.start, by, much, brush.both); s.did = true; ringFor({ ...s.hit, point: s.hit.point.map((v, c) => v + by[c] * much) }); }
    else {
      const t = performance.now(), dt = Math.min(.06, Math.max(.008, (t - s.last) / 1000)); s.last = t; const from = s.was || s.to, a = stage.toWorld(...s.to, s.hit.point), b = a && stage.toWorld(s.to[0] + 10, s.to[1], s.hit.point), px = b ? 10 / Math.max(1e-6, Math.hypot(...a.map((v, c) => v - b[c]))) * brush.size : 20, n = Math.max(1, Math.min(5, Math.ceil(Math.hypot(s.to[0] - from[0], s.to[1] - from[1]) / Math.max(4, px * .35)))); s.was = s.to; let last = null;
      for (let k = 1; k <= n; k += 1) { const hit = meet(from[0] + (s.to[0] - from[0]) * k / n, from[1] + (s.to[1] - from[1]) * k / n, clay); if (!hit) continue; last = hit; free = clay.touch(brush.key, clay.under(hit, brush.size), { ...how, dt: Math.max(dt / n, n > 1 ? .012 : 0) }) && free; s.did = true; } if (last) ringFor(last); else clear();
    }
    if (!free && s.free) { s.free = false; over.say("That's as far as it goes: 5 metres from where it belongs."); } return true;
  };
  const brushed = (whole) => { const s = stroke, { clay } = s; stroke = null; if (!whole) { clay.put(s.start); app.done(); return; } if (s.did) { const text = packSculpt(clay.off, clay.n), l = look(), limb = clay.limb?.r.id; if (limb) { const o = (l.pieces = copy(l.pieces)).on.find((r) => r.id === limb); if (o) { if (text) o.sculpt = text; else delete o.sculpt; } } else if (text) l.sculpt = text; else delete l.sculpt; app.reshape(app.who); } app.done(); if (mouse) ringFor(meet(...mouse)); };

  // --- Drawing a part -------------------------------------------------------------------------------------------------------------------------------------------
  // From the skin that was pressed, from a limb that was put on, or from another drawn part, which it then stands with.
  const root = (x, y) => {
    const ray = stage.rayAt(x, y), skin = person().clay.hit(ray), limb = app.pieces.at(app.who, ray), part = extras().at(ray), far = (h) => (h ? h.far ?? Math.hypot(h.point[0] - ray.origin.x, h.point[1] - ray.origin.y, h.point[2] - ray.origin.z) : 1e9), own = part?.r.id === chosen;
    if (part && part.r.kind === "free" && far(part) < Math.min(far(skin), limb?.on ? far(limb) : 1e9)) { const { to, place: spot, up, round, both } = part.r; return { point: part.point, part: part.r.id, own, side: part.side, stand: { ...(to ? { to } : {}), place: spot, up, round, both } }; }
    if (limb?.on && far(limb) < far(skin)) return { point: limb.point, side: 0, stand: { to: app.placeFrom(limb), both: false } }; if (!skin) return null; const i = skin.from[0], right = person().figure.data.pos[(i < person().figure.n ? i : 0) * 3], x0 = i < person().figure.n ? right : skin.point[0]; return { point: skin.point, side: x0 < 0 ? -1 : 1, stand: { to: app.placeFrom(person().clay.corner(skin)) } };
  };
  const begin = (x, y) => { const at = root(x, y); if (!at) return false; stroke = { kind: "draw", at: [x, y], to: null, root: at, line: null }; return true; };
  const line = () => {
    const s = stroke; if (!s.to) return true; const all = s.trail; s.to = null; if (!s.line) {
      if (Math.hypot(all.at(-1)[0] - s.at[0], all.at(-1)[1] - s.at[1]) < 5) return true; const old = mine(); if (!old && drawn().length >= app.FREE_MOST) { over.say(`That's ${app.FREE_MOST} drawn parts, as many as one person can have.`); s.full = true; s.trail = []; return true; } if (s.full) return true; app.begin();
      const r = old ? copy(old) : { id: newId("x"), kind: "free", ...next }, st = s.root.own ? {} : { ...s.root.stand }; if (st.both === undefined) st.both = r.both; if (!s.root.own) { delete r.to; delete r.place; } Object.assign(r, st); if (r.to?.on) r.both = false; const side = r.both ? s.root.side || 1 : 0, frame = extras().frame(r, side); if (!frame) { stroke = null; app.done(); return true; }
      const e = frame.into.elements, size = r.size || 1; s.into = ([x, y, z]) => { const v = [0, 1, 2].map((c) => (e[c] * x + e[c + 4] * y + e[c + 8] * z + e[c + 12]) / size); return frame.over ? [-v[0], v[1], v[2]] : v; }; s.r = r; r.turn = 0; r.lean = 0; s.line = [s.root.own ? r.path[0] : s.into(s.root.point)]; s.fresh = !old;
    }
    for (const [x, y] of all) { const p = stage.toWorld(x, y, s.root.point); if (p) s.line.push(s.into(p)); } s.trail = []; if (s.line.some((p) => p.some((v) => Math.abs(v) > 5))) { s.line = s.line.filter((p) => p.every((v) => Math.abs(v) <= 5)); if (!s.said) { s.said = true; over.say("That's as far as it goes: 5 metres from where it stands."); } }
    s.r.path = evenLine(s.line); extras().one(s.r); return true;
  };
  const drew = (whole) => { const s = stroke; stroke = null; if (!s.line) { if (whole && !s.full) { const r = s.root.part; chosen = r && r !== chosen ? r : chosen; redraw?.(); } return; } if (whole) { const l = look(), list = copy(l.extras || []), i = list.findIndex((r) => r.id === s.r.id); if (i < 0) list.push(s.r); else list[i] = s.r; l.extras = app.mendExtras(list); chosen = s.r.id; } else extras().set(app.mendExtras(look().extras)); app.reshape(app.who); app.done(); redraw?.(); };
  const change = (f) => app.edit(() => { const l = look(), list = copy(l.extras || []); f(list); l.extras = app.mendExtras(list); if (!l.extras.length) delete l.extras; }, { people: app.who }), live = (v) => { const l = look(); l.extras = app.mendExtras((l.extras || []).map((r) => (r.id === chosen ? { ...r, ...v } : r))); Object.assign(next, v); extras().one(l.extras.find((r) => r.id === chosen)); app.wake(); };

  const view = ({ both, group, chips, slide, colours, tabs, show }) => {
    redraw = show; const w = app.who, W = wordsFor(w), top = [both(() => { chosen = null; clear(); show(); }), tabs("shape", [["brush", "Shape"], ["draw", "Draw a part"]])];
    if (tab() === "brush") {
      const words = el("p", {}, BRUSHES.find(([k]) => k === brush.key)[2]);
      return [...top, group("Brush", chips("Brush", BRUSHES.map(([k, l]) => [k, l]), () => brush.key, (k) => { brush.key = k; show(); }), words, !can(app.headOn(w), "shape") && el("p", { class: "ownhead" }, headWords(W).shape)),
        el("div", { class: "group" }, slide({ label: "Size", min: Math.sqrt(.01), max: Math.sqrt(.4), step: .002, get: () => Math.sqrt(brush.size), set: (v) => { brush.size = v * v; }, begin: null, end: null, words: (v) => `${(v * v * 200).toFixed(v * v < .05 ? 1 : 0)} cm across` }), slide({ label: "Strength", min: .05, max: 1, step: .05, get: () => brush.much[brush.key], set: (v) => { brush.much[brush.key] = v; }, begin: null, end: null, words: (v) => `${Math.round(v * 100)}%` }), app.toggle("Same on both sides", () => brush.both, (v) => { brush.both = v; clear(); })),
        el("div", { class: "pair" }, button("Undo", app.undo, { icon: "undo" }), button("Start again", () => { if (!look().sculpt && !look().pieces?.on.some((r) => r.sculpt)) { over.say(`${W.He} hasn't been shaped yet.`); return; } app.edit(() => { const l = look(); delete l.sculpt; if (l.pieces) { l.pieces = copy(l.pieces); for (const r of l.pieces.on) delete r.sculpt; } }, { people: w }); clear(); over.say(`All of ${W.his} shaping is gone.`, { label: "Undo", act: app.undo }); }, { icon: "round" })),
        el("p", {}, `Work anywhere on ${W.him}, clothes or not. ${app.touch || matchMedia("(pointer: coarse)").matches ? `To turn ${W.him}, drag beside ${W.him}; two fingers apart come nearer.` : `To turn ${W.him}, drag beside ${W.him} or with the right button; the wheel comes nearer.`}`)];
    }
    const all = drawn(), r = mine(); if (!r) chosen = null; const now = () => mine() || r;
    return [...top, group(r ? "Draw it again" : "Draw", el("p", {}, r ? `Press and drag, and this part is drawn afresh from there.` : `Press ${W.him} and drag: a part grows along the line. It starts from any skin, an added limb or another drawn part. Turn ${W.him} first to draw it another way.`), r && button("Draw another", () => { chosen = null; show(); }, { icon: "plus", class: "main wide" })),
      r && group("This part", slide({ label: "Thickness", min: Math.sqrt(.002), max: Math.sqrt(.2), step: .002, get: () => Math.sqrt(now().thick), set: (v) => live({ thick: v * v }), words: (v) => `${(v * v * 200).toFixed(1)} cm` }), slide({ label: "Towards its end", min: -1, max: 1, step: .02, start: 0, get: () => now().taper, set: (v) => live({ taper: v }), ends: ["Wider", "Thinner"] }), choice("Its end", [["round", "Round end"], ["point", "Pointed end"]], () => now().tip, (k) => { next.tip = k; change((l) => { l.find((x) => x.id === r.id).tip = k; }); }),
        !r.to?.on && app.toggle("One on each side", () => now().both, (v) => { next.both = v; change((l) => { l.find((x) => x.id === r.id).both = v; }); })),
      r && group("Colour", colours("Colour", [{ key: "skin", label: "Like the skin", hex: app.skinHex(w) }, { key: "hair", label: "Like the hair", hex: app.hairHex(w) }], () => now().colour, (v, how) => { if (how?.live) live({ colour: v }); else { next.colour = v; change((l) => { l.find((x) => x.id === r.id).colour = v; }); } })),
      r && button("Take off", () => { change((l) => { l.splice(l.findIndex((x) => x.id === r.id), 1); }); chosen = null; show(); over.say("That part is off.", { label: "Undo", act: app.undo }); }, { icon: "bin", class: "wide" }),
      all.length > 0 && group(`Drawn on ${W.him}`, el("div", { class: "worn" }, all.map((x, i) => el("button", { "aria-pressed": String(x.id === chosen), onclick: () => { chosen = x.id === chosen ? null : x.id; show(); } }, el("span", {}, `Part ${i + 1}`), el("i", { class: "swatch", style: `background:${x.colour === "skin" ? app.skinHex(w) : x.colour === "hair" ? app.hairHex(w) : x.colour}` })))))];
  };
  const api = {
    view, svg, place, get on() { return app.tool === "shape" && app.fitting && !app.closed; }, get busy() { return Boolean(stroke); }, choose(id) { chosen = id; },
    down(x, y) { mouse = [x, y]; return tab() === "brush" ? press(x, y) : begin(x, y); },
    move(x, y) { mouse = [x, y]; if (!stroke) return; stroke.to = [x, y]; if (stroke.kind === "draw") (stroke.trail ||= []).push([x, y]); },
    step() { if (!stroke) return false; return stroke.kind === "draw" ? line() : go(); },
    up(whole) { if (!stroke) return; if (whole) api.step(); if (stroke?.kind === "draw") drew(whole); else if (stroke) brushed(whole); },
    hover(x, y) { mouse = [x, y]; if (!api.on || app.playing) return; const hit = tab() === "brush" ? meet(x, y) : null; canvas.style.cursor = hit || (tab() === "draw" && root(x, y)) ? "crosshair" : ""; if (tab() === "brush") ringFor(hit); else if (rings.length) clear(); },
    // Somebody who was shaped is where they are seen to be, for whoever takes hold of them (hold.js): { who, point } or null.
    anybody(x, y) { let best = null; const ray = stage.rayAt(x, y); for (const c of crew.all()) for (const w of ["him", "her"]) { const p = c.people[w]; if (!p.figure?.sculpt || !p.root.visible) continue; const hit = p.clay.hit(ray); if (hit && (!best || hit.far < best.far)) best = { far: hit.far, point: hit.point, who: crew.key(c.id, w) }; } return best; },
    leave() { mouse = null; clear(); canvas.style.cursor = ""; },
  };
  return api;
};
