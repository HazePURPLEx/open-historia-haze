/*! Open Historia — the Advisor's records, asked for last and always © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "I tried using flash fast for advisor but its really bad without thinking, doesnt use any of the systems we set up"
// (HazePURPLEx, 2026-12-17). A model that does not think first follows what it read last and what its own last replies
// look like. The record lines were asked for ten thousand characters before the end of a prompt of 138,000, and every
// past reply it was shown had its lines taken out. Now, in one person's life sim:
//
//   recordsAsk          goes after his message, in the request alone: the reply always ends with [RECORDS] and either its
//                       lines or NONE, with the lines it most often needs written out
//   withoutRecordsHead  takes that heading (and a NONE) off what came back, and says whether it was there
//   withRecordsShown    a past reply as the model is shown it: with the lines it wrote
//   needsRecordCheck    whether the background check reads the reply: no [RECORDS] at all, or only a power's line where
//                       the reply or his message tells of a change
//
// Pure.
const text = (value) => String(value ?? "");
const HEAD = /^[ \t>*_#`-]*\[RECORDS\][ \t:*_`]*(?:NONE\b[ \t.*_`]*)?$/gim;
// i18n-ignore: the model's instructions, never shown.
// `yours`: a game with the new bars (yourStats.js), where a feat is said by its size.
export const recordsAsk = ({ yours = false } = {}) => [
  "[From the game, not from him: how this reply ends]",
  "Write the reply as usual. Then, every time, finish with a line that says only [RECORDS]. Under it goes one line for each thing his message did or your reply told of that his records do not show yet, or the single word NONE. Go through them one by one: what he made or started, who he met, what he bought, earned or gave, what was agreed, where he goes, what changed between him and someone. The game saves only these lines: whatever has none never happened. File a thing whole the first time, filling in what he did not say. Keep to these forms, leaving out a field that does not apply; everything else has its form above:",
  "[VENTURE] add | name: Pump | kind: app | stage: building | owner: himself | about: <what it is> | tiers: Free 0, Premium 5 | cut: 70 | costs: <a month> | quality: 60",
  "[VENTURE] update | name: Pump | launch: 2016-02-01   (or now, or hold; only as he says: never a day he did not give, and nothing else puts it out)",
  "[VENTURE] release | name: Pump | what: Offline mode | size: update | date: 2016-02-10   (every feature, fix or version he ships; size fix, update or big; test: yes for a test build or one sent to somebody)",
  "[DEAL] add | with: <who> | about: <what for> | venture: <his, if it is about one> | into: <who is paid>   (as soon as terms are talked about)",
  "[DEAL] term | with: <who> | point: <Length, Exclusive, Market…> | his: <what he wants> | theirs: <what they want>   (a side only as it was said)",
  "[DEAL] offer | with: <who> | from: <him or them> | rate: 0.25 | per: <each what> | volume: <about how many a month>   (or amount: 500 | every: month, or once: 5000)",
  "[DEAL] update | with: <who> | turn: <him or them> | next: 2016-02-25, <what is due>   (status: accepted or walked away only where he said so himself)",
  "[PRESS] pitch | outlet: <its name> | size: <local, online, national or global> | about: <his venture or build>   (or show | build: <its name> | place: <street or stage>; mention: <one of his ventures>; officer | name: <their name> | salary: <a year> to hire a press officer, or dismiss)",
  "[INVESTOR] accept | who: <who made the offer> | into: <company, or him>   (or refuse; ask | money: <more>; seek | what: <his company, or a venture to sell>)",
  "[DECISION] add | what: <what he settled for good, in his own words>",
  "[CIRCLE] add | name: <full name> | group: people | role: <job> | age: <number> | origin: <country their family is from> | met: <where, and the day> | stage: met, known, talking, dating or girlfriend | notes: <looks, manner>",
  "[CIRCLE] update | name: <as on the card> | <field>: <new>",
  "[HOUSEHOLD] profile add | name: <her> | looks: <…> | personality: <…> | likes: <…>",
  "[CHARACTER] item add | name: <it> | category: <Gear, Wardrobe, Properties, Cars…> | price: <what he paid>",
  "[CHARACTER] item give | name: <it> | to: <who>",
  "[CHARACTER] business add | name: <it> | kind: <…> | location: <…> | account: yes",
  "[CHARACTER] job add | name: <employer> | role: <…> | pay: <a year> | hours: <…> | started: <date>",
  "[CHARACTER] identity add | name: <it> | cover: <…> | look: <…> | voice: <…>",
  "[CHARACTER] power use | name: <it, as on his sheet> | note: <what it did>",
  "[SCHEDULE] plan add | date: <YYYY-MM-DD> | time: <…> | what: <it> | where: <…> | with: <who>",
  "[SCHEDULE] routine add | what: <it> | every: <…> | where: <…>",
  "[HOUSEHOLD] cult add | name: <it> | head: <him> | ranks: <lowest first> | rules: <…> | duties: <…>",
  "[LEDGER] order, photo, tattoo, terms, training, says, piercing, mirror, pick or pact | name: <her> | what: <…> | status: <…>",
  yours ? "[YOU] <which of the ten> | <small, medium, large or huge> | <why>" : "[STATS] <stat> | <+N or -N> | <why>",
].join("\n");

export const withoutRecordsHead = (reply) => {
  const whole = text(reply);
  const said = whole.search(HEAD) >= 0;
  HEAD.lastIndex = 0;
  if (!said) return { text: whole, said: false };
  // (A NONE on a line of its own, right under the heading and nothing after it.)
  const cut = whole.replace(HEAD, "\u0000").replace(/\u0000\s*[*_`]*NONE\b[.*_` ]*(?=\n|$)/gi, "\u0000").replace(/\u0000/g, "");
  return { text: cut.replace(/\n{3,}/g, "\n\n").trimEnd(), said: true };
};

// A record line, however it is set off.
const LINE = /^[ \t>*_`•\d.)-]{0,8}\[(?:HOUSEHOLD|CHARACTER|LEDGER|SCIENCE|SCHEDULE|CIRCLE|VENTURES?|DEALS?|DECISIONS?|PRESS|INVESTORS?|GOVERNMENT|PUSH|COUNTRY|STAND|LAW|ARMY|NET|RELIGION|HOME|STATS?|YOU(?=\][^\n]*\|))\].*\S/gim;
export const linesIn = (reply) => (text(reply).match(LINE) || []).map((line) => line.trim());
export const onlyPowerLines = (reply) => linesIn(reply).every((line) => /\[CHARACTER\]\**\s*power\s+(?:use|seen)\b/i.test(line));

const LINES_SHOWN = 12;
// `written`: what the model wrote; `shown`: the same with its lines filed and taken out. A reply from before a reload,
// whose lines are gone, is shown that they were there.
export const withRecordsShown = (shown, written = null) => {
  const lines = written === null ? ["(filed by the game, and taken out here)"] : linesIn(written).slice(0, LINES_SHOWN);
  return `${text(shown).trimEnd()}\n\n[RECORDS]\n${lines.length ? lines.join("\n") : "NONE"}`;
};

// `changed(text)`: whether words tell of a change (main.jsx looksLikeAChange).
export const needsRecordCheck = ({ written = "", question = "", said = false, changed = () => false } = {}) => {
  const lines = linesIn(written);
  if (!lines.length && !said) return true;
  return onlyPowerLines(written) && changed(`${question}\n${written}`);
};
// While a reply is still coming in: the story alone, its records not shown as they are written.
export const storySoFar = (reply) => { const whole = text(reply); const at = whole.search(new RegExp(HEAD.source, "im")); return at > 0 && whole.slice(0, at).trim() ? whole.slice(0, at).trimEnd() : whole; };
