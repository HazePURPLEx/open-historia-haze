/*! Open Historia — rule sections sent only when needed © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "How can we trim the rules" (HazePURPLEx, 2026-12-13): Fate's chat rules, about 39,000 characters, went with every
// Advisor message, its start-up instructions and the whole lore of JAX and the six women among them. A scenario's
// author may now mark a numbered section's heading:
//
//   2.6 Starting the Game [START ONLY]
//       sent until the game has started (the Advisor has answered the start form's message, or in a scenario without
//       one, has answered once), never after;
//   3.2 JAX [WHEN NAMED: JAX, the ring]
//       sent in full only when one of those names is in what the turn is about (the message, the last few messages,
//       the latest events (in a life sim's talk, his own life's), who is speaking); otherwise only its "In short:" lines, and a note that the rest comes
//       when it is needed.
//
// A section runs from its heading to the next heading of its level or above ("3.2" ends at "3.3" or "4", not at
// "3.2.1"), or a "PART" line. The markers themselves are never sent. Names are found exactly as the author wrote them,
// whatever their case, as whole words. Rules without markers are sent as they are. Pure, and runs in bare node.

const NUMBERED = /^(\d+(?:\.\d+)*)\s+\S/;
const PART = /^PART\s+\S/i;
const MARKER = /\s*\[(START ONLY|WHEN NAMED:\s*([^\]]*))\]\s*$/i;
const IN_SHORT = /^\s*(?:[-•*]\s*)?In short:/i;

const depthOf = (line) => {
  const match = NUMBERED.exec(line.trim());
  return match ? match[1].split(".").length : 0;
};
const escape = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const named = (text, names) => names.some((name) => new RegExp(`(^|[^\\p{L}\\p{N}])${escape(name)}(?=$|[^\\p{L}\\p{N}])`, "iu").test(text));

export const hasMarkedSections = (rules) => String(rules ?? "").split("\n").some((line) => (NUMBERED.test(line.trim()) || PART.test(line.trim())) && MARKER.test(line));

// The rules for this turn. `started`: the game has started (START ONLY sections dropped). `about`: the text the turn is
// about, or null when it is not known (then every WHEN NAMED section is sent whole: nothing is held back blind).
// `apart`: only the WHEN NAMED sections the turn is about, whole, for a prompt that keeps its rules the same from one
// message to the next (about: "") and tells these further down (AI/lifeAdvisor.js). "" for none.
export const rulesForTurn = (rules, { started = true, about = null, apart = false } = {}) => {
  const text = String(rules ?? "");
  if (!hasMarkedSections(text)) return apart ? "" : text;
  const lines = text.replace(/\r/g, "").split("\n");
  const out = [];
  for (let at = 0; at < lines.length;) {
    const line = lines[at];
    const trimmed = line.trim();
    const marker = (NUMBERED.test(trimmed) || PART.test(trimmed)) ? MARKER.exec(line) : null;
    if (!marker) {
      if (!apart) out.push(line);
      at += 1;
      continue;
    }
    const depth = depthOf(trimmed);
    let end = at + 1;
    while (end < lines.length) {
      const next = lines[end].trim();
      if (PART.test(next) || (NUMBERED.test(next) && (!depth || depthOf(next) <= depth))) break;
      end += 1;
    }
    const heading = line.replace(MARKER, "");
    const body = lines.slice(at + 1, end);
    if (/^START ONLY$/i.test(marker[1])) {
      if (!started && !apart) out.push(heading, ...body);
    } else {
      const names = String(marker[2] ?? "").split(",").map((name) => name.trim()).filter(Boolean);
      if (about === null || !names.length || named(String(about), names)) {
        out.push(heading, ...body);
      } else if (!apart) {
        const short = body.filter((entry) => IN_SHORT.test(entry));
        out.push(heading, ...short, `(The rest of this section is sent when ${names.join(", ")} come${names.length === 1 ? "s" : ""} up.)`, "");
      }
    }
    at = end;
  }
  return apart ? out.join("\n").replace(/\n{3,}/g, "\n\n").trim() : out.join("\n").replace(/\n{3,}/g, "\n\n");
};

// Whether the game has started, for START ONLY: the Advisor has answered the start form's message (a user message
// starting with its heading), or, with no form, has answered at all. `messages`: the Advisor's thread, oldest first,
// as stored ({ role: "user" | "advisor", text }).
export const gameStarted = (messages, { heading = "" } = {}) => {
  const list = Array.isArray(messages) ? messages : [];
  const answered = (from) => list.slice(from).some((message) => message?.role === "advisor" && String(message?.text ?? "").trim());
  if (!heading) return answered(0);
  const sent = list.findIndex((message) => message?.role === "user" && String(message?.text ?? "").trimStart().startsWith(heading));
  return sent >= 0 && answered(sent + 1);
};

// What a turn is about, for WHEN NAMED: the current message, the last few of the Advisor's thread, the latest events,
// and who is speaking. `hisLife`: a talk in one person's life sim, where of the latest events only those of his own life
// count (lifeEvents.js `life`), and one saved without a kind. News of his country and the world is told to everyone and is not what he
// brought up: a nuclear test that named the UN sent six women's whole backstories with every message (BUGS.md B-30).
export const RULES_ABOUT_MESSAGES = 6;
export const RULES_ABOUT_EVENTS = 8;
export const turnAbout = ({ question = "", messages = [], events = [], speaker = "", hisLife = false } = {}) => [
  String(question ?? ""),
  ...(Array.isArray(messages) ? messages : []).slice(-RULES_ABOUT_MESSAGES).map((message) => String(message?.text ?? "")),
  ...(Array.isArray(events) ? events : []).slice(-RULES_ABOUT_EVENTS).filter((event) => !hisLife || !event?.life || event.life === "life").map((event) => `${event?.title ?? ""}\n${event?.description ?? ""}`),
  String(speaker ?? ""),
].filter((part) => part.trim()).join("\n");
