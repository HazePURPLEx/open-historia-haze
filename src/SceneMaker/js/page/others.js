// More than two people in a scene, as it is kept. The pair being worked on is where it always was (scene.people, and him, her, both, links and act of each
// pose); every other pair is beside it, in `more`, under its own number: scene.more[id] = { people }, pose.more[id] = { both, him, her, links, act }.
// `scene.on` says which one is in front. Whoever isn't there is `away`; `as: [id, who]` makes them stand for somebody of another pair.
import { keptOf, mostOf } from "../../../runtime/rules/numbers.js";
import { sitUpright } from "../move/ready.js"; import { WHO, copy } from "./scene.js";
export const KEYS = ["both", "him", "her", "links", "act"];
const pick = (o) => Object.fromEntries(KEYS.map((k) => [k, o?.[k] ?? (k === "links" ? [] : null)])), posesOf = (s) => s.moves.flatMap((m) => m.poses);
export const frontOf = (s) => s.on || "1", idsOf = (s) => [frontOf(s), ...Object.keys(s.more || {})].sort(), peopleOf = (s, id) => (id === frontOf(s) ? s.people : s.more?.[id]?.people), poseOf = (s, pose, id) => (id === frontOf(s) ? pose : pose.more?.[id]);
export const everybody = (s) => idsOf(s).flatMap((id) => WHO.filter((w) => !peopleOf(s, id)[w].away).map((w) => ({ id, w, p: peopleOf(s, id)[w] })));
// Brings another pair to the front; nothing about anybody changes.
export const bringFront = (s, id) => {
  const was = frontOf(s); if (id === was || !s.more?.[id]) return s; s.more[was] = { people: s.people }; s.people = s.more[id].people; delete s.more[id]; s.on = id;
  for (const p of posesOf(s)) { p.more ||= {}; const next = p.more[id]; p.more[was] = pick(p); Object.assign(p, pick(next || p)); delete p.more[id]; } return s;
};
// A pair with nobody in it is never the one in front.
export const someoneInFront = (s) => { if (WHO.every((w) => s.people[w].away)) { const [o] = everybody(s); if (o) bringFront(s, o.id); } return s; };
// The same scene with the first pair in front, as it is saved and compared.
export const asKept = (s) => { if (!s || frontOf(s) === "1") return s; return bringFront(copy(s), "1"); };
export const poseKept = (s, pose) => { const on = frontOf(s); if (on === "1" || !pose.more?.["1"]) return pose; const { more, ...rest } = pose, { ["1"]: first, ...others } = more; return { ...rest, ...first, more: { ...others, [on]: pick(pose) } }; };
// One move as one pair has it: the same times, their own poses.
export const moveOf = (s, i, id) => { const m = s.moves[i], people = peopleOf(s, id); return { ...copy({ ...m, poses: m.poses.map(({ more, ...p }) => ({ ...p, ...pick(more?.[id] || (id === frontOf(s) ? p : null) || p) })) }), place: s.place, furniture: copy(s.furniture), people: copy(people) }; };
export const poseAlone = (pose, id, s) => { const { more, ...p } = pose; return id === frontOf(s) ? p : { ...p, ...pick(more?.[id] || p) }; };

// Where somebody stands, said from another place in the room.
const RAD = Math.PI / 180, turn = (x, z, deg) => { const C = Math.cos(deg * RAD), S = Math.sin(deg * RAD); return [x * C + z * S, z * C - x * S]; };
export const reframe = (person, from, to) => { const q = copy(person), d = (from?.yaw || 0) - (to?.yaw || 0), move = (o) => { const [wx, wz] = turn(o.x || 0, o.z || 0, from?.yaw || 0), [x, z] = turn(wx + (from?.x || 0) - (to?.x || 0), wz + (from?.z || 0) - (to?.z || 0), -(to?.yaw || 0)); o.x = x; o.z = z; }; for (const k of ["hips", "footL", "footR"]) if (q[k]) move(q[k]); if (q.hips) q.hips.yaw = (q.hips.yaw || 0) + d; return q; };
export const inRoom = (pose, w) => { const h = pose[w].hips, [x, z] = turn(h.x, h.z, pose.both?.yaw || 0); return [x + (pose.both?.x || 0), z + (pose.both?.z || 0)]; };
// Nobody goes on holding somebody who isn't there.
const unlinked = (s, id) => { for (const p of posesOf(s)) { const q = poseOf(s, p, id); if (!q) continue; q.links = (q.links || []).filter((l) => l.own); if (q.act?.key === "dance") q.act = null; } };
// Whoever stands for somebody else is put exactly where that one is, in every pose; it is the real one of the pair who comes to them.
export const standIns = (s) => {
  for (const id of idsOf(s)) for (const w of WHO) { const me = peopleOf(s, id)?.[w]; if (!me?.as) continue; const [of, v] = me.as, src = peopleOf(s, of)?.[v]; if (!me.away || !src || src.away) { delete me.as; unlinked(s, id); continue; } me.shape = copy(src.shape); if (src.look?.sculpt) me.look = { ...me.look, sculpt: src.look.sculpt }; else if (me.look?.sculpt) delete me.look.sculpt; if (src.look?.head) me.look = { ...me.look, head: src.look.head }; else if (me.look?.head) delete me.look.head; if (src.look?.heads) me.look = { ...me.look, heads: copy(src.look.heads) }; else if (me.look?.heads) delete me.look.heads; const real = w === "him" ? "her" : "him"; for (const p of posesOf(s)) { const mine = poseOf(s, p, id), theirs = poseOf(s, p, of); if (!mine || !theirs) continue; mine[w] = reframe(theirs[v], theirs.both, mine.both); for (const l of mine.links || []) l.give = l.who === real ? 1 : 0; } }
  return s;
};
// The best place on the floor for one more: near the others but not on top of them, nor between one of them and the front of the room, where they are looked at from, on nothing (`free` says where there is only floor), and not in the way. With no such
// place left, wherever on the floor is furthest from everybody, never on the furniture.
const roomFor = (taken, free) => { let best = null, last = null; for (let x = -2.4; x < 2.41; x += .15) for (let z = -1.3; z < 1.3; z += .15) { if (!free(x, z)) continue; const d = Math.min(...taken.map((t) => Math.hypot(t[0] - x, t[1] - z)), 9), score = Math.min(.95, d) * 4 - Math.abs(x) * .55 - Math.abs(z + .15) * .7 - (z > .55 ? 1 : 0) - taken.reduce((most, t) => Math.max(most, z > t[1] + .12 ? Math.max(0, 1 - Math.abs(x - t[0]) / (.42 + (z - t[1]) * .12)) * 6 : 0), 0); if (d > .55 && (!best || score > best.score)) best = { score, at: [x, z] }; if (!last || d > last.d) last = { d, at: [x, z] }; } return best?.at || last?.at || [(taken.length % 2 ? 1 : -1) * (1 + taken.length * .2), .2]; };
// Somebody more, on their own, where there is room, facing the others. `blank`: the ordinary pose of two.
export const addOne = (s, w, who, blank, free = () => true) => {
  if (everybody(s).length >= mostOf("m-cast")) return null; const first = everybody(s), first_ = s.moves[0].poses[0], taken = first.map(({ id, w: v }) => inRoom(poseOf(s, first_, id), v)), spot = roomFor(taken, free);
  let n = 2; while (idsOf(s).includes(String(n))) n += 1; const id = String(n), other = w === "him" ? "her" : "him", mid = taken.reduce((a, t) => [a[0] + t[0] / taken.length, a[1] + t[1] / taken.length], [0, 0]), yaw = Math.atan2(mid[0] - spot[0], mid[1] - spot[1]) / RAD;
  s.more ||= {}; s.more[id] = { people: { [w]: { shape: {}, look: {}, ...copy(who || {}) }, [other]: { shape: {}, look: {}, away: true } } }; if (frontOf(s) === "1") s.on = "1";
  const make = () => { const q = pick(copy(blank)); q.both = { x: spot[0], z: spot[1], yaw: 0 }; q.links = []; q.act = null; const dx = -q[w].hips.x, dz = -q[w].hips.z; for (const v of WHO) for (const k of ["hips", "footL", "footR"]) { q[v][k].x += dx; q[v][k].z += dz; } q.both.yaw = yaw - q[w].hips.yaw; q[w].head.look = "ahead"; for (const k of ["hips", "footL", "footR"]) q[other][k].x += 7; return q; };
  for (const p of posesOf(s)) { p.more ||= {}; p.more[id] = make(); } return id;
};
export const takeOut = (s, id, w) => {
  if (everybody(s).length < 2) return false; const people = peopleOf(s, id), other = w === "him" ? "her" : "him"; for (const i of idsOf(s)) for (const v of WHO) { const p = peopleOf(s, i)[v]; if (p.as?.[0] === id && p.as?.[1] === w) { delete p.as; unlinked(s, i); } }
  if (id === "1" || !people[other].away) { people[w].away = true; delete people[w].as; unlinked(s, id); return true; }
  if (frontOf(s) === id) bringFront(s, "1"); delete s.more[id]; for (const p of posesOf(s)) if (p.more) delete p.more[id]; return true;
};
// Somebody of the first pair who was taken out comes back: where they were, or, when they have stood for somebody else since, where there is room.
export const bringBack = (s, w, free = () => true) => {
  const who = s.people[w], other = w === "him" ? "her" : "him"; if (!who?.away || everybody(s).length >= mostOf("m-cast")) return false; const poses = posesOf(s), first = poses[0], lost = Boolean(who.as) || poses.some((p) => inRoom(p, w).some((v) => Math.abs(v) > 3.4)); if (lost) {
    const taken = everybody(s).map(({ id, w: v }) => inRoom(poseOf(s, first, id), v)), [x, z] = roomFor(taken, free), n = taken.length || 1, yaw = Math.atan2(taken.reduce((a, t) => a + t[0], 0) / n - x, taken.reduce((a, t) => a + t[1], 0) / n - z) / RAD;
    for (const p of poses) { const h = p[w].hips, here = { x: h.x, z: h.z, yaw: h.yaw }, there = { x: x - (p.both?.x || 0), z: z - (p.both?.z || 0) }, at = turn(there.x, there.z, -(p.both?.yaw || 0)), to = { x: at[0], z: at[1], yaw: yaw - (p.both?.yaw || 0) }; for (const k of ["hips", "footL", "footR"]) { const [a, b] = turn(p[w][k].x - here.x, p[w][k].z - here.z, to.yaw - here.yaw); p[w][k].x = to.x + a; p[w][k].z = to.z + b; } h.yaw = to.yaw; }
    unlinked(s, frontOf(s));
  } delete who.away; delete who.as; void other; return true;
};
// A move from elsewhere (a ready one, or one of another scene) put into this one: it is for the two in front, or the first two who are both there, and
// everybody else stays as `pose` has them.
export const fitMove = (s, made, pose) => {
  const m = copy(made), front = frontOf(s), two = (id) => WHO.every((w) => { const p = peopleOf(s, id)[w]; return !p.away || p.as; }), to = two(front) ? front : idsOf(s).find(two) || front;
  for (const q of m.poses) { const own = pick(copy(q)); delete q.more; if (s.more) q.more = {}; for (const id of idsOf(s)) { const what = id === to ? own : pick(copy(poseOf(s, pose, id))); if (id === front) Object.assign(q, what); else q.more[id] = what; } } return m;
};
// With whom somebody on their own is: null, or [id, who] of another pair (a man with a woman, as a pair is).
export const putWith = (s, id, w, whom) => {
  const other = w === "him" ? "her" : "him", ghost = peopleOf(s, id)[other]; if (!ghost?.away) return false; if (!whom) { if (!ghost.as) return false; delete ghost.as; for (const p of posesOf(s)) { const q = poseOf(s, p, id); q.links = []; q.act = null; for (const k of ["hips", "footL", "footR"]) q[other][k].x += 7; } return true; }
  ghost.as = [...whom]; for (const p of posesOf(s)) { const q = poseOf(s, p, id), t = poseOf(s, p, whom[0]); q[w] = reframe(q[w], q.both, t.both); q.both = copy(t.both); } standIns(s); return true;
};
// What comes from a file or an older scene, made sound: a pair that is missing something is left out.
export const soundMore = (o, person, pose) => { const out = {}; for (const [id, v] of Object.entries(o || {}).slice(0, keptOf("m-cast"))) if (/^[1-9]$/.test(id) && v?.people) out[id] = { people: { him: person(v.people.him), her: person(v.people.her) } }; void pose; return out; };

// A scene his game plays with more women in it than the move was made for: those it has take the places in turn, and whoever is left stands near by.
// `others`: [{ shape, look }], the women besides the one in front. Changes the scene and gives it back.
// (`seats`: where somebody can sit there, stage.js spots. Where the two of the move are sitting down, whoever joins them sits too, on the nearest seat that is free, turned to them; and they stand each in a way of their own.)
const HOLD = [["ownhands", "handL", "handR"], ["ownarm", "handL", "handR"], ["ownhip", "handR"]];
// Her knees together, both feet on the floor: a skirt falls over them as it should.
const kneesShut = (me) => { const a = me.hips.yaw * RAD; for (const [k, out, ahead] of [["footL", .055, .47], ["footR", -.055, .5]]) Object.assign(me[k], { x: me.hips.x + Math.sin(a) * ahead + Math.cos(a) * out, z: me.hips.z + Math.cos(a) * ahead - Math.sin(a) * out, up: 0, turn: 3, lift: 0, knee: -3 }); };
const LOW = .38;   // (metres: on a footstool her knees are higher than her lap, and her hands lie on them)
const settled = (s, id, w, n, seats) => {
  const first = s.moves[0].poses[0], pair = WHO.filter((v) => !s.people[v].away), sits = pair.length && pair.every((v) => first[v].hips.up < .3 && Math.abs(first[v].hips.lean) < 45), there = everybody(s).filter((o) => o.id !== id).map((o) => inRoom(poseOf(s, first, o.id), o.w)), mid = [0, 1].map((i) => there.reduce((a, t) => a + t[i], 0) / there.length);
  const seat = sits ? seats.filter((o) => o.kind === "seat" && there.every((t) => Math.hypot(t[0] - o.at[0], t[1] - o.at[2]) > .8)).map((o) => ({ o, far: Math.hypot(mid[0] - o.at[0], mid[1] - o.at[2]) })).filter((o) => o.far < 3.2).sort((a, b) => a.far - b.far)[0]?.o : null, near = (d, most) => Math.max(-most, Math.min(most, ((d % 360) + 540) % 360 - 180));
  for (const p of posesOf(s)) { const q = p.more?.[id]; if (!q) continue; const me = q[w];
    if (seat) { const to = Math.atan2(mid[0] - seat.at[0], mid[1] - seat.at[2]) / RAD, turn_ = near(to - seat.yaw, 24); q.both = { x: seat.at[0], z: seat.at[2], yaw: 0 }; Object.assign(me.hips, { x: 0, z: 0, up: 0, yaw: seat.yaw + turn_ }); sitUpright(me); kneesShut(me); const rest = near(to - seat.yaw - turn_, 70); Object.assign(me.chest, { turn: rest * .3 }); Object.assign(me.head, { turn: rest * .6 }); }
    const [key, ...hands] = seat ? [seat.at[1] < LOW ? "ownknee" : "ownhands", "handL", "handR"] : HOLD[n % HOLD.length]; q.links = hands.map((part) => ({ key, who: w, part, ...(key === "ownhands" ? {} : { side: (part === "handL") === (key !== "ownarm") ? "L" : "R" }), at: [0, 0], give: .5 })); if (key === "ownhands") for (const part of hands) me[part].shape = "curled"; me.face = { key: n % 2 ? "smile" : "warm", much: 1 }; }
};
export const joinedBy = (s, others, blank, free = () => true, seats = []) => {
  const places = everybody(s).filter((o) => o.w === "her" && !(o.id === "1")); (others || []).forEach((who, i) => { const at = places[i]; if (at) { if (who) Object.assign(at.p, copy(who)); } else { const id = addOne(s, "her", who, blank, free); if (id) settled(s, id, "her", i - places.length, seats); } });
  // (Said who the others are, a woman the move was made with who isn't one of them isn't there.)
  if (Array.isArray(others)) for (const at of places.slice(others.length).reverse()) takeOut(s, at.id, at.w); return s;
};
// The people of his game's scene (`here`: { him, her: [...] }, each { name, npc, id, shape, look }) take the places of whoever a scene was made with, in
// turn: a move is only the movement. In bed they wear what the scene has them in. `more`: whoever there is no place for stands near by. Gives back who
// stood where before, so that the scene can be kept with its own people (`givenBack`).
export const recast = (s, here, blank, free = () => true, { more = true } = {}) => {
  const lent = [], women = here?.her || [], put = (at, who) => {
    if (!at || !who) return; const { p } = at, was = copy(p), wear = s.covers && p.look?.wear; for (const k of Object.keys(p)) if (k !== "away" && k !== "as") delete p[k];
    Object.assign(p, { shape: {}, look: {} }, copy(who)); if (wear) { p.clothes = copy(p.look.wear || {}); p.look.wear = { ...p.look.wear, over: "none", ...copy(wear) }; } lent.push({ id: at.id, w: at.w, was, now: JSON.stringify(p) });
  };
  const all = everybody(s), places = all.filter((o) => o.w === "her"); put(all.find((o) => o.w === "him"), here?.him); women.forEach((who, i) => { if (places[i]) put(places[i], who); else if (more) addOne(s, "her", who, blank, free); }); return lent;
};
// The scene as it is saved: whoever only stood in, and wasn't changed, gives the place back.
export const givenBack = (s, lent) => { const kept = copy(s); for (const { id, w, was, now } of lent || []) { const people = peopleOf(kept, id); if (people && JSON.stringify(people[w]) === now) people[w] = copy(was); } return kept; };
/** Whether somebody of the game still has to be saved: never kept so far (`get`: what is kept under an id), or kept before their face was kept with them. */
export const notKept = (p, get) => { const kept = p.id && get(p.id); return Boolean(p.npc) && (!kept || kept.what.face === undefined); };
