/*! Open Historia — the family tree, off the records © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Who is whose, for his family and for everybody else's as far as the game knows it: his children and those after them (household.js), whom each is or
// was with (records.js), and what stands on people's cards (`partner`, `parents`, and what they are to him: circle.js kinOf). Nothing is guessed, and
// nothing written about somebody is searched for it: what the game doesn't know isn't drawn. Nothing here is told to the AI. Pure.
import { ageNow, hasStopped, isAgeless } from "../ages.js";
import { doesOf, kinOf, knowsAge, normalizeCircle, parentsOf } from "../circle.js";
import { saidSex } from "../expectingRecords.js";
import { foldName, normalizeHousehold } from "../household.js";
import { OVER, PARTNERS, RELATIONS, doesNow, relativesIn } from "./relatives.js";
import { isTheirs, partnerSaid } from "./said.js";

export const YOU = "you";
const list = (value) => (Array.isArray(value) ? value : []);
const yearOf = (date) => String(date || "").replace(/-\d\d-\d\d$/, "");
const KIN = Object.freeze(Object.fromEntries(Object.entries({
  mother: "mother mum mummy mom mommy mam mama", father: "father dad daddy papa", parent: "parent", sibling: "sister brother sibling", child: "son daughter child",
}).flatMap(([kin, words]) => words.split(" ").map((word) => [word, kin]))));
const SEX = Object.freeze({ mother: "girl", mum: "girl", mummy: "girl", mom: "girl", mommy: "girl", mam: "girl", mama: "girl", sister: "girl", daughter: "girl", father: "boy", dad: "boy", daddy: "boy", papa: "boy", brother: "boy", son: "boy" });
// What a card's own words for who somebody is to him come to ("His younger sister, a nurse"), whole, as kinOf reads them: { kin, sex, adopted }.
const kinSaid = (card) => {
  if (kinOf(card) !== "blood") return null;
  for (const field of ["title", "relationship", "role"]) {
    const words = foldName(String(card[field] ?? "").split(/[;,.:()]/)[0]).split(" ");
    if (words[0] === "his" && words.length > 1) { const word = words.at(-1); return KIN[word] && !/^step/.test(words[1]) ? { kin: KIN[word], sex: SEX[word] || "", adopted: /^(?:adopted|foster)$/.test(words[1]) } : { kin: "other" }; }
  }
  return { kin: "other" };
};

// The whole of it: { people: Map(key → person), key(name), kids: Map(key → [key]), parents, unions }. A person is { key, name, born, died, dead, age,
// ageless, sex, does, card, own, adopted, coming }.
export const familyOf = (world, date, player = "") => {
  const h = normalizeHousehold(world?.household), cards = normalizeCircle(world?.circle).people, sheet = world?.character || {};
  const people = new Map(), keys = new Map(), parents = new Map(), kids = new Map(), unions = new Map();
  const cardBy = new Map(cards.map((card) => [foldName(card.name), card]));
  const add = (key, name, facts = {}, theirs = cardBy.get(foldName(name))) => {
    const fold = foldName(name), card = key === YOU ? null : theirs || null, was = people.get(key);
    if (!was && fold) keys.set(fold, [...list(keys.get(fold)), key]);
    const one = { key, name: name || "", card, born: "", died: "", dead: false, sex: "", job: "", ...was };
    for (const [field, value] of Object.entries(facts)) if (value && !one[field]) one[field] = value;
    people.set(key, one);
    return key;
  };
  // (A key is found by itself too, for two of one name.)
  const key = (name) => (people.has(name) ? name : list(keys.get(foldName(name)))[0] || "");
  // Which of those by one name is meant beside somebody born on that day: a parent is the nearest of those old enough, anybody else the nearest in age.
  const meant = (name, born, older) => {
    const all = list(keys.get(foldName(name))); if (all.length < 2 || !born) return all[0] || "";
    const apart = (one) => { const years = Number.parseInt(born, 10) - Number.parseInt(people.get(one).born, 10); return !Number.isFinite(years) ? 500 : older ? (years < 12 ? 1000 : years) : Math.abs(years); };
    return [...all].sort((a, b) => apart(a) - apart(b))[0];
  };
  const named = (name, facts, { born = "", older = false } = {}) => { const known = meant(name, born, older); return add(known || `n:${foldName(name)}`, known ? people.get(known).name : cardBy.get(foldName(name))?.name || name, facts); };
  const link = (child, parent) => {
    if (!child || !parent || child === parent || list(parents.get(child)).includes(parent) || list(parents.get(child)).length > 1 || isAfter(parent, child)) return;
    parents.set(child, [...list(parents.get(child)), parent]); kids.set(parent, [...list(kids.get(parent)), child]);
  };
  // (Nobody comes after themselves, whatever two cards say of each other.)
  const isAfter = (who, from, seen = new Set()) => who === from || list(kids.get(from)).some((next) => !seen.has(next) && seen.add(next) && isAfter(who, next, seen));
  const join = (a, b, facts) => {
    if (!a || !b || a === b) return;
    const has = list(unions.get(a)).find((one) => one.with === b);
    if (has) { if (has.how === "" && facts.how) for (const [one, other] of [[a, b], [b, a]]) Object.assign(unions.get(one).find((row) => row.with === other), facts); return; }
    for (const [one, other] of [[a, b], [b, a]]) unions.set(one, [...list(unions.get(one)), { with: other, how: "", since: "", until: "", ...facts }]);
  };

  add(YOU, player, { born: sheet.born, stopped: sheet.stopped, sex: world?.succession?.sex });
  const rowKey = (row) => `r:${row.id}`, rows = [...h.children, ...list(h.family)];
  for (const row of rows) { const card = cardBy.get(foldName(row.name)); add(rowKey(row), row.name, { born: row.born, died: row.died, sex: row.sex || row.life?.sex, job: row.job, stopped: row.stopped, adopted: row.adopted, record: row, his: h.children.includes(row), coming: date && row.born > date ? row.born : "" }, card && isTheirs(card, row.born) ? card : null); }
  // (Somebody with a card, and the very name of one of his family.)
  for (const row of rows) { const card = cardBy.get(foldName(row.name)); if (card && !people.has(`c:${card.id}`) && list(keys.get(foldName(card.name))).every((one) => people.get(one).card !== card)) add(`c:${card.id}`, card.name, { born: card.born, died: card.died }, card); }
  // (Somebody else who goes by his very name, by the day each was born.)
  for (const card of cards) if (sheet.born && card.born && foldName(card.name) === foldName(player) && yearOf(card.born) !== yearOf(sheet.born) && !people.has(`c:${card.id}`)) add(`c:${card.id}`, card.name, { born: card.born, died: card.died }, card);
  const cardKey = (card, facts = {}) => { const own = `c:${card.id}`; return people.has(own) ? add(own, card.name, facts, card) : named(card.name, { born: card.born, ...facts }); };
  for (const row of rows) {
    const me = rowKey(row);
    if (h.children.includes(row)) {
      const his = !row.father || foldName(row.father) === foldName(player);
      if (row.mother) link(me, named(row.mother, { sex: "girl" }, { born: row.born, older: true })); if (his) link(me, YOU); else link(me, named(row.father, { sex: "boy" }, { born: row.born, older: true }));
    } else for (const name of row.parents) link(me, named(name, {}, { born: row.born, older: true }));
    for (const one of list(row.together)) join(me, named(one.name, { born: one.born, died: one.died, sex: one.sex, job: one.job }, { born: one.born || row.born }), { how: one.until ? "apart" : "together", since: one.since || "", until: one.until || "" });
  }
  // What is on people's cards: what they are to him, whom they are with, and their parents.
  const mine = { mother: [], father: [], parent: [], sibling: [], child: [], other: [] };
  for (const card of cards) {
    const kin = kinSaid(card);
    if (kin) { const who = cardKey(card, { sex: kin.sex, adopted: kin.adopted }); mine[kin.kin].push(who); }
    const since = [...list(card.stages)].reverse(), began = list(card.stages).find((one) => ["girlfriend", "wife"].includes(one.stage))?.date || "";
    if (["wife", "girlfriend"].includes(card.stage)) join(YOU, cardKey(card), { how: "together", since: since.find((one) => one.stage === card.stage)?.date || "", wed: card.stage === "wife" });
    else if (card.stage === "ex") join(YOU, cardKey(card), { how: "apart", since: began, until: since.find((one) => one.stage === "ex")?.date || "" });
  }
  for (const [rowsOf, wed] of [[h.brides, true], [h.girlfriends, false]]) for (const row of rowsOf) join(YOU, named(row.name), { how: "together", since: row.since || "", wed });
  for (const name of [...mine.mother, ...mine.father, ...mine.parent]) link(YOU, name);
  if (mine.mother.length && mine.father.length) join(mine.mother[0], mine.father[0], { how: "" });
  for (const who of mine.child) if (!parents.has(who) && !people.get(who).record) link(who, YOU);
  for (const card of cards) {
    const who = key(`c:${card.id}`) || key(card.name) || (card.partner || card.parents ? named(card.name) : "");
    for (const name of parentsOf(card)) link(who, named(name, {}, { born: card.born, older: true }));
    // (Whom somebody is with now is their card's to say: whoever else a record has them with is in the past.)
    const partner = partnerSaid(world, card);
    if (partner) join(who, named(partner, {}, { born: card.born }), { how: "together" });
  }
  // The family a card names (relatives.js): their parents first, whom their brothers and sisters are then the children of too.
  for (const card of cards) {
    const rows = relativesIn(card).filter((row) => !row.born || !date || row.born <= date), who = rows.length ? named(card.name) : "";
    // (`kin`: somebody only named here, with no family of their own to choose from the list.)
    const add = (row) => { const isNew = !key(row.name), one = named(row.name, { born: row.born, died: row.died, sex: RELATIONS[row.is], job: doesNow(row, date) }, { born: row.born || card.born }); if (isNew && !people.get(one).card) people.get(one).kin = true; return one; };
    const [parentsOfTheirs, others] = [rows.filter((row) => row.is === "mother" || row.is === "father"), rows.filter((row) => row.is !== "mother" && row.is !== "father")];
    const over = parentsOfTheirs.map(add);
    for (const one of over) link(who, one);
    if (over.length > 1) join(over[0], over[1], { how: "together" });
    for (const row of others) {
      // (Whom they are with is the card's own to say; here is only what is known of that one.)
      if (PARTNERS.includes(row.is)) { if (key(row.name)) add(row); continue; }
      if (row.to) named(card.name, { sex: OVER[row.to] });
      const one = add(row), other = row.with ? named(row.with, {}, { born: row.born, older: true }) : "";
      if (row.is === "sister" || row.is === "brother") for (const parent of list(parents.get(who))) link(one, parent);
      else if (!row.is.startsWith("step")) { link(one, who); link(one, other); }
      else if (other) {
        link(one, other);
        // (A stepchild for as long as the two of them are together.)
        if (list(unions.get(who)).some((two) => two.with === other && two.how === "together")) { link(one, who); people.get(one).step = who; }
      }
    }
  }
  for (const who of mine.sibling) if (!parents.has(who)) for (const parent of list(parents.get(YOU))) link(who, parent);
  for (const row of h.lovers) if (row.cheatingOn) { const partner = partnerSaid(world, { name: row.name, partner: row.cheatingOn }); if (partner) join(named(row.name), named(partner), { how: "together" }); }
  // Two who have a child and nothing said of the two of them: no more than that.
  for (const [, [one, two]] of parents) if (two) join(one, two, { how: "" });
  // On the way.
  for (const row of h.pregnancies) { const baby = add(`due:${row.id}`, "", { coming: row.due || row.conceived || "soon" }); link(baby, named(row.mother, { sex: "girl" })); link(baby, YOU); join(YOU, named(row.mother), { how: "" }); }
  for (const row of rows) if (row.due) { const baby = add(`due:${row.id}`, "", { coming: row.due }), now = list(unions.get(rowKey(row))).findLast((one) => one.how === "together"); link(baby, rowKey(row)); if (now) link(baby, now.with); }

  for (const one of people.values()) {
    const { card } = one, facts = { ...card, born: one.born || card?.born || "", stopped: one.stopped || card?.stopped || "" };
    one.sex ||= { her: "girl", him: "boy" }[card?.drawn] || ""; one.born = facts.born; one.died ||= card?.died || ""; one.dead = Boolean(one.died) || card?.status === "dead";
    // (An age he hasn't learned of somebody he hardly knows isn't said here either.)
    one.known = !card || Boolean(one.record) || one.key === YOU || knowsAge(card);
    one.age = one.dead || one.coming || !one.known ? null : ageNow(facts, date);
    one.ageless = !one.dead && one.known && (isAgeless(card) || hasStopped(facts, date));
    one.does = one.dead || one.key === YOU ? "" : [doesOf(card), one.job && one.job[0].toUpperCase() + one.job.slice(1)].map((said) => String(said || "")).find((said) => said && !(card && kinOf({ title: said, role: said }))) || "";
    delete one.job;
  }
  const byBirth = (a, b) => (people.get(a).coming ? "~" : people.get(a).born || "}").localeCompare(people.get(b).coming ? "~" : people.get(b).born || "}");
  for (const rowsOf of kids.values()) rowsOf.sort(byBirth);
  return { people, key, kids, parents, unions, also: mine.other };
};

export const childrenIn = (tree, who) => list(tree.kids.get(who));
export const parentsIn = (tree, who) => list(tree.parents.get(who));
export const partnersIn = (tree, who) => list(tree.unions.get(who));
// How somebody is drawn under one of those over them.
export const childKind = (tree, kid, over = "") => { const one = tree.people.get(kid); return one.adopted ? "adopted" : over && one.step === over ? "step" : "child"; };
// Everybody who comes after somebody, once each.
export const afterThem = (tree, who, seen = new Set()) => { for (const next of childrenIn(tree, who)) if (!seen.has(next)) { seen.add(next); afterThem(tree, next, seen); } return seen; };
// Everybody of somebody's family: them, their parents, brothers and sisters, whoever comes after them, and whom each of those is or was with.
export const wholeFamily = (tree, who) => {
  const blood = new Set([who, ...afterThem(tree, who)]);
  for (const parent of parentsIn(tree, who)) { blood.add(parent); for (const one of childrenIn(tree, parent)) blood.add(one); }
  return new Set([...blood, ...[...blood].flatMap((one) => (parentsIn(tree, who).includes(one) ? [] : partnersIn(tree, one).map((two) => two.with)))]);
};
// The line from him down to somebody: [key, …], or null where they don't come after him.
export const lineTo = (tree, who, from = YOU) => {
  if (who === from) return [who];
  for (const parent of parentsIn(tree, who)) { const line = lineTo(tree, parent, from); if (line) return [...line, who]; }
  return null;
};
const GREAT = ["", "", "grand", "great-grand"];
// What somebody is to him, in a few words; "" where it isn't known.
export const isToYou = (tree, who) => {
  const one = tree.people.get(who), said = (girl, boy, either) => saidSex(one.sex, girl, boy, either);
  if (who === YOU) return "You";
  const line = lineTo(tree, who), far = line ? line.length - 1 : 0;
  if (far > 3) return `${far} generations after you`;
  if (far) return `Your ${one.adopted && far === 1 ? "adopted " : ""}${GREAT[far]}${one.coming ? "child" : said("daughter", "son", "child")}`;
  if (parentsIn(tree, YOU).includes(who)) return `Your ${said("mother", "father", "parent")}`;
  if (parentsIn(tree, YOU).some((parent) => childrenIn(tree, parent).includes(who))) return `Your ${said("sister", "brother", "sibling")}`;
  const mine = partnersIn(tree, YOU).find((two) => two.with === who);
  if (mine) return mine.how === "together" ? (mine.wed ? said("Your wife", "Your husband", "Your wife") : said("Your girlfriend", "Your boyfriend", "Your girlfriend")) : mine.how === "apart" ? "Your ex" : "Has a child with you";
  if (tree.also.includes(who)) return one.card?.title || "";
  const theirs = partnersIn(tree, who).find((two) => two.how !== "" && lineTo(tree, two.with));
  return theirs ? `${theirs.how === "apart" ? "Was with" : "With"} ${tree.people.get(theirs.with).name}` : "";
};
// Whose family there is anything to draw of, besides his: [{ key, name }], by name.
export const otherFamilies = (tree) => {
  const mine = wholeFamily(tree, YOU);
  return [...tree.people.values()].filter((one) => one.name && !one.kin && one.key !== YOU && (!mine.has(one.key) || parentsIn(tree, one.key).some((parent) => !mine.has(parent))) && (parentsIn(tree, one.key).length || childrenIn(tree, one.key).length || partnersIn(tree, one.key).some((two) => two.with !== YOU)))
    .map(({ key, name }) => ({ key, name })).sort((a, b) => a.name.localeCompare(b.name));
};
// Under a name: how old they are, or the years they lived.
export const yearsSaid = (one) => {
  if (one.dead) return one.born && one.died && one.known ? `${yearOf(one.born)} to ${yearOf(one.died)}` : one.died ? `Died ${yearOf(one.died)}` : "Passed away";
  return [one.age === null ? "" : String(one.age), one.ageless ? "Doesn't age" : ""].filter(Boolean).join(" · ");
};
