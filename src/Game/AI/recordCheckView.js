/*! Open Historia — the records as the check for missed ones reads them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The check reads one Advisor reply and writes the record lines it left out. It was sent every record the Advisor is,
// some 17,000 tokens a time (HazePURPLEx's game, 2026-12-17): what each of his powers does and cannot do, what every
// number of a stat means, how his voices sound, the half of the science tree he cannot start yet. It needs the lines'
// formats, the names and what each record already says; those stay word for word. Import-free.

const clip = (text, most) => {
  if (text.length <= most) return text;
  const cut = text.slice(0, most - 1);
  return `${cut.slice(0, Math.max(most / 2, cut.lastIndexOf(" ")))}…`;
};
// A stat: "- Charm (charm) 25/100: How easily people like…" → its name, key and number.
const STAT = /^(- [^:\n]{1,60}\([A-Za-z]\w*\)\s+[£$€]?[\d.,]+(?:\/\d+)?)(?=:|\s\().*$/;
// Lines only someone playing the story needs, by how they open.
const LEFT_OUT = [
  /^Needs more first:/, /^What its discoveries let it do now/, /^Effects may also move the game's own figures/,
  /^How a sex scene is played and the voices/, /^Sex is never played in this chat:/, /^Commands for the cards/,
  /^- (?:RECRUIT|FRIEND|PERSON|AGENT|ASSIGN|ORDERS|CONDITION|DISMISS|BRIEF) > /, /^- CIRCLE: /,
  /^Commands: VENTURE > /, /^People he meets notice only what shows/, /^How good-looking he is:/,
];
const SECTIONS_OUT = /^\[(?:His|Her) Voices\]/;

export const recordCheckView = (text) => {
  const out = [];
  let skipping = false;
  let powers = false;
  for (const line of String(text ?? "").split("\n")) {
    const heading = /^\[[^\]\n]+\]/.test(line) && !/^\[[A-Z]+\]/.test(line);
    if (heading || /^\[[A-Z]+\] /.test(line)) { skipping = SECTIONS_OUT.test(line); powers = false; }
    // (A voices' section runs over its cards and their indented lines, to the next line of plain words.)
    if (skipping && !heading && line.trim() && !/^(?:- |\s)/.test(line)) skipping = false;
    if (skipping || LEFT_OUT.some((said) => said.test(line))) continue;
    if (/^(?:Powers|His powers)\b/i.test(line)) powers = true;
    else if (powers && !line.startsWith("- ")) powers = false;
    const stat = line.match(STAT);
    out.push(stat ? stat[1] : powers ? clip(line, 110) : line);
  }
  return out.join("\n").replace(/\n{3,}/g, "\n\n");
};
