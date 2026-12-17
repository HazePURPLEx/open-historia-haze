/*! Open Historia — the part of a scenario's rules about one person © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A text to one of the scenario's private channels (in "Fate", JAX) carried the whole of its chat rules, 38,000
// characters about narration, headers, records and every other person, to write a line or two ("Cheaper replies", the
// review with HazePURPLEx, 2026-12-12). rulesAbout keeps what is about the person: every block whose heading names
// them, and from the rest only the lines that name them, each under its section's heading, in order, within a cap.
// "" when nothing names them. Import-free.

const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const escape = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// The kinds of heading a block starts at: "3.2 JAX", "[PROFILE: Full Name]", "KATYA VORONOVA (…), 29", "How they work".
const SECTION = /^\d+(?:\.\d+)*\s+\S/;
const BRACKET = /^\[[^\]]+\]$/;
// A person's heading in capitals: at least two words of capital letters at its start ("KATYA VORONOVA (…), 29",
// "DR. INGRID LINDQVIST", "MIRA DRAGOVIĆ").
const isCapsName = (line) => line.length <= 90 && !/^[-•*]/.test(line) && /^(?:\p{Lu}[\p{Lu}'’.-]+\s+)+\p{Lu}[\p{Lu}'’.-]+(?=$|[\s,(])/u.test(line);
const isSubheading = (line, next) => line.length <= 40 && !/[.:;,]$/.test(line) && !/^[-•*]/.test(line) && /^[-•*]/.test(next || "");

// The rules as blocks: { section, heading, lines }. `section` is the numbered section a block sits in ("" before any).
export const rulesBlocks = (rules) => {
  const lines = String(rules ?? "").replace(/\r/g, "").split("\n");
  const blocks = [];
  let section = "";
  let block = { section: "", heading: "", lines: [] };
  const close = () => { if (block.heading || block.lines.some((line) => line.trim())) blocks.push(block); };
  lines.forEach((raw, at) => {
    const line = raw.trim();
    const next = (lines.slice(at + 1).find((l) => l.trim()) || "").trim();
    if (SECTION.test(line)) {
      close();
      section = line;
      block = { section, heading: line, lines: [] };
    } else if (line && (BRACKET.test(line) || isCapsName(line) || isSubheading(line, next))) {
      close();
      block = { section, heading: line, lines: [] };
    } else {
      block.lines.push(raw);
    }
  });
  close();
  return blocks;
};

// The words a person goes by in the rules: their name, its first word (three letters or more), and any aliases.
export const namesOf = (name, aliases = []) => {
  const words = [name, ...aliases].map(clean).filter(Boolean);
  const first = clean(name).split(" ")[0];
  return [...new Set([...words, ...(first && first.length >= 3 ? [first] : [])])];
};

export const RULES_ABOUT_MOST = 12000;
const plain = (value) => clean(value).normalize("NFD").replace(/\p{M}/gu, "");
const asWord = (words) => new RegExp(`(^|[^\\p{L}\\p{N}])(${words.map((word) => escape(plain(word))).join("|")})(?=$|[^\\p{L}\\p{N}])`, "iu");
// A person's own entry in the rules, for writing them where the rules as a whole are not told (a scene with them, a text
// from them): the block headed by their name, with what its section says of them by name, and nothing from any other
// section (a secret of the Game Master's, how the Advisor narrates). A scene with one of "Fate"'s six women was told her
// first name and her age and not a word of who she is, all of it being in the Advisor's rules (HazePURPLEx,
// 2026-12-17). By the whole name as given, so that another Sophie is not told she is Sophie Sterling. "" for no entry.
export const ownRules = (rules, name, { most = RULES_ABOUT_MOST } = {}) => {
  if (!clean(name) || !clean(rules)) return "";
  const heading = asWord([name]);
  const blocks = rulesBlocks(rules);
  const own = blocks.filter((block) => block.heading && block.heading !== block.section && heading.test(plain(block.heading)));
  if (!own.length) return "";
  const said = asWord(namesOf(name));
  const inSection = new Set(own.map((block) => block.section).filter(Boolean));
  return blocks.flatMap((block) => {
    if (own.includes(block)) return [[block.heading, ...block.lines].join("\n").trim()];
    // (Someone else's entry that mentions them is that person's.)
    if (!inSection.has(block.section) || isCapsName(block.heading)) return [];
    return block.lines.map((line) => line.trim()).filter((line) => line && said.test(plain(line)));
  }).join("\n").slice(0, most).trim();
};
export const rulesAbout = (rules, names, { most = RULES_ABOUT_MOST } = {}) => {
  const wanted = (Array.isArray(names) ? names : [names]).map(clean).filter(Boolean);
  if (!wanted.length || !clean(rules)) return "";
  const pattern = new RegExp(`(^|[^\\p{L}\\p{N}])(${wanted.map(escape).join("|")})(?=$|[^\\p{L}\\p{N}])`, "iu");
  const names_ = (text) => pattern.test(String(text ?? ""));
  // What to keep: the blocks headed by the person first (they are about them), then the lines that name them.
  const own = [];
  const mentions = [];
  rulesBlocks(rules).forEach((block, at) => {
    const inSection = block.section && block.section !== block.heading ? block.section : "";
    if (names_(block.heading)) {
      own.push({ at, section: inSection, text: [block.heading, ...block.lines].join("\n").trim() });
      return;
    }
    const lines = block.lines.map((line) => line.trim()).filter((line) => line && names_(line));
    if (lines.length) mentions.push({ at, section: block.section, text: `${block.heading && block.heading !== block.section ? `${block.heading}\n` : ""}${lines.join("\n")}` });
  });
  const kept = [];
  let used = 0;
  for (const piece of [...own, ...mentions]) {
    const size = piece.text.length + piece.section.length + 2;
    if (used + size > most) continue;
    kept.push(piece);
    used += size;
  }
  // In the rules' own order, each section's heading once above what is kept of it.
  let shown = "";
  return kept.sort((x, y) => x.at - y.at).map((piece) => {
    const head = piece.section && piece.section !== shown ? `${piece.section}\n` : "";
    if (piece.section) shown = piece.section;
    return `${head}${piece.text}`;
  }).join("\n").trim();
};

