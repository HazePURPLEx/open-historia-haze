/*! Open Historia — the player's character sheet © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// In a game where the player is one person (a player, 2026-12-07: "allow his wealth to be tracked: his businesses,
// his clothes, his cars, his powers or health, his body type"), the game keeps what that person has and is
// (world.character): the businesses he owns, his possessions by category and where they are, his body as the player
// wrote it, his powers, and his health with the injuries he is carrying.
//
// The game does the sums, never a model: each time skip pays every business's income for the period, at his stake,
// into his Fortune stat (incomeFor), an item or business bought with a price takes it out, and one sold with a price
// puts it back. The Advisor is shown the whole sheet and changes it with [CHARACTER] lines (readCharacterLines); a time
// skip is shown what the world could know (secret items left out) and writes the same lines as characterUpdates. An
// injury heals when a skip passes its date. Pure, and runs in bare node.

import { lineBody, taggedLine } from "./recordLine.js";
import { addGameDays, diffGameDays, isGameDate, normalizeGameDate } from "./gameDates.js";
import { parseLooseDate } from "./household.js";

export const CHARACTER_MOST = Object.freeze({ businesses: 100, possessions: 600, powers: 60, injuries: 40, ledger: 300, body: 3000 });
export const DEFAULT_CATEGORIES = Object.freeze(["Wardrobe", "Vehicles", "Properties", "Weapons", "Gear", "Artifacts", "Documents", "Other"]);
export const BUSINESS_STATUSES = Object.freeze(["running", "growing", "struggling", "closed", "sold"]);
const PAYING = new Set(["running", "growing", "struggling"]);

const text = (value, most = 300) => String(value ?? "").replace(/\r/g, "").replace(/[ \t]+/g, " ").trim().slice(0, most).trim();
const oneLine = (value, most = 300) => text(value, most).replace(/\s*\n\s*/g, " ");
const fold = (value) => oneLine(value, 120).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const same = (a, b) => Boolean(fold(a)) && fold(a) === fold(b);
const list = (value) => (Array.isArray(value) ? value : []);
const dateOf = (value) => (isGameDate(oneLine(value, 20)) ? normalizeGameDate(oneLine(value, 20)) : "");
const yes = (value) => value === true || /^(y|yes|true|1|secret|wearing|on)$/i.test(oneLine(value, 10));
const cents = (value) => Math.round(value * 100) / 100;

// "$250,000", "1.2m", "3 bn", "€40k", "12,5" → a number; NaN when there is none.
export const parseAmount = (value) => {
  if (typeof value === "number") return value;
  const raw = oneLine(value, 60).toLowerCase().replace(/[$€£¥,\s]/g, "");
  const match = raw.match(/^(-?\d+(?:\.\d+)?)(k|thousand|m|mn|million|b|bn|billion|t|tn|trillion)?$/);
  if (!match) return Number.NaN;
  const scale = { k: 1e3, thousand: 1e3, m: 1e6, mn: 1e6, million: 1e6, b: 1e9, bn: 1e9, billion: 1e9, t: 1e12, tn: 1e12, trillion: 1e12 }[match[2]] || 1;
  return Number(match[1]) * scale;
};
const amount = (value) => {
  const parsed = parseAmount(value);
  return Number.isFinite(parsed) && parsed >= 0 ? cents(parsed) : 0;
};

const normalizeBusiness = (raw) => {
  const name = oneLine(raw?.name, 100);
  if (!name) return null;
  const status = BUSINESS_STATUSES.find((entry) => entry === oneLine(raw.status, 20).toLowerCase()) || "running";
  const stake = Math.max(0, Math.min(100, Number(parseAmount(String(raw.stake ?? "100").replace("%", ""))) || 0));
  return { id: oneLine(raw.id, 60), name, kind: oneLine(raw.kind, 160), stake: raw.stake === undefined || raw.stake === "" ? 100 : stake, value: amount(raw.value), income: amount(raw.income), status, notes: oneLine(raw.notes, 300), secret: yes(raw.secret),
    // Whether anyone has given its income (a line with an income field, the panel's form): a time skip is asked for
    // one only while nobody has, so one that truly earns nothing is not asked again every skip.
    incomeSet: yes(raw.incomeSet) || amount(raw.income) > 0 };
};
// The category an item belongs in. The Advisor and the time skip write a category in their own words ("Vehicle",
// "Jewellery", "Property", or none), and only the sheet's exact names used to count: every other item landed in the
// last category, Other, never on the tab it belonged to (HazePURPLEx, 2026-12-09: "items in the advisor chat are never
// registered to the correct screen"). Read in order: the name itself; one or many ("Weapon" for Weapons, "Property"
// for Properties); a word that means one of the sheet's own categories ("Jewellery", "Car", "Gun", "Deed"); then,
// with no category or one that says nothing, a word of the item's name ("Silk suit", "Rolex watch"); else the last.
const stem = (value) => fold(value).split(" ").map((word) => word.replace(/ies$/, "y").replace(/(ss|us)$/, "$1").replace(/([^s])s$/, "$1")).join(" ");
const CATEGORY_WORDS = Object.freeze({
  wardrobe: "clothing clothe clothes outfit attire apparel wear garment fashion jewellery jewelry jewel accessory watch ring necklace bracelet earring shoe boot suit dress coat jacket shirt gown robe tie cufflink hat crown cloak uniform lingerie rolex cartier omega patek tiffany gucci prada chanel armani",
  vehicles: "vehicle car transport aircraft plane jet helicopter yacht boat ship motorbike motorcycle bike limousine limo truck lamborghini ferrari bugatti rolls royce bentley porsche tesla",
  properties: "property real estate house home residence villa mansion apartment penthouse flat land building palace estate chateau island ranch tower",
  weapons: "weapon arm armament firearm gun pistol rifle blade sword knife dagger spear bow",
  gear: "equipment tool device tech technology gadget kit electronic phone laptop computer drone armour armor",
  artifacts: "artifact artefact relic treasure art artwork painting sculpture collectible antique",
  documents: "document paper deed passport record contract letter certificate title licence license",
});
const WORD_CATEGORY = new Map(Object.entries(CATEGORY_WORDS).flatMap(([category, words]) => words.split(" ").map((word) => [word, category])));
const categoryOf = (said, categories, name = "") => {
  const exact = categories.find((entry) => same(entry, said));
  if (exact) return exact;
  const one = stem(said);
  const many = one && categories.find((entry) => stem(entry) === one);
  if (many) return many;
  const meant = (words) => {
    for (const word of stem(words).split(" ")) {
      const category = WORD_CATEGORY.get(word);
      const found = category && categories.find((entry) => stem(entry) === stem(category));
      if (found) return found;
    }
    return "";
  };
  return meant(said) || meant(name) || categories.at(-1) || "Other";
};
const normalizePossession = (raw, categories) => {
  const name = oneLine(raw?.name, 100);
  if (!name) return null;
  const category = categoryOf(raw.category, categories, name);
  const quantity = Math.max(1, Math.min(1e6, Math.trunc(Number(raw.quantity)) || 1));
  return { id: oneLine(raw.id, 60), name, category, location: oneLine(raw.location, 120), value: amount(raw.value), quantity, wearing: yes(raw.wearing), notes: oneLine(raw.notes, 300), secret: yes(raw.secret) };
};
// A power keeps a record of its use: the last day he used it and the latest uses with what he did ("powers keep a
// record of use", HazePURPLEx, 2026-12-09), and the day a secret one became known. Its limits are the player's words
// ("once a day", "three times a week; leaves him drained"): a frequency in them is counted by the game (powerReadiness).
const POWER_USES_MOST = 30;
const normalizePowerUse = (raw) => {
  const date = dateOf(raw?.date);
  const note = oneLine(raw?.note, 200);
  return date || note ? { date, note } : null;
};
// What a power does, at most: a scenario's own (a voice's power moved out of the Bedroom's rules, "can you move dicks
// power into powers", HazePURPLEx, 2026-12-10) runs to some 1,200 characters; 500 cut it off.
export const POWER_DOES_MOST = 1500;
const normalizePower = (raw) => {
  const name = oneLine(raw?.name, 100);
  if (!name) return null;
  const uses = list(raw.uses).map(normalizePowerUse).filter(Boolean).slice(-POWER_USES_MOST);
  const lastUsed = dateOf(raw.lastUsed) || uses.map((use) => use.date).filter(Boolean).sort().at(-1) || "";
  return { id: oneLine(raw.id, 60), name, level: oneLine(raw.level, 40), does: oneLine(raw.does, POWER_DOES_MOST), limits: oneLine(raw.limits, 300), notes: oneLine(raw.notes, 300), secret: yes(raw.secret), lastUsed, uses, revealed: dateOf(raw.revealed) };
};
// How often a power may be used, from its limits: { count, days } or null. "once a day", "twice a night", "3 times a
// week", "two per month", "every 3 days", "once a year".
const WORD_COUNT = { once: 1, one: 1, twice: 2, two: 2, thrice: 3, three: 3, four: 4, five: 5 };
const PERIOD_DAYS = { day: 1, night: 1, week: 7, month: 30, year: 365 };
export const powerAllowance = (limits) => {
  const said = String(limits ?? "").toLowerCase();
  const every = said.match(/\bevery\s+(\d+|two|three|four|five)\s+(day|night|week|month)s?\b/);
  if (every) return { count: 1, days: (Number(every[1]) || WORD_COUNT[every[1]]) * PERIOD_DAYS[every[2]] };
  const match = said.match(/\b(once|twice|thrice|one|two|three|four|five|\d+)(?:\s*(?:times?|x|uses?))?\s+(?:a|an|per|each|every)\s+(day|night|week|month|year)\b/);
  if (!match) return null;
  const count = Number(match[1]) || WORD_COUNT[match[1]];
  return count > 0 ? { count, days: PERIOD_DAYS[match[2]] } : null;
};
// Whether he can use it on `date`: its uses in the window its limits set. { ready, used, count, days, from } or null
// where its limits set no frequency.
export const powerReadiness = (power, date) => {
  const allowance = powerAllowance(power?.limits);
  if (!allowance || !isGameDate(date)) return null;
  const inWindow = list(power?.uses).filter((use) => use.date && diffGameDays(use.date, date) >= 0 && diffGameDays(use.date, date) < allowance.days);
  const ready = inWindow.length < allowance.count;
  const oldest = inWindow.map((use) => use.date).sort()[0];
  return { ready, used: inWindow.length, ...allowance, from: !ready && oldest ? addDays(oldest, allowance.days) : "" };
};
const addDays = (date, days) => {
  try { return addGameDays(date, days); } catch { return ""; }
};
const readinessText = (power, date) => {
  const r = powerReadiness(power, date);
  if (!r) return "";
  const per = r.days === 1 ? "a day" : r.days === 7 ? "a week" : r.days === 30 ? "a month" : r.days === 365 ? "a year" : `every ${r.days} days`;
  return r.ready ? `ready (${r.used} of ${r.count} ${per} used)` : `NOT READY: used ${r.used} of ${r.count} ${per}${r.from ? `, ready again ${r.from}` : ""}`;
};
const normalizeInjury = (raw) => {
  const what = oneLine(raw?.what, 200);
  if (!what) return null;
  return { id: oneLine(raw.id, 60), what, since: dateOf(raw.since), heals: dateOf(raw.heals), notes: oneLine(raw.notes, 300) };
};
const normalizeLedgerLine = (raw) => {
  const said = oneLine(raw?.text, 200);
  if (!said) return null;
  const sum = Number(raw.amount);
  return { date: dateOf(raw.date), text: said, amount: Number.isFinite(sum) ? cents(sum) : 0 };
};

const withIds = (records, prefix) => {
  const taken = new Set();
  let index = 0;
  return records.map((record) => {
    if (record.id && !taken.has(record.id)) {
      taken.add(record.id);
      return record;
    }
    let id;
    do id = `${prefix}-${(index += 1)}`; while (taken.has(id));
    taken.add(id);
    return { ...record, id };
  });
};

export const normalizeCharacter = (raw) => {
  const source = raw && typeof raw === "object" ? raw : {};
  const given = list(source.settings?.categories).map((entry) => oneLine(entry, 40)).filter(Boolean);
  const categories = [...new Set(given.length ? given : DEFAULT_CATEGORIES)].slice(0, 20);
  return {
    businesses: withIds(list(source.businesses).map(normalizeBusiness).filter(Boolean).slice(0, CHARACTER_MOST.businesses), "biz"),
    possessions: withIds(list(source.possessions).map((entry) => normalizePossession(entry, categories)).filter(Boolean).slice(0, CHARACTER_MOST.possessions), "item"),
    body: text(source.body, CHARACTER_MOST.body),
    powers: withIds(list(source.powers).map(normalizePower).filter(Boolean).slice(0, CHARACTER_MOST.powers), "power"),
    health: {
      condition: oneLine(source.health?.condition, 300),
      injuries: withIds(list(source.health?.injuries).map(normalizeInjury).filter(Boolean).slice(0, CHARACTER_MOST.injuries), "injury"),
    },
    ledger: list(source.ledger).map(normalizeLedgerLine).filter(Boolean).slice(-CHARACTER_MOST.ledger),
    settings: {
      fortuneStat: source.settings?.fortuneStat === undefined ? "fortune" : oneLine(source.settings.fortuneStat, 60),
      categories,
    },
  };
};
export const emptyCharacter = () => normalizeCharacter({});
// Whether the dock shows the sheet: a game that keeps one, or whose player has a Fortune stat to keep it with.
export const showsCharacter = (world) => {
  if (keepsCharacter(world)) return true;
  const key = normalizeCharacter(world?.character).settings.fortuneStat;
  return Boolean(key) && Object.values(world?.countryStats || {}).some((stats) => stats?.customStats && key in stats.customStats);
};
export const keepsCharacter = (world) => {
  const c = normalizeCharacter(world?.character);
  return Boolean(c.businesses.length || c.possessions.length || c.body || c.powers.length || c.health.condition || c.health.injuries.length);
};

// --- Money ------------------------------------------------------------------------------------

// His yearly take from his businesses: each paying business's income at his stake.
// What he is worth, all told ("total wealth on the Wealth tab", HazePURPLEx, 2026-12-09): his Fortune, his share of
// every business still his (its value at his stake), and what his possessions are worth (each item's value times how
// many he has). { fortune, businesses, possessions, total }; fortune 0 where the game keeps none.
export const netWorthOf = (character, fortune = null) => {
  const c = normalizeCharacter(character);
  const businesses = cents(c.businesses.filter((b) => b.status !== "sold" && b.status !== "closed").reduce((sum, b) => sum + (b.value * b.stake) / 100, 0));
  const possessions = cents(c.possessions.reduce((sum, item) => sum + item.value * item.quantity, 0));
  const cash = Number.isFinite(Number(fortune)) && fortune !== null ? Number(fortune) : 0;
  return { fortune: cents(cash), businesses, possessions, total: cents(cash + businesses + possessions) };
};
export const yearlyIncome = (character) => cents(normalizeCharacter(character).businesses
  .filter((business) => PAYING.has(business.status))
  .reduce((sum, business) => sum + (business.income * business.stake) / 100, 0));
// What the businesses pay him from one date to another: { amount, days }.
export const incomeFor = (character, from, to) => {
  if (!isGameDate(from) || !isGameDate(to)) return { amount: 0, days: 0 };
  const days = Math.max(0, diffGameDays(from, to));
  return { amount: cents((yearlyIncome(character) * days) / 365), days };
};
// The world with `delta` added to the player's Fortune stat (where the scenario has it): { world, fortune }.
export const withFortune = (world, player, delta, fortuneStat = "fortune") => {
  const stats = world?.countryStats?.[player];
  if (!fortuneStat || !stats?.customStats || !(fortuneStat in stats.customStats) || !delta) return { world, fortune: stats?.customStats?.[fortuneStat] ?? null };
  const fortune = cents((Number(stats.customStats[fortuneStat]) || 0) + delta);
  return { world: { ...world, countryStats: { ...world.countryStats, [player]: { ...stats, customStats: { ...stats.customStats, [fortuneStat]: fortune } } } }, fortune };
};
export const fortuneOf = (world, player) => {
  const key = normalizeCharacter(world?.character).settings.fortuneStat;
  const value = world?.countryStats?.[player]?.customStats?.[key];
  return Number.isFinite(Number(value)) ? Number(value) : null;
};
const withLedger = (character, line) => ({ ...character, ledger: [...character.ledger, line].slice(-CHARACTER_MOST.ledger) });

// --- Changes ------------------------------------------------------------------------------------
//
//   [CHARACTER] item add | name: Black Charger | category: Vehicles | location: Rosehaven garage | value: 750000 | price: 750000
//   [CHARACTER] business update | name: Rose Media | income: 40m | status: growing
//   [CHARACTER] injury add | what: cracked rib | heals: 2016-02-10
//   [CHARACTER] health set | condition: tired but whole
//   [CHARACTER] power add | name: Heart Sight | does: reads what a person wants from him
//   [CHARACTER] body set | text: ...
//
// `price` on an add (a purchase) is paid from Fortune, on a remove (a sale) is paid into it. { character, delta, notes }

const KEY_ALIASES = { cost: "price", paid: "price", sold: "price", sale: "price", for: "price", what: "what", type: "kind", does: "does", heal: "heals", healsby: "heals", owned: "stake", share: "stake", qty: "quantity", worn: "wearing" };
const keyOf = (raw) => {
  const flat = String(raw || "").toLowerCase().replace(/[^a-z]/g, "");
  return KEY_ALIASES[flat] || flat;
};
const KINDS = new Set(["business", "item", "power", "injury", "health", "body"]);
const COLLECTION = { business: "businesses", item: "possessions", power: "powers" };
const NORMALIZE = { business: normalizeBusiness, power: normalizePower };

// A tagged line, however the Advisor set it off: quoted, bulleted, bold or in backticks.
const TAGGED = taggedLine("CHARACTER");
// The kinds as the Advisor also writes them: "items", "possession", "businesses".
const KIND_OF = { possession: "item", possessions: "item", items: "item", businesses: "business", powers: "power", injuries: "injury" };
// Giving an item away, using it up and losing it all take it off the sheet, one at a time unless a quantity says how
// many ("I don't just mean cards, I mean everything": HazePURPLEx, 2026-12-09). Read as a remove, the verb kept as `how`.
const VERB_OF = Object.fromEntries([
  ["give", "give gives gave given gift gifts gifted hand hands handed"],
  ["use", "use uses used consume consumes consumed spend spends spent eat eats ate drink drinks drank"],
  ["lose", "lose loses lost destroy destroys destroyed break breaks broke broken wreck wrecks wrecked"],
].flatMap(([verb, words]) => words.split(" ").map((word) => [word, verb])));
const REVEAL = ["reveal", "reveals", "revealed", "expose", "exposed", "known", "discovered"];
// Dressing him: "item wear | name: Silk suit" puts it on, "item unwear" (or take off) takes it off, so what he is
// seen in is what he has on ("items the Advisor wears", HazePURPLEx, 2026-12-09).
const WEAR = ["wear", "wears", "wore", "worn", "don", "dons", "puts on", "dress"];
const UNWEAR = ["unwear", "unwears", "doff", "doffs", "undress", "takeoff", "take off", "takes off", "took off"];
const OPS = ["add", "update", "remove", "set", ...Object.keys(VERB_OF), ...REVEAL, ...WEAR, ...UNWEAR];
const wordOf = (value) => String(value || "").toLowerCase().replace(/:$/, "");
export const readCharacterLines = (reply) => {
  const ops = [];
  const lines = String(reply ?? "").replace(/\r/g, "").split("\n");
  for (let at = 0; at < lines.length; at += 1) {
    const match = lines[at].match(TAGGED);
    if (!match) continue;
    const [head, ...parts] = lineBody(match[1]).split("|");
    // "body set: Tall and…" and "body set | Tall and…" are as good as "body set | text: Tall and…"; "add item" as good
    // as "item add".
    // "take off" and "put on", written as one word, so they read as the change they are.
    const words = head.trim().replace(/\b(take|takes|took|put|puts)\s+(off|on)\b/gi, (_, verb, way) => `${verb}${way}`).split(/\s+/).map((word) => ({ puton: "wear", putson: "wear", takeoff: "unwear", takesoff: "unwear", tookoff: "unwear" }[word.toLowerCase()] || word));
    const swapped = OPS.includes(wordOf(words[0])) && KINDS.has(KIND_OF[wordOf(words[1])] || wordOf(words[1]));
    const [kindWord, opWord] = swapped ? [wordOf(words[1]), wordOf(words[0])] : [wordOf(words[0]), wordOf(words[1])];
    const kind = KIND_OF[kindWord] || kindWord;
    if (!KINDS.has(kind)) continue;
    let op = OPS.includes(opWord) ? opWord : "";
    const verbOf = (word) => (VERB_OF[word] ? "remove" : word);
    // What follows the kind and the change on the head: "item add Rolex Daytona", "item add: Rolex Daytona".
    const headRest = words.slice(OPS.includes(opWord) ? 2 : 1).join(" ").replace(/^:\s*/, "").trim();
    const fields = {};
    const bare = [];
    for (const part of parts) {
      const colon = part.indexOf(":");
      if (colon < 0) {
        if (part.trim()) bare.push(part.trim());
        continue;
      }
      const key = keyOf(part.slice(0, colon));
      if (key) fields[key] = part.slice(colon + 1).trim();
    }
    // A name written without its "name:" ("item add | Rolex Daytona | category: Wardrobe") is still its name: the
    // item was dropped, and its line taken out of the reply, so it was never anywhere.
    // "item | add | Rolex": the change set off on its own.
    while (bare.length && OPS.includes(wordOf(bare[0]))) op = op || wordOf(bare.shift());
    op = op || "add";
    // A power is used, not used up: "power use | name: Heart Sight | note: read the envoy" is a use of it, kept on its
    // record, and "power reveal" a secret one become known.
    if (kind === "power" && VERB_OF[op] === "use") op = "use";
    else if (kind === "power" && REVEAL.includes(op)) op = "reveal";
    else if (kind === "item" && (WEAR.includes(op) || UNWEAR.includes(op))) {
      fields.wearing = WEAR.includes(op) ? "yes" : "no";
      op = "wear";
    }
    else {
      if (VERB_OF[op] && !fields.how) fields.how = VERB_OF[op];
      op = verbOf(op);
    }
    const nameKey = kind === "injury" ? "what" : "name";
    if (!["body", "health"].includes(kind) && !fields[nameKey] && !(kind === "injury" && fields.name)) {
      const named = headRest || bare[0] || "";
      if (named) fields[nameKey] = named;
    }
    if (kind === "body" || kind === "health") {
      // A description is free text: everything after the head, and the lines that follow it up to a blank line or
      // another tagged line, whatever it is written with.
      const key = kind === "body" ? "text" : "condition";
      if (!fields[key]) {
        const own = [headRest, ...parts].map((part) => part.trim()).filter(Boolean).join(" | ").replace(/^(text|condition)\s*:\s*/i, "");
        const more = [];
        for (let next = at + 1; next < lines.length && lines[next].trim() && !/^\s*\[[A-Z][A-Z ]*\]/.test(lines[next]); next += 1) more.push(lines[next].trim());
        fields[key] = [own, ...more].filter(Boolean).join("\n");
      }
    }
    ops.push({ kind, op, fields });
  }
  return ops;
};
export const withoutCharacterLines = (reply) => {
  const lines = String(reply ?? "").replace(/\r/g, "").split("\n");
  const kept = [];
  for (let at = 0; at < lines.length; at += 1) {
    const tagged = lines[at].match(TAGGED);
    if (!tagged) { kept.push(lines[at]); continue; }
    // A body or health line takes the untagged lines after it with it.
    if (/^(body|health)/i.test(tagged[1].trim())) while (at + 1 < lines.length && lines[at + 1].trim() && !/^\s*\[[A-Z][A-Z ]*\]/.test(lines[at + 1])) at += 1;
  }
  return kept.join("\n").replace(/\n{3,}/g, "\n\n").trim();
};

// `public`: the ops come from a time skip, which knows nothing secret and cannot change his body or powers.
export const applyCharacterOps = (character, ops, { date = "", public: fromWorld = false } = {}) => {
  let c = normalizeCharacter(character);
  let delta = 0;
  const notes = [];
  // What he gave, and to whom ("item give | name: Rolex | to: Mia"): the household keeps it on her record.
  const gifts = [];
  for (const { kind, op, fields } of list(ops)) {
    if (!KINDS.has(kind)) continue;
    // A time skip may tell of him using a power the world can see, never change one (or his body).
    if (fromWorld && (kind === "body" || (kind === "power" && op !== "use"))) continue;
    if (kind === "body") {
      const said = text(fields.text, CHARACTER_MOST.body);
      if (said && said !== c.body) { c = { ...c, body: said }; notes.push("body"); }
      continue;
    }
    if (kind === "health") {
      const condition = oneLine(fields.condition || fields.text, 300);
      if (condition && condition !== c.health.condition) { c = { ...c, health: { ...c.health, condition } }; notes.push(`health: ${condition}`); }
      continue;
    }
    if (kind === "injury") {
      const what = oneLine(fields.what || fields.name, 200);
      if (!what) continue;
      const match = (injury) => same(injury.what, what);
      if (op === "remove") {
        if (c.health.injuries.some(match)) { c = { ...c, health: { ...c.health, injuries: c.health.injuries.filter((injury) => !match(injury)) } }; notes.push(`${what} healed`); }
        continue;
      }
      const record = { what, since: parseLooseDate(fields.since, date) || date, heals: parseLooseDate(fields.heals, date), notes: oneLine(fields.notes, 300) };
      const at = c.health.injuries.findIndex(match);
      const injuries = at < 0 ? [...c.health.injuries, record] : c.health.injuries.map((injury, index) => (index === at ? { ...injury, ...Object.fromEntries(Object.entries(record).filter(([key, value]) => value && key !== "since")) } : injury));
      c = { ...c, health: { ...c.health, injuries } };
      notes.push(at < 0 ? `injured: ${what}` : `${what} updated`);
      continue;
    }
    const collection = COLLECTION[kind];
    const name = oneLine(fields.name, 100);
    if (!name) continue;
    const records = c[collection];
    // "Black card" for his "Black cards": the same thing, one or many.
    const found = records.find((record) => same(record.name, name)) || records.find((record) => stem(record.name) === stem(name));
    if (fromWorld && (found?.secret || (kind === "power" && !found))) continue;
    const price = amount(fields.price);
    if (op === "wear") {
      // Only what he owns: dressing him in what is not on his sheet is told, never made.
      if (!found) {
        notes.push(`${name}: not in his possessions, so not worn`);
        continue;
      }
      const wearing = yes(fields.wearing);
      if (found.wearing !== wearing) {
        c = { ...c, possessions: records.map((record) => (record === found ? { ...record, wearing } : record)) };
        notes.push(`${wearing ? "wearing" : "took off"} ${found.name}`);
      }
      continue;
    }
    if (kind === "power" && (op === "use" || op === "reveal")) {
      if (!found) {
        if (!fromWorld) notes.push(`${name}: not one of his powers, so nothing was recorded`);
        continue;
      }
      const on = parseLooseDate(fields.date, date) || date;
      const note = oneLine(fields.note || fields.notes || fields.what || fields.text, 200);
      if (op === "reveal") {
        if (!found.secret) continue;
        c = { ...c, powers: records.map((record) => (record === found ? { ...record, secret: false, revealed: on, ...(note ? { notes: oneLine([record.notes, `revealed: ${note}`].filter(Boolean).join("; "), 300) } : {}) } : record)) };
        notes.push(`${found.name} revealed`);
        continue;
      }
      // Used past what its limits allow: kept, and said, so the Advisor and the player see it.
      const readiness = powerReadiness(found, on);
      const over = readiness && !readiness.ready;
      const use = { date: on, note: oneLine([note, over ? "beyond its limit" : ""].filter(Boolean).join("; "), 200) };
      c = { ...c, powers: records.map((record) => (record === found ? { ...record, uses: [...record.uses, use].slice(-POWER_USES_MOST), lastUsed: [record.lastUsed, on].filter(Boolean).sort().at(-1) || on } : record)) };
      notes.push(`${found.name} used${over ? " beyond its limit" : ""}`);
      continue;
    }
    if (op === "remove") {
      // Given, used or sold what he does not have: told, so the player can add it or let it go.
      if (!found) {
        if (kind === "item") notes.push(`${name}: not in his possessions, so nothing was taken off`);
        continue;
      }
      // One at a time: an item given, used or sold comes off its stack one by one unless a quantity says how many, and
      // "quantity: all" takes the stack. (A remove with no quantity used to take the whole stack: ten black cards gone
      // for the one he gave.)
      const all = /^\s*(all|every|everything|the lot)\s*$/i.test(String(fields.quantity ?? ""));
      const quantity = all ? found.quantity : Math.max(1, Math.trunc(Number(fields.quantity)) || 1);
      const remaining = kind === "item" && !all && found.quantity > quantity ? found.quantity - quantity : 0;
      c = { ...c, [collection]: remaining ? records.map((record) => (record === found ? { ...record, quantity: remaining } : record)) : records.filter((record) => record !== found) };
      if (price) { delta += price; c = withLedger(c, { date, text: `Sold ${found.name}`, amount: price }); }
      const how = price ? "sold" : { give: "given", use: "used", lose: "lost" }[fields.how] || "gone";
      const to = fields.how === "give" && oneLine(fields.to || fields.with, 80);
      // The gift as the line named it where one was given ("a Black card", not his "Black cards").
      const handed = found.quantity - remaining || quantity;
      if (to && kind === "item" && !price) gifts.push({ item: handed === 1 && found.quantity > 1 ? name : found.name, to, quantity: handed, date });
      notes.push(`${kind === "item" && found.quantity > 1 ? `${found.quantity - remaining}× ` : ""}${found.name} ${how}${to ? ` to ${to}` : ""}`);
      continue;
    }
    const given = Object.fromEntries(Object.entries(fields).filter(([key, value]) => key !== "price" && key !== "name" && value !== ""));
    if (kind === "business" && given.income !== undefined) given.incomeSet = true;
    const make = (base) => (kind === "item" ? normalizePossession(base, c.settings.categories) : NORMALIZE[kind](base));
    if (found) {
      // A second one only when it is paid for: an Advisor restating what he has ("item add | name: X | wearing: yes")
      // was counted as buying another.
      const quantity = kind === "item" && op === "add" && !fields.quantity && price ? found.quantity + 1 : undefined;
      c = { ...c, [collection]: records.map((record) => (record === found ? make({ ...record, ...given, ...(quantity ? { quantity } : {}), ...(fields.newname ? { name: fields.newname } : {}) }) : record)) };
    } else {
      if (fromWorld && yes(given.secret)) continue;
      const made = make({ name, ...given });
      if (!made) continue;
      c = { ...c, [collection]: [...records, made] };
    }
    if (price && op === "add") { delta -= price; c = withLedger(c, { date, text: `Bought ${name}`, amount: -price }); }
    notes.push(found ? `${name} updated` : `${name} ${price ? "bought" : "added"}`);
  }
  return { character: normalizeCharacter(c), delta: cents(delta), notes, gifts };
};

// The world with a reply's (or a time skip's) [CHARACTER] changes applied, Fortune moved by what was paid:
// { world, changed, notes, reply (without the lines) }.
export const fileCharacterReply = (world, reply, { player = "", date = "", public: fromWorld = false } = {}) => {
  const ops = Array.isArray(reply) ? readCharacterLines(reply.map((row) => (String(row).startsWith("[CHARACTER]") ? row : `[CHARACTER] ${row}`)).join("\n")) : readCharacterLines(reply);
  const shown = Array.isArray(reply) ? "" : withoutCharacterLines(reply);
  if (!ops.length) return { world, changed: false, notes: [], gifts: [], reply: shown };
  const before = normalizeCharacter(world?.character);
  const done = applyCharacterOps(before, ops, { date, public: fromWorld });
  const changed = JSON.stringify(done.character) !== JSON.stringify(before) || done.delta !== 0;
  if (!changed) return { world, changed: false, notes: [], gifts: [], reply: shown };
  const moved = withFortune({ ...world, character: done.character }, player, done.delta, done.character.settings.fortuneStat);
  return { world: moved.world, changed: true, notes: done.notes, gifts: done.gifts, reply: shown };
};

// His black cards on the sheet, by the household's record of whom he gave one (runtime/household.js): a woman newly
// holding one takes one off the card item he keeps (a possession named as a card, the black one first), and one whose
// card he took back puts one back. `already` cards the same reply took off itself (an item give line) are not taken
// again. Nothing is made where he keeps no card item. { character, taken, note }.
const isCard = (item) => stem(item.name).split(" ").includes("card");
export const withCardsHandedOut = (character, handed, { already = 0 } = {}) => {
  const c = normalizeCharacter(character);
  const given = Math.trunc(Number(handed) || 0);
  // Handed out: less what the reply took off itself, never below none. Taken back: put back.
  const count = given > 0 ? Math.max(0, given - Math.max(0, Math.trunc(Number(already) || 0))) : given;
  const cards = c.possessions.filter(isCard);
  const item = cards.find((entry) => stem(entry.name).split(" ").includes("black")) || (cards.length === 1 ? cards[0] : null);
  if (!item || !count) return { character: c, taken: 0, note: "" };
  const left = item.quantity - count;
  const possessions = left > 0 ? c.possessions.map((entry) => (entry === item ? { ...entry, quantity: left } : entry)) : c.possessions.filter((entry) => entry !== item);
  return {
    character: normalizeCharacter({ ...c, possessions }),
    taken: count,
    note: count > 0 ? `${Math.min(count, item.quantity)}× ${item.name} handed out` : `${-count}× ${item.name} back`,
  };
};

// The cards a reply took off his sheet itself (an "item give | name: Black card" line), so that the same card handed
// over is not taken twice when the household's record of it is filed too.
export const cardsTakenIn = (reply) => readCharacterLines(reply)
  .filter((entry) => entry.kind === "item" && entry.op === "remove" && stem(entry.fields.name).split(" ").includes("card"))
  .reduce((sum, entry) => sum + (/^\s*all\s*$/i.test(String(entry.fields.quantity ?? "")) ? 1e6 : Math.max(1, Math.trunc(Number(entry.fields.quantity)) || 1)), 0);

// --- A time skip's period -------------------------------------------------------------------------

// The world after a period from `from` to `to`: the businesses' income paid into Fortune (a ledger line), and the
// injuries whose date has come healed. { world, income, healed }.
export const settleCharacterPeriod = (world, player, from, to) => {
  let c = normalizeCharacter(world?.character);
  const { amount: income, days } = incomeFor(c, from, to);
  const healed = c.health.injuries.filter((injury) => injury.heals && isGameDate(to) && diffGameDays(injury.heals, to) >= 0);
  if (!income && !healed.length) return { world, income: 0, healed: [] };
  if (healed.length) c = { ...c, health: { ...c.health, injuries: c.health.injuries.filter((injury) => !healed.includes(injury)) } };
  if (income) c = withLedger(c, { date: to, text: `Business income, ${days} days`, amount: income });
  const moved = withFortune({ ...world, character: normalizeCharacter(c) }, player, income, c.settings.fortuneStat);
  return { world: moved.world, income, healed: healed.map((injury) => injury.what) };
};

// --- As the readings are told it ------------------------------------------------------------------

const money = (value) => (value >= 1e9 ? `${cents(value / 1e9)}bn` : value >= 1e6 ? `${cents(value / 1e6)}m` : value >= 1e3 ? `${cents(value / 1e3)}k` : String(cents(value)));

// The sheet in a few lines. `secrets`: the Advisor's view, everything; otherwise what the world could know.
export const characterSheetText = (character, { secrets = false, fortune = null, date = "" } = {}) => {
  const c = normalizeCharacter(character);
  const shown = (record) => secrets || !record.secret;
  const mark = (record) => (secrets && record.secret ? " [secret]" : "");
  const businesses = c.businesses.filter(shown);
  const items = c.possessions.filter(shown);
  const powers = c.powers.filter(shown);
  const lines = [];
  if (fortune !== null) lines.push(`Fortune: ${money(fortune)}; business income ${money(yearlyIncome({ ...c, businesses }))} a year.`);
  if (secrets) {
    const worth = netWorthOf(c, fortune);
    if (worth.businesses || worth.possessions) lines.push(`Worth in all: ${money(worth.total)} (Fortune ${money(worth.fortune)}, businesses ${money(worth.businesses)}, possessions ${money(worth.possessions)}).`);
  }
  if (businesses.length) lines.push(`Businesses: ${businesses.map((b) => `${b.name}${b.kind ? ` (${b.kind})` : ""}, ${b.stake}% owned, worth ${money(b.value)}, income ${money(b.income)}/yr, ${b.status}${mark(b)}`).join("; ")}`);
  for (const category of c.settings.categories) {
    const here = items.filter((item) => item.category === category);
    if (here.length) lines.push(`${category}: ${here.map((item) => `${item.quantity > 1 ? `${item.quantity}× ` : ""}${item.name}${item.wearing ? " (wearing)" : ""}${item.location ? ` @ ${item.location}` : ""}${mark(item)}`).join("; ")}`);
  }
  if (secrets && c.body) lines.push(`Body: ${c.body.replace(/\s*\n\s*/g, " ")}`);
  if (powers.length) lines.push(`Powers: ${powers.map((p) => `${p.name}${p.level ? ` (${p.level})` : ""}${p.does ? `: ${p.does}` : ""}${p.limits ? `; limits: ${p.limits}` : ""}${p.lastUsed ? `; last used ${p.lastUsed}` : ""}${readinessText(p, date) ? `; ${readinessText(p, date)}` : ""}${mark(p)}`).join(" | ")}`);
  if (c.health.condition || c.health.injuries.length) lines.push(`Health: ${c.health.condition || "well"}${c.health.injuries.length ? `; injuries: ${c.health.injuries.map((i) => `${i.what}${i.heals ? ` (heals ${i.heals})` : ""}`).join(", ")}` : ""}`);
  return lines.join("\n");
};

const GRAMMAR = [
  "To change it, add one line per change at the end of the reply, each on its own line (the game files them, takes them out of what is shown, and does all the money sums itself):",
  "[CHARACTER] <business|item|power|injury|health|body> <add|update|remove|give|use|lose|reveal|set> | field: value | field: value",
  "Fields: business (name, kind, stake as a percent, value, income a year, status: running, growing, struggling, closed or sold, notes, secret: yes); item (name, category, location, value, quantity, wearing: yes or no, notes, secret: yes); power (name, level, does, limits, notes, secret: yes); injury (what, since, heals: the date it will have healed); health set (condition); body set (text, only when the story changes his body for good).",
  "Whenever he uses one of his powers in the story, write power use | name: <it> | note: <what he did with it, a few words>: the game keeps its record and counts it against its limits. A power marked NOT READY has been used as often as its limits allow: he cannot use it again until the date given, so the story has it fail or wait. When the world learns of a secret power, write power reveal | name: <it> | note: <how it came out>.",
  "When the story dresses him in something he owns, write item wear | name: <it>; when he takes it off, item unwear | name: <it>. What he is wearing is what the people he meets see him in. Dress him only in what is on this sheet.",
  "Whenever he gives something away, uses it up or loses it (a card handed over, a gift, a bottle opened, a car wrecked), write it: item give | name: <it> | to: <who>, item use | name: <it>, or item lose | name: <it>. Each takes one off its stack; add quantity: <how many> for more, or quantity: all for the lot. Nothing leaves his sheet unless you write it.",
  "A purchase is an add with price: <what he paid>, a sale a remove with price: <what he got>: the game moves his Fortune by exactly that. Never change his Fortune any other way: the game pays each business's income into it every time skip. A business's income a year is a field like any other: set it when he starts or buys one, and change it when its fortunes change. Dates as YYYY-MM-DD; amounts as plain numbers (2500000) or with k, m or bn.",
].join("\n");

export const advisorCharacterBlock = (character, { fortune = null, player = "", date = "" } = {}) => {
  const sheet = characterSheetText(character, { secrets: true, fortune, date });
  return [
    `[${player || "The player"}'s Character Sheet, Kept by the Game]`,
    sheet || "Nothing recorded yet.",
    "This is what he owns, is and can do, as it stands: describe him, dress him and spend his money by it, and never invent a possession or a business he does not have. The powers, gifts and body the scenario's rules give him stand too, whether or not they are listed here; a power the rules give him that is missing from the sheet may be added with a power line when he asks. Items marked [secret] are known to him and to you alone.",
    GRAMMAR,
  ].join("\n\n");
};

// What anyone he talks to is shown of him (AI/main.jsx's diplomacy prompt): his body, his powers, his health and
// what he is wearing, so a scenario can keep these on the sheet instead of in its rules. Read-only: the sheet is
// changed through the Advisor and the time skip. Secret powers are there for the narration, not for the speaker.
// Told to the people the player talks to (one-to-one and group chats), so it holds nothing they must not know: a power
// kept secret is left out altogether, as a secret possession is ("fix 2 please", HazePURPLEx, 2026-12-07: the review
// found secret powers sent to the models playing other leaders, marked [secret] and trusted not to let slip what they
// had read). The Advisor alone is told them (advisorCharacterBlock). One he uses in a scene is shown by the scene.
export const presenceCharacterBlock = (character, { player = "" } = {}) => {
  const c = normalizeCharacter(character);
  const who = player || "The Player's Leader";
  const lines = [];
  if (c.body) lines.push(`Body:\n${c.body.trim()}`);
  const powers = c.powers.filter((power) => !power.secret);
  if (powers.length) lines.push(`Powers:\n${powers.map((p) => `- ${p.name}${p.level ? ` (${p.level})` : ""}${p.does ? `: ${p.does}` : ""}${p.limits ? `; limits: ${p.limits}` : ""}${p.notes ? ` (${p.notes})` : ""}`).join("\n")}`);
  const worn = c.possessions.filter((item) => item.wearing && !item.secret);
  if (worn.length) lines.push(`Wearing: ${worn.map((item) => item.name).join(", ")}`);
  if (c.health.condition || c.health.injuries.length) lines.push(`Health: ${c.health.condition || "well"}${c.health.injuries.length ? `; injuries: ${c.health.injuries.map((i) => i.what).join(", ")}` : ""}`);
  if (!lines.length) return "";
  return [
    `[${who} in Person, as the Game Keeps Him]`,
    "His body, powers and health as they stand: they work exactly as written here, in every scene.",
    ...lines,
  ].join("\n");
};

// The time skip's view (secret items left out) and the rule for its characterUpdates.
export const CHARACTER_UPDATES_FIELD = "characterUpdates";
export const skipCharacterBlock = (character, { fortune = null, player = "", date = "" } = {}) => {
  const sheet = characterSheetText(character, { secrets: false, fortune, date });
  if (!sheet) return "";
  // Fork: a business with no income set earns nothing, ever: the purchase records its price and worth, and nothing
  // else gave it a yearly figure (a player's agency bought for 60m earned 0 skip after skip, 2026-12-09). This skip is
  // told which, by the records' own numbers, and sets one for each.
  const unpaid = normalizeCharacter(character).businesses
    .filter((business) => !business.secret && business.income <= 0 && !business.incomeSet && !["closed", "sold"].includes(business.status));
  const owed = unpaid.length
    ? `\nNo income set yet: ${unpaid.map((business) => business.name).join("; ")}. Write a characterUpdates line for each giving its income a year (business update | name: <it> | income: <a year>), realistic for its kind, its worth and how it has done so far; a business just started or struggling may earn little, and one that truly earns nothing yet takes income: 0 with a note why.`
    : "";
  return `[${player}'s Holdings and Health]\nWhat ${player} owns and how he is, as the game keeps it. His businesses earn on their own (the game pays their income); events that touch them change their value, income or status.\n${sheet}${owed}`;
};
export const characterUpdatesRule = (player = "the player") => [
  "[How His Holdings Are Recorded]",
  `When an event of this period has ${player} himself buy, sell, receive, give away, use up, lose or wreck something, gain or lose a business, see a business boom or fail, or be hurt or heal, write a characterUpdates line for it, one line a change:`,
  "<business|item|injury|health> <add|update|remove|give|use|lose|set> | field: value | field: value",
  "- A power of his (only those listed above) that an event of this period has him use: power use | name: <it> | date: <the day> | note: <what he did>. One marked NOT READY cannot be used before the date given.",
  "- What he is seen wearing, of what he owns: item wear | name: <it>, and item unwear | name: <it> when he takes it off.",
  "- An item he gives away, uses up or loses: item give | name: <it> | to: <who>, item use | name: <it>, or item lose | name: <it>. One comes off its stack each time; quantity: <how many> for more.",
  "- business: name, kind, stake (a percent), value, income (a year), status (running, growing, struggling, closed or sold). item: name, category, location, value, quantity. injury: what, heals (the date it will have healed). health set: condition. A purchase is an add with price: what he paid, a sale a remove with price: what he got; the game moves his Fortune by exactly that and pays each business's income into it itself, so never move his Fortune any other way. A business's income (a year) is yours to set and change as its story goes. Empty if none.",
].join("\n");

// --- The panel's own edits -------------------------------------------------------------------------

export const CHARACTER_COLLECTIONS = Object.freeze(["businesses", "possessions", "powers", "injuries"]);
export const withCharacterRecord = (character, collection, record) => {
  const c = normalizeCharacter(character);
  if (!CHARACTER_COLLECTIONS.includes(collection) || !record) return c;
  const current = collection === "injuries" ? c.health.injuries : c[collection];
  const at = record.id ? current.findIndex((entry) => entry.id === record.id) : -1;
  const next = at < 0 ? [...current, { ...record, id: record.id || "" }] : current.map((entry, index) => (index === at ? { ...entry, ...record } : entry));
  return normalizeCharacter(collection === "injuries" ? { ...c, health: { ...c.health, injuries: next } } : { ...c, [collection]: next });
};
export const withoutCharacterRecord = (character, collection, id) => {
  const c = normalizeCharacter(character);
  if (collection === "injuries") return normalizeCharacter({ ...c, health: { ...c.health, injuries: c.health.injuries.filter((entry) => entry.id !== id) } });
  if (!CHARACTER_COLLECTIONS.includes(collection)) return c;
  return normalizeCharacter({ ...c, [collection]: c[collection].filter((entry) => entry.id !== id) });
};
export const withCharacterFields = (character, fields) => normalizeCharacter({ ...normalizeCharacter(character), ...fields });
