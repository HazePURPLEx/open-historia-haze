// The night itself: what a tap does and how she answers. No screen in here and no AI, so it can go into the game as it is.
import { LINES, DID, LABELS } from "./lines.js";
const clamp = (n, a = 0, b = 100) => Math.max(a, Math.min(b, n));
export const levelOf = (ease) => (ease < 30 ? "fresh" : ease < 70 ? "some" : "used");
const list = (v) => (Array.isArray(v) ? v : []);

export const newNight = (who, seed = 1) => ({
  who, seed, step: 0, phase: "start", ease: who.ease, was: who.ease, warm: 0, dressed: true, pace: 1, hurt: false, her: 0, him: 0, energy: 100, lead: false,
  hers: 0, his: 0, rest: 0, asked: "", last: "", same: 0, held: 0, slow: 0, edge: 0, used: [], tale: [], feed: [], over: false, minutes: 0,
});
const roll = (s) => { s.seed = (Math.imul(s.seed, 1103515245) + 12345) & 0x7fffffff; return s.seed / 0x7fffffff; };
// Her line for a moment: his own and tonight's first, then the built-in ones; none twice until all have been said.
export const lineFor = (s, moment, own = {}) => {
  const set = LINES[moment] || {}; const all = [...list(own[moment]).map((says) => ["", says]), ...list(set[levelOf(s.ease)]), ...list(set.any)];
  if (!all.length) return ["", ""];
  let left = all.filter((l) => !s.used.includes(l.join("|"))); if (!left.length) { s.used = s.used.filter((k) => !all.some((l) => l.join("|") === k)); left = all; }
  const line = left[Math.floor(roll(s) * left.length) % left.length]; s.used.push(line.join("|")); return line;
};
// The pace she's comfortable with: from how used to him she is, and how gently the night has gone.
export const paceShe = (s) => Math.min(3, (s.ease < 30 ? 1 : s.ease < 70 ? 2 : 3) + (s.warm >= 7 ? 1 : 0));
const likes = (s) => (s.ease < 30 ? 1 : s.ease < 70 ? 2 : 3);

export const moodOf = (s) => {
  if (s.phase === "stopped") return "Wants you to stop";
  if (s.hurt) return "Sore. Wants you to ease off";
  if (s.phase === "after") return s.energy < 30 ? "Worn out and happy" : "Warm, sleepy, close";
  if (s.energy < 30) return "Tired";
  if (s.her >= 80) return "Close";
  if (s.phase === "start") return { fresh: "Nervous, but wants this", some: "Glad to see you", used: "Been waiting all day" }[levelOf(s.ease)];
  if (s.lead) return "In charge";
  return s.warm >= 7 ? "Relaxed, all yours" : { fresh: "Getting used to you", some: "Enjoying it", used: "Wants more" }[levelOf(s.ease)];
};
// The buttons: one for this moment, three that keep their places, the rest under More.
export const movesOf = (s) => {
  if (s.over) return { now: null, main: [], more: [] };
  if (s.phase === "stopped") return { now: "sorry", main: ["water", "sleep"], more: [] };
  if (s.phase === "after") return { now: "hold", main: ["water", "again", "sleep"], more: [] };
  if (s.phase === "start") return s.asked === "kiss" ? { now: "kiss", main: ["closer", "ask", "hold"], more: ["stop"] } : { now: s.dressed ? "undress" : "closer", main: ["kiss", "ask", "hold"], more: ["stop"] };
  const now = s.hurt ? "ease" : s.him >= 85 ? "holdback" : s.asked || "keep";
  const main = ["slower", "harder", s.him >= 85 && !s.hurt ? "letgo" : "kiss"].map((m) => (m === now ? "keep" : m));
  return { now, main, more: ["keep", "kiss", "still", "position", "lead", "ask", "stop"].filter((m) => m !== now && !main.includes(m)) };
};
const POWERS = [["grip", "Her body holds on to you"], ["slowtime", "Make this moment last"], ["mend", "Take away what aches"]];
export const powersOf = (s) => (s.phase === "start" ? [] : s.phase === "close" ? POWERS : s.phase === "after" ? [POWERS[2]] : []);

export const tap = (state, move, { own = {} } = {}) => {
  const s = structuredClone(state); if (s.over) return s;
  const did = list(DID[move]); const say = []; const add = (moment) => { const l = lineFor(s, moment, own); say.push({ does: l[0], says: l[1] }); };
  let told = did.length ? did[Math.floor(roll(s) * did.length) % did.length] : "";
  s.step += 1; if (!s.slow) s.minutes += s.phase === "after" ? 9 : 3; s.same = move === s.last ? s.same + 1 : 0; const askedFor = s.asked === move; const wasHurt = s.hurt;
  if (move === "sleep" || (move === "stop")) { s.over = true; s.feed.push({ did: move === "sleep" ? "You turn off the lamp." : told, lines: [] }); s.tale.push(move); return s; }

  if (s.phase === "start") {
    if (move === "closer" && s.warm < (s.ease < 30 ? 3 : 1)) { told = DID.notyet[0]; add("notyet"); s.asked = "kiss"; }
    else if (move === "closer") { s.asked = ""; s.phase = "close"; s.pace = Math.min(2, likes(s)); s.her = 14 + s.warm * 2; s.him = 16; add("closer"); s.tale.push("closer"); }
    else { s.asked = ""; if (move === "undress") s.dressed = false; s.warm += move === "hold" ? 1 : move === "ask" ? 1 : 2; add(move); }
  } else if (s.phase === "stopped") {
    add(move); if (move === "sorry") s.tale.push("sorry");
  } else if (s.phase === "after") {
    s.energy = clamp(s.energy + (move === "mend" ? 60 : move === "water" ? 28 : 18)); s.rest += 1;
    if (move === "again") { if (s.energy < 45) add("toosoon"); else { s.phase = "close"; s.pace = Math.min(2, likes(s)); s.her = 25; s.him = 12; s.edge = 0; s.rest = 0; add("again"); s.tale.push("again"); } }
    else { add(move); if (move === "mend") s.tale.push("mend"); }
  } else {
    // Together. First what the move does, then what she makes of it.
    if (move === "harder") s.pace = Math.min(3, s.pace + 1); if (move === "slower" || move === "ease") s.pace = Math.max(1, s.pace - (move === "ease" ? 2 : 1));
    if (move === "lead") s.lead = true; else if (["harder", "slower", "position"].includes(move)) s.lead = false;
    const tooMuch = !s.lead && (move === "harder" ? s.pace > paceShe(s) || (wasHurt) : false);
    if (tooMuch && wasHurt) { s.phase = "stopped"; s.hurt = false; s.asked = ""; add("stops"); s.tale.push("stops"); s.ease = clamp(s.ease - 6); s.last = move; s.feed.push({ did: told, lines: say }); return s; }
    if (tooMuch) { s.hurt = true; s.asked = ""; s.her = clamp(s.her - 18); add("hurt"); s.tale.push("hurt"); s.last = move; s.feed.push({ did: told, lines: say }); return s; }
    if (wasHurt) { if (["ease", "slower", "still", "ask", "mend", "lead", "stop", "kiss"].includes(move)) { s.hurt = false; s.pace = 1; s.warm += 1; if (move !== "mend") { add("eased"); s.tale.push("eased"); } } else { add("hurt"); s.last = move; s.feed.push({ did: told, lines: say }); return s; } }
    if (s.pace === 1 || ["still", "ask", "kiss"].includes(move)) s.warm += 1;
    const gap = Math.abs(s.pace - likes(s)); const dull = Math.min(3, s.same);
    if (move === "still" || move === "ask") { s.him = clamp(s.him - 8); s.energy = clamp(s.energy + 4); }
    else if (move === "holdback") { s.him = clamp(s.him - 30); s.held += 1; }
    else if (move === "mend") { s.energy = clamp(s.energy + 45); s.tale.push("mend"); }
    else if (move === "slowtime") { s.slow = 4; s.tale.push("slowtime"); }
    else {
      s.her = clamp(s.her + 8 + (2 - gap) * 4 + (askedFor ? 10 : 0) + (s.lead ? 5 : 0) + (move === "grip" ? 10 : 0) - dull * 3 + Math.min(4, s.warm / 2), 0, 100);
      s.him = clamp(s.him + (s.slow ? 1 : 3 + s.pace * 4) + (move === "grip" ? 8 : 0) + (move === "letgo" ? 100 : 0));
      if (!s.slow) s.energy = clamp(s.energy - 2 - s.pace * 2);
    }
    if (s.slow) s.slow -= 1; if (move === "grip") s.tale.push("grip");
    s.edge = s.him >= 85 ? s.edge + 1 : 0; const himNow = s.him >= 100 || s.edge > 3; const herNow = s.her >= 100;
    if (herNow || himNow) {
      add(herNow && himNow ? "both" : herNow ? "finishHer" : "finishHim"); s.asked = "";
      if (herNow) { s.hers += 1; s.her = 22; s.energy = clamp(s.energy - 14); s.tale.push(himNow ? "both" : "finishHer"); }
      if (himNow) { s.his += 1; s.him = 0; s.edge = 0; s.phase = "after"; s.lead = false; if (!herNow) s.tale.push("finishHim"); }
    } else {
      if (!(wasHurt && move !== "mend")) add(LINES[move] ? move : "keep");
      s.asked = "";
      if (s.energy < 22) { add("tired"); s.phase = "after"; s.lead = false; s.tale.push("tired"); }
      else if (s.him >= 85 && s.edge === 1) add("nearHim");
      else if (s.her >= 80 && roll(s) < 0.6 && !s.tale.slice(-2).includes("near")) { add("nearHer"); s.tale.push("near"); }
      else if (!s.lead && !askedFor && (s.same >= 2 || (s.step % 4 === 0 && roll(s) < 0.75))) {
        // Something she asks for herself: it becomes the first button.
        const want = [s.pace > likes(s) ? "slower" : s.pace < likes(s) || (s.warm >= 7 && s.pace < 3) ? "harder" : "", "kiss", "lead", "position"].filter((w) => w && w !== move);
        s.asked = want[Math.floor(roll(s) * want.length) % want.length]; say.pop(); add({ slower: "wantsSlower", harder: "wantsHarder", kiss: "wantsKiss", lead: "wantsLead", position: "wantsPosition" }[s.asked]);
      }
    }
  }
  s.last = move; s.feed.push({ did: told, lines: say }); return s;
};
export const talk = (state, words) => { const s = structuredClone(state); const l = lineFor(s, "talk"); s.minutes += 1; s.feed.push({ did: `You say: \u201c${words}\u201d`, lines: [{ does: l[0], says: l[1] }], stand: true }); return s; };

// What the night leaves behind.
export const endOf = (s) => {
  const has = (k) => s.tale.includes(k); const count = (k) => s.tale.filter((t) => t === k).length; const done = has("closer");
  const rough = has("stops"); const gain = rough ? 0 : !done ? 2 : has("hurt") ? 6 : s.warm >= 7 ? 22 : 12; const ease = clamp(s.ease + gain);
  const words = (e) => (e < 30 ? "New to you" : e < 70 ? "Getting used to you" : e < 92 ? "Used to you" : "Knows you inside out");
  const told = [
    !done ? "You kept it to kissing and being close." : { fresh: "She was nervous, and you were the one who noticed.", some: "It was easier than last time. You both knew it.", used: "Neither of you wasted any time." }[levelOf(s.was)],
    rough ? "She told you it hurt and you didn't listen, so she stopped it." : has("hurt") ? "Once it was too much for her. She said so, and you eased off." : "",
    has("slowtime") ? "For a while time itself seemed to wait for you both." : "",
    s.hers > 1 ? `She lost count. You didn't: ${["", "", "twice", "three times", "four times"][s.hers] || "more than four times"}.` : has("both") ? "You finished together." : s.hers ? "She'll be thinking about it tomorrow." : done && !rough ? "She didn't quite get there, and said it didn't matter." : "",
    has("tired") ? "In the end her legs gave out before you did." : "", has("sorry") ? "You said sorry, and she let you hold her." : "",
  ].filter(Boolean).join(" ");
  const text = rough ? "I'm okay. But when I say it hurts I need you to stop. Can we talk later?" : !done ? "I liked last night. Just that. See you soon x" : { fresh: "Still smiling. Is that embarrassing? When can I see you again x", some: "You made me late for work. Worth it x", used: "I can't walk properly and I have a meeting at nine. Tonight?" }[levelOf(s.was)];
  return { ease, told, changed: [["How used to you she is", words(s.ease) === words(ease) ? words(ease) + (ease > s.was ? (ease < 30 ? ", but less nervous" : ", more than before") : "") : `${words(s.was)} \u2192 ${words(ease)}`], ["How she feels about you", rough ? "Hurt that you didn't listen" : has("hurt") ? "Trusts you: you stopped when she asked" : s.hers ? "Closer" : "Fond"], ["She'll remember", rough ? "That you didn't stop" : has("eased") ? "That you eased off when she asked" : has("slowtime") ? "The night time stood still" : s.hers > 1 ? "Losing count" : count("again") ? "That you wanted her again" : "The way you looked at her"], ["Your night", s.his ? "You slept well" : "You stayed awake a while"]], text };
};
