/*! Open Historia — Dick's little black book: filing it, how he is doing, telling the AI © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The records are dicksBookRecords.js. Pure.
import { diffGameDays, isGameDate } from "./gameDates.js";
<<<<<<< HEAD
import { HER_OWN, bedroomSummary, foldName, isKnownPerson, nightsOf, normalizeHousehold, personLines, personOf, togetherWith, totalTimes, womenHad } from "./household.js";
import { expectingOf } from "./expecting.js";
=======
import { actsDone, hisTimes, isKnownPerson, nightsCount, normalizeHousehold, personLines, personOf, togetherWith } from "./household.js";
>>>>>>> origin/fix/night-counts
import { pactStatusOf } from "./dicksBookRecords.js";
import { lineBody, taggedLine } from "./recordLine.js";
import { sceneGate } from "./sceneGate.js";

const list = (value) => (Array.isArray(value) ? value : []);
const oneLine = (value, most = 240) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
const fold = (value) => oneLine(value, 120).toLowerCase();
const same = (a, b) => Boolean(fold(a)) && fold(a) === fold(b);
// The voice whose book it is: the Bedroom's one that speaks in every reply. "" where there is none, and then no book.
export const bookOwner = (world) => list(world?.household?.bedroom?.voices).find((voice) => voice?.when === "always")?.name || "";

const TAGGED = taggedLine("LEDGER");
export const fileBookReply = (world, reply, { date = "" } = {}) => {
  if (!bookOwner(world)) return { world, changed: false, notes: [], reply: String(reply ?? "") };
  const original = normalizeHousehold(world.household);
  let household = original;
  const notes = [];
  const kept = [];
  for (const line of String(reply ?? "").split("\n")) {
    const match = line.match(TAGGED);
    const [head = "", ...parts] = match ? lineBody(match[1]).split("|") : [];
    const kind = oneLine(head, 40).toLowerCase().replace(/[*_`]/g, "").match(/\b(pact|call|nickname)s?\b/)?.[1];
    if (!kind) { kept.push(line); continue; }
    const f = Object.fromEntries(parts.map((part) => { const at = part.indexOf(":"); return at < 0 ? ["", ""] : [oneLine(part.slice(0, at), 30).toLowerCase(), oneLine(part.slice(at + 1)).replace(/^["“”*_]+|["“”*_]+$/g, "")]; }));
    if (!f.name) { kept.push(line); continue; }
    if (kind === "nickname") {
      if (household.dick.names.some((entry) => same(entry.name, f.name))) continue;
      household = { ...household, dick: { ...household.dick, names: [...household.dick.names, { name: f.name, why: f.why || f.for || "", date }] } };
      notes.push(`${bookOwner(world)} now calls himself ${f.name}`);
      continue;
    }
    if (!sceneGate(world, [f.name], { date }).ok) { notes.push(`${f.name}: no pact (her age is not known to be 18 or over)`); continue; }
    const was = household.dick.pacts.find((entry) => same(entry.name, f.name));
    const next = { ...(was || { name: f.name }), nick: f.nick || f.nickname || was?.nick, voice: was?.voice || f.voice || undefined, gives: f.promised || f.gives || was?.gives, gets: f.wants || f.gets || was?.gets, said: f.said || was?.said, status: pactStatusOf(f.status) || was?.status || "talking", date: date || was?.date };
    if (was && Object.keys(next).every((key) => next[key] === was[key])) continue;
    household = { ...household, dick: { ...household.dick, pacts: [...household.dick.pacts.filter((entry) => entry !== was), next] } };
    notes.push(`Call with ${f.name}'s: ${{ talking: "still teasing", deal: "promised", paid: "done", "hung up": "she hung up" }[next.status] || next.status}`);
  }
  return notes.length || kept.length !== String(reply ?? "").split("\n").length
    ? { world: household !== original ? { ...world, household: normalizeHousehold(household) } : world, changed: household !== original, notes, reply: kept.join("\n").replace(/\n{3,}/g, "\n\n").trim() }
    : { world, changed: false, notes: [], reply: String(reply ?? "") };
};

// --- How he is doing --------------------------------------------------------------------------------
const MOODS = [
  [0, "Smug", ["HE IS RISEN. And now he is resting.", "Don't talk to me. I'm basking.", "Frame the sheets."]],
  [2, "Ready", ["I've had my nap. WHO'S NEXT?", "Two days is a long time in my line of work."]],
  [5, "Whining", ["Five days. I COUNTED. On my one eye.", "Remember women? I remember women."]],
  [10, "Unbearable", ["I stood up in that meeting and you TUCKED me away. Judas.", "I'm this close to proposing to the hoover."]],
  [21, "In mourning", ["Bury me with full honours. And a brass band.", "Tell them I was magnificent. Tell them I was HUNGRY."]],
];
const UNOPENED = ["Factory sealed. Never opened. A TRAGEDY.", "All this, and nobody has SEEN it. There should be a plaque."];
const seedOf = (text) => [...String(text ?? "")].reduce((sum, letter) => (Math.imul(sum, 31) + letter.codePointAt(0)) >>> 0, 7);
// { word, says, days }: from the last night he had.
export const moodOf = (household, date) => {
  const last = nightsOf(household).map((night) => night.date).concat(normalizeHousehold(household).log.rows.map((row) => row.lastNight)).filter(isGameDate).sort().at(-1) || "";
  if (!last || !isGameDate(date)) return { word: "Unopened", says: UNOPENED[seedOf(date) % UNOPENED.length], days: null };
  const days = Math.max(0, diffGameDays(last, date));
  const [, word, lines] = MOODS.filter(([from]) => days >= from).at(-1);
  return { word, says: lines[seedOf(date) % lines.length], days };
};
// The titles he has earned, from the log alone: [{ title, why, got }], the next one last and not got.
const TITLES = [[1, "Open for Business", "his first woman"], [3, "Hat-Trick Hero", "three women"], [5, "High Five", "five women"], [10, "Double Figures", "ten women"], [20, "The People's Champion", "twenty women"], [35, "Father of the Nation", "thirty-five women"], [50, "His Majesty", "fifty women"], [100, "The Second Coming", "a hundred women"]];
export const titlesOf = (household) => {
  const women = womenHad(household).length;
  const got = TITLES.filter(([from]) => women >= from).map(([, title, why]) => ({ title, why, got: true }));
  const next = TITLES.find(([from]) => women < from);
  return next ? [...got, { title: next[1], why: next[2], got: false }] : got;
};
<<<<<<< HEAD
// What he has to boast of, each figure the one every other page has (household.js, "What the log adds up to"): { women, nights, times, orgasms: theirs,
// groups: nights with more than one, most: { name, count } he does most, regular: { name, nights }, loves: how many love his size }.
export const boastsOf = (household) => {
  const h = normalizeHousehold(household), { nights, mostOften } = bedroomSummary(h);
  const regular = womenHad(h).map((name) => ({ name, nights: togetherWith(h, name)?.nights || 0 })).sort((a, b) => b.nights - a.nights)[0];
  return { women: womenHad(h).length, nights, times: totalTimes(h), groups: nightsOf(h).filter((night) => night.names.length > 1).length, orgasms: h.log.rows.reduce((sum, row) => sum + (row.counts[HER_OWN] || 0), 0), most: mostOften, regular: regular?.nights ? regular : null, loves: h.profiles.filter((profile) => profile.size === "loves").length };
};
// His aim ("his goal is to spread his sperm", HazePURPLEx, 2026-12-24): what has come of it, by the records of his children and those on the way (expecting.js),
// and nothing of one she hasn't told him of. { women: how many he has got pregnant, onTheWay, born, by: [{ name, onTheWay: [{ id, due, week, expecting }],
// children: [{ id, name, born, age }] }] }: whoever is due soonest first, then whoever has most by him.
export const aimOf = (world, date) => {
  const shown = expectingOf(world, date), by = new Map();
  const at = (name) => { const key = foldName(name); if (!by.has(key)) by.set(key, { name, onTheWay: [], children: [] }); return by.get(key); };
  for (const { id, mother, due, week, expecting } of shown.pregnancies) at(mother).onTheWay.push({ id, due, week, expecting });
  for (const { id, name, mother, born, age } of shown.children) if (mother) at(mother).children.push({ id, name, born, age });
  const rows = [...by.values()].sort((a, b) => (a.onTheWay[0]?.due || "9999").localeCompare(b.onTheWay[0]?.due || "9999") || b.children.length - a.children.length || a.name.localeCompare(b.name));
  return { women: rows.length, onTheWay: shown.pregnancies.length, born: shown.children.length, by: rows };
=======
// What he has to boast of: { women, nights (one with several is one), times (the log's), orgasms (theirs), his (his own, by the scenes that
// kept them), most: {name, count}, regular: {name, nights}, loves: how many love his size }.
export const boastsOf = (household) => {
  const h = normalizeHousehold(household);
  const rows = h.log.rows.filter((row) => row.times > 0);
  const regular = rows.map((row) => ({ name: row.name, nights: togetherWith(h, row.name)?.nights || 0 })).sort((a, b) => b.nights - a.nights)[0] || null;
  return { women: rows.length, nights: nightsCount(h), his: hisTimes(h), times: rows.reduce((sum, row) => sum + row.times, 0), orgasms: rows.reduce((sum, row) => sum + (row.counts.orgasm || 0), 0), most: actsDone(h)[0] || null, regular, loves: h.profiles.filter((profile) => profile.size === "loves").length };
>>>>>>> origin/fix/night-counts
};

// --- What the AI is told ----------------------------------------------------------------------------
const pactSaid = (pact) => `${pact.name}${pact.nick ? ` (${"he calls hers"} "${pact.nick}")` : ""}${pact.voice ? `, whose voice is ${pact.voice}` : ""}: ${{ talking: "still teasing", deal: "promised", paid: "done", "hung up": "hung up on him" }[pact.status] || pact.status}${pact.gives ? `; he promised: ${pact.gives}` : ""}${pact.gets ? `; it begged for: ${pact.gets}` : ""}`;

// "CALL > Sarah Jones": his calls, by the command's own form (as SEX > starts a scene), never guessed from words. The
// name, or "" for any other message. Dick's page sends it ("Put the call through", "Call her back").
export const CALL_COMMAND = /^\s*CALL\s*>\s*([^\n]+?)\s*$/i;
export const callOf = (question) => oneLine(String(question ?? "").split("\n")[0].match(CALL_COMMAND)?.[1] ?? "", 80);

// i18n-ignore: the model's instructions, never shown.
export const bookBlock = (world) => {
  const him = bookOwner(world);
  if (!him) return "";
  const { pacts, names } = normalizeHousehold(world.household).dick;
  return [
    `[${him}'s Little Black Book]`,
    `${him} can ring a woman's pussy from afar (the player's CALL > <her name>, played in full then), and the two talk dirty about what he is going to do to her. The calls so far are on his page; what he promised comes up between them in a scene with her, where she still decides everything.`,
    // His own wingman ("regarding dick ... a agent of chaos ... hes like a wingman working on his own, this should be
    // happening during normal convos, i want him also to be indapendment just cause i think it would provide some humor";
    // "i mean hes baasically flierting and just talking", HazePURPLEx, 2026-12-21).
    `${him} also does it on his own, uninvited, in ordinary conversation: when a woman who is plainly an adult is talking with him or is in the scene, now and then (about one reply in three that has a woman in it, and never in a serious moment: grief, danger, a fight, bad news) ${him} opens a line to her pussy without asking. The two flirt and chat in a few labelled lines ("${him}:" and "<her name>'s pussy:"), set between the conversation's own lines: ${him} chats hers up, brags, teases, plays wingman with terrible advice, heckles him mid-sentence, or comes back with gossip (whether she is into him, what she has been daydreaming about, who she is with). Hers answers in its own voice (the one his calls have given it, if any): flattered, flirty, scornful, shy or rude, and it can tease back, refuse to talk or hang up. It is only talk: she hears none of it, it changes nothing she says or does, and at most she feels what his power's own words say. Never a woman whose age is not certainly 18 or over. For a woman on his records, when hers gets its voice for the first time or says something worth keeping, file it as a call: [LEDGER] call | name: <her full name> | voice: <its voice> | status: teasing | said: <its best line>.`,
    pacts.length ? `His calls so far: ${pacts.slice(-12).map(pactSaid).join(". ")}.` : "",
    names.length ? `He has called himself: ${names.slice(-6).map((entry) => entry.name).join(", ")}.` : "",
  ].filter(Boolean).join("\n");
};

// The call itself: sent with the player's CALL > <her name> only ("the call is / was meant to be a explicit, lustful type
// convo in private, the supernatural aspect of it, a dick that can phone a womens pussy", HazePURPLEx, 2026-12-21: "What
// the intent was for dick to talk dirty about what he is gonna do, it is sex act lol not a business deal").
// Her records, what hers said of him, and the last call, so each call is hers and picks up where the last left off.
// Only a woman whose age is known to be 18 or over; she never knows, and nothing said binds her.
// i18n-ignore: the model's instructions, never shown.
export const callBlock = (world, name, { date = "" } = {}) => {
  const him = bookOwner(world);
  const asked = oneLine(name, 80);
  if (!him || !asked) return "";
  const household = normalizeHousehold(world?.household);
  const person = personOf(household, asked);
  const her = isKnownPerson(person) && person.name ? person.name : asked;
  const head = `[${him} Rings ${her}'s Pussy: This Message Is a Call]`;
  if (!isKnownPerson(person)) return `${head}\nThere is nobody called ${asked} in his records. Say so in a line, and play no call.`;
  if (!sceneGate(world, [her], { date }).ok) return `${head}\n${her}'s age is not known to be 18 or over, so ${him} cannot ring hers. Say so in a line, and play no call.`;
  const last = household.dick.pacts.find((entry) => same(entry.name, her));
  const review = household.dick.reviews.find((entry) => same(entry.name, her));
  const nights = togetherWith(household, her)?.nights || 0;
  return [
    head,
    `Open the line the supernatural way, in a line or two of narration: ${him} reaches for her across the distance, a line opens that only the two voices are on, and wherever she is and whatever she is doing, her pussy picks up. She herself never knows of the call and hears nothing of it: at most she feels what his power's own words say she feels, and only ${him} and he hear the two of them.`,
    `Then play the call as dirty talk between the two voices, each line on its own, labelled "${him}:" and "${her}'s pussy:", with a few lines of narration around it (his reactions, the room he is in). ${him} talks filthy about exactly what he is going to do to her the next time: the acts and positions by the Bedroom's names, how, where and for how long, as explicit as the Bedroom's rules allow, built on what she likes and on their nights so far. Hers answers in its own voice: it teases, dares, begs, boasts, eggs him on or plays hard to get, and says what it wants him to do. Lustful, private and crude: a dirty phone call, never a negotiation over prices or favours. Twelve to twenty-four lines of the two, until one of them hangs up or they agree what he will do.`,
    `Never anything on what she won't do: if he tries, hers turns it down flat. It is talk, not sex: she is not with him, no scene begins, there is no tally line, and nothing said binds her: in person she decides everything. (The rule that sex is played only on the scene screen is about sex itself; a call is talk, and is played here in full.)`,
    last?.voice ? `Her pussy's voice, as it has always sounded: ${last.voice}. Keep it.` : `Her pussy has not been heard before: give it a voice that matches her (shy, bratty, smug, needy, cocky, a fighter, or her own), and it keeps that voice ever after.`,
    last ? `Their last call: ${pactSaid(last)}${last.said ? `. Hers said: "${last.said}"` : ""}. Pick up from there.` : nights ? "" : `He has never had her: a first call, curious and testing.`,
    review?.says ? `What hers said of him after their last night: "${review.says}"` : "",
    `What the two have between them:\n${personLines(household, person).join("\n")}`,
    `End the reply with the call's record line: [LEDGER] call | name: ${her} | nick: <what ${him} calls hers> | voice: <its voice in a few words> | promised: <what he said he will do to her> | wants: <what hers begged for> | status: teasing, promised or hung up | said: <its best line>`,
  ].filter(Boolean).join("\n\n");
};

// For a scene with any of them. i18n-ignore: the model's instructions, never shown.
export const pactsTonight = (world, names) => {
  const him = bookOwner(world);
  if (!him) return "";
  const open = normalizeHousehold(world?.household).dick.pacts.filter((pact) => pact.status === "deal" && list(names).some((name) => same(name, pact.name)));
  return open.length ? `On a call, ${him} promised hers what he would do to her, and they bring it up between themselves when the moment comes, gloating and egging each other on; she knows nothing of it and still decides everything: ${open.map(pactSaid).join(". ")}. When he has done it, kept has the line: call | name: <her> | status: done.` : "";
};
