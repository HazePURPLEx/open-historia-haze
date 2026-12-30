/*! Open Historia — people in power, as he stands with them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Who matters in a country (index.js), put together with what the game knows of them now: whether he has met them, how they get on, what
// they owe him, whether they are his, and which of the things he could ask of them is open to him. Nothing is stored: once he has met
// somebody they are a card of his own like anybody else (circle.js, wants.js), and only there. Whoever leads the country is whoever its
// record says, whoever this file was written with (docs/integration/the-map/README.md, step 4). Pure.
import { normalizeCircle, worksForHim } from "../circle.js";
import { countryNow } from "../countryNow.js";
import { formatGameDateReadable } from "../gameDates.js";
import { leaderOf, samePerson } from "../leadersChanged.js";
import { seenColour } from "../partyColour.js";
import { getPoliticalProfile } from "../politicalActors.js";
import { partyLeader, seatsOf } from "../races.js";
import { membersOf } from "../theHouse.js";
import { HIS, womenOf } from "../theWeb.js";
import { openVotes, votesOf } from "../votes.js";
import { wantOf } from "../wants.js";
import { castOf, latelyOf } from "./index.js";
import { realLeader } from "./leaders.js";
import { NO_VOTES, OPEN } from "./people.js";

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => clean(value).toLowerCase();
const nameOf = (person) => clean(person?.name || (typeof person === "string" ? person : ""));
const GONE = new Set(["dead", "retired"]);

// --- His own people in office ---------------------------------------------------------------------------------------------------------------
// By their post, as high as those above are counted who hold the like of it: whoever leads the country, whoever heads its state or its government
// besides, a seat in its House or its Senate, how near the top she stands where nobody votes, a council's, a party's. (Women of his in both houses
// of Congress and one as Chancellor counted for nothing: B-186.) A door of hers that is open is no post.
const POST = Object.freeze({ leads: 5, government: 4, state: 2, seat: 2, senate: 3, party: 3, council: 1, top: 4, runs: 3, inside: 2 });
const about = (card) => Boolean(card) && !GONE.has(card.status);
// Everybody who is his: those who work for him, and the women of his web once they are his.
const namesOfHis = (world) => [...normalizeCircle(world?.circle).people.filter((card) => about(card) && worksForHim(card)).map((card) => card.name), ...womenOf(world).filter((her) => her.step >= HIS && about(her.card)).map((her) => her.name)];
// [{ name, weight }], each once and by the highest post they hold.
export const hisInOffice = (world, country, { date = "" } = {}) => {
  const names = namesOfHis(world), found = new Map();
  if (!names.length) return [];
  const put = (name, weight) => { const his = clean(name) && names.find((one) => samePerson(one, name)); if (his) found.set(his, Math.max(found.get(his) || 0, weight)); };
  const government = getPoliticalProfile(world, country)?.government || {};
  put(leaderOf(world, country).name, POST.leads);
  put(nameOf(government.headOfGovernment), POST.government);
  put(nameOf(government.headOfState), POST.state);
  for (const seat of seatsOf(world)) if (!seat.him && fold(countryNow(world, seat.country) || seat.country) === fold(country)) put(seat.who, POST[seat.kind === "parliament" ? "seat" : seat.kind] || 0);
  for (const one of membersOf(world, country, { date })) if (one.house || one.ring) put(one.her.name, one.ring ? POST[one.ring] : one.house === "Senate" ? POST.senate : POST.seat);
  return [...found].filter(([, weight]) => weight > 0).map(([name, weight]) => ({ name, weight }));
};

// Where a card of his stands with him, in a line; "" for one that says nothing yet.
const STANDS = { hostile: "Works against you", cold: "Doesn't like you", neutral: "Knows who you are", warm: "Likes you", close: "On your side" };
const standsText = (card, his, owes) => (his ? "Yours" : owes ? "Owes you" : STANDS[card.standing] || "Has met you");

// [{ id, name, real, role, party, colour, province, weight, wants, soFar, stuck, opening, stands, met, his, owes, asks: [{ say, needs, open }],
//    lately: [{ date, text }], leans: [{ vote, side }], card }], whoever counts for most first. `card`: the id of his own card of them.
export const peopleInPower = (world, country, { date = "", beats = [], player = "" } = {}) => {
  const profile = getPoliticalProfile(world, country), parties = list(profile?.parties), government = profile?.government || {}, leader = leaderOf(world, country);
  const cards = normalizeCircle(world?.circle).people, cardOf = (name) => cards.find((card) => samePerson(card.name, name)) || null;
  const votes = openVotes(world, { date, beats }), title = fold(leader.title) || "prime minister";
  const settled = votesOf(world, beats).filter((vote) => vote.country === country || vote.result), won = Object.fromEntries(settled.filter((vote) => vote.result).map((vote) => [vote.id, vote.result.side]));
  // (How somebody voted, once a vote is over: what the game itself has of them.)
  const votedOf = (one) => settled.filter((vote) => vote.result && one.leans?.[vote.id]).map((vote) => ({ date: vote.result.date, text: `Backed ${one.leans[vote.id]}, and ${vote.result.side === one.leans[vote.id] ? "won" : "lost"}` }));
  // (Whom the great votes put in, and whom they took over from: { on, name, from }. By the short name of the office.)
  const turns = settled.filter((vote) => vote.country === country && vote.result).flatMap((vote) => (vote.race?.takes ? [{ ...vote.race.takes, race: true }] : vote.takes ? [{ on: vote.takes.on, name: vote.result.side }] : [])), office = clean(leader.title).split(" of ")[0] || "Leader";
  const turned = (one) => {
    const next = turns.find((turn) => turn.race && turn.on > date && samePerson(turn.name, one.name));
    if (next) return { ...one, role: `${office} from ${formatGameDateReadable(next.on)}`, weight: 5 };
    return turns.some((turn) => turn.on <= date && (samePerson(turn.name, one.name) || samePerson(turn.from, one.name))) && !one.role.startsWith(`${office} until`) ? { ...one, role: `Was ${office}`, weight: 3 } : null;
  };
  // (Whom the record has at the head of the government and of the state, whoever has led the country in this game and doesn't now, and whoever leads a party.)
  const all = castOf(country, date, won), head = nameOf(government.headOfGovernment), state = nameOf(government.headOfState), first = all.find((one) => one.heads), headed = clean(government.headOfGovernment?.title) || first?.role || "";
  const left = list(world?.rostra?.left).filter((one) => one.country === country), was = (one, role) => ({ ...one, role: `Was ${role}`, weight: Math.min(3, one.weight) });
  const placed = (one) => {
    if (head && headed && samePerson(one.name, head)) return { ...one, role: headed, weight: 4 };
    if (state && samePerson(one.name, state)) return { ...one, role: clean(government.headOfState?.title) || "Head of state", weight: 2 };
    if (one.heads && head) return was(one, one.role);
    const once = left.find((each) => samePerson(each.name, one.name));
    if (once) { const job = (clean(once.title) || "Leader").split(" of ")[0]; return one.role.startsWith(`${job} until`) ? one : was(one, job); }
    const now = one.leadsParty && !one.heads ? partyLeader(world, country, one.party, date) : "";
    return now && !samePerson(now, one.name) ? was(one, one.role) : one;
  };
  const cast = all.map((one) => {
    // (Somebody else has the job now, or they have it: the record's word.)
    const leads = samePerson(one.name, leader.name), led = one.weight === 5 && fold(one.role) === title;
    return leads ? { ...one, role: leader.title || one.role, weight: 5 } : turned(one) ? turned(one) : led && leader.name ? { ...one, role: `Was ${one.role}`, weight: 3 } : placed(one);
  });
  const died = list(profile?.died);
  const has = (name) => cast.some((one) => samePerson(one.name, name));
  const ruling = parties.filter((party) => party.ruling || list(government.rulingPartyIds).includes(party.id));
  // Those the record names that nobody has written up: who leads it, who heads the state, and who has the government after one of these, with what the country itself is after.
  const written = [[leader.name, leader.title || "Leader", ruling[0]?.name || "", list(profile?.goals)[0], list(profile?.domesticPressures)[0]], [state, "Head of state", "", "", ""], ...(first ? [[head, headed, "", "", ""]] : [])]
    .filter(([name], at, all) => name && !has(name) && all.findIndex(([other]) => samePerson(other, name)) === at)
    .map(([name, role, party, wants, stuck]) => ({ id: `record:${fold(name).replace(/[^\p{L}\p{N}]+/gu, "-")}`, name, real: true, role, party, province: "", weight: role === "Head of state" ? 2 : name === leader.name ? 5 : 4, wants: clean(wants), stuck: clean(stuck), opening: "", doings: [], asks: fold(name) === fold(country) ? NO_VOTES.slice(0, 1) : parties.length > 1 && role !== "Head of state" ? OPEN : NO_VOTES, leans: {} }));
  // (He may lead it himself, or somebody of his own: what they do is in his game, and none of it is made up here.)
  const himself = (name) => Boolean(clean(player)) && samePerson(name, player);
  return [...written, ...cast].filter((one) => !died.some((name) => samePerson(name, one.name))).flatMap((one) => {
    const card = cardOf(one.name), { wants, soFar, owes } = card ? wantOf(card) : {};
    if (card && GONE.has(card.status)) return [];
    const his = Boolean(card) && worksForHim(card), party = parties.find((each) => [each.name, each.shortName].some((name) => fold(name) && fold(name) === fold(one.party)));
    return [{
      id: one.id, name: one.name, real: one.real, role: one.role, party: party?.name || one.party, colour: seenColour(party?.color), province: one.province, weight: one.weight,
      wants: wants || one.wants, soFar: soFar || "", stuck: wants && wants !== one.wants ? "" : one.stuck, opening: card ? "" : one.opening, stands: card ? standsText(card, his, owes) : "",
      met: Boolean(card), his, owes: owes || "", card: card?.id || "",
      asks: list(one.asks).map(({ say, needs }) => ({ say, needs, open: !needs || his || (needs === "owes" && Boolean(owes)) })),
      lately: written.includes(one) && (himself(one.name) || (card && !realLeader(world, one.name))) ? [] : latelyOf(one, date, 3, { voted: votedOf(one) }), leans: votes.filter((vote) => vote.country === country && one.leans?.[vote.id]).map((vote) => ({ vote: vote.name, side: one.leans[vote.id] })),
    }];
  }).sort((a, b) => b.weight - a.weight);
};
// Whether anybody of a country's could be his or owe him, told by names alone: (country) => yes or no. (Only somebody with a card can be either. Where
// those of his have a seat is looked up once, by where they are: asked of every country there is, it took half a second.)
export const mayHoldPeople = (world, { date = "" } = {}) => {
  const women = womenOf(world).filter((her) => her.step >= HIS && about(her.card)), names = [...new Set([...normalizeCircle(world?.circle).people.filter((card) => about(card) && (worksForHim(card) || wantOf(card).owes)), ...women].map((one) => one.name))];
  if (!names.length) return () => false;
  const called = (country) => countryNow(world, country) || country, lands = new Set([...women.map((her) => her.place.country || her.place.province.split("|")[0]), ...seatsOf(world).filter((seat) => !seat.him).map((seat) => seat.country)].filter(Boolean).map(called));
  const seated = new Set([...lands].filter((country) => hisInOffice(world, country, { date }).length > 0));
  return (country) => {
    if (seated.has(country)) return true;
    const government = getPoliticalProfile(world, country)?.government, there = [leaderOf(world, country).name, nameOf(government?.headOfState), nameOf(government?.headOfGovernment), ...castOf(country, date).map((one) => one.name)].filter(Boolean);
    return names.some((name) => there.some((one) => samePerson(name, one)));
  };
};
// How the ones who count lean on a vote: { "<side>": how much they weigh in all }. For who would win a fight inside a party or a cabinet.
export const leaningsOf = (people, vote) => people.reduce((all, one) => { const side = one.leans.find((lean) => lean.vote === vote)?.side; return side ? { ...all, [side]: (all[side] || 0) + one.weight } : all; }, {});
