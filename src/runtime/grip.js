/*! Open Historia — his grip on a country © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// How much of a say he has in a country, 0 to 100, added up from what is already on his records (docs/integration/politics-rework/
// plan.md, "Your grip"; HazePURPLEx said yes on 2026-12-22). The AI never sets it, nothing is stored, and it never drains by itself.
// It says where he stands and is never a lock: an Action of his does what it says whatever stands here.
//
//   gripOf(world, country, { date, beats, player })
//     { country, value, step, title, says, next, famous, foothold, rows: [{ key, name, got, most, why: [text], above: [text] }], office, seat, leads }
//     (`above`: what of it is his from space or his land, for him to read and never told to the AI)
// Pure.
import { jobsFrom } from "./countryParts.js";
import { normalizeCharacter } from "./character.js";
import { hisInOffice, mayHoldPeople, peopleInPower } from "./inPower/known.js";
import { frontedFor, hisOffices, samePerson } from "./leadersChanged.js";
import { personStatValue } from "./person.js";
import { hisSeats } from "./races.js";
import { placeNamed } from "./regions/provinces.js";
import { neededFor, worksBetter } from "./stateContracts.js";
import { spaceNeeds } from "./space/age/programmes.js";
import { techNeeds } from "./techAtWork.js";
import { countriesFromSpace, fleetsOver, helpCarried, needsFromSpace } from "./space/age/aloft.js";
import { heldByHim, helpGiven, liveWars, sideIn, takenByHim } from "./wars.js";
import { industryHold, lovedIn } from "./industry.js";
import { staffIn } from "./ventureAbroad.js";
import { doorSays } from "./doorsSay.js";
import { ruleNumber } from "./rules/numbers.js";
import { hisCountries, sayFrom, sayMost } from "./religions/says.js";
import { religionsOf } from "./religions/kept.js";
import { housedCountries, housedIn, housedWorth } from "./links/land.js";
import { lookedUp } from "./worldLookups.js";

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const same = (a, b) => clean(a).toLowerCase() === clean(b).toLowerCase();
const bounded = (value, most) => Math.max(0, Math.min(most, value));

// The climb: each step a new kind of life.
export const STEPS = Object.freeze([
  { at: 0, title: "Nobody yet", says: "Nobody there has heard of you." },
  { at: 20, title: "Known locally", says: "Your councillor knows your name. Ministers don't, yet." },
  { at: 40, title: "Insider", says: "Ministers take your calls. You can get a law quietly dropped." },
  { at: 60, title: "Law changer", says: "The government puts your law forward." },
  { at: 80, title: "Kingmaker", says: "You choose who leads." },
  { at: 100, title: "In charge", says: "It's yours, whoever's name is on the door." },
]);
export const GRIP_MOST = Object.freeze({ known: 15, business: 35, people: 30, hold: 20 });
const AWAY = 0.5; // how much of his fame carries abroad
const SEAT = Object.freeze({ 1: 4, 2: 6, 3: 9, 4: 13, 5: 20 }); // what one of his in power is worth, by how high they sit
const GROUND = 20; // what his own army holds there, all of it
const OWED = 3, TURF = Object.freeze({ held: 2, contested: 1 }), TURF_MOST = 6, GIFT = 2, GIFT_MOST = 8, OFFICE = 15, SEATS = Object.freeze({ council: 3, parliament: 8, party: 12 });
// Help sent to a country at war, in thousands of soldiers, and how well he is known there for it.
const HELPED = [[20, 12], [5, 8], [1, 5], [0, 3]];
const FAMOUS = 50; // of 100: another name of his that people know
const FACE = 6; // known by this much of it, he is a face people know, whoever listens to him
const MOVEMENT = Object.freeze({ seeded: 0, rising: 3, mainstream: 6, party: 10, "in government": 15 });

const staffOf = (world, country) => staffIn(world?.ventures, country, world?.person?.home);
// (Turf keeps its place in words: a place the map knows says whose it is, and one it doesn't is at home.)
const turfIn = (character, country, home) => character.turf.filter((one) => { const at = placeNamed(one.where); return same(at ? at.id.split("|")[0] : home, country); });

// A fleet of his that guards a country at war: they need it there.
const GUARDED = 6;
const guarding = (world, country, date) => (liveWars(world).some((war) => sideIn(war, country) >= 0) && fleetsOver(world, country, date || world?.hisSpace?.on || "").some((one) => one.do === "guard") ? [{ what: "Your fleet guards it", worth: GUARDED }] : []);

const characterOf = (world) => lookedUp(world, "hisCharacter", () => normalizeCharacter(world?.character));
export const gripOf = (world, country, { date = "", beats = [], player = "", people = null } = {}) => {
  const home = clean(world?.person?.home), here = same(home, country), character = characterOf(world), crowd = people || peopleInPower(world, country, { date, beats });
  const office = hisOffices(world, player).find((one) => same(one.country, country)) || null;
  // --- Known there, under his own name or one that everybody has found out is him. Another he goes by is somebody else to them all, however
  // well known ("each is a man of its own": character.js), and only he is told so.
  const isKnown = (one) => one.status === "burned", behind = character.identities.filter((one) => !isKnown(one) && one.fame >= FAMOUS);
  const fame = Math.max(Number(personStatValue(world, "Public profile")) || 0, ...character.identities.filter(isKnown).map((one) => one.fame)), known = bounded((fame / 100) * GRIP_MOST.known * (here || doorSays("knownAbroad", world) ? 1 : AWAY), GRIP_MOST.known);
  const gifts = character.gifts.filter((gift) => list(gift.adoptedBy).some((name) => same(name, country))), moves = character.movements.flatMap((move) => list(move.countries).filter((at) => same(at.name, country)).map((at) => ({ name: move.name, worth: MOVEMENT[at.strength] || 0 })));
  const given = bounded(gifts.length * GIFT, GIFT_MOST), sent = helpGiven(world, country, player || clean(world?.person?.name)), carried = helpCarried(world, country), stood = sent > 0 || carried > 0 ? HELPED.find(([from]) => Math.max(sent, carried) >= from)[1] : 0, moved = moves.reduce((sum, one) => sum + one.worth, 0);
  // --- Business: by how much of the country works for him.
  const staff = staffOf(world, country), loved = lovedIn(world?.ventures, country, home), jobs = bounded(jobsFrom(country, staff) / 2, 10) * loved;
  // --- His people in power, and what he holds over anybody there.
  // (Somebody of his who is written of there and holds a post besides counts once, by the higher of the two.)
  const posts = hisInOffice(world, country, { date }), postOf = (name) => posts.find((one) => samePerson(one.name, name)), theirs = crowd.filter((one) => one.his || postOf(one.name));
  const his = [...theirs.map((one) => ({ name: one.name, weight: Math.max(one.weight, postOf(one.name)?.weight || 0) })), ...posts.filter((post) => !theirs.some((one) => samePerson(one.name, post.name)))].sort((a, b) => b.weight - a.weight), owing = crowd.filter((one) => one.owes && !his.some((mine) => samePerson(mine.name, one.name))), turf = turfIn(character, country, home), held = turf.reduce((sum, one) => sum + (TURF[one.status] || 0), 0), ground = heldByHim(world, country), taken = ground > 0 && takenByHim(world, country), needed = [...(ground > 0 ? [{ what: taken ? "Your army holds it" : "Your army holds some of it", worth: Math.max(1, Math.round(ground * GROUND)) }] : []), ...neededFor(world?.deals, country, date, worksBetter(world, date)), ...techNeeds(world, country, date).filter((one) => !one.space), ...industryHold(world?.ventures, country, home)], above = [...(housedWorth(world, country) ? [{ what: `${housedIn(world, country).toLocaleString("en-GB")} people live in your homes`, worth: housedWorth(world, country) }] : []), ...techNeeds(world, country, date).filter((one) => one.space), ...needsFromSpace(world, country, date), ...spaceNeeds(world, country, date), ...guarding(world, country, date)];
  const rows = [
    { key: "known", name: here ? "You're known here" : "You're known there", got: bounded(known + given + moved + stood, GRIP_MOST.known), above: carried > 0 ? ["Your ships carried help there"] : [], why: [...(sent > 0 ? ["You sent help when it was at war"] : []), ...gifts.map((gift) => gift.name), ...moves.filter((one) => one.worth).map((one) => one.name), ...behind.map((one) => `Everybody knows ${one.name}. Nobody knows it's you`)] },
    { key: "business", name: "Your business", got: jobs, why: staff && jobs ? [`${staff.toLocaleString("en-GB")} people work for you`, ...(loved > 1 ? ["You're known as good to work for"] : [])] : [] },
    { key: "people", name: "Your people in power", got: bounded(his.reduce((sum, one) => sum + (SEAT[one.weight] || 0), 0), GRIP_MOST.people), why: his.map((one) => one.name) },
    { key: "hold", name: "What you hold over them", above: above.map((one) => one.what), got: bounded([...needed, ...above].reduce((sum, one) => sum + one.worth, 0) + owing.length * OWED + Math.min(TURF_MOST, held), GRIP_MOST.hold), why: [...needed.map((one) => one.what), ...owing.map((one) => `${one.name} owes you`), ...turf.filter((one) => TURF[one.status]).map((one) => one.name)] },
    ...(religionsOf(world).founded.length ? [{ key: "religion", name: "Followers of your religion", got: sayFrom(world, country, date || world?.regions?.on || ""), why: [] }] : []),
  ].map((row) => ({ above: [], ...row, got: Math.round(row.got), most: row.key === "religion" ? sayMost(world) : GRIP_MOST[row.key] }));
  const sum = rows.reduce((total, row) => total + row.got, 0), seat = hisSeats(world, country).sort((a, b) => SEATS[b.kind] - SEATS[a.kind])[0] || null, front = frontedFor(world).find((one) => same(one.country, country))?.front || "", value = office?.leads || front || taken ? 100 : bounded(sum + Math.max(office ? OFFICE : 0, SEATS[seat?.kind] || 0), 99);
  const step = STEPS.findLastIndex((one) => value >= one.at), face = step === 0 && rows[0].got >= FACE, chosen = step === 0 && !face && Boolean(office || seat), unseen = step === 0 && !face && needed.length + above.length > 0, inside = step === 0 && !face && !chosen && his.length > 0;
  // (An MP on the bottom step was told that nobody there had heard of him, and one with women of his in Congress that he was nobody.)
  return { country, value, step, title: face ? "A known face" : chosen ? "On the ladder" : inside ? "Well connected" : STEPS[step].title, says: chosen ? "The people you stand for know your name. The rest of the country doesn't, yet." : face ? "People know who you are. Nobody in power does what you say yet." : inside ? "You have somebody on the inside. The rest of the country hardly knows you." : unseen ? "Hardly anybody there has heard of you. The people running it have." : !step && sum > 0 ? "Hardly anybody there has heard of you." : STEPS[step].says, famous: rows[0].got >= FACE,
    foothold: Boolean(office || seat) || rows.slice(1).some((row) => row.got > 0), next: STEPS[step + 1]?.title || "", rows, office: office ? office.title : "", seat: seat ? seat.title : "", front, masked: frontedFor(world).some((one) => one.himself && same(one.country, country)), leads: Boolean(office?.leads || front || taken) };
};
// The countries where he may have more than a name: a foothold, by gripOf, is never in any other. Asked first by whoever goes through all of them
// (the map's gold edges), since to add up two hundred countries where he has nothing takes a good half second.
export const gripsWorth = (world, countries, { date = "", player = "" } = {}) => {
  const home = clean(world?.person?.home), character = characterOf(world), offices = hisOffices(world, player), fronted = frontedFor(world), people = mayHoldPeople(world, { date });
  const turf = new Set(character.turf.filter((one) => TURF[one.status]).map((one) => { const at = placeNamed(one.where); return clean(at ? at.id.split("|")[0] : home).toLowerCase(); }));
  const above = new Set([...countriesFromSpace(world, date), ...housedCountries(world), ...hisCountries(world).filter((country) => sayFrom(world, country, date) > 0)].map((name) => clean(name).toLowerCase()));
  return countries.filter((country) => above.has(clean(country).toLowerCase()) || guarding(world, country, date).length > 0 || [...offices, ...fronted].some((one) => same(one.country, country)) || turf.has(clean(country).toLowerCase()) || staffOf(world, country) > 0 || heldByHim(world, country) > 0
    || neededFor(world?.deals, country, date).length > 0 || techNeeds(world, country, date).length > 0 || spaceNeeds(world, country, date).length > 0 || industryHold(world?.ventures, country, home).length > 0 || hisSeats(world, country).length > 0 || people(country));
};
// Would they do what he asks? One answer for a vote, a law or a war: yes if they're his, if he is that far up, or if they owe him.
export const listensAt = (world) => ruleNumber(world, "n-say");
export const listens = (person, grip, world = null) => Boolean(person?.his) || (grip?.value || 0) >= listensAt(world) || Boolean(person?.owes);
