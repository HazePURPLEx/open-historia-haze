// Moves of his own, from files: he picks a GLB, says which of the moves in it he wants and what they are called, watches them on the people of his scene, and keeps
// them on a list that works in every scene. The file is read here and stays where it was; what is kept is only the movement (move/own.js).
import { button, choice, el } from "./ui.js"; import { createKeep, newId } from "./keep.js"; import { WHO, copy, line, secs } from "./scene.js"; import { everybody, inRoom, poseOf } from "./others.js";
import { BIGGEST, NotAMove, readMoves } from "../move/glb.js"; import { LONGEST, secondsOf, soundClip } from "../move/own.js";

export const createBring = (app) => {
  const { over, mover } = app, keep = createKeep({ where: "moves", key: "maker-moves", reach: app.reach, sound: (o) => { const clip = soundClip(o?.clip); return clip && { clip }; } }), tidy = (v) => line(v, 60);
  // Whoever of the two in front is really there; and who does it, till he says otherwise.
  const there = () => WHO.filter((w) => !app.isAway(w)), doer = () => { const l = there(); return l.includes(app.who) ? app.who : l[0] || "her"; };
  // The one pose of such a move: everybody as they are now, and one of them doing it.
  const made = (name, clip, who) => {
    const taken = everybody(app.scene).filter((o) => !(o.id === app.front() && o.w === who)).map((o) => inRoom(poseOf(app.scene, app.pose, o.id), o.w)), q = mover.own(app.pose, who, { name, clip }, taken); if (!q) return null; const pose = { ...copy(app.pose), ...Object.fromEntries(["both", "him", "her", "links", "act", "hold"].map((k) => [k, q[k]])), time: 1.2 }; return { name, words: [], what: "", life: .6, loop: clip.round, poses: [pose] };
  };
  const putIn = (name, clip, who = doer()) => { const m = made(name, clip, who); if (!m) { over.say("That move couldn't be opened."); return false; } app.putMove(m); return true; };
  // Which of the moves in the file, and what they are called. He sees each on his own people before he keeps it.
  const choose = (moves) => over.ask(moves.length > 1 ? `${moves.length} moves in this file` : "Add this move", (done) => {
    let who = doer(); const list = there(), fits = new Map(), fit = (r) => { const key = `${who}${r.i}`; if (!fits.has(key)) fits.set(key, mover.fit(r.move, who)); return fits.get(key); };
    const rows = moves.map((move, i) => { const r = { i, move, on: moves.length === 1 }; r.name = el("input", { type: "text", maxLength: 60, value: tidy(move.name), "aria-label": `Name of move ${i + 1}`, autocomplete: "off" }); r.tick = el("input", { type: "checkbox", checked: r.on, "aria-label": `Add move ${i + 1}`, onchange: () => { r.on = r.tick.checked; ready(); } }); return r; });
    const see = (r) => { try { const m = made(tidy(r.name.value) || "Move", fit(r).clip, who); if (m) { app.layout(); app.lookOn(m); app.answer({ move: m, here: false }); } } catch (e) { console.error(e); why.textContent = "That move couldn't be shown."; } };
    const why = el("p", { role: "alert", class: "why" }), add = el("button", { type: "submit", class: "main" }, "Add"), ready = () => { const n = rows.filter((r) => r.on).length; add.disabled = !n; add.textContent = n > 1 ? `Add ${n} moves` : "Add"; }; ready(); let shown = rows[0]; setTimeout(() => see(shown), 50);
    return el("form", { onsubmit: (e) => { e.preventDefault(); const l = rows.filter((r) => r.on); if (!l.length) return; const bad = l.find((r) => !tidy(r.name.value)); if (bad) { bad.name.focus(); return; } try { done({ who, moves: l.map((r) => ({ name: tidy(r.name.value), clip: fit(r).clip })) }); } catch (err) { console.error(err); why.textContent = "That move couldn't be fitted to the body."; } } },
      moves.length > 1 && el("p", {}, "Tick the ones you made yourself."), el("div", { class: "bring" }, rows.map((r) => el("div", {}, moves.length > 1 && r.tick, el("label", {}, r.name, el("small", {}, r.move.seconds > LONGEST + .05 ? `${secs(r.move.seconds)}, the first ${LONGEST} s are kept` : secs(r.move.seconds))), button("See it", () => { shown = r; see(r); }, { icon: "play", only: true })))),
      list.length > 1 && [el("h3", {}, "Who does it"), choice("Who does it", list.map((w) => [w, app.Called(app.front(), w)]), () => who, (w) => { who = w; see(shown); })], why, el("div", { class: "acts" }, add, button("Cancel", () => done(null), { class: "quiet" })));
  }, { cls: "beside" });
  const file = el("input", { type: "file", accept: ".glb,model/gltf-binary", hidden: true, onchange: async () => { const f = file.files[0]; file.value = ""; if (f) await take(f); } }); app.root.append(file);
  const take = async (f) => {
    if (f.size > BIGGEST) { over.say(`That file is far too big (${Math.round(f.size / 1e6)} MB). The most is ${BIGGEST / 1e6} MB.`, { long: 9000 }); return false; } over.say("Reading the file"); let moves = null;
    try { moves = readMoves(await f.arrayBuffer()); } catch (e) { if (!(e instanceof NotAMove)) console.error(e); over.say(e instanceof NotAMove ? e.message : "That file couldn't be read.", { long: 12000 }); return false; } if (app.closed) return false; over.say("");
    if (app.tool) app.openTool(null); if (app.playing) app.play(false); if (app.at) app.settle(); const got = await choose(moves); if (app.closed) return false; app.layout(); if (app.playing) app.play(false); app.look("front"); if (!got) return false;
    let why = ""; for (const m of got.moves) { why ||= await keep.save(newId("m"), { name: m.name }, { clip: m.clip }); if (app.closed) return false; } let on = 0; for (const m of got.moves) if (putIn(m.name, m.clip, got.who)) on += 1; if (on) app.play(true);
    over.say(why ? `It's in this scene, but not on your list. ${why}` : got.moves.length > 1 ? `${got.moves.length} moves are in, and on your list for any scene.` : `${got.moves[0].name} is in, and on your list for any scene.`, { long: why ? 12000 : 6000 }); return true;
  };
  return {
    keep, take, choose: () => file.click(), dispose: () => keep.dispose(),
    // What the little menu of "Add a move" shows of it. `pick`: shuts the menu, then does it.
    menu: (pick) => { const all = keep.list(); return [
      el("h3", {}, "Your own moves"), all.length > 0 && el("div", { class: "list own" }, all.map((o) => el("div", { class: "joined" }, button(`${o.name} (${secs(secondsOf(o.what.clip))})`, pick(() => { if (putIn(o.name, o.what.clip)) app.play(true); })), button(`Delete ${o.name}`, pick(async () => { const was = await keep.remove(o.id); over.say(`${o.name} is off your list. Scenes that have it keep it.`, was ? { label: "Bring back", act: () => keep.save(o.id, { name: was.name }, was.what) } : {}); }), { icon: "bin", only: true })))),
      button("Add one from a file (GLB)", pick(() => file.click()), { icon: "open", class: "wide" }), el("p", {}, "Use moves you made yourself. Meshy's library moves are only for Meshy's own characters.")]; },
  };
};
