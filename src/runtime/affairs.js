/*! Open Historia — his affairs and the Shadow Ledger © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "I meant how we can keep track, track if he made them pregnant, are they still cheating, a more in-depth system
// instead of just cheated" (HazePURPLEx, 2026-12-12). An affair is a lover of his who is neither his Bride nor his
// girlfriend, kept on her lover record (runtime/household.js normalizeLover): how it stands, dated stage by stage,
// which of his voices it answers to, her partner and what he knows, which of his own women he keeps it from, where
// they meet and how they keep it quiet, what she gives him, and the pregnancies and children it has made (stamped with
// the affair, so they stay under it).
//
// "This would be part of the Architect system of creating a shadow of women": the Architect's affairs make up the
// Shadow Ledger, the families his children are raised in and what those families reach.
//
// Pure, and runs in bare node.

import { fileReply, normalizeHousehold, foldName } from "./household.js";
import { diffGameDays, isGameDate } from "./gameDates.js";

const same = (a, b) => Boolean(foldName(a)) && foldName(a) === foldName(b);
const cents = (value) => Math.round(value * 100) / 100;
const DAYS_PER = { week: 7, month: 365 / 12, year: 365 };
const VOICE_LABEL = { warlord: "Warlord", architect: "Architect", paragon: "Paragon" };

// Whole years from `born` to `date`, or null.
export const ageAt = (born, date) => {
  if (!isGameDate(born) || !isGameDate(date)) return null;
  const days = diffGameDays(born, date);
  return days < 0 ? null : Math.floor(days / 365.25);
};

// Every affair, as its card shows it: { lover, pregnancies, children, times, lastNight, monthly } (monthly: what she
// gives him a month, while it is ongoing).
export const affairsOf = (household) => {
  const h = normalizeHousehold(household);
  const his = (name) => h.brides.some((bride) => same(bride.name, name)) || h.girlfriends.some((girlfriend) => same(girlfriend.name, name));
  return h.lovers.filter((lover) => !lover.bride && !his(lover.name)).map((lover) => {
    const row = h.log.rows.find((entry) => same(entry.name, lover.name));
    // Filed under the affair by its id, or by her name where a record was written by hand.
    const mine = (record) => record.affair === lover.id || same(record.affair, lover.name);
    return {
      lover,
      pregnancies: h.pregnancies.filter(mine),
      children: h.children.filter(mine),
      times: row?.times || 0,
      lastNight: row?.lastNight || "",
      monthly: lover.allowance && lover.status === "ongoing" ? cents((lover.allowance * DAYS_PER.month) / DAYS_PER[lover.allowanceEvery || "month"]) : 0,
    };
  });
};

// What each ongoing affair gives him from `from` to `to`, by the day: [{ name, amount, days, to }] (`to`: one of his
// identities, or "" for his own Fortune). A paused, ended or found-out affair gives nothing.
export const allowancesFor = (household, from, to) => {
  if (!isGameDate(from) || !isGameDate(to)) return [];
  const days = Math.max(0, diffGameDays(from, to));
  if (!days) return [];
  return affairsOf(household)
    .filter(({ lover }) => lover.status === "ongoing" && lover.allowance > 0)
    .map(({ lover }) => ({ name: lover.name, amount: cents((lover.allowance * days) / DAYS_PER[lover.allowanceEvery || "month"]), days, to: lover.allowanceTo || "" }))
    .filter((entry) => entry.amount > 0);
};

const childLine = (child, date) => {
  const age = ageAt(child.born, date);
  return [
    child.name || "a child not yet named",
    child.born ? `born ${child.born}${age !== null ? `, ${age === 0 ? "under a year" : `${age}`} old` : ""}` : "",
    child.raisedBy ? `raised by ${child.raisedBy}${child.secret ? " as his own" : ""}` : "",
    child.secret ? `her partner's suspicion ${child.suspicion}/100` : "",
    child.path ? `heading for: ${child.path}` : "",
  ].filter(Boolean).join(", ");
};

// One affair in a line or two, for the Advisor and the time skip.
// `skip`: for a time skip, which never sees one of his identities tied to him, so what she pays into one is left out.
const affairText = ({ lover, pregnancies, children, times, lastNight }, date, skip = false) => [
  `- ${lover.name}: ${lover.status}${lover.voice ? ` (${VOICE_LABEL[lover.voice]})` : ""}`,
  lover.cheatingOn ? `; her partner ${lover.cheatingOn}${lover.partnerRole ? `, ${lover.partnerRole}` : ""}, who ${lover.partnerKnows === "knows" ? "knows" : lover.partnerKnows === "suspects" ? "suspects" : "knows nothing"}` : "",
  lover.deceiving ? `; he keeps it from ${lover.deceiving}` : "",
  lover.meets ? `; they meet ${lover.meets}` : "",
  lover.cover ? `; kept quiet by ${lover.cover}` : "",
  lover.firstNight ? `; since ${lover.firstNight}` : "",
  lastNight ? `; last together ${lastNight}${times ? ` (${times} times)` : ""}` : "",
  lover.allowance && !(skip && lover.allowanceTo) ? `; she gives him ${lover.allowance} a ${lover.allowanceEvery || "month"}${lover.allowanceTo ? ` into ${lover.allowanceTo}'s account` : ""} (paid by the game)` : "",
  pregnancies.length ? `; PREGNANT by him${pregnancies[0].due ? `, due ${pregnancies[0].due}` : ""}${pregnancies[0].raisedBy ? `, to be raised by ${pregnancies[0].raisedBy} as his own` : ""}` : "",
  children.length ? `; children by him: ${children.map((child) => childLine(child, date)).join(" | ")}` : "",
].join("");

// The grammar for an affair's lines.
// i18n-ignore: the model's instructions, never shown.
export const AFFAIR_GRAMMAR = "An affair is her lover record: [HOUSEHOLD] lover update | name: <her> | status: ongoing, paused, ended or found out | why: <what changed it> | voice: warlord, architect or paragon (which side of him it answers to) | partner: <her partner's name> | partner role: <who he is> | partner knows: nothing, suspects or knows | deceiving: <which of his own women he keeps it from> | meets: <where they meet> | quiet: <how they keep it quiet> | gives: <an amount> | per: week, month or year | into: <one of his identities, or leave it out for his own Fortune> (the game pays it every time skip while it is ongoing; never pay it yourself). Write a line only when one of these changes: a status line dates the change on its record. A pregnancy or child by her is filed under her affair by the game.";

// What the Advisor and the time skip are told of his affairs: every one not ended, newest first, then how many ended.
export const affairsBlock = (household, { date = "", leader = "", most = 12, skip = false } = {}) => {
  const all = affairsOf(household);
  if (!all.length) return "";
  const live = all.filter(({ lover, pregnancies }) => lover.status === "ongoing" || lover.status === "paused" || pregnancies.length)
    .sort((a, b) => String(b.lastNight || b.lover.firstNight).localeCompare(String(a.lastNight || a.lover.firstNight)));
  const ended = all.filter((entry) => !live.includes(entry));
  const withChildren = ended.filter((entry) => entry.children.length || entry.pregnancies.length);
  const shown = live.slice(0, most);
  return [
    `[${leader ? `${leader}'s` : "His"} Affairs, Kept by the Game]`,
    ...shown.map((entry) => affairText(entry, date, skip)),
    live.length > shown.length ? `And ${live.length - shown.length} more ongoing (on the Affairs tab).` : "",
    ...withChildren.map((entry) => affairText(entry, date, skip)),
    ended.length ? `Ended or found out: ${ended.map(({ lover }) => lover.name).join(", ")}.` : "",
    "Carry each on as it stands: what her partner knows, the secret children kept as they are kept, and the voice it answers to heard when it matters.",
  ].filter(Boolean).join("\n");
};

// --- What a time skip does to them -------------------------------------------------------------
//
// A skip tells of an affair changing (ended, found out, paused, her partner beginning to suspect) with a
// characterUpdates line, "affair update | name: Mia Hale | status: found out | why: her husband read her texts". Only an
// affair the records already keep, and only how it stands: never a new lover, never her allowance. { world, notes }.
const SKIP_FIELDS = new Set(["name", "status", "why", "partnerknows", "partner knows", "deceiving", "meets", "notes", "standing"]);
export const fileAffairSkipLines = (world, lines, { date = "" } = {}) => {
  const known = affairsOf(world?.household).map(({ lover }) => lover.name);
  const picked = (Array.isArray(lines) ? lines : []).map(String)
    .map((line) => line.replace(/^\s*(?:[-*•]|\d+[.)])?\s*/, "").trim())
    .filter((line) => /^(affair|lover)\s+(update|status|end|ends|ended|pause|found)/i.test(line))
    .map((line) => {
      const [head, ...parts] = line.split("|");
      const kept = parts.filter((part) => SKIP_FIELDS.has(part.split(":")[0].trim().toLowerCase()));
      const said = Object.fromEntries(kept.map((part) => [part.split(":")[0].trim().toLowerCase(), part.slice(part.indexOf(":") + 1).trim()]));
      const verb = head.trim().split(/\s+/)[1]?.toLowerCase() || "";
      if (!said.status && /^end/.test(verb)) kept.push(" status: ended");
      if (!said.status && /^pause/.test(verb)) kept.push(" status: paused");
      if (!said.status && /^found/.test(verb)) kept.push(" status: found out");
      return { name: said.name || "", text: `[HOUSEHOLD] lover update |${kept.join("|")}` };
    })
    .filter((entry) => entry.name && known.some((name) => same(name, entry.name)));
  if (!picked.length || !world?.household) return { world, notes: [] };
  const done = fileReply(world.household, picked.map((entry) => entry.text).join("\n"), { date, kinds: ["lover"] });
  return { world: { ...world, household: done.household }, notes: done.notes || [] };
};

// The skip's rule for them.
// i18n-ignore: the model's instructions, never shown.
export const SKIP_AFFAIR_RULE = "When an event of this period changes one of these affairs (it ends, is found out, pauses, starts again, or her partner begins to suspect or learns of it), write a characterUpdates line: affair update | name: <her> | status: ongoing, paused, ended or found out | why: <what happened> | partner knows: nothing, suspects or knows. Only for the affairs listed; the game dates the change.";

// --- The Shadow Ledger ---------------------------------------------------------------------------
//
// The Architect's affairs: the families his children are raised in, where each family stands, what it reaches (money,
// politics, police, media, business, crime), and the children seeded there with the path each is on. The Architect
// voice keeps it ("part of the Architect system of creating a shadow of women", HazePURPLEx, 2026-12-12).
export const shadowLedgerOf = (household, { date = "" } = {}) => {
  const affairs = affairsOf(household).filter(({ lover }) => lover.voice === "architect");
  const families = affairs.map((affair) => ({
    ...affair,
    family: affair.lover.cheatingOn || "",
    seeded: affair.children.filter((child) => child.secret || child.raisedBy).map((child) => ({ ...child, age: ageAt(child.born, date) })),
  }));
  const reach = {};
  for (const { lover } of families) for (const kind of lover.reach || []) reach[kind] = (reach[kind] || 0) + 1;
  return {
    families,
    reach,
    children: families.reduce((sum, family) => sum + family.seeded.length + family.pregnancies.length, 0),
    monthly: cents(families.reduce((sum, family) => sum + family.monthly, 0)),
  };
};

// i18n-ignore: the model's instructions, never shown.
export const shadowLedgerBlock = (household, { date = "", skip = false } = {}) => {
  const ledger = shadowLedgerOf(household, { date });
  if (!ledger.families.length) return "";
  const reach = Object.entries(ledger.reach).map(([kind, n]) => `${kind} ${n}`).join(", ");
  return [
    "[The Shadow Ledger: the Architect's Families]",
    ...ledger.families.map(({ lover, seeded, pregnancies }) => [
      `- ${lover.name}${lover.cheatingOn ? `, in the family of ${lover.cheatingOn}${lover.partnerRole ? ` (${lover.partnerRole})` : ""}` : ""}: ${lover.status}`,
      lover.standing ? `; the family stands: ${lover.standing}` : "",
      lover.reach?.length ? `; reaches ${lover.reach.join(", ")}` : "",
      seeded.length ? `; his children there: ${seeded.map((child) => `${child.name || "unnamed"}${child.age !== null ? ` (${child.age})` : ""}${child.path ? `, heading for ${child.path}` : ""}${child.secret ? `, suspicion ${child.suspicion}/100` : ""}`).join("; ")}` : "",
      pregnancies.length ? `; a child on the way${pregnancies[0].due ? `, due ${pregnancies[0].due}` : ""}` : "",
    ].join("")),
    `The network: ${ledger.families.length} famil${ledger.families.length === 1 ? "y" : "ies"}, ${ledger.children} child${ledger.children === 1 ? "" : "ren"}${reach ? `, reaching ${reach}` : ""}${ledger.monthly ? `, giving him ${ledger.monthly} a month` : ""}.`,
    skip
      ? "Carry the families on: their standing rises or falls with the period's events, and the children grow up in them. When one's standing changes, write a characterUpdates line: affair update | name: <her> | standing: <where the family stands now>."
      : "The Architect keeps this ledger. He notes when a child reaches an age that matters, when a family rises or falls, and where the next thread could be pulled: a voice in his head, never a decision. To file it: lover update | name: <her> | reach: <money, politics, police, media, business or crime> | standing: <where the family stands>; and a child's path, child update | name: <the child> | mother: <her> | path: <what the child is heading for>.",
  ].join("\n");
};
