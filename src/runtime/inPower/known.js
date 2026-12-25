/*! Open Historia — people in power, as he stands with them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Who matters in a country (index.js), put together with what the game knows of them now: whether he has met them, how they get on, what
// they owe him, whether they are his, and which of the things he could ask of them is open to him. Nothing is stored: once he has met
// somebody they are a card of his own like anybody else (circle.js, wants.js), and only there. Whoever leads the country is whoever its
// record says, whoever this file was written with (docs/integration/the-map/README.md, step 4). Pure.
import { normalizeCircle, worksForHim } from "../circle.js";
import { formatGameDateReadable } from "../gameDates.js";
import { leaderOf, samePerson } from "../leadersChanged.js";
import { seenColour } from "../partyColour.js";
import { getPoliticalProfile } from "../politicalActors.js";
import { openVotes, votesOf } from "../votes.js";
import { wantOf } from "../wants.js";
import { castOf, latelyOf } from "./index.js";

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => clean(value).toLowerCase();
const nameOf = (person) => clean(person?.name || (typeof person === "string" ? person : ""));
const GONE = new Set(["dead", "retired"]);
const MEET = [{ say: "Ask for a meeting", needs: "" }];

// Where a card of his stands with him, in a line; "" for one that says nothing yet.
const STANDS = { hostile: "Works against you", cold: "Doesn't like you", neutral: "Knows who you are", warm: "Likes you", close: "On your side" };
const standsText = (card, his, owes) => (his ? "Yours" : owes ? "Owes you" : STANDS[card.standing] || "Has met you");

// [{ id, name, real, role, party, colour, province, weight, wants, soFar, stuck, opening, stands, met, his, owes, asks: [{ say, needs, open }],
//    lately: [{ date, text }], leans: [{ vote, side }], card }], whoever counts for most first. `card`: the id of his own card of them.
export const peopleInPower = (world, country, { date = "", beats = [] } = {}) => {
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
  const cast = castOf(country, date, won).map((one) => {
    // (Somebody else has the job now, or they have it: the record's word.)
    const leads = samePerson(one.name, leader.name), led = one.weight === 5 && fold(one.role) === title;
    return leads ? { ...one, role: leader.title || one.role, weight: 5 } : turned(one) ? turned(one) : led && leader.name ? { ...one, role: `Was ${one.role}`, weight: 3 } : one;
  });
  const died = list(profile?.died);
  const has = (name) => cast.some((one) => samePerson(one.name, name));
  const ruling = parties.filter((party) => party.ruling || list(government.rulingPartyIds).includes(party.id));
  // Those the record names that nobody has written up: who leads it and who heads the state, with what the country itself is after.
  const written = [[leader.name, leader.title || "Leader", ruling[0]?.name || "", list(profile?.goals)[0], list(profile?.domesticPressures)[0]], [nameOf(government.headOfState), "Head of state", "", "", ""]]
    .filter(([name], at, all) => name && !has(name) && all.findIndex(([other]) => samePerson(other, name)) === at)
    .map(([name, role, party, wants, stuck]) => ({ id: `record:${fold(name).replace(/[^\p{L}\p{N}]+/gu, "-")}`, name, real: true, role, party, province: "", weight: role === "Head of state" ? 2 : 5, wants: clean(wants), stuck: clean(stuck), opening: "", doings: [], asks: MEET, leans: {} }));
  return [...written, ...cast].filter((one) => !died.some((name) => samePerson(name, one.name))).flatMap((one) => {
    const card = cardOf(one.name), { wants, soFar, owes } = card ? wantOf(card) : {};
    if (card && GONE.has(card.status)) return [];
    const his = Boolean(card) && worksForHim(card), party = parties.find((each) => [each.name, each.shortName].some((name) => fold(name) && fold(name) === fold(one.party)));
    return [{
      id: one.id, name: one.name, real: one.real, role: one.role, party: party?.name || one.party, colour: seenColour(party?.color), province: one.province, weight: one.weight,
      wants: wants || one.wants, soFar: soFar || "", stuck: wants && wants !== one.wants ? "" : one.stuck, opening: card ? "" : one.opening, stands: card ? standsText(card, his, owes) : "",
      met: Boolean(card), his, owes: owes || "", card: card?.id || "",
      asks: list(one.asks).map(({ say, needs }) => ({ say, needs, open: !needs || his || (needs === "owes" && Boolean(owes)) })),
      lately: latelyOf(one, date, 3, { voted: votedOf(one) }), leans: votes.filter((vote) => vote.country === country && one.leans?.[vote.id]).map((vote) => ({ vote: vote.name, side: one.leans[vote.id] })),
    }];
  }).sort((a, b) => b.weight - a.weight);
};
// Whether anybody of a country's could be his or owe him, told by names alone: (country) => yes or no. (Only somebody with a card can be either.)
export const mayHoldPeople = (world, { date = "" } = {}) => {
  const cards = normalizeCircle(world?.circle).people.filter((card) => !GONE.has(card.status) && (worksForHim(card) || wantOf(card).owes));
  if (!cards.length) return () => false;
  return (country) => { const names = [leaderOf(world, country).name, nameOf(getPoliticalProfile(world, country)?.government?.headOfState), ...castOf(country, date).map((one) => one.name)].filter(Boolean); return cards.some((card) => names.some((name) => samePerson(card.name, name))); };
};
// How the ones who count lean on a vote: { "<side>": how much they weigh in all }. For who would win a fight inside a party or a cabinet.
export const leaningsOf = (people, vote) => people.reduce((all, one) => { const side = one.leans.find((lean) => lean.vote === vote)?.side; return side ? { ...all, [side]: (all[side] || 0) + one.weight } : all; }, {});
