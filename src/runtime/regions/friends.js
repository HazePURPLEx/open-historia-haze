/*! Open Historia — a country's friends and enemies © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The Diplomatic map, moved in as one button (docs/integration/the-map/README.md). Where every country stands with one of them, from the
// strongest tie they have: a war, a treaty, a union, how the two get on (diplomaticStance.js), and where there is none, how much of a
// threat or a chance each is said to see in the other (the country's own record, politicalActors perceptions). Nobody is guessed at:
// a country with nothing on record is left out.
//
//   tiesOf(world, country)     Map(name → { lean, word, why }), `lean` from -100, at war, to 100
//   friendsOf(world, country)  { friends: [{ name, word, why }], enemies: […] }, whoever counts for most first
//
// Pure.
import { buildDiplomaticStanceMap, diplomaticKeyOf } from "../diplomaticStance.js";
import { toCountryName } from "../ownerNames.js";
import { getPoliticalProfile } from "../politicalActors.js";
import { armyOf, worthOf } from "../warForces.js";
import { NO_PROMISE } from "../wars.js";
import { provincesOf } from "./provinces.js";
import { clean, fold, list } from "./words.js";

// How good or bad each kind of tie is, and the word for it. EVERY FIGURE IS A FIRST GUESS.
const TIES = Object.freeze({
  war: [-100, "At war"], rival: [-85, "Rivals"], hostile: [-70, "Hostile"], ceasefire: [-60, "A ceasefire between them"], crackdown: [-50, "Hostile"], strained: [-45, "Strained"], cautious: [-20, "Wary"],
  neutral: [0, "Neither friend nor enemy"], nonAggression: [15, "Agreed not to fight"], peace: [15, "At peace, by treaty"], agreement: [20, "They have an agreement"], trade: [40, "Trade together"], cordial: [40, "On good terms"],
  access: [50, "Open to each other's armies"], friendly: [65, "Friends"], puppet: [80, "Does as it is told"], overlord: [60, "Answers to it"], guarantee: [80, "Sworn to protect"], alliance: [90, "Allies"],
});
const SEEN = 0.7;      // how much of a view of the other counts, beside a treaty
const FRIEND = 60, ENEMY = -25;
const seenWord = (lean) => (lean <= -45 ? "Seen as a threat" : lean <= ENEMY ? "Not trusted" : lean >= 35 ? "Seen as a friend" : "Neither friend nor enemy");
const kept = new WeakMap();
const namesIn = (world) => [...new Set(provincesOf(world).map((one) => one.country).filter(Boolean))];
const spaced = (name) => clean(name).replace(/[-_]/g, " ");
// The members of a union or an alliance, by any of its names: a view of one is a view of them.
const membersOf = (world, name) => {
  const wanted = fold(name), found = Object.entries(world?.institutions?.byId || {}).find(([id, one]) => [id, one?.name, one?.shortName, ...list(one?.aliases)].some((each) => fold(spaced(each)) === wanted));
  return found && clean(found[1].status) !== "dissolved" ? list(found[1].members).filter((member) => (member?.status || "member") === "member").map((member) => diplomaticKeyOf(member.polity)) : [];
};
// How one country is said to see others: Map(key → -100 to 100). What is said of itself or its own union is nobody else's.
const viewsOf = (world, country, keys) => {
  const views = new Map(), own = diplomaticKeyOf(country);
  for (const [name, view] of Object.entries(getPoliticalProfile(world, country)?.perceptions || {})) {
    const lean = Number(view?.opportunity) - Number(view?.threat), key = diplomaticKeyOf(toCountryName(spaced(name)));
    if (!Number.isFinite(lean)) continue;
    if (keys.has(key)) { views.set(key, lean); continue; }
    const members = membersOf(world, spaced(name));
    if (!members.includes(own)) for (const member of members) if (keys.has(member) && !views.has(member)) views.set(member, lean);
  }
  return views;
};
const whyText = (why) => (why?.kind === "agreement" ? clean(why.title) : why?.kind === "institution" ? clean(why.institution) : why?.war ? clean(why.war.title) : "");

export const tiesOf = (world, country) => {
  const memo = kept.get(world) || new Map();
  kept.set(world, memo);
  if (memo.has(country)) return memo.get(country);
  const names = namesIn(world), keys = new Map(names.map((name) => [diplomaticKeyOf(name), name])), mine = viewsOf(world, country, keys), own = diplomaticKeyOf(country);
  const stance = buildDiplomaticStanceMap({ focusCountry: country, playerCountry: country, wars: list(world?.wars), agreements: list(world?.agreements), relations: list(world?.relations), puppets: list(world?.puppets), institutions: Object.values(world?.institutions?.byId || {}) });
  // (An alliance on paper that promises nobody a fight is a friendship.)
  const paper = new Set([...NO_PROMISE].flatMap((id) => { const one = world?.institutions?.byId?.[id]; return one ? [clean(one.shortName || one.name)] : []; }));
  const ties = new Map();
  for (const [key, name] of keys) {
    if (key === own) continue;
    const { category, why } = stance?.byKey.get(key) || {}, tie = TIES[why?.kind === "institution" && paper.has(clean(why.institution)) ? "friendly" : category];
    // (What each sees in the other counts beside the weaker ties: two who trade may still not trust each other.)
    const views = [mine.get(key), viewsOf(world, name, new Map([[own, country]])).get(own)].filter(Number.isFinite), view = views.length ? (views.reduce((sum, n) => sum + n, 0) / views.length) * SEEN : null;
    if (!tie && view === null) continue;
    const firm = tie && (Math.abs(tie[0]) >= 60 || view === null), lean = Math.round(firm ? tie[0] : tie ? (tie[0] + view) / 2 : view);
    ties.set(name, { lean, word: firm ? tie[1] : tie && Math.sign(tie[0]) === Math.sign(lean) ? tie[1] : seenWord(lean), why: firm || tie ? whyText(why) : "" });
  }
  memo.set(country, ties);
  return ties;
};
export const friendsOf = (world, country, most = 5) => {
  const counts = (name) => { const army = armyOf(world, name); return army.people * 0.001 + army.size * worthOf(army.quality); };
  const rows = [...tiesOf(world, country)].map(([name, tie]) => ({ name, ...tie })), by = (wanted) => rows.filter(wanted).sort((a, b) => Math.abs(b.lean) - Math.abs(a.lean) || counts(b.name) - counts(a.name)).slice(0, most).map(({ name, word, why }) => ({ name, word, why }));
  return { friends: by((one) => one.lean >= FRIEND), enemies: by((one) => one.lean <= ENEMY) };
};
export const friendWord = (lean) => (lean <= -95 ? "At war" : lean <= -60 ? "Enemies" : lean <= ENEMY ? "Not trusted" : lean < 20 ? "Neither friend nor enemy" : lean < FRIEND ? "On good terms" : lean < 85 ? "Friends" : "Allies");
export const sameCountry = (a, b) => fold(a) === fold(b);
