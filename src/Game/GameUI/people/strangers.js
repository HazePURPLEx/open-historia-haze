/*! Open Historia — the people he hasn't met © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Haven't met" (docs/integration/one-look/plan.md): people the world has and he hasn't. "Nobody is made up to fill it, and the AI is not
// asked": they come from what is kept already: the people on his cards he has yet to meet, those his records name (who somebody is with, a
// director), whoever posts on Rostra, and the politicians of his country (inPower/known.js). What is said of each is only what
// he could know. And whoever he asked
// for himself (foundPeople.js). Nothing else is stored. Pure.
import { MARK_LABEL, markShown } from "../../../runtime/marks.js";
import { markOf } from "../../../runtime/sceneGate.js";
import { foundOf } from "../../../runtime/foundPeople.js";
import { normalizeCircle, plainName } from "../../../runtime/circle.js";
import { normalizeHousehold } from "../../../runtime/household.js";
import { peopleInPower } from "../../../runtime/inPower/known.js";
import { clip, ofYou } from "./text.js";
import { fold } from "./model.js";

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
// One man with and without his title: "Sir Julian Marchbank" on his own card is the "Julian Marchbank" his wife's card names.
const who = (name) => fold(plainName(name)) || fold(name);
// Whether what a record has where a name goes is written as one, a first name and a surname, and not "her husband" or "nobody yet": by its
// form alone. (A script with no capitals says nothing of it.)
const capital = (word) => word[0] !== word[0].toLowerCase() || word[0].toLowerCase() === word[0].toUpperCase();
export const isFullName = (value) => { const words = clean(value).split(" "); return words.length > 1 && words.length < 7 && capital(words[0]) && capital(words.at(-1)); };
const FOUND = "#4f9a93", PLAIN = "#7d8790", NEAR = "#4c8fbd", NEWS = "#c98f4a";
export const NEW_GROUPS = Object.freeze([["found", "Somebody new"], ["gift", "Your Talent Eye has noticed"], ["near", "Near you"], ["heard", "You've heard of"], ["news", "In the news"], ["power", "In power"]]);

// [{ key, name, job, age, group, colour, heard, said, country, card, office, knows: [{ name, how }], good }]. `card`: his own card of them, of one he
// has yet to meet. `heard`: what he has heard of them; `said`: what is written of a politician. `knows`: whoever he knows that leads to them, and how. `near`: the names of those who are near him (lifeOnMap.js).
export const strangersOf = (world, rows, { date = "", beats = [], player = "", near = new Set() } = {}) => {
  const h = normalizeHousehold(world?.household), people = normalizeCircle(world?.circle).people, home = clean(world?.person?.home);
  // (What isn't a person he could meet: himself and who he goes by, his children and those after them, his companies and what he built, a country.)
  const his = world?.character || {}, own = [...list(his.identities), ...list(his.businesses), ...list(his.builds), ...list(his.ais), ...list(world?.ventures?.ventures)].map((one) => one?.name);
  const taken = new Set([who(player), ...own.map(who), ...Object.keys(world?.politicalActors?.byPolity || {}).map(who), ...rows.filter((one) => one.place !== "new").map((one) => who(one.name)), ...[...h.children, ...(h.family || [])].map((child) => who(child.name))]), all = [];
  const put = (one) => {
    if (!clean(one.name) || taken.has(who(one.name))) return;
    taken.add(who(one.name));
    all.push({ job: "", mark: "", heard: "", said: "", country: "", card: null, office: null, knows: [], good: "", ...one, name: clean(one.name) });
  };
  // Whoever he knows that is with them: how he could get to them.
  const known = new Map();
  for (const one of people) { const with_ = who(clean(one.partner).split(",")[0]); if (with_) known.set(with_, [...(known.get(with_) || []), { name: one.name, how: clean(one.partner).split(",").slice(1).join(",").trim() }]); }
  const knows = (name) => known.get(who(name)) || [];

  for (const one of rows) if (one.place === "new") put({ key: `card:${one.card.id}`, name: one.name, job: one.job, mark: markShown(world, one.name, date), group: one.card.talent ? "gift" : near.has(fold(one.name)) ? "near" : "heard", colour: one.colour, heard: ofYou(clean(one.card.notes || one.card.where)), card: one.card, office: one.office, rating: one.rating, knows: knows(one.name), good: clean(one.card.talent) });
  // Whoever he asked his AI for, till he has met them (foundPeople.js); on his cards already, their way in is said on theirs.
  for (const one of foundOf(world)) if (!one.met) { const had = all.find((each) => fold(each.name) === fold(one.name)); if (had) had.meet = one.meet; else put({ key: `found:${one.id}`, id: one.id, name: one.name, job: one.job, mark: markOf({ circle: { people: [{ name: one.name, born: one.born }] } }, one.name, { date }), group: "found", colour: FOUND, heard: one.known, where: one.place, meet: one.meet, real: Boolean(one.real), knows: knows(one.name) }); }
  // (A partner is written "Hugh Alder, 62, her husband": his age is no tie, and "Celia Alder's her husband" is nobody's English.)
  const tieOf = (how) => how.map((part) => part.trim()).filter((part) => part && !/^\d+$/.test(part)).join(", ").replace(/^(?:her|his|their) /, "");
  // Those his own records name: who somebody of his is with, who her partner is, and who is on the board of a company.
  const named = (name, job, heard, by = []) => isFullName(name) && put({ key: `named:${fold(name)}`, name, job, group: "heard", colour: PLAIN, heard, knows: by });
  for (const one of people) if (one.status !== "dead") { const [name, ...how] = clean(one.partner).split(","); const tie = tieOf(how); if (name && how.length) named(name, "", tie ? `${one.name}'s ${tie}` : one.name, knows(name)); }
  for (const one of h.lovers) if (one.cheatingOn) named(one.cheatingOn, clean(one.partnerRole), "", [{ name: one.name, how: "" }]);
  for (const one of list(h.mirrors)) if (one.husband?.name && !one.husband.left) named(one.husband.name, clean(one.husband.about), "", [{ name: one.name, how: "" }]);
  for (const firm of list(world?.character?.businesses)) for (const one of list(firm.directors)) if (fold(one?.name) !== "him") named(one?.name, [clean(one?.role), firm.name].filter(Boolean).join(", "), "");
  // Whoever posts on Rostra, by their newest: a voice of the news, or anybody at all. (Only where the post says whose it is, somebody famous,
  // in office or nobody much, or is about their own life: any other voice can be a newspaper or a police force.)
  for (const post of [...list(world?.socialFeed)].reverse()) if (post?.kind !== "player" && (post?.reach || post?.kind === "everyday")) put({ key: `post:${fold(post.author)}`, name: post.author, job: clean(post.role), group: "news", colour: post.reach === "ordinary" ? NEAR : NEWS, heard: clip(post.text, 140), country: clean(post.country), knows: knows(post.author) });
  // The politicians of his own country, those who count for most first.
  if (home) for (const one of peopleInPower(world, home, { date, beats })) if (!one.met) put({ key: `power:${one.id}`, name: one.name, job: [one.role, one.party].filter(Boolean).join(", "), group: "power", colour: /^#[0-9a-f]{6}$/i.test(one.colour || "") ? one.colour : PLAIN, said: one.opening || one.lately[0]?.text || "", country: home, office: { country: home, id: one.id, role: one.role, party: one.party, province: one.province }, knows: knows(one.name) });
  return all;
};

// Whether what he typed in "Find somebody" is anywhere in what is shown of them: every word of it, in any order.
export const fits = (one, typed) => {
  const said = fold([one.name, one.job, one.heard, one.said, one.country, one.office?.province, MARK_LABEL[one.mark], one.where].filter(Boolean).join(" "));
  return fold(typed).split(" ").every((word) => said.includes(word));
};
