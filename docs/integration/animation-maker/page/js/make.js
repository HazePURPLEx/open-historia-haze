// The bench: one of them on their own, close up, and whatever he is making for them. He draws a shape, puts dough on with a brush, carves it
// away, pulls it about and smooths it; picks it up and sticks it anywhere; and says whether it bends like a limb.
import { STARTS } from "./starts.js"; import { both, copy } from "./drag.js"; import { finish, matrices } from "./body.js"; import { KINDS, afresh, begin, blank, boneNear, called, dense, fillRows, flat, inside, jointsAt, meshOf, middle, paint, pull, rooted, rub, settle, sheetOf } from "./clay.js"; import { clamp } from "./math.js";
const $ = (id) => document.getElementById(id), make = (tag, set = {}) => Object.assign(document.createElement(tag), set), NS = "http://www.w3.org/2000/svg", TOOLS = [["draw", "Draw"], ["add", "Add"], ["carve", "Carve"], ["pull", "Pull"], ["smooth", "Smooth"], ["move", "Move"]], SIDES = [["near", "Near side"], ["middle", "Middle"], ["far", "Far side"], ["both", "Both sides"]];
const HELP = { draw: "Go round in a loop and it fills in. Draw a line and it stays a line, as thick as your brush.", add: "Paint dough on.", carve: "Rub dough away.", pull: "Pull any part of it.", smooth: "Rub it to smooth it.", move: "Drag it to where you want it. Drag the wall to look around." };

export const createBench = ({ room, hair, get, remember, saved, say, shut }) => {
  let on = false, who = "her", chosen = null, close = true, zoom = 1, pan = [0, 0], view = null, two = null, grab = null, over = null, mouse = null, tool = "draw"; const pieces = () => get().extras, mine = (w = who) => pieces().filter((p) => p.who === w), one = () => pieces().find((p) => p.id === chosen && p.who === who) || null;
  const svg = $("clay"), el = (name, cls) => { const e = document.createElementNS(NS, name); e.setAttribute("class", cls); svg.append(e); return e; }, line = el("path", "edge"), stem = el("line", "stem"), knob = el("circle", "knob"), bones = el("path", "bones"), trail = el("path", "trail"), brush = el("circle", "brush"); knob.setAttribute("r", 9); line.setAttribute("fill-rule", "evenodd");
  const model = () => { const q = copy(STARTS.fresh.make()[0]); for (const w of ["him", "her"]) { const a = q[w], h = w === "him" ? 1.02 : .93; a.yaw = 90; a.x = 0; a.bend = 2; a.nod = 0; delete a.parts; a.handR = { x: .30, y: h, z: .24, o: 14 }; a.handL = { x: .24, y: h - .06, z: -.24, o: 14 }; a.footL = { ...a.footL, x: .10, z: -.10 }; a.footR = { ...a.footR, x: -.07, z: .10 }; } return both(q, get().shapes, false); };
  const refresh = (only = null) => { two ||= model(); for (const w of only ? [only] : ["him", "her"]) room.stick(w, meshOf(mine(w), Math.max(0, two[w].girth.wide[2]))); };
  // Close up on the head, or all of them, moved along by however far he has dragged the wall.
  const aim = () => { const { one: px, x0, y0 } = room.place(), W = innerWidth, H = innerHeight, narrow = W < 700, h = two[who].dots.head, sx = narrow ? W / 2 : (W - 300) / 2, z0 = close ? Math.min(W * .92, H * (narrow ? .5 : .72)) / .72 : H * .56 / 2.02, z = z0 / px * zoom, at = close ? [h[0] + pan[0], h[1] + .055 + pan[1]] : [.02 + pan[0], pan[1]], sy = close ? H * (narrow ? .30 : .36) : y0; return [z, (sx - x0) / px - at[0] * z, (y0 - sy) / px - at[1] * z]; };
  const screen = ([x, y]) => { const { one: px, x0, y0 } = room.place(); return [x0 + (x * view[0] + view[1]) * px, y0 - (y * view[0] + view[2]) * px]; }, wall = (sx, sy) => { const { one: px, x0, y0 } = room.place(); return [((sx - x0) / px - view[1]) / view[0], ((y0 - sy) / px - view[2]) / view[0]]; }, scale = () => view[0] * room.place().one, size = () => Number($("reach").value) / 100, sheet = (p) => sheetOf(two[who], p.bone, who);
  const shown = (p) => { const s = sheet(p); return p.rings.map((r) => r.map((q) => screen(s.out(q)))); };
  const handle = (rings) => { const pts = flat(rings), c = middle(pts); let top = 1e9, right = -1e9; for (const [x, y] of pts) { if (y < top) top = y; if (x > right) right = x; } return [clamp(Math.max(c[0] + 34, right + 22), 20, innerWidth - 20), clamp(Math.min(c[1] - 24, top - 8), 64, innerHeight - 20), c]; };
  const on_ = (p, x, y, by) => { const rings = shown(p); return inside(rings, [x, y]) || flat(rings).some((q) => Math.hypot(q[0] - x, q[1] - y) < by); };
  const under = (x, y, touch) => { const p = one(), by = touch ? 20 : 10; return (p && on_(p, x, y, by) && p) || mine().filter((q) => q !== p).reverse().find((q) => on_(q, x, y, by)) || null; };
  const put = (piece) => { const list = pieces(), i = list.findIndex((p) => p.id === piece.id); if (i < 0) list.push(piece); else list[i] = piece; refresh(piece.who); }, drop = (id) => { get().extras = pieces().filter((q) => q.id !== id); };
  const press = (box, key, attr) => { for (const b of $(box).children) b.setAttribute("aria-pressed", String(b.dataset[attr] === key)); };
  const tools = () => { const p = one(); for (const id of ["bin", "twin", "bends"]) $(id).disabled = !p; for (const b of $("sides").children) b.disabled = !p; press("sides", p?.side, "side"); $("bends").setAttribute("aria-pressed", String(Boolean(p?.bends))); press("whose", who, "who"); press("tools", tool, "tool"); $("near").setAttribute("aria-pressed", String(close)); $("far").setAttribute("aria-pressed", String(!close)); $("help").textContent = HELP[tool]; };
  const button = (box, label, attr, key, act) => { const b = make("button", { type: "button", textContent: label }); b.dataset[attr] = key; b.onclick = act; $(box).append(b); };
  const last = () => mine().at(-1)?.id || null, look = (near) => { close = near; zoom = 1; pan = [0, 0]; tools(); };
  for (const [key, label] of TOOLS) button("tools", label, "tool", key, () => { tool = key; tools(); });
  for (const [kind, label] of KINDS) button("kinds", label, "kind", kind, () => { remember(); const p = begin(kind, who); chosen = p.id; put(p); tool = "pull"; look(!["tail", "wing"].includes(kind)); saved(); });
  for (const b of $("whose").children) b.onclick = () => { who = b.dataset.who; chosen = last(); tools(); };
  $("near").onclick = () => look(true); $("far").onclick = () => look(false);
  const change = (fn) => { const p = one(); if (!p) return; remember(); put({ ...p, ...fn(p) }); tools(); saved(); };
  for (const [key, label] of SIDES) button("sides", label, "side", key, () => change(() => ({ side: key }))); $("bends").onclick = () => change((p) => ({ bends: !p.bends }));
  $("new").onclick = () => { chosen = null; tool = "draw"; tools(); say("Draw your shape anywhere on them, or next to them."); };
  $("twin").onclick = () => { const p = one(); if (!p) return; remember(); const q = rooted({ ...copy(p), id: Math.random().toString(36).slice(2, 9), rings: p.rings.map((r) => r.map(([a, b]) => [a + .05, b + .01])) }); chosen = q.id; put(q); tools(); saved(); };
  $("bin").onclick = () => { const p = one(); if (!p) return; remember(); drop(p.id); chosen = last(); refresh(); tools(); saved(); };
  $("done").onclick = () => bench.close();
  // The slow part of a stroke, done once for every picture however fast the mouse goes.
  const work = () => {
    if (!grab?.due) return; grab.due = false; const { how, s, at, start } = grab; if (how === "pan") return; const to = grab.to, by = [to[0] - at[0], to[1] - at[1]], p = grab.piece; let rings = null;
    if (how === "add" || how === "carve") rings = paint(start, grab.line, grab.r, how); else if (how === "pull") rings = pull(start, at, by, grab.r); else if (how === "smooth") { for (const q of grab.line.splice(0)) grab.now = rub(grab.now, q, grab.r); rings = grab.now; } else if (how === "move") rings = start.map((r) => r.map((q) => [q[0] + by[0], q[1] + by[1]]));
    else if (how === "turn") { const c = grab.c, a = [at[0] - c[0], at[1] - c[1]], b = [to[0] - c[0], to[1] - c[1]], k = clamp(Math.hypot(...b) / (Math.hypot(...a) || 1), .1, 8), t = Math.atan2(b[1], b[0]) - Math.atan2(a[1], a[0]), cos = Math.cos(t) * k, sin = Math.sin(t) * k; rings = start.map((r) => r.map((q) => { const v = [q[0] - c[0], q[1] - c[1]]; return [c[0] + v[0] * cos - v[1] * sin, c[1] + v[0] * sin + v[1] * cos]; })); }
    if (rings?.length) { const q = { ...p, rings }; if (["move", "turn"].includes(how)) { const m = (v) => (how === "move" ? [v[0] + by[0], v[1] + by[1]] : null); q.root = m(p.root) || p.root; } if (how === "turn" || grab.isNew) Object.assign(q, rooted(q)); put(q); grab.done = true; } else if (rings && how === "carve") { grab.gone = true; }
    void s;
  };
  const bench = {
    get on() { return on; }, refresh, tools,
    open() { on = true; hair.reset(); two = model(); chosen = one()?.id || last(); view = null; zoom = 1; pan = [0, 0]; document.body.classList.add("making"); $("bench").hidden = false; svg.style.display = "block"; refresh(); tools(); },
    close() { on = false; hair.reset(); grab = null; document.body.classList.remove("making"); $("bench").hidden = true; svg.style.display = "none"; shut(); },
    zoom(k) { zoom = clamp(zoom * k, .4, 6); }, changed() { two = null; if (!one()) chosen = null; refresh(); if (on) tools(); },
    down(e, x, y) {
      const touch = e.pointerType === "touch", p = one(), at = wall(x, y); if (p) { const k = handle(shown(p)); if (Math.hypot(k[0] - x, k[1] - y) < (touch ? 28 : 18)) { remember(); const s = sheet(p); grab = { how: "turn", piece: p, start: p.rings, s, at: s.in(at), c: middle(flat(p.rings)) }; return true; } }
      let q = tool === "draw" || tool === "add" ? p : under(x, y, touch) || (tool === "move" ? null : p); if (tool === "move" && !q) { grab = { how: "pan", from: [x, y], pan: [...pan] }; return true; } if (tool === "carve" || tool === "pull" || tool === "smooth") if (!q) { say("There's nothing there yet. Draw or add something first."); return false; }
      remember(); if (q && q.id !== chosen) { chosen = q.id; tools(); } const isNew = tool === "draw" || (tool === "add" && !q); if (isNew) q = { ...blankAt(at), rings: [] }; const s = sheet(q), here = s.in(at); grab = { how: tool, piece: q, start: ["pull", "smooth"].includes(tool) ? dense(q.rings) : q.rings, s, at: here, to: here, line: [here], r: Math.max(["pull", "smooth"].includes(tool) ? size() * 1.6 : size(), 3 / scale()), isNew, due: tool === "add" || tool === "carve" }; grab.now = grab.start; if (isNew) chosen = q.id; return true;
    },
    move(e, x, y) {
      mouse = e.pointerType === "touch" && !grab ? null : [x, y]; if (!grab) { const p = one(), k = p && handle(shown(p)); over = k && Math.hypot(k[0] - x, k[1] - y) < 18 ? "turn" : tool === "move" ? (under(x, y) ? "move" : "pan") : tool; return; }
      if (grab.how === "pan") { const k = scale(); pan = [grab.pan[0] - (x - grab.from[0]) / k, grab.pan[1] + (y - grab.from[1]) / k]; grab.done = true; view = aim(); return; } grab.to = grab.s.in(wall(x, y)); const l = grab.line?.at(-1); if (l && Math.hypot(l[0] - grab.to[0], l[1] - grab.to[1]) > .002) grab.line.push(grab.to); grab.due = true;
    },
    up() {
      if (!grab) return; if (grab.how !== "draw") work(); const g = grab; grab = null; if (g.how === "pan") return; let p = pieces().find((q) => q.id === g.piece.id) || g.piece;
      if (g.how === "draw") { let long = 0; g.line.forEach((q, i) => { if (i) long += Math.hypot(q[0] - g.line[i - 1][0], q[1] - g.line[i - 1][1]); }); const gap = Math.hypot(g.line[0][0] - g.line.at(-1)[0], g.line[0][1] - g.line.at(-1)[1]); if (long < .012) { chosen = last(); tools(); return false; }
        // Something drawn round is filled in; a line is a line, as thick as the brush.
        const rings = gap < long * .22 ? paint([], g.line, .0012, "fill") : paint([], g.line, size(), "add"); if (!rings.length) { chosen = last(); return false; } p = { ...p, rings }; }
      else if (!g.done && !g.gone) return false; if (g.gone) { drop(p.id); chosen = last(); refresh(); tools(); saved(); return true; }
      if (g.how === "pull" || g.how === "smooth") p = { ...p, rings: afresh(p.rings) }; const free = g.how === "move" || g.how === "turn", next = g.isNew || free ? settle(two[who], p, free) : rooted(p); if (free && next.bone !== g.piece.bone) say(`Stuck to ${who === "him" ? "his" : "her"} ${called(next.bone)}.`); chosen = next.id; put(next); tools(); saved(); return true;
    },
    get cursor() { return grab ? (grab.how === "pan" || grab.how === "move" ? "grabbing" : "crosshair") : over === "turn" ? "grab" : over === "move" || over === "pan" ? "grab" : over ? "crosshair" : ""; }, get tip() { return grab ? "" : over === "turn" ? "Turn or resize" : ""; },
    // What the room should show, and the outline over it.
    frame(dt, mats) {
      two ||= model(); if (!view || grab?.how === "pan") view ||= aim(); else { const want = aim(); view = view.map((v, i) => v + (want[i] - v) * Math.min(1, dt * 9)); } work(); for (const w of ["him", "her"]) { finish(two[w], w === "her" ? hair.step(two.her, dt) : null); mats[w] = fillRows(matrices(two[w], mats[w]), two[w], mine(w)); }
      const p = one(), show = (e, is) => { e.style.display = is ? "" : "none"; }, d = (rings, end = "Z") => rings.map((r) => `M${r.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join("L")}${end}`).join(""); const has = Boolean(p?.rings.length); for (const e of [line, stem, knob]) show(e, has); show(bones, has && p.bends); const drawing = grab?.how === "draw"; show(trail, drawing); if (drawing) trail.setAttribute("d", d([grab.line.map((q) => screen(grab.s.out(q)))], ""));
      const wide = ["add", "carve", "pull", "smooth"].includes(grab?.how || over); show(brush, mouse && wide); if (mouse && wide) { brush.setAttribute("cx", mouse[0]); brush.setAttribute("cy", mouse[1]); brush.setAttribute("r", Math.max(3, size() * scale() * (["pull", "smooth"].includes(grab?.how || over) ? 1.6 : 1))); }
      if (has) { const rings = shown(p), k = handle(rings); line.setAttribute("d", d(rings)); knob.setAttribute("cx", k[0]); knob.setAttribute("cy", k[1]); stem.setAttribute("x1", k[2][0]); stem.setAttribute("y1", k[2][1]); stem.setAttribute("x2", k[0]); stem.setAttribute("y2", k[1]); if (p.bends && !grab) { const s = sheet(p); bones.setAttribute("d", d([jointsAt(p).map((q) => screen(s.out(q)))], "")); } }
      return { view, wear: { ...get().wear, [who === "him" ? "her" : "him"]: null } };
    },
    screen, get two() { return two; }, get who() { return who; }, get chosen() { return one(); },
  };
  const blankAt = (at) => { const bone = boneNear(two[who], who, at), p = sheetOf(two[who], bone, who).in(at); return blank(who, bone, [[p, [p[0] + .001, p[1]], [p[0], p[1] + .001], [p[0] - .001, p[1]]]]); };
  return bench;
};
