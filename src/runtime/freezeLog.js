/*! Open Historia — every freeze, written into the log © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A player says "it froze", and nothing in his log says where or for how long. So each time the game stands still for half a second or more, the
// Diagnostics log (debugLog.js) gets one line: how long, what the game was doing, which of its own files held it up, how many of the graphics card's
// programs were being made, which version, and which graphics card.
//
// It goes where every line of the log goes: into this device's own storage, and from there only into the file the player saves himself (Settings,
// Diagnostics). Nothing is sent. With Logging off nothing is written.
//
// What a line may say: only words that stand in the code (`doing`), names of the game's own files, numbers, the build, and the card's own name. Never what
// anybody or anything in his game is called, nor what is written in it: a place is told by its key where that stands in the code, and else not at all.
//
// Noticing costs nothing that could be felt: the browser itself tells of a long picture (long-animation-frame, or longtask where there is only that),
// and once a second one picture is asked for, to see whether it comes. The second is for a graphics card that is busy while the page is not: the
// page's own clock runs on then, and only the picture stands still.
//
// Not noticed: a freeze that never ends (the line is written when it is over), and pictures that were only slow.
import { getDebugLogContext, logDebugEvent } from "./debugLog.js";

/** From how long on it is a freeze (ms). */
export const FREEZE_MS = 500;
// How often a picture is asked for; how long after a freeze its line is written, so that one the browser told of isn't told twice; and what is no freeze
// but a computer that slept.
const ASK_MS = 1000, SETTLE_MS = 400, SLEPT_MS = 180_000;
// Programs asked for so long before a freeze belong to it: the card may only then have come to them.
const MADE_BEFORE_MS = 3000;
const KEPT = 60;

const clock = () => performance.now();
const seconds = (ms) => `${(ms / 1000).toFixed(1)} s`;

// --- What the game is doing ---------------------------------------------------------------------------------------------------------------------------
let going = [];
/** The game does `what` from now on, until what this gives is called. `what` is a word from the code, never one from the player's game. */
export const doing = (what) => {
  const one = { what: String(what), from: clock(), to: Infinity };
  if (going.length >= KEPT) going = going.filter(({ to }, k) => to === Infinity || k >= KEPT / 2);   // (What is over goes, the oldest first.)
  going.push(one);
  return () => { one.to = Math.min(one.to, clock()); };
};
/** What it did at any time between the two, each once, in the order it began. */
export const doneBetween = (from, to) => [...new Set(going.filter((one) => one.from <= to && one.to >= from).map(({ what }) => what))];

/** What it is doing now. The desktop app asks this every half minute, for a run that ends without a word (electron/lastRun.cjs). */
export const doingNow = () => doneBetween(clock(), clock()).join(", ");

// --- The graphics card --------------------------------------------------------------------------------------------------------------------------------
let card = "", made = [], waited = [];
const trim = (list) => { if (list.length > 400) list.splice(0, 200); };
const cardOf = (gl) => { try { const says = gl.getExtension("WEBGL_debug_renderer_info"); return String(gl.getParameter(says ? says.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || "unknown").slice(0, 160); } catch { return "unknown"; } };
const COMPLETION_STATUS = 0x91b1;
// Counts the programs as they are asked for, and adds up how long the page waits where it asks for the result of one. Both happen a few times for each
// program and never in between, so that drawing itself goes on as before.
const watchPrograms = (Context) => {
  const its = Context?.prototype; if (!its?.linkProgram) return;
  const { linkProgram, getProgramParameter, getProgramInfoLog } = its;
  its.linkProgram = function (...of) { card ||= cardOf(this); made.push(clock()); trim(made); return linkProgram.apply(this, of); };
  const timed = (asks) => function (...of) { if (of[1] === COMPLETION_STATUS) return asks.apply(this, of); const from = clock(), says = asks.apply(this, of), ms = clock() - from; if (ms > 5) { waited.push({ at: from, ms }); trim(waited); } return says; };
  its.getProgramParameter = timed(getProgramParameter); its.getProgramInfoLog = timed(getProgramInfoLog);
};
const programsIn = (from, to) => {
  const many = made.filter((at) => at >= from - MADE_BEFORE_MS && at <= to).length, wait = waited.reduce((sum, { at, ms }) => (at + ms >= from && at <= to ? sum + ms : sum), 0);
  return many || wait ? `${many} made${wait >= 50 ? `, waited for ${seconds(wait)}` : ""}` : "";
};

// --- Which of our files ------------------------------------------------------------------------------------------------------------------------------
// Of a script only its file, its function and where in the file: the rest of what the browser says of it can hold an address or a name from the page.
const fileOf = (address) => /\/([\w.-]+\.m?js)(?:\?|$)/.exec(String(address || "").split("#")[0])?.[1] || "";
export const scriptsOf = (scripts = [], most = 3) => [...scripts].sort((a, b) => b.duration - a.duration).slice(0, most).filter(({ duration }) => duration >= 50)
  .map((one) => `${fileOf(one.sourceURL) || "elsewhere"}${/^[\w$.#]{1,60}$/.test(one.sourceFunctionName || "") ? ` ${one.sourceFunctionName}` : ""}${one.sourceCharPosition >= 0 ? `:${one.sourceCharPosition}` : ""} ${seconds(one.duration)}`).join(", ");

// --- The line ----------------------------------------------------------------------------------------------------------------------------------------
// The desktop app says its number in the name it gives itself; which build it runs is the log's own (buildLabel.js).
const versionOf = (agent) => /OpenHistoria\w*\/([\d.]+)/.exec(String(agent || ""))?.[1] || "";
/** One freeze as it stands in the log: `picture`, where only the picture stood still. */
export const freezeLine = ({ from, to, scripts, picture = false }) => {
  const did = doneBetween(from, to), programs = programsIn(from, to), by = scriptsOf(scripts), version = [versionOf(globalThis.navigator?.userAgent), getDebugLogContext().build].filter(Boolean).join(" ");
  return [`${picture ? "The picture" : "The game"} stood still for ${seconds(to - from)}.`, { doing: did.join(", ") || "nothing told", ...(by ? { by } : {}), ...(programs ? { programs } : {}), ...(version ? { version } : {}), card: card || "not used yet" }];
};
let lastSeen = 0, told = [];
/** What stood still because the player was away or was asked something is no freeze: from here on it counts again. */
export const seenAgain = () => { lastSeen = clock(); };
// On a computer that draws without its graphics card nearly every picture is a freeze, and a line for each would push everything else out of the log. So in
// one minute the first few get lines of their own, and the others together one: how many, how long in all, and the longest of them in full.
const LINES = 6, MINUTE_MS = 60_000;
export const teller = (write, { now = clock, later = setTimeout } = {}) => {
  let since = -Infinity, said = 0, more = null;
  const together = () => { const { many, ms, longest } = more; more = null; const [says, detail] = freezeLine(longest); write(`It stood still ${many} more time${many > 1 ? "s" : ""} in that minute, for ${seconds(ms)} in all. The longest: ${says}`, detail); };
  return (freeze) => {
    if (now() - since >= MINUTE_MS) { since = now(); said = 0; }
    if (said < LINES) { said += 1; write(...freezeLine(freeze)); return; }
    if (!more) { more = { many: 0, ms: 0, longest: freeze }; later(together, since + MINUTE_MS - now()); }
    more.many += 1; more.ms += freeze.to - freeze.from; if (freeze.to - freeze.from > more.longest.to - more.longest.from) more.longest = freeze;
  };
};
const tell = teller((message, detail) => { logDebugEvent("freeze", message, detail, { problem: true }); });
const counts = ({ from, to, picture = false }) => to - from >= FREEZE_MS && (!picture || to - from < SLEPT_MS) && from >= lastSeen && !document.hidden;
const long = (list) => {
  for (const { startTime: from, duration, scripts } of list.getEntries()) { const one = { from, to: from + duration, scripts }; if (!counts(one)) continue; told.push(one); trim(told); tell(one); }
};
const askForPicture = () => {
  if (document.hidden) { setTimeout(askForPicture, ASK_MS); return; }
  const from = clock();
  requestAnimationFrame(() => {
    const one = { from, to: clock(), picture: true };
    if (counts(one)) setTimeout(() => { if (!told.some((had) => had.from < one.to && had.to > one.from)) tell(one); }, SETTLE_MS);
    setTimeout(askForPicture, ASK_MS);
  });
};

let watching = false;
/** Once, before anything else runs (src/main.jsx). */
export const watchForFreezes = () => {
  if (watching || typeof document === "undefined") return; watching = true;
  document.addEventListener("visibilitychange", seenAgain);
  globalThis.__ohDoing = doingNow;
  watchPrograms(globalThis.WebGLRenderingContext); watchPrograms(globalThis.WebGL2RenderingContext);
  try { const kinds = globalThis.PerformanceObserver?.supportedEntryTypes || [], type = ["long-animation-frame", "longtask"].find((kind) => kinds.includes(kind)); if (type) new PerformanceObserver(long).observe({ type }); } catch { /* the picture alone is watched, then */ }
  askForPicture();
};
