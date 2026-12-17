/*! Open Historia — a one-person life's time skip, without the parts for running countries © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Do 1 2 3" (HazePURPLEx, 2026-12-17), of: make skips lighter. A skip of his one man in London sent about 140,000
// characters, a quarter of them for running countries: the borders of 320 pairs of powers, how units, structures and
// projects are written, the doctrine of national statistics. At peace (gameplay.js lifeCalm) the answer's format has no
// field for most of it (gameplaySchemas.js withoutCountryGame), and the world's share asked for 35% world news beside a
// mix that gives its own numbers. Those sections are left out here, by their exact headings, and what still holds of them
// is said in a few lines. His own rules, records and people are never touched. Pure.

const HEADING = /^\[[A-Z][^\]\n]{2,120}\]\s*$/;
// A prompt as its sections: what stands before the first heading, then each heading with what is under it.
const sectionsOf = (text) => {
  const sections = [{ heading: "", lines: [] }];
  for (const line of String(text ?? "").split("\n")) {
    if (HEADING.test(line)) sections.push({ heading: line.trim(), lines: [line] });
    else sections.at(-1).lines.push(line);
  }
  return sections;
};
// Left out whole: each starts with these words.
const COUNTRY_ONLY = ["[The Map]", "[Polities]", "[Placing Things", "[Units and Structures]", "[Levers]", "[Every Event Carries Its Consequences]", "[How Groups Are Recorded]", "[Military Strength]", "[National statistics doctrine", "[The World's Share"];
const BOARD_RULES = "[How the Board Is Kept]";
const BOARD = "[Projects & Operations]";
const MAP = "[Game Map Description]";
const GROUPS = "[Groups]";
const DIPLOMACY = "[Diplomacy]";
// i18n-ignore: the model's instructions, never shown.
const LIFE_CHATS = `${DIPLOMACY}\nWhat was said in his chats binds the story: promises are kept unless an event gives a concrete reason they break, threats raise real tension, and what somebody said they would do they do or visibly drop. Whoever writes to him does it in their own voice, under a title that names what it is about; at most three new chats a time.`;
// Ledgers with nothing in them, and rules for wars nobody is fighting.
const emptyLedger = (section) => {
  const text = section.lines.join("\n");
  return (section.heading === "[Wars]" && /No active or ceasefire canonical wars are recorded|wars are fought without/.test(text))
    || (section.heading.startsWith("[Canonical Diplomatic State") && /No tracked bilateral relation/.test(text) && /No active\/suspended formal agreement/.test(text))
    || (section.heading === GROUPS && /No groups exist yet\./.test(text));
};

// i18n-ignore: the model's instructions, never shown.
export const LIFE_WORLD_RULES = [
  "[The World Beyond Him]",
  "His country and the rest of the world are told as news, never run. Nothing checks an event afterwards, so finish each one before the next: what its text says changed goes in that same event.",
  "• Every country is written by its full name, as [Game Map Description] has it, in every field.",
  "• A country with a new leader, government or name: impacts.polityChanges, its current name in code. A rename only where its whole way of being governed changes.",
  "• An armed movement or gang that appears, spreads or falls: impacts.groupOps.",
  "• impacts.actionIds lists the id of each of his orders the event gives its outcome; impacts.statementIds each official statement it answers.",
  "• `places` lists up to four places the event happens at, each with its kind and, for a city, its country: \"city: London, country: United Kingdom\", \"country: Poland\", \"sea: Black Sea\". A person, a company or a street is not a place on the map: leave it out.",
  "Most events change nothing of this and carry none of it. Never write an event that restates one already told, or one where nothing came of it.",
].join("\n");

// The map of it: every country by its exact name, and what each is where the game says so.
const namesOnly = (body) => {
  const paragraphs = body.join("\n").split(/\n{2,}/);
  const kept = [];
  for (const paragraph of paragraphs) {
    if (/^Borders between powers/.test(paragraph) || /^\[Game Map Description\]/.test(paragraph) || /^No countries have defining tags/m.test(paragraph)) continue;
    const listed = paragraph.match(/by exact name with the regions each holds: ([^\n]*?)(?:;\s*list_regions[^\n]*)?$/m);
    if (listed) { kept.push(`The other countries of the world, by exact name: ${listed[1].replace(/\s\(\d+\)/g, "")}`); continue; }
    if (/^Map ownership by power/.test(paragraph)) {
      const near = [...paragraph.matchAll(/^- ([^\n]+?) — \d+ regions?.*$/gm)].map((match) => match[1]);
      if (near.length) kept.push(`Where his life is: ${near.join(", ")}`);
      continue;
    }
    kept.push(paragraph);
  }
  return [MAP, ...kept.filter((paragraph) => paragraph.trim())].join("\n");
};
const starts = (heading, names) => names.some((name) => heading.startsWith(name));

export const lightLifePrompt = (prompt) => {
  const sections = sectionsOf(prompt);
  // (Only a prompt of the shape known here: one whose rules are his own words throughout is left as it is.)
  if (!sections.some((section) => section.heading.startsWith("[Units and Structures]") || section.heading.startsWith("[The Map]"))) return String(prompt ?? "");
  const board = sections.find((section) => section.heading.startsWith(BOARD));
  const noBoard = !board || /^The board is empty\./m.test(board.lines.join("\n"));
  const out = [];
  let told = false;
  for (const section of sections) {
    if (starts(section.heading, COUNTRY_ONLY) || (noBoard && (section.heading.startsWith(BOARD_RULES) || section.heading.startsWith(BOARD)))) {
      if (!told) { out.push(`${LIFE_WORLD_RULES}\n`); told = true; }
      continue;
    }
    if (emptyLedger(section)) continue;
    if (section.heading === DIPLOMACY) { out.push(`${LIFE_CHATS}\n`); continue; }
    if (section.heading.startsWith(MAP)) { out.push(`${namesOnly(section.lines)}\n`); continue; }
    out.push(section.lines.join("\n"));
  }
  return out.join("\n").replace(/\n{3,}/g, "\n\n");
};
