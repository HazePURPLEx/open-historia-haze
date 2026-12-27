// What is being made: a scene is a place set out, two people, and moves in a row; a move is poses in a row, with the words that set it off.
// Pure. Everything read from a saved list, a file or a draft comes through `soundScene`, so a broken or older one opens as far as it can.
import { cleanWords } from "./words.js"; import { mendCovers, mendView } from "../stage/bed-covers.js"; import { smallKey } from "../small/own.js";
export const WHO = ["him", "her"];
export const thing = (o) => (o && typeof o === "object" && !Array.isArray(o) ? o : null), line = (v, long) => String(typeof v === "string" || typeof v === "number" ? v : "").replace(/\s+/g, " ").trim().slice(0, long);
const num = (v, least, most, or) => (typeof v === "number" && Number.isFinite(v) ? Math.min(most, Math.max(least, v)) : or);
export const copy = (o) => (o === undefined ? undefined : JSON.parse(JSON.stringify(o)));
export const round = (o) => JSON.parse(JSON.stringify(o, (_, v) => (typeof v === "number" ? Math.round(v * 1e4) / 1e4 : v)));
export const TIME = [.1, 30], HOLD = [0, 60], PACES = [["Quick", .5], ["Easy", 1.2], ["Slow", 2.4], ["Very slow", 4.5]], STAYS = [["No", 0], ["A moment", .6], ["A while", 2], ["Long", 5]];
export const paceOf = (s) => PACES.reduce((best, p) => (Math.abs(Math.log(p[1] / s)) < Math.abs(Math.log(best[1] / s)) ? p : best))[0];
export const secs = (s) => `${Number(s.toFixed(1))} s`;

const soundPose = (p) => (thing(p) && thing(p.him) && thing(p.her) ? { ...p, time: num(p.time, ...TIME, 1.2), hold: num(p.hold, ...HOLD, 0), links: Array.isArray(p.links) ? p.links.filter(thing) : [], ...(thing(p.more) ? { more: Object.fromEntries(Object.entries(p.more).filter(([id, q]) => /^[1-9]$/.test(id) && thing(q) && thing(q.him) && thing(q.her)).map(([id, q]) => [id, { ...q, links: Array.isArray(q.links) ? q.links.filter(thing) : [] }])) } : {}) } : null);
export const soundMove = (m) => { const o = thing(m), poses = (Array.isArray(o?.poses) ? o.poses : []).map(soundPose).filter(Boolean); if (!poses.length) return null; return { ...o, v: 1, name: line(o.name, 60) || "Move", words: cleanWords(o.words), what: line(o.what, 200), poses, loop: o.loop !== false }; };
// The man of a scene is whoever he plays in his game (`you`: that name), as he was last saved (`kept`: the people he has made), unless he is already somebody.
const same = (a, b) => Boolean(line(a, 80)) && line(a, 80).toLowerCase() === line(b, 80).toLowerCase();
// What he has on in his game (`wearing`: { wear, colours, mark }, runtime/figureClothes.js), over the clothes he was made in. Clothes he picked in here
// himself stay while he has the same things on there: `worn` is the mark of what he had on as he saved himself (folk.js).
export const wearsNow = (look, wearing, worn = "") => (!thing(wearing?.wear) || (worn && worn === wearing.mark) ? look || {} : { ...look, wear: { ...look?.wear, ...copy(wearing.wear) }, colours: { ...look?.colours, ...copy(wearing.colours || {}) } });
// (`wearing`: for a new scene only.)
export const asYou = (scene, you, kept = [], wearing = null) => {
  const him = scene?.on && scene.on !== "1" ? scene.more?.["1"]?.people?.him : scene?.people?.him; if (!line(you, 80) || !him || him.away || him.npc || him.name) return scene;
  const saved = kept.find((p) => p?.what?.who === "him" && same(p.what.npc, you)); if (saved) Object.assign(him, { shape: copy(saved.what.shape), look: copy(saved.what.look), id: saved.id }); Object.assign(him, { name: saved?.name || line(you, 60), npc: line(you, 80) }); him.look = wearsNow(him.look, wearing, saved?.what.worn); return scene;
};
// (`clothes`: what they had on before a scene in bed took it off, for the next one that isn't.)
export const soundPerson = (p) => ({ shape: thing(p?.shape) ? Object.fromEntries(Object.entries(p.shape).filter(([, v]) => typeof v === "number" && Number.isFinite(v))) : {}, look: thing(p?.look) || {}, ...(line(p?.name, 60) ? { name: line(p.name, 60) } : {}), ...(line(p?.npc, 80) ? { npc: line(p.npc, 80) } : {}), ...(line(p?.id, 40) ? { id: line(p.id, 40) } : {}), ...(thing(p?.clothes) ? { clothes: Object.fromEntries(Object.entries(p.clothes).filter(([, v]) => typeof v === "string").map(([k, v]) => [k, line(v, 40)])) } : {}), ...(p?.away === true ? { away: true } : {}), ...(Array.isArray(p?.as) && /^[1-9]$/.test(p.as[0]) && WHO.includes(p.as[1]) ? { as: [p.as[0], p.as[1]] } : {}) });
const soundThings = (list) => (Array.isArray(list) ? list.filter((f) => thing(f) && f.id !== undefined).map((f) => ({ ...f, x: num(f.x, -9, 9, 0), z: num(f.z, -9, 9, 0), yaw: num(f.yaw, -1e4, 1e4, 0), away: Boolean(f.away) })) : null);
export const soundScene = (raw, places = null) => {
  const o = thing(raw); if (!o) return null;
  // One move on its own (as a file, or as an animation was first saved) is a scene with one move in it.
  const moves = (Array.isArray(o.moves) ? o.moves : Array.isArray(o.poses) ? [o] : []).map(soundMove).filter(Boolean); if (!moves.length) return null;
  const place = typeof o.place === "string" && (!places || places.includes(o.place)) ? o.place : "living";
  return { v: 1, name: line(o.name, 60), place, ...(o.stay ? { stay: true } : {}), furniture: soundThings(o.furniture), people: { him: soundPerson(o.people?.him), her: soundPerson(o.people?.her) }, ...(mendCovers(o.covers) ? { covers: mendCovers(o.covers) } : {}), ...(mendView(o.view) ? { view: mendView(o.view) } : {}), ...(smallKey(o.small) ? { small: smallKey(o.small) } : {}), ...soundOthers(o, moves), moves: moves.map((m) => { const { people, furniture, covers, view, ...rest } = m; return rest; }) };
};
// The others in it: only a pair that every pose knows of. (What a pose says of a pair that isn't there does no harm.)
const soundOthers = (o, moves) => { const more = Object.fromEntries(Object.entries(thing(o.more) || {}).filter(([id, v]) => /^[1-9]$/.test(id) && thing(v?.people) && moves.every((m) => m.poses.every((p) => p.more?.[id]))).map(([id, v]) => [id, { people: { him: soundPerson(v.people.him), her: soundPerson(v.people.her) } }])), on = typeof o.on === "string" && /^[1-9]$/.test(o.on) ? o.on : "1"; return Object.keys(more).length || on !== "1" ? { more, on } : {}; };
// The other way: one move with everything it needs, as the game will be given it.
export const moveAlone = (scene, i) => ({ ...copy(scene.moves[i]), place: scene.place, ...(scene.stay ? { stay: true } : {}), furniture: copy(scene.furniture), people: copy(scene.people), ...(scene.covers ? { covers: copy(scene.covers) } : {}), ...(scene.view ? { view: copy(scene.view) } : {}), ...(scene.more ? { more: copy(scene.more), on: scene.on || "1" } : {}) });

// When everything happens in a move: they are at pose i from `at[i]`, stay `hold`, and are `time` on the way to the next. The way from the
// last back to the first is only there when it goes round.
export const clockOf = (move) => {
  const n = move.poses.length, goes = move.loop !== false && n > 1, at = []; let t = 0;
  move.poses.forEach((p, i) => { at.push(t); t += p.hold + (i < n - 1 || goes ? p.time : 0); });
  const length = t;
  return {
    at, length, goes,
    where(time) { let s = goes && length > 0 ? ((time % length) + length) % length : Math.min(length, Math.max(0, time)), i = n - 1; while (i > 0 && at[i] > s + 1e-9) i -= 1; s -= at[i]; const { hold, time: go } = move.poses[i]; return s <= hold + 1e-9 || (i === n - 1 && !goes) ? { from: i, to: i, u: 0 } : { from: i, to: (i + 1) % n, u: Math.min(1, (s - hold) / go) }; },
    when(from, u) { const i = Math.max(0, Math.min(n - 1, from)), last = i === n - 1 && !goes; return at[i] + (u > 0 && !last ? move.poses[i].hold + u * move.poses[i].time : 0); },
  };
};
// Undo: whole snapshots, as text, as many as fit.
export const createPast = (most = 24e6) => {
  let back = [], on = []; const trim = () => { let size = 0; for (let i = back.length - 1; i >= 0; i -= 1) { size += back[i].length; if (size > most || back.length - i > 200) { back = back.slice(i + 1); break; } } };
  return {
    keep(now) { if (back.at(-1) !== now) back.push(now); on = []; trim(); },
    undo(now) { while (back.at(-1) === now) back.pop(); const was = back.pop(); if (was === undefined) return null; on.push(now); return was; },
    redo(now) { const next = on.pop(); if (next === undefined) return null; back.push(now); return next; },
    // The last snapshot wasn't needed after all: nothing changed.
    drop() { back.pop(); },
    get back() { return back.length > 0; }, get on() { return on.length > 0; },
  };
};
