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

import { withRecord, normalizeHousehold, foldName } from "./household.js";
import { relationshipUpdate } from "./relationshipUpdate.js";
import { ageNow, hasStopped } from "./ages.js";
import { diffGameDays, isGameDate } from "./gameDates.js";

const same = (a, b) => Boolean(foldName(a)) && foldName(a) === foldName(b);
const cents = (value) => Math.round(value * 100) / 100;
const DAYS_PER = { week: 7, month: 365 / 12, year: 365 };
const VOICE_LABEL = { warlord: "Warlord", architect: "Architect", paragon: "Paragon" };

// Whole years from `born` to `date`, or null.
// (`person`: the record it is on, where it says that they have stopped growing older: ages.js.)
export const ageAt = (born, date, person = null) => {
  if (hasStopped(person, date)) return ageNow(person, date);
  if (!isGameDate(born) || !isGameDate(date)) return null;
  const days = diffGameDays(born, date);
  return days < 0 ? null : Math.floor(days / 365.25);
};

// Every affair, as its card shows it: { lover, pregnancies, children, times, lastNight, monthly } (monthly: what she
// gives him a month, while it is ongoing).
// `all`: his girlfriends' and Brides' own lover records too, for whoever is on his web (webTold.js).
export const affairsOf = (household, { all = false } = {}) => {
  const h = normalizeHousehold(household);
  const his = (name) => h.brides.some((bride) => same(bride.name, name)) || h.girlfriends.some((girlfriend) => same(girlfriend.name, name));
  return h.lovers.filter((lover) => all || (!lover.bride && !his(lover.name))).map((lover) => {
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
  const age = ageAt(child.born, date, child);
  return [
    child.name || "a child not yet named",
    child.born ? `born ${child.born}${age !== null ? `, ${age === 0 ? "under a year old" : `age ${age}`}` : ""}` : "",
    child.raisedBy ? `raised by ${child.raisedBy}${child.secret ? " as his own" : ""}` : "",
    child.secret ? { you: "her partner knows", unsure: "her partner isn't sure" }[child.life?.thought] || `her partner's suspicion ${child.suspicion}/100` : "",
    child.path ? `heading for: ${child.path}` : "",
  ].filter(Boolean).join(", ");
};

// One affair in a line or two, for the Advisor and the time skip.
// `skip`: for a time skip, which never sees one of his identities tied to him, so what she pays into one is left out.
// What she gives him, a child on the way and the children there, each as a part of its own: here and for his web (webTold.js).
export const affairStateOf = (affair, date, { skip = false } = {}) => {
  if (!affair) return [];
  const { lover, pregnancies, children } = affair;
  return [
    lover.allowance && !(skip && lover.allowanceTo) ? `she gives him ${lover.allowance} a ${lover.allowanceEvery || "month"}${lover.allowanceTo ? ` into ${lover.allowanceTo}'s account` : ""} (paid by the game)` : "",
    pregnancies.length ? `PREGNANT by him${pregnancies[0].due ? `, due ${pregnancies[0].due}` : ""}${pregnancies[0].raisedBy ? `, to be raised by ${pregnancies[0].raisedBy} as his own` : ""}` : "",
    children.length ? `children by him: ${children.map((child) => childLine(child, date)).join(" | ")}` : "",
  ].filter(Boolean);
};
const affairText = ({ lover, pregnancies, children, times, lastNight }, date, skip = false) => [
  `- ${lover.name}: ${lover.status}${lover.voice ? ` (${VOICE_LABEL[lover.voice]})` : ""}`,
  lover.cheatingOn ? `; her ${{ engaged: "fiancé", married: "husband" }[lover.tie] || "partner"} ${lover.cheatingOn}${lover.partnerRole ? `, ${lover.partnerRole}` : ""}, who ${lover.partnerKnows === "knows" ? "knows" : lover.partnerKnows === "suspects" ? "suspects" : "knows nothing"}` : "",
  lover.deceiving ? `; he keeps it from ${lover.deceiving}` : "",
  lover.meets ? `; they meet ${lover.meets}` : "",
  lover.cover ? `; kept quiet by ${lover.cover}` : "",
  lover.firstNight ? `; since ${lover.firstNight}` : "",
  lastNight ? `; last together ${lastNight}${times ? ` (${times} times)` : ""}` : "",
  ...affairStateOf({ lover, pregnancies, children }, date, { skip }).map((part) => `; ${part}`),
].join("");

// The grammar for an affair's lines.
// i18n-ignore: the model's instructions, never shown.
export const AFFAIR_GRAMMAR = "An affair is her lover record: [HOUSEHOLD] lover update | name: <her> | status: ongoing, paused, ended or found out | why: <what changed it> | voice: warlord, architect or paragon (which side of him it answers to) | partner: <her partner's name> | partner role: <who he is> | tie: dating, engaged or married | partner knows: nothing, suspects or knows | deceiving: <which of his own women he keeps it from> | meets: <where they meet> | quiet: <how they keep it quiet> | gives: <an amount> | per: week, month or year | into: <one of his identities, or leave it out for his own Fortune> (the game pays it every time skip while it is ongoing; never pay it yourself). Write a line only when one of these changes: a status line dates the change on its record. A pregnancy or child by her is filed under her affair by the game.";

// What the Advisor and the time skip are told of his affairs: every one not ended, newest first, then how many ended.
// `onWeb`: the names on his web, who are told there and nowhere else (webTold.js).
export const affairsBlock = (household, { date = "", leader = "", most = 12, skip = false, onWeb = [] } = {}) => {
  const all = affairsOf(household).filter(({ lover }) => !onWeb.some((name) => same(name, lover.name)));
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
// Free prose is not a witness. Shared settlement supplies independently
// accepted decisions and evidence, scoped to the actual stop, alongside lines.
export const fileAffairSkipLines = (world, lines, {date="",campaignId,playerId,receipts=[],facts=[]}={}) => {
  const notes = [];
  for (const fact of facts) {
    if (fact?.kind === "encounter") continue;
    const update = relationshipUpdate(world,fact,{date,campaignId,playerId,receipts});
    if (!update.applied) continue;
    world = update.world;
    receipts = update.receipts;
    notes.push("Private relationship updated");
  }
  // Keep ordinary Shadow Ledger standing changes without passing arbitrary
  // instructions through the more permissive household report parser.
  const known = affairsOf(world?.household).map(({lover}) => lover);
  for (const raw of Array.isArray(lines) ? lines : []) {
    const [head,...parts] = String(raw).replace(/^\s*(?:[-*•]|\d+[.)])?\s*/,"").split("|");
    if (!/^(affair|lover)\s+update$/i.test(head.trim())) continue;
    const get = key => parts.filter(p => p.split(":")[0].trim().toLowerCase() === key)
      .map(p => p.slice(p.indexOf(":")+1).trim()).filter(Boolean);
    const names = get("name");
    const standing = get("standing");
    if (names.length !== 1 || standing.length !== 1) continue;
    const lover = known.find(p => same(p.name,names[0]));
    if (!lover || lover.standing === standing[0]) continue;
    world = {...world,household:withRecord(world.household,"lovers",{id:lover.id,standing:standing[0]})};
    notes.push(lover.name + " · family standing updated");
  }
  return {world,notes,receipts};
};

// i18n-ignore: the model's instructions, never shown.
export const SKIP_AFFAIR_RULE = "Carry forward actual decisions and who knows. No guessing at disclosure, jealousy, suspicion, encounters or changes of agreement. Only confirmed events may change those records.";

// --- The Shadow Ledger ---------------------------------------------------------------------------
//
// The Architect's affairs: the families his children are raised in, where each family stands, what it reaches (money,
// politics, police, media, business, crime), and the children seeded there with the path each is on. The Architect
// voice keeps it ("part of the Architect system of creating a shadow of women", HazePURPLEx, 2026-12-12).
// `onWeb`: the names on his web, left out where they are told already (webTold.js). `web`: the same names, for his own page: with a family or a
// child of his in one, they are in it whatever voice the affair has.
export const shadowLedgerOf = (household, { date = "", onWeb = [], web = [] } = {}) => {
  const affairs = affairsOf(household).filter(({ lover, children, pregnancies }) => (lover.voice === "architect" || ((lover.cheatingOn || children.length || pregnancies.length) && web.some((name) => same(name, lover.name)))) && !onWeb.some((name) => same(name, lover.name)));
  const families = affairs.map((affair) => ({
    ...affair,
    family: affair.lover.cheatingOn || "",
    seeded: affair.children.filter((child) => child.secret || child.raisedBy).map((child) => ({ ...child, age: ageAt(child.born, date, child) })),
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
export const shadowLedgerBlock = (household, { date = "", skip = false, onWeb = [] } = {}) => {
  const ledger = shadowLedgerOf(household, { date, onWeb });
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
