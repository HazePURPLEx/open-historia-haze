// The night itself: what a tap does and how she answers. No screen in here and no AI, so it can go into the game as it is.
import { LINES, DID, LABELS } from "./lines.js";
import { POSITIONS, TOUCHES, PLACES, WANTS, NOTFOR, WAYS } from "./positions.js";
const clamp = (n, a = 0, b = 100) => Math.max(a, Math.min(b, n));
const list = (v) => (Array.isArray(v) ? v : []);
export const levelOf = (ease) => (ease < 30 ? "fresh" : ease < 70 ? "some" : "used");
const posOf = (id) => POSITIONS.find((p) => p.id === id) || null;
const touchOf = (id) => TOUCHES.find((t) => t.id === id) || null;
const placeOf = (id) => PLACES.find((p) => p.id === id) || null;
export const nameOfPos = (s, id = s.pos) => { const p = posOf(id); return p ? p.names?.[s.place] || p.name : ""; };
export const labelOf = (s, move) => { const [g, id] = move.split(":"); return g === "pos" ? nameOfPos(s, id) : g === "touch" ? touchOf(id).name : g === "place" ? placeOf(id).name : LABELS[move] || move; };

// `who`: { name, ease (how used to him she is, 0 to 100), way, loves: [ids], nopes: [ids], learned: [what he knows of those] }.
export const newNight = (who, seed = 1) => ({
  who, seed, step: 0, phase: "start", place: "bed", pos: "", ease: who.ease, was: who.ease, learned: [...list(who.learned)], found: [], warm: 0, dressed: true, quick: false, steady: 0, waiting: 0, lasted: 0, pace: 1, hurt: false, her: 0, him: 0, energy: 100,
  hers: 0, his: 0, asked: "", last: "", same: 0, slow: 0, edge: 0, used: [], tale: [], feed: [], over: false, minutes: 0,
});
const roll = (s) => { s.seed = (Math.imul(s.seed, 1103515245) + 12345) & 0x7fffffff; return s.seed / 0x7fffffff; };
const any = (s, rows) => rows[Math.floor(roll(s) * rows.length) % rows.length];
// One of these lines, none twice until all have been said.
const pick = (s, rows) => {
  if (!rows.length) return ["", ""];
  let left = rows.filter((l) => !s.used.includes(l.join("|"))); if (!left.length) { const all = rows.map((l) => l.join("|")); s.used = s.used.filter((k) => !all.includes(k)); left = rows; }
  const line = any(s, left); s.used.push(line.join("|")); return line;
};
// Her line for a moment: his own first, then the way she talks, how used to him she is, and what fits anyone.
const lineFor = (s, moment, own) => { const mine = list(own?.[moment]).map((says) => ["", says]).filter((l) => !s.used.includes(l.join("|"))); const set = LINES[moment] || {}; return pick(s, mine.length ? mine : [...list(WAYS[s.who.way]?.[moment]), ...list(set[levelOf(s.ease)]), ...list(set.any)]); };

// What she's comfortable with, from how used to him she is and how gently the night has gone; and what she feels: the
// pace, and what the position adds of him. Past it, it hurts. Never when she sets the pace.
const comfort = (s) => (s.ease < 30 ? 1 : s.ease < 70 ? 2 : 3) + (s.warm >= 7 ? 1 : 0);
const tooMuch = (s, pos = s.pos, pace = s.pace) => !posOf(pos)?.lead && pace + (posOf(pos)?.deep || 0) * 0.5 > comfort(s) + 0.5;
const likes = (s) => (s.ease < 30 ? 1 : s.ease < 70 ? 2 : 3);
const firstPos = (s, place) => { const p = placeOf(place).first; return list(s.who.nopes).includes(p) ? POSITIONS.find((x) => x.at.includes(place) && !x.power && !list(s.who.nopes).includes(x.id)).id : p; };

export const moodOf = (s) => {
  if (s.phase === "stopped") return "Wants you to stop";
  if (s.hurt) return "Sore. Wants you to ease off";
  if (s.phase === "after") return s.energy < 30 ? "Worn out and happy" : "Warm, sleepy, close";
  if (s.phase === "start") return s.warm >= 5 ? "Can't keep her hands off you" : { fresh: "Nervous, but wants this", some: "Glad to see you", used: "Been waiting all day" }[levelOf(s.ease)];
  if (s.energy < 30) return "Tired"; if (s.her >= 80) return "Close"; if (posOf(s.pos)?.lead) return "In charge";
  if (list(s.who.loves).includes(s.pos)) return "Loves this";
  return s.warm >= 7 ? "Relaxed, all yours" : { fresh: "Getting used to you", some: "Enjoying it", used: "Wants more" }[levelOf(s.ease)];
};
// The buttons: one for this moment, three that keep their places, the rest under More.
export const movesOf = (s) => {
  if (s.over) return { now: null, main: [], more: [] };
  if (s.phase === "stopped") return { now: "sorry", main: ["water", "sleep"], more: [] };
  if (s.phase === "after") return s.his && !s.hers ? { now: "after", main: ["hold", "again", "sleep"], more: ["water"] } : { now: "hold", main: ["water", "again", "sleep"], more: [] };
  if (s.phase === "start") {
    const now = s.asked === "kiss" || s.warm < 2 ? "kiss" : "closer"; const main = [now === "kiss" ? "closer" : "kiss", s.dressed ? "undress" : "dance", "quick"];
    return { now, main, more: ["dance", "shoulders", "drink", "music", "hold", "stop"].filter((m) => !main.includes(m)) };
  }
  const now = s.hurt ? "ease" : s.him >= 85 ? "holdback" : s.asked || "keep";
  const main = ["slower", "harder", s.him >= 85 && !s.hurt ? "letgo" : "kiss"].map((m) => (m === now ? "keep" : m));
  return { now, main, more: ["keep", "kiss", "still", "stop"].filter((m) => m !== now && !main.includes(m)) };
};
const POWERS = [{ move: "grip", sub: "Her body holds on to you" }, { move: "slowtime", sub: "Make this moment last" }, { move: "mend", sub: "Take away what aches" }];
// What opens under Position, Touch, Talk, Place and Powers. `mark`: what he has learned of her.
export const menusOf = (s) => {
  if (s.over || s.phase === "stopped") return {};
  const mark = (id) => (s.learned.includes(id) ? "She loves this" : s.learned.includes(`no:${id}`) ? "Not for her" : "");
  const row = (move, more) => ({ move, label: labelOf(s, move), ...more }); const talk = ["tell", "beautiful", "ask"].map((m) => row(m));
  const place = PLACES.map((p) => row(`place:${p.id}`, { sub: p.sub, here: p.id === s.place })); const powers = POWERS.map((p) => row(p.move, p));
  if (s.phase === "after") return { talk, powers: powers.slice(2) };
  if (s.phase === "start") return { talk, place };
  return { position: POSITIONS.filter((p) => p.at.includes(s.place)).map((p) => row(`pos:${p.id}`, { sub: p.sub, mark: mark(p.id), here: p.id === s.pos })), touch: TOUCHES.map((t) => row(`touch:${t.id}`, { mark: mark(t.id) })), talk, place, powers };
};

export const tap = (state, move, { own = {} } = {}) => {
  const s = structuredClone(state); if (s.over) return s;
  const [group, id] = move.includes(":") ? move.split(":") : ["", ""]; const loves = list(s.who.loves), nopes = list(s.who.nopes);
  const say = []; const put = (l) => say.push({ does: l[0], says: l[1] }); const add = (moment) => put(lineFor(s, moment, own));
  const learn = (x) => { if (!s.learned.includes(x)) { s.learned.push(x); s.found.push(x); } };
  let told = group === "pos" ? posOf(id).did : group === "touch" ? touchOf(id).did : group === "place" ? `You take her ${placeOf(id).to}.` : list(DID[move]).length ? any(s, DID[move]) : "";
  const done = () => { s.last = move; s.feed.push({ did: told, lines: say }); return s; };
  s.step += 1; if (!s.slow) { const m = s.phase === "after" ? 9 : s.phase === "start" ? 4 : s.quick ? 0.5 : 1; s.minutes += m; if (s.phase === "close") s.lasted += m; } s.same = move === s.last ? s.same + 1 : 0; const askedFor = s.asked === move; const wasHurt = s.hurt;
  if (move === "sleep" || move === "stop") { s.over = true; if (move === "sleep") told = "You turn off the lamp."; s.tale.push(move); return done(); }

  // Asked, she tells him something she loves that he hasn't found out yet.
  if (move === "tell") {
    const x = loves.find((l) => !s.learned.includes(l)); if (x) learn(x);
    say.push({ does: x ? "She thinks about it, then decides to trust you with it." : "She smiles.", says: x ? WANTS[x] : "You already know." }); s.warm += 1;
    if (x && s.phase === "close") s.asked = !posOf(x) ? `touch:${x}` : posOf(x).at.includes(s.place) && !tooMuch(s, x) ? `pos:${x}` : s.asked; return done();
  }
  if (move === "beautiful") { add("beautiful"); s.warm += 1; s.her = clamp(s.her + 4); return done(); }
  if (group === "place" && (s.phase === "start" || s.phase === "close")) {
    s.place = id; put(pick(s, placeOf(id).lines)); s.tale.push(`place:${id}`); s.asked = "";
    if (s.phase === "close" && !posOf(s.pos).at.includes(id)) s.pos = firstPos(s, id); if (s.phase === "close") { s.hurt = false; while (s.pace > 1 && tooMuch(s)) s.pace -= 1; } return done();
  }
  if (s.phase === "start") {
    if ((move === "closer" && s.warm < 2) || (move === "quick" && s.warm < 2 && s.ease < 30)) { told = move === "quick" ? DID.quick[0] : DID.notyet[0]; add(move === "quick" ? "tooquick" : "notyet"); s.asked = "kiss"; s.warm += 1; return done(); }
    s.asked = "";
    if (move === "quick") { s.quick = true; s.dressed = false; s.phase = "close"; s.pos = ["wall", "edge", "face"].find((p) => posOf(p).at.includes(s.place) && !nopes.includes(p) && !tooMuch(s, p, 1)) || firstPos(s, s.place); s.pace = Math.min(2, likes(s)); while (s.pace > 1 && tooMuch(s)) s.pace -= 1; s.her = 18 + s.warm * 2 + (s.ease >= 70 ? 14 : 0); s.him = 26; s.tale.push("closer", "quick"); }
    else if (move === "closer") { s.phase = "close"; s.pos = firstPos(s, s.place); s.pace = Math.max(1, likes(s) - 1); while (s.pace > 1 && tooMuch(s)) s.pace -= 1; s.her = 12 + Math.min(20, s.warm * 2); s.him = 14; s.tale.push("closer"); if (s.dressed) { s.dressed = false; told = "Clothes end up on the floor. You move over her and into her arms."; } }
    else { if (move === "undress") s.dressed = false; s.warm += ["hold", "ask", "drink", "music"].includes(move) ? 1 : 2; }
    add(move); return done();
  }
  if (s.phase === "stopped") { add(move); if (move === "sorry") s.tale.push("sorry"); return done(); }
  if (s.phase === "after") {
    s.energy = clamp(s.energy + (move === "mend" ? 60 : move === "water" ? 28 : 18));
    if (move === "again" && s.energy < 45) { add("toosoon"); return done(); }
    if (move === "after") { s.hers += 1; s.energy = clamp(s.energy - 14); s.tale.push("after"); }
    if (move === "again") { s.quick = false; s.phase = "close"; s.pace = 1; s.her = 25; s.him = 12; s.edge = 0; s.tale.push("again"); } if (move === "mend") s.tale.push("mend"); add(move); return done();
  }

  // Together. Something that isn't for her, she says so, and nothing changes but what he knows.
  if (group === "pos" && nopes.includes(id)) { learn(`no:${id}`); s.asked = ""; say.push({ does: "She shakes her head and pulls you back to her.", says: NOTFOR[id] || "Not that one." }); return done(); }
  if (move === "harder") s.pace = Math.min(3, s.pace + 1); if (move === "slower") s.pace = Math.max(1, s.pace - 1); if (move === "ease") s.pace = 1; if (["slower", "ease", "still"].includes(move)) s.steady = 4; if (move === "harder") s.steady = 0;
  if (group === "pos") { s.pos = id; if (id === "float") s.tale.push("float"); if (s.ease >= 30) while (s.pace > 1 && tooMuch(s)) s.pace -= 1; }
  const hurts = (move === "harder" && (wasHurt || tooMuch(s))) || (group === "pos" && tooMuch(s));
  if (hurts && wasHurt) { s.phase = "stopped"; s.hurt = false; s.asked = ""; s.ease = clamp(s.ease - 6); add("stops"); s.tale.push("stops"); return done(); }
  if (hurts || (wasHurt && ["keep", "grip", "letgo"].includes(move))) { s.hurt = true; s.asked = ""; s.her = clamp(s.her - 18); add("hurt"); s.tale.push("hurt"); return done(); }
  if (wasHurt) { s.hurt = false; s.pace = 1; s.warm += 1; if (posOf(s.pos).deep > 0 && tooMuch(s)) s.pos = firstPos(s, s.place); if (move !== "mend") { add("eased"); s.tale.push("eased"); return done(); } }
  if (s.pace === 1 || group === "touch" || ["still", "ask", "kiss"].includes(move)) s.warm += 1;

  const lead = Boolean(posOf(s.pos).lead), loved = Boolean(group) && loves.includes(id), dull = Math.min(3, s.same);
  if (move === "still" || move === "ask") { s.him = clamp(s.him - 8); s.energy = clamp(s.energy + 4); }
  else if (move === "holdback") s.him = clamp(s.him - 30);
  else if (move === "mend") { s.energy = clamp(s.energy + 45); s.tale.push("mend"); }
  else if (move === "slowtime") { s.slow = 4; s.tale.push("slowtime"); }
  else {
    s.her = clamp(s.her + (7 + (2 - Math.abs(s.pace - likes(s))) * 3) * (s.ease < 30 ? 0.5 : 0.7) * (s.hers ? 0.8 : 1) + (askedFor ? 8 : 0) + (lead ? 4 : 0) + (loved ? 12 : 0) + (loves.includes(s.pos) ? 5 : 0) + (s.pos === "float" ? 4 : 0) + (move === "grip" ? 10 : 0) + Math.min(4, s.warm / 2) - dull * 3);
    s.him = clamp(s.him + (s.slow ? 1 : group === "touch" ? 2 : (2 + s.pace * 4) * (s.quick ? 1.5 : 0.8)) + (move === "grip" ? 8 : 0) + (move === "letgo" ? 100 : 0));
    if (!s.slow) s.energy = clamp(s.energy - (posOf(s.pos).easy ? 1 : 1 + s.pace * 1.2));
  }
  if (s.slow) s.slow -= 1; if (move === "grip") s.tale.push("grip");
  s.edge = s.him >= 85 ? s.edge + 1 : 0; const himNow = s.him >= 100 || s.edge > 3, herNow = s.her >= 100;
  if (herNow || himNow) {
    s.waiting = 0;
    if (group === "pos") put(pick(s, posOf(id).into)); if (loved) learn(id); add(herNow && himNow ? "both" : herNow ? "finishHer" : "finishHim"); s.asked = "";
    if (herNow) { s.hers += 1; s.her = 22; s.energy = clamp(s.energy - 14); s.tale.push(himNow ? "both" : "finishHer"); if (loves.includes(s.pos)) learn(s.pos); }
    if (himNow) { s.his += 1; s.him = 0; s.edge = 0; s.phase = "after"; if (!herNow) s.tale.push("finishHim"); if (!s.hers) add("over"); }
    return done();
  }
  // What she makes of it: something she loves, the move itself, or the position they're in.
  s.asked = ""; s.waiting = 0;
  if (loved) { add("loves"); learn(id); }
  else if (group === "pos") put(pick(s, posOf(id).into));
  else if (group === "touch") put(pick(s, touchOf(id).lines));
  else if (["keep", "slower", "harder"].includes(move) && roll(s) < (move === "keep" ? 0.75 : 0.35)) put(pick(s, posOf(s.pos).during));
  else add(LINES[move] ? move : "keep");
  if (s.energy < 20) { add("tired"); s.phase = "after"; s.tale.push("tired"); }
  else if (s.him >= 85 && s.edge === 1) add("nearHim");
  else if (s.her >= 80 && roll(s) < 0.6 && s.tale.at(-1) !== "near") { add("nearHer"); s.tale.push("near"); }
  else if (!loved && !askedFor && (s.same >= 2 || (s.step % 4 === 0 && roll(s) < 0.75))) {
    // She asks for something herself, and it becomes the first button: more often what she loves, the better she knows him.
    const can = POSITIONS.filter((p) => p.at.includes(s.place) && !p.power && p.id !== s.pos && !nopes.includes(p.id) && !tooMuch(s, p.id)).map((p) => p.id);
    const mine = loves.filter((x) => (posOf(x) ? can.includes(x) : true) && !s.tale.includes(`want:${x}`));
    const pace = s.pace > likes(s) ? "slower" : s.pace < 3 && (s.pace < likes(s) || s.warm >= 7) && !tooMuch(s, s.pos, s.pace + 1) ? "harder" : "";
    if (mine.length && roll(s) < (s.ease < 30 ? 0.3 : 0.55)) { const x = any(s, mine); s.asked = `${posOf(x) ? "pos" : "touch"}:${x}`; learn(x); s.tale.push(`want:${x}`); say.length = 0; say.push({ does: "She stops you with a hand on your chest.", says: WANTS[x] }); }
    else { const w = any(s, [pace, "kiss", can.length ? `pos:${any(s, can)}` : ""].filter((x) => x && x !== move)); s.asked = w || ""; if (w) { say.length = 0; if (w.startsWith("pos:")) say.push({ does: "She pulls back to look at you.", says: `How about... ${nameOfPos(s, w.slice(4)).toLowerCase()}?` }); else add({ slower: "wantsSlower", harder: "wantsHarder", kiss: "wantsKiss" }[w]); } }
  } else if (roll(s) < 0.1) add("around");
  return done();
};
// It plays by itself: one breath of it, with nothing pressed. It builds when nobody holds it back, she does what she asked
// for if he leaves it, and it ends when it ends. It never hurts her: only what he does can. Often there is nothing to say.
export const flow = (state, { own = {} } = {}) => {
  if (state.over || state.phase !== "close" || state.hurt) return state;
  const s0 = structuredClone(state);
  if (s0.asked && (s0.asked === "harder" ? tooMuch(s0, s0.pos, s0.pace + 1) : s0.asked.startsWith("pos:") && tooMuch(s0, s0.asked.slice(4)))) s0.asked = "";
  if (s0.asked && ++s0.waiting >= 3) { const what = s0.asked; const t = tap(s0, what, { own }); if (t.phase === "close" && !t.hurt) { const f = t.feed.at(-1); f.did = ""; f.lines = [{ does: lineFor(t, "herself", own)[0], says: "" }, ...f.lines]; } return t; }
  const asked = s0.asked, waiting = s0.waiting, n = s0.feed.length; const s = tap({ ...s0, asked: "", last: "" }, "keep", { own }); const f = s.feed.at(-1); f.did = "";
  if (s.phase !== "close" || s.hers > s0.hers) return s;
  s.energy = (s.energy + s0.energy) / 2;
  if (asked) { s.asked = asked; s.waiting = waiting; } if (s.steady) s.steady -= 1;
  const special = s.asked && !asked ? true : (s.him >= 85 && s.edge === 1) || (s.tale.at(-1) === "near" && s0.tale.at(-1) !== "near"); if (special) return s;
  s.feed.length = n;
  if (!s.steady && s.pace < 3 && s.step % 3 === 0 && !tooMuch(s, s.pos, s.pace + 1)) { s.pace += 1; const l = lineFor(s, "builds", own); s.feed.push({ did: "", lines: [{ does: l[0], says: l[1] }] }); }
  else if (roll(s) < 0.62) { const l = roll(s) < 0.3 ? pick(s, posOf(s.pos).during) : lineFor(s, `flow${s.pace}`, own); s.feed.push({ did: "", lines: [{ does: l[0], says: l[1] }] }); }
  return s;
};
export const talk = (state, words) => { const s = structuredClone(state); const l = lineFor(s, "talk"); s.minutes += 1; s.feed.push({ did: `You say: \u201c${words}\u201d`, lines: [{ does: l[0], says: l[1] }], stand: true }); return s; };

// What the night leaves behind.
export const endOf = (s) => {
  const has = (k) => s.tale.includes(k); const together = has("closer"), rough = has("stops");
  const gain = rough ? 0 : !together ? 4 : has("hurt") ? 7 : s.warm >= 9 ? 22 : 14; const ease = clamp(s.ease + gain); const words = (e) => (e < 30 ? "New to you" : e < 70 ? "Getting used to you" : e < 92 ? "Used to you" : "Knows you inside out");
  const nameOf = (x) => { const it = posOf(x) || touchOf(x); return it?.as || it?.name.toLowerCase() || x; }; const loved = s.found.filter((x) => !x.startsWith("no:")).map(nameOf), nots = s.found.filter((x) => x.startsWith("no:")).map((x) => nameOf(x.slice(3)));
  const where = [...new Set(s.tale.filter((t) => t.startsWith("place:")).map((t) => placeOf(t.slice(6)).name.toLowerCase()))].map((n) => n.replace(/^by /, ""));
  const told = [
    !together ? "You kept it to kissing and being close." : { fresh: "She was nervous, and you were the one who noticed.", some: "It was easier than last time. You both knew it.", used: "Neither of you wasted any time." }[levelOf(s.was)],
    where.length > 1 ? `You didn't stay in one place: ${where.slice(0, -1).join(", ")} and ${where.at(-1)}.` : "", has("quick") && !rough ? "It was quick. Neither of you could wait, and neither of you minded." : "", rough ? "She told you it hurt and you didn't listen, so she stopped it." : has("hurt") ? "Once it was too much for her. She said so, and you eased off." : "",
    has("float") ? "She still can't explain how you ended up on the ceiling." : has("slowtime") ? "For a while time itself seemed to wait for you both." : "", loved.length ? "She told you things about herself she doesn't tell people." : "",
    s.hers > 1 ? `She lost count. You didn't: ${["", "", "twice", "three times", "four times"][s.hers] || "more than four times"}.` : has("both") ? "You finished together." : s.hers ? "She'll be thinking about it tomorrow." : together && !rough ? "She didn't quite get there, and said it didn't matter." : "", has("after") ? "When it was over for you, you made sure it wasn't over for her." : "", has("sorry") ? "You said sorry, and she let you hold her." : "",
  ].filter(Boolean).join(" ");
  const text = rough ? "I'm okay. But when I say it hurts I need you to stop. Can we talk later?" : !together ? "I liked last night. Just that. See you soon x" : has("float") ? "Did we FLY last night or was that the wine" : { fresh: "Still smiling. Is that embarrassing? When can I see you again x", some: "You made me late for work. Worth it x", used: "I can't walk properly and I have a meeting at nine. Tonight?" }[levelOf(s.was)];
  return { ease, told, text, learned: s.learned, changed: [
    ["How used to you she is", words(s.ease) === words(ease) ? words(ease) + (ease > s.was ? (ease < 30 ? ", but less nervous" : ", more than before") : "") : `${words(s.was)} \u2192 ${words(ease)}`],
    ...(loved.length ? [["You found out she loves", loved.join(", ")]] : []), ...(nots.length ? [["Not for her", nots.join(", ")]] : []),
    ...(together ? [["It lasted", `${Math.max(1, Math.round(s.lasted))} ${Math.round(s.lasted) <= 1 ? "minute" : "minutes"}`]] : []),
    ["How she feels about you", rough ? "Hurt that you didn't listen" : has("hurt") ? "Trusts you: you stopped when she asked" : s.hers ? "Closer" : "Fond"],
    ["She'll remember", rough ? "That you didn't stop" : has("eased") ? "That you eased off when she asked" : has("float") ? "Floating" : has("slowtime") ? "The night time stood still" : has("after") ? "That you looked after her" : has("again") ? "That you wanted her again" : has("quick") ? "That you couldn't wait" : "The way you looked at her"],
  ] };
};
