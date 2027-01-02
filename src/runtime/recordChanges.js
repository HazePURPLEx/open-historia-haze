/*! Open Historia — what changed in the player's records, who changed it, and undoing it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The household, the character sheet, the science and the schedule are changed by many hands: the Advisor's lines (one to one and
// in group chats), the keepers' (Velvet, Scarlet), a time skip, and the player in the panels. What any of them did
// was told only to the diagnostics log, and the player could not tell whether "he gave her the Rolex" was saved
// (HazePURPLEx, 2026-12-09: "show what was saved", "a history of changes", each with an undo).
//
// world.recordChanges: one entry for each change made, newest last:
//   { id, at, date, round, source, player, messageId?, notes: ["Mia: 1 night logged", …], sections: ["household"],
//     stats: { "customStats.brides": [3, 4] }, snapshot?: { household?, character?, science? }, undoable, undone? }
// `notes` are worked out here from the world before and after (describeRecordChanges), so every writer is told the
// same way, whatever it wrote. `snapshot` is each changed section as it was before: an undo puts it back, with the
// player's stats the change moved. Only the newest RECORD_UNDO_MOST entries keep theirs (a save stays small); an older
// one is history only. An undo takes back every later change to the same records too, since putting a section back
// as it was before also unmakes what came after (undoRecordChange says which). A time skip's entry is history only:
// a turn is taken back with Rollback.
//
// Pure, and runs in bare node.
import { normalizeHousehold } from "./household.js";
import { normalizeCharacter } from "./character.js";
import { normalizeScience } from "./science.js";
import { normalizeSchedule } from "./schedule.js";
import { normalizeCircle, withDeathDays, withMetByPlans } from "./circle.js";
import { WANT_KEYS, wantNote } from "./wants.js";
import { normalizeLaws } from "./laws.js";
import { normalizeGovernment } from "./government.js";
import { appearanceText } from "./appearance.js";
import { normalizePerson, personStatRow } from "./person.js";
import { barValue, isYourBar, ungrown } from "./yourStats.js";
import { grown } from "./growing.js";
import { withPeopleInLine } from "./people.js";
import { normalizeVentures } from "./ventures.js";
import { normalizeDeals } from "./deals.js";
import { normalizeNights } from "./sceneNights.js";
import { droppedThreads } from "./lifeThreads.js";
import { normalizeVotes, votesMoved } from "./votes.js";
import { jobText } from "./workers.js";
import { normalizeSums, withSumsWoundBack } from "./countrySums.js";
import { normalizeFormations } from "./formations.js";
import { normalizeUnits } from "./units.js";
import { normalizeSpace } from "./space/atWork.js";
import { SPACE_CHANGED, spaceMoved, withLaunchesBack } from "./space/program.js";
import { formatGameDateReadable } from "./gameDates.js";
import { netBack, netMoved, netSaid, normalizeNet } from "./net/kept.js";
import { takenKept, takenMoved } from "./taking.js";
import { gangsKept, gangsMoved } from "./turf/trade.js";
import { plotsKept, plotsMoved } from "./plots.js";
import { markersKept, markersMoved } from "./ownMarkers.js";
import { cardsBack, cardsMoved, cardsRead } from "./lifeCards/kept.js";
import { freightBack, freightMoved, freightRead } from "./freight.js";
import { schemesBack, schemesMoved, schemesRead } from "./schemes/kept.js";
import { normalizeWarOrders } from "./warOrders.js";
import { normalizeReligions, religionsBack } from "./religions/kept.js";
import { religionsMoved } from "./religions/religions.js";
import { regionsMoved, withRegionsBack } from "./regions/days.js";
import { normalizeRegions } from "./regions/kept.js";
import { officesMoved, withNewLeaders, withOfficesKept } from "./leadersChanged.js";
import { PRESS_VERDICTS, pressTitle } from "./press.js";
import { withNoneWaiting } from "./rostraPeople.js";
import { houseMoved, normalizeHouse } from "./theHouse.js";
import { normalizeWeb, webMoved } from "./theWeb.js";

// A day as it is read on the record of changes.
const dayOf = (date) => formatGameDateReadable(date, "D MMM YYYY") || date;

export const RECORD_SECTIONS = Object.freeze(["household", "character", "science", "schedule", "circle", "government", "person", "ventures", "deals", "sceneNights", "sceneDrive", "sceneKeeps", "phone", "advisorOrders", "paths", "domesticPolitics", "domesticEligibility", "laws", "lifeThreads", "votes", "countrySums", "regions", "warOrders", "hisUnits", "hisFormations", "hisSpace", "net", "offices", "gangs", "taken", "web", "house", "religions", "plots", "ownMarkers", "lifeCards", "freight", "schemes", "nature", "spaceOwners", "spaceShared"]);
export const RECORD_CHANGES_MOST = 200;
export const RECORD_UNDO_MOST = 12;
const NOTES_MOST = 40;
// The schedule as planned (runtime/schedule.js): its entries, days away, home and the Week Planner's plans. Its diary
// and clashes are what time skips worked out, kept out of the snapshot (a save stays small) and left as they are by an
// undo.
const schedulePlan = (raw) => {
  // (`there`: his days in space. Said by the space record's own line, and put back with it.)
  const { entries, away, there, settings, plans } = normalizeSchedule(raw);
  return { entries, away, ...(there ? { there } : {}), settings, plans };
};
const NORMALIZE = {
  laws: normalizeLaws,
  // Religions he founded, and who joined or left the others (religions/kept.js).
  religions: (value) => normalizeReligions(value) || {},
  // How the gangs stand with him, his fights and what he runs on his streets (turf/ground.js, turf/trade.js).
  gangs: gangsKept,
  // The plots he has on the Atlas (plots.js).
  plots: plotsKept,
  // The markers he put on the map (ownMarkers.js).
  ownMarkers: markersKept,
  // The cards that come to him without the AI, and what he answered (lifeCards/).
  lifeCards: cardsRead,
  // What is on its way to a rocket (freight.js).
  freight: freightRead,
  // What people are up to (schemes/).
  schemes: schemesRead,
  // What people are like (nature/).
  nature: value => (value && typeof value === "object" && !Array.isArray(value) ? value : {}),
  // The Architect's web (theWeb.js).
  web: normalizeWeb,
  // And who of it sits where, and what is voted on (theHouse.js).
  house: normalizeHouse,
  // Who has drunk, smoked or taken something today (taking.js).
  taken: takenKept,
  lifeThreads: value => ({ dropped: droppedThreads(value) }),
  votes: normalizeVotes, countrySums: normalizeSums, regions: (value) => normalizeRegions(value) || {}, warOrders: normalizeWarOrders, hisUnits: normalizeUnits, hisFormations: normalizeFormations, hisSpace: normalizeSpace, spaceOwners: (value) => value || null, spaceShared: (value) => value || null, net: normalizeNet,
  domesticEligibility: value => list(value),
  domesticPolitics: value => value && typeof value === "object" && !Array.isArray(value) ? value : {},
  paths: value => value || { orders: [], access: [] }, advisorOrders: value => value || {}, household: normalizeHousehold, character: normalizeCharacter, science: normalizeScience, schedule: schedulePlan, circle: normalizeCircle, government: normalizeGovernment, person: normalizePerson, ventures: normalizeVentures, deals: normalizeDeals, sceneNights: normalizeNights, sceneDrive: value => value || {},
  // What the last night left them with (sceneNight.js nightKeeps): put back whole with the night's Undo, and gone again where there was none before it.
  sceneKeeps: value => (value && typeof value === "object" && !Array.isArray(value) ? value : {}) };
// Journal existing contact metadata independently from messages, unread state,
// and phone settings. The scene-ending operation changes only this field.
const phoneContactKey = thread => String(thread?.author ?? "").trim().toLocaleLowerCase();
const phoneContactValue = thread => typeof thread?.heat === "number" && Number.isFinite(thread.heat) ? thread.heat : null;
const phoneContactSnapshot = (before, after) => {
  const rows = new Map((Array.isArray(before?.threads) ? before.threads : []).map(thread => [phoneContactKey(thread), thread]));
  return (Array.isArray(after?.threads) ? after.threads : []).flatMap(thread => {
    const key = phoneContactKey(thread);
    const old = rows.get(key);
    if (!key || !old) return [];
    const was = phoneContactValue(old), made = phoneContactValue(thread);
    return was !== made ? [{ key, was, made }] : [];
  });
};
// Money or a gift of his (phoneLife.js) is a message as well, and goes with it: one paid back still stood in their conversation, and the AI read
// there that they had been given it (BUGS.md B-509). [{ key, sent: the message }]
const phoneSentSnapshot = (before, after) => {
  // (Whether it still waits for its answer is no part of what was sent.)
  const rows = new Map(list(before?.threads).map(thread => [phoneContactKey(thread), withNoneWaiting(thread?.messages)]));
  return list(after?.threads).flatMap(thread => {
    const key = phoneContactKey(thread), old = rows.get(key) || [], now = withNoneWaiting(thread?.messages);
    // (A conversation as long as one can be loses its oldest for each new one.)
    const fresh = now.length > old.length ? now.length - old.length : old.length && !same(old.at(-1), now.at(-1)) ? 1 : 0;
    return key && fresh ? now.slice(-fresh).filter(message => message?.from === "player" && (message.sent || message.gift)).map(sent => ({ key, sent })) : [];
  });
};
// It is taken out with their answer to it, and the conversation too where it was all there was.
const withoutSent = (thread, sent) => {
  const at = withNoneWaiting(thread.messages).findLastIndex(message => same(message, sent));
  if (at < 0) return thread;
  let to = at + 1;
  while (to < thread.messages.length && thread.messages[to].from !== "player" && Boolean(thread.messages[to].more) === to > at + 1) to += 1;
  const before = (index) => index - Math.max(0, Math.min(index, to) - at);
  return { ...thread, messages: [...thread.messages.slice(0, at), ...thread.messages.slice(to)], readTo: before(Number(thread.readTo) || 0), ...(thread.remembered ? { remembered: before(thread.remembered) } : {}) };
};
const restorePhone = (phone, changes) => {
  if (!Array.isArray(phone?.threads) || !Array.isArray(changes)) return phone;
  const back = restorePhoneContacts(phone, changes.filter(change => !change.sent)), sent = changes.filter(change => change.sent);
  return sent.length ? { ...back, threads: back.threads.flatMap(thread => {
    const next = sent.filter(change => change.key === phoneContactKey(thread)).reduceRight((now, change) => withoutSent(now, change.sent), { ...thread, messages: list(thread.messages) });
    return next.messages.length || !list(thread.messages).length ? [next.messages.length === list(thread.messages).length ? thread : next] : [];
  }) } : back;
};
const restorePhoneContacts = (phone, changes) => {
  if (!Array.isArray(phone?.threads) || !Array.isArray(changes)) return phone;
  const byKey = new Map(changes.map(change => [change.key, change]));
  return { ...phone, threads: phone.threads.map(thread => {
    const change = byKey.get(phoneContactKey(thread));
    // A newer unjournalled change takes precedence. Never restore a removed
    // conversation or replace its current messages.
    if (!change || phoneContactValue(thread) !== change.made) return thread;
    if (change.was === null) {
      const { heat: _removed, ...rest } = thread;
      return rest;
    }
    return { ...thread, heat: change.was };
  }) };
};
// A list, kept whole and put back whole. (The first entries kept only its rows that moved, by their place in it, and an undo of one
// left the list empty: every push he had made for a vote, and all of Britain's numbers. Those are put back by what each row is.)
const wholeList = (key, idOf) => (now, was) => {
  if (!was?.__parts) return NORMALIZE[key](was);
  const rows = NORMALIZE[key](now), parts = Object.entries(was.__parts);
  const back = new Map(parts.filter(([, row]) => row).map(([, row]) => [idOf(row), row]));
  const added = new Set(parts.filter(([, row]) => !row).map(([at]) => rows[at]).filter(Boolean).map(idOf).filter((id) => !back.has(id)));
  return NORMALIZE[key]([...rows.filter((row) => !back.has(idOf(row)) && !added.has(idOf(row))), ...back.values()]);
};
// How a snapshot is put back: whole, but for the schedule's plan, put back into the schedule as it now is.
const RESTORE = {
  taken: wholeList("taken", (row) => `${row.who}|${row.what ?? row.drug}|${row.date}`),
  plots: wholeList("plots", (row) => row.id), ownMarkers: wholeList("ownMarkers", (row) => row.id),
  lifeCards: cardsBack, freight: freightBack, schemes: schemesBack,
  votes: wholeList("votes", (row) => row.id), countrySums: wholeList("countrySums", (row) => row.country), regions: withRegionsBack, religions: religionsBack, hisUnits: wholeList("hisUnits", (row) => row.id), hisFormations: wholeList("hisFormations", (row) => row.id),
  // (As they were, but for one a time skip has carried out since, which is not told again: one that is gone, and whose war has been worked
  // out to a later day than it was given on, or which the story's war has on its record.)
  warOrders: (now, was, world) => { const has = new Set(normalizeWarOrders(now).map((one) => one.id)), wars = new Map(list(world?.wars).map((war) => [war.id, war]));
    const done = (one) => { const war = wars.get(one.war); return String(war?.fight?.on || "") > one.date || [...list(war?.part), ...list(war?.fight?.help)].some((row) => row.from >= one.date && row.what === one.what); };
    return normalizeWarOrders(was).filter((one) => has.has(one.id) || !done(one));
  },
  laws: (_now, was) => normalizeLaws(was), net: (_now, was) => netBack(was),
  domesticEligibility: (_now, was) => was?.length ? was : undefined,
  domesticPolitics: (_now, was) => was?.campaignId ? was : undefined,
  phone: restorePhone, sceneNights: (_now, was) => normalizeNights(was), sceneKeeps: (_now, was) => (Object.keys(was || {}).length ? was : undefined), schedule: (now, was) => normalizeSchedule({ ...normalizeSchedule(now), there: undefined, ...schedulePlan(was) }) };

// A section as an entry keeps it: only its parts the change moved ({ __parts: { log, lovers } }), not the whole record a
// dozen times over, which was a sixth of a save and of every rollback point with it (HazePURPLEx's save, 2026-12-17). An
// undo takes back every later change to the record first, newest to oldest, so each finds it as it left it. The schedule's
// plan is small and put back its own way, and kept whole; so is an entry from before.
const keptOf = (key, before, after) => {
  if (key === "phone") return [...phoneContactSnapshot(before, after), ...phoneSentSnapshot(before, after)];
  if (key === "offices") return officesMoved(before, after);
  if (key === "regions") return regionsMoved(before, after);
  if (key === "schemes") return { was: schemesRead(before), now: schemesRead(after) };
  if (key === "religions") return { was: NORMALIZE.religions(before), now: NORMALIZE.religions(after) };
  const was = NORMALIZE[key](before);
  if (RESTORE[key]) return was;
  const now = NORMALIZE[key](after);
  return { __parts: Object.fromEntries([...new Set([...Object.keys(was), ...Object.keys(now)])].filter((part) => !same(was[part], now[part])).map((part) => [part, was[part] ?? null])) };
};
const putBack = (key, now, kept, world) => {
  if (RESTORE[key]) return RESTORE[key](now, kept, world);
  if (!kept.__parts) return NORMALIZE[key](kept);
  const next = { ...NORMALIZE[key](now), ...kept.__parts };
  for (const [part, value] of Object.entries(kept.__parts)) if (value === null) delete next[part];
  return NORMALIZE[key](next);
};

// A record of the world's by its name. (Who holds its offices is a part of its political records, read with the world.)
// (Who has had what is `high` in an older save, and an older change of it is read as one of `taken`.)
const sectionOf = (world, key) => (key === "offices" ? world : key === "taken" ? world?.taken ?? world?.high : world?.[key]);
const sectionNow = (key) => (key === "high" ? "taken" : key);

const list = (value) => (Array.isArray(value) ? value : []);
const text = (value, most = 200) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most);
// A deed in a note: cut at a word with an ellipsis, never mid-word ("reserves are m", HazePURPLEx, 2026-12-11).
const brief = (value, most = 120) => {
  const said = text(value, 2000);
  if (said.length <= most) return said;
  const cut = said.slice(0, most - 1);
  const at = cut.lastIndexOf(" ");
  return `${(at > most / 2 ? cut.slice(0, at) : cut).replace(/[\s,;:.]+$/, "")}…`;
};
const fold = (value) => text(value, 160).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const clip = (value, most) => {
  const said = text(value, most + 1);
  return said.length > most ? `${said.slice(0, most - 1).trimEnd()}…` : said;
};
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
// In his fortune's own currency, as its stat writes it (£ in Fate: London); "$" only where his stats name none. It was
// always "$" ("Fortune: −$30" in a pounds game, HazePURPLEx, 2026-12-20).
const money = (value, { prefix = "$", suffix = "" } = {}) => {
  const n = Number(value) || 0;
  const abs = Math.abs(n);
  const short = abs >= 1e9 ? `${(abs / 1e9).toFixed(abs >= 1e10 ? 0 : 1)}bn` : abs >= 1e6 ? `${(abs / 1e6).toFixed(abs >= 1e7 ? 0 : 1)}m` : abs >= 1e3 ? `${(abs / 1e3).toFixed(abs >= 1e4 ? 0 : 1)}k` : `${Math.round(abs)}`;
  return `${n < 0 ? "−" : "+"}${prefix}${short.replace(/\.0(?=[a-z])/, "")}${suffix}`;
};

// A collection's records compared by their key: those added, removed, and changed (before, after).
const compare = (before, after, keyOf) => {
  const index = (rows) => {
    const map = new Map();
    for (const row of list(rows)) {
      const key = keyOf(row);
      if (key && !map.has(key)) map.set(key, row);
    }
    return map;
  };
  const was = index(before);
  const now = index(after);
  return {
    added: [...now.entries()].filter(([key]) => !was.has(key)).map(([, row]) => row),
    removed: [...was.entries()].filter(([key]) => !now.has(key)).map(([, row]) => row),
    changed: [...now.entries()].filter(([key, row]) => was.has(key) && !same(was.get(key), row)).map(([key, row]) => [was.get(key), row]),
  };
};
// The deeds in `now` that `was` did not have, by what they say (date and text): counted by place, a card at its deed
// cap gained one and lost its oldest, the counts were equal and the change came out as a bare "Records changed"
// (review, 2026-12-10).
const newDeeds = (was, now) => {
  const left = new Map();
  for (const d of list(was)) left.set(`${d.date} ${d.text}`, (left.get(`${d.date} ${d.text}`) || 0) + 1);
  return list(now).filter((d) => {
    const key = `${d.date} ${d.text}`;
    if (!left.get(key)) return true;
    left.set(key, left.get(key) - 1);
    return false;
  });
};
// A record without the fields that change by themselves (the date he last spoke to her), compared for what matters.
const without = (row, keys) => Object.fromEntries(Object.entries(row || {}).filter(([key]) => !keys.includes(key)));

const householdNotes = (beforeRaw, afterRaw) => {
  const b = normalizeHousehold(beforeRaw);
  const a = normalizeHousehold(afterRaw);
  const notes = [];
  const people = [
    ["brides", "Bride", (r) => fold(r.name)],
    ["girlfriends", "Girlfriend", (r) => fold(r.name)],
    ["lovers", "Lover", (r) => fold(r.name)],
    ["profiles", "Profile", (r) => fold(r.name)],
    ["pregnancies", "Pregnancy", (r) => fold(r.mother)],
    ["children", "Child", (r) => fold(r.id || `${r.mother} ${r.born}`)],
    ["family", "Family", (r) => fold(r.id)],
  ];
  for (const [key, label, keyOf] of people) {
    // A Bride's own lover record (the log keeps one for her nights) is not a lover of his.
    const mine = (rows) => (key === "lovers" ? list(rows).filter((row) => !row.bride && !b.brides.concat(a.brides).some((bride) => fold(bride.name) === fold(row.name))) : rows);
    const diff = compare(mine(b[key]), mine(a[key]), keyOf);
    const nameOf = (r) => text(r.name || r.mother, 60) || "unnamed";
    for (const r of diff.added) {
      if (key === "profiles" && list(r.gifts).length && !r.personality && !r.life && !r.likes && !r.notes) notes.push(...list(r.gifts).map((gift) => `Gift to ${nameOf(r)}: ${gift.quantity > 1 ? `${gift.quantity}× ` : ""}${text(gift.item, 60)}`));
      else notes.push(`${label} added: ${key === "children" ? `${nameOf(r)} (${text(r.mother, 40)})` : nameOf(r)}`);
    }
    for (const r of diff.removed) notes.push(`${label} removed: ${nameOf(r)}`);
    for (const [was, r] of diff.changed) {
      // A profile that only gained a gift says so (the chronicle line says when).
      const newGifts = key === "profiles" ? list(r.gifts).slice(list(was.gifts).length) : [];
      if (newGifts.length) notes.push(...newGifts.map((gift) => `Gift to ${nameOf(r)}: ${gift.quantity > 1 ? `${gift.quantity}× ` : ""}${text(gift.item, 60)}`));
      if (!newGifts.length || !same(without(was, ["gifts"]), without(r, ["gifts"]))) notes.push(`${label} updated: ${key === "children" ? `${nameOf(r)} (${text(r.mother, 40)})` : nameOf(r)}`);
    }
  }
  // His cults (household.js normalizeCult): founded, disbanded, changed, and who joined, left or changed rank.
  const cults = compare(b.cults, a.cults, (r) => fold(r.name));
  for (const r of cults.added) notes.push(`Cult founded: ${text(r.name, 60)}${r.members.length ? ` (${r.members.length})` : ""}`);
  for (const r of cults.removed) notes.push(`Cult disbanded: ${text(r.name, 60)}`);
  for (const [was, now] of cults.changed) {
    const members = compare(was.members, now.members, (r) => fold(r.name));
    for (const r of members.added) notes.push(`${text(now.name, 40)}: ${text(r.name, 60)} joins${r.rank ? ` as ${text(r.rank, 30)}` : ""}`);
    for (const r of members.removed) notes.push(`${text(now.name, 40)}: ${text(r.name, 60)} leaves`);
    for (const [m0, m1] of members.changed) notes.push(m0.rank !== m1.rank ? `${text(now.name, 40)}: ${text(m1.name, 60)} ${text(m0.rank, 30) || "unranked"} → ${text(m1.rank, 30) || "unranked"}` : `${text(now.name, 40)}: ${text(m1.name, 60)} updated`);
    for (const [key, label] of [["rules", "rules"], ["duties", "duties"], ["ranks", "ranks"], ["head", "head"], ["secret", "secrecy"]]) if (was[key] !== now[key]) notes.push(`${text(now.name, 40)}: ${label} changed`);
  }
  // What his three forms keep of his women (threeFormsRecords.js).
  const forms = compare(b.forms, a.forms, (r) => r.id);
  const formSaid = (r) => `${text(r.name, 60)}: ${{ order: "order", photo: "photo", video: "video", tattoo: "tattoo", terms: "arrangement", trying: "trying for a child", training: "training", says: "told", piercing: "piercing", fantasy: "fantasy" }[r.kind]}${r.what ? `, ${r.kind === "photo" ? { nude: "nude", during: "during sex", claim: "The Claim" }[r.what] : text(r.what, 60)}` : ""}`;
  for (const r of forms.added) notes.push(`${formSaid(r)}${r.kind === "says" ? "" : ` (${r.status})`}`);
  for (const r of forms.removed) notes.push(`${formSaid(r)} removed`);
  for (const [was, now] of forms.changed) notes.push(`${formSaid(now)}${was.status !== now.status ? ` (${now.status})` : " updated"}`);
  // The women from his past lives (mirrorsRecords.js).
  for (const now of a.mirrors) {
    const was = b.mirrors.find((mirror) => mirror.name === now.name);
    if (!was || same(was, now)) continue;
    const said = [now.knows !== was.knows ? (now.knows === "yes" ? "knows it is you" : now.knows === "suspects" ? "suspects it is you" : "does not know it is you") : "", now.back !== was.back ? (now.back ? "is yours again" : "is no longer yours") : "", now.husband?.left && !was.husband?.left ? `has left ${text(now.husband.name, 60)}` : "", now.hidden !== was.hidden ? `hidden account ${money(now.hidden)}` : "", list(now.picks).length > list(was.picks).length ? `has picked out ${text(now.picks.at(-1).name, 60)}` : ""].filter(Boolean);
    notes.push(`${text(now.name, 60)} ${said.join(", ") || "updated"}`);
  }
  // The little black book (dicksBookRecords.js).
  for (const pact of a.dick.pacts) { const was = b.dick.pacts.find((entry) => entry.name === pact.name); if (!was || !same(was, pact)) notes.push(`Call with ${text(pact.name, 60)}'s: ${{ talking: "still teasing", deal: "promised", paid: "done", "hung up": "she hung up" }[pact.status] || pact.status}`); }
  for (const entry of a.dick.names) if (!b.dick.names.some((other) => other.name === entry.name)) notes.push(`New name: ${text(entry.name, 60)}`);
  const contacts = compare(b.contacts.map((r) => without(r, ["lastSpoke", "id"])), a.contacts.map((r) => without(r, ["lastSpoke", "id"])), (r) => fold(r.name));
  for (const r of contacts.added) notes.push(`Contact added: ${text(r.name, 60)}${r.card ? " (black card)" : ""}`);
  for (const r of contacts.removed) notes.push(`Contact removed: ${text(r.name, 60)}`);
  for (const [was, now] of contacts.changed) {
    if (!was.card && now.card) notes.push(`${text(now.name, 60)}: given your black card`);
    else if (was.card && !now.card) notes.push(`${text(now.name, 60)}: black card taken back`);
    else if (!same(without(was, ["card"]), without(now, ["card"]))) notes.push(`Contact updated: ${text(now.name, 60)}`);
  }
  const arrangements = compare(b.arrangements, a.arrangements, (r) => fold(r.id || `${r.with} ${r.every}`));
  for (const r of arrangements.added) notes.push(`Arranged: ${text(r.with, 60)}, ${text(r.every, 40)}`);
  for (const r of arrangements.removed) notes.push(`Arrangement ended: ${text(r.with, 60)}, ${text(r.every, 40)}`);
  for (const [, r] of arrangements.changed) notes.push(`Arrangement updated: ${text(r.with, 60)}${r.active === false ? " (paused)" : ""}`);
  // Nights: how many more each woman has, by the log's own totals.
  const times = (h) => new Map(list(h.log?.rows).map((row) => [fold(row.name), { name: text(row.name, 60), times: Number(row.times) || 0 }]));
  const wasTimes = times(b);
  const nights = [];
  for (const [key, row] of times(a)) {
    const moved = row.times - (wasTimes.get(key)?.times || 0);
    if (moved) nights.push(`${row.name} ${moved > 0 ? "+" : ""}${moved}`);
  }
  for (const [key, row] of wasTimes) if (!times(a).has(key) && row.times) nights.push(`${row.name} −${row.times}`);
  if (nights.length) notes.push(`Nights: ${nights.join(", ")}`);
  // The rest of the log, which used to come out as a bare "Records changed" (HazePURPLEx, 2026-12-10): a row's other
  // columns, a row with no nights added or taken off, the dated nights themselves, the columns, and a Bride's own
  // lover record (kept for her nights, and left out of the lovers above). Only where nothing above told the change:
  // a logged night moves these too, and is told already.
  const told = notes.length;
  const rows = compare(list(b.log?.rows), list(a.log?.rows), (row) => fold(row.name));
  for (const row of rows.added) if (!(Number(row.times) || 0)) notes.push(`Log: + ${text(row.name, 60)}`);
  for (const row of rows.removed) if (!(Number(row.times) || 0)) notes.push(`Log: − ${text(row.name, 60)}`);
  for (const [was, now] of rows.changed) if (!same(without(was, ["times"]), without(now, ["times"]))) notes.push(`Log updated: ${text(now.name, 60)}`);
  if (!nights.length && !same(list(b.log?.nights), list(a.log?.nights))) {
    const counted = list(a.log?.nights).length - list(b.log?.nights).length;
    notes.push(counted < 0 ? `Nights log: ${-counted} entr${counted === -1 ? "y" : "ies"} removed` : counted > 0 ? `Nights log: ${counted} entr${counted === 1 ? "y" : "ies"} added` : "Nights log: entries edited");
  }
  if (!same(list(b.log?.columns), list(a.log?.columns))) notes.push("Log columns changed");
  const brideOwn = (h) => list(h.lovers).filter((row) => row.bride || b.brides.concat(a.brides).some((bride) => fold(bride.name) === fold(row.name)));
  const own = compare(brideOwn(b), brideOwn(a), (row) => fold(row.name));
  for (const row of [...own.added, ...own.removed, ...own.changed.map(([, now]) => now)]) notes.push(`Log record updated: ${text(row.name, 60)}`);
  if (told) notes.splice(told);
  const chronicle = compare(b.chronicle, a.chronicle, (r) => fold(r.id || `${r.date} ${r.text}`));
  for (const r of chronicle.added.slice(0, 3)) notes.push(`Chronicle${r.date ? ` (${dayOf(r.date)})` : ""}: ${clip(r.text, 90)}`);
  if (chronicle.added.length > 3) notes.push(`Chronicle: ${chronicle.added.length - 3} more entries`);
  if (chronicle.removed.length) notes.push(`Chronicle: ${chronicle.removed.length} entr${chronicle.removed.length === 1 ? "y" : "ies"} removed`);
  if (chronicle.changed.length) notes.push(`Chronicle: ${chronicle.changed.length} entr${chronicle.changed.length === 1 ? "y" : "ies"} edited`);
  if (!same(b.settings, a.settings)) notes.push("Household settings changed");
  // The Bedroom (runtime/bedroom.js): its rules, how scenes go, the voices and the practices.
  if (b.bedroom.rules !== a.bedroom.rules) notes.push("Bedroom: rules changed");
  if (b.bedroom.scenes !== a.bedroom.scenes) notes.push("Bedroom: how scenes are played changed");
  if (b.bedroom.body !== a.bedroom.body) notes.push("Bedroom: his body changed");
  for (const [key, label] of [["voices", "voice"], ["practices", "practice"]]) {
    const diff = compare(b.bedroom[key], a.bedroom[key], (r) => fold(r.name));
    for (const r of diff.added) notes.push(`Bedroom: + ${label} ${text(r.name, 60)}`);
    for (const r of diff.removed) notes.push(`Bedroom: − ${label} ${text(r.name, 60)}`);
    for (const [, r] of diff.changed) notes.push(`Bedroom: ${label} ${text(r.name, 60)} updated`);
  }
  return notes;
};

const characterNotes = (beforeRaw, afterRaw, currency) => {
  const b = normalizeCharacter(beforeRaw);
  const a = normalizeCharacter(afterRaw);
  const notes = [];
  const items = compare(b.possessions, a.possessions, (r) => fold(r.name));
  const many = (r) => (r.quantity > 1 ? `${r.quantity}× ` : "");
  for (const r of items.added) notes.push(`Possessions: + ${many(r)}${text(r.name, 60)} (${text(r.category, 30)})`);
  for (const r of items.removed) notes.push(`Possessions: − ${many(r)}${text(r.name, 60)}`);
  for (const [was, now] of items.changed) {
    if (was.quantity !== now.quantity) notes.push(`Possessions: ${text(now.name, 60)} ${was.quantity} → ${now.quantity}`);
    if (was.category !== now.category) notes.push(`Possessions: ${text(now.name, 60)} moved to ${text(now.category, 30)}`);
    if (was.wearing !== now.wearing) notes.push(`${now.wearing ? "Now wearing" : "No longer wearing"}: ${text(now.name, 60)}`);
    if (Boolean(was.carried) !== Boolean(now.carried) && !now.wearing && !was.wearing) notes.push(`${now.carried ? "Now on him" : "No longer on him"}: ${text(now.name, 60)}`);
    // (Where on him it is goes with being put on, taken or left; moved from one place to another it is a change of its own.)
    const told = ["quantity", "category", "wearing", "carried", "lastWorn", ...(was.wearing !== now.wearing || Boolean(was.carried) !== Boolean(now.carried) ? ["place", "inside", "location"] : [])];
    if (!same(without(was, told), without(now, told))) notes.push(`Possessions: ${text(now.name, 60)} updated`);
  }
  // What he built, and his robots (workers.js): one finished, renamed, sent to a job, or with something done.
  const builds = compare(b.builds, a.builds, (r) => text(r.id, 60) || fold(r.name));
  for (const r of builds.added) notes.push(`Workshop: + ${text(r.name, 60)}`);
  for (const r of builds.removed) notes.push(`Workshop: − ${text(r.name, 60)}`);
  for (const [was, now] of builds.changed) {
    const name = text(now.name, 60);
    if (was.name !== now.name) notes.push(`${text(was.name, 60)} is called ${name} now`);
    if (was.status !== now.status) notes.push(`${name}: ${now.status === "ready" ? (was.status === "broken" ? "mended" : "finished") : `Mark ${now.mark} begun`}`);
    if ((was.count || 1) !== (now.count || 1)) notes.push(`${name}: ${was.count || 1} → ${now.count || 1}`);
    if (!same(was.job, now.job)) notes.push(`${name}: ${now.job ? jobText(now.job) : "no job now"}`);
    if ((was.voice || "") !== (now.voice || "")) notes.push(now.voice ? `${name} can talk: ${text(now.voice, 80)}` : `${name}: no voice now`);
    if (now.coming && !same(was.coming, now.coming)) notes.push(`${name}: ${now.coming.count} more on the bench`);
    const did = list(now.history).at(-1);
    if (was.name === now.name && was.status === now.status && did && !same(did, list(was.history).at(-1))) notes.push(`${name}: ${text(did.text, 120)}`);
  }
  for (const [key, label] of [["businesses", "Business"], ["powers", "Power"]]) {
    const diff = compare(b[key], a[key], (r) => fold(r.name));
    for (const r of diff.added) notes.push(`${label} added: ${text(r.name, 60)}${r.secret ? " (secret)" : ""}`);
    for (const r of diff.removed) notes.push(`${label} removed: ${text(r.name, 60)}`);
    for (const [was, now] of diff.changed) {
      if (key === "powers") {
        // An always-on one's last day is kept and never told: it mattered, which is what it is for.
        const kept = ["uses", "lastUsed", "seenBy"];
        const use = list(now.uses).at(-1);
        if (use && !now.always && !same(now.uses, was.uses)) notes.push(`Power used: ${text(now.name, 60)}${use.note ? ` (${clip(use.note, 60)})` : ""}`);
        const saw = list(now.seenBy).filter((name) => !list(was.seenBy).includes(name));
        if (saw.length) notes.push(`Power seen: ${text(now.name, 60)}, by ${text(saw.join(", "), 120)}`);
        if (same(without(was, kept), without(now, kept))) continue;
      }
      // (Only money into or out of its account: how much. So "Your last order" in space is what he built, not that his firm was paid for it.)
      const purse = ["bank", "books", "taxable"];
      if (key === "businesses" && now.bank !== was.bank && same(without(was, purse), without(now, purse))) { notes.push(`${text(now.name, 60)}: ${money(now.bank - was.bank, currency)}`); continue; }
      notes.push(key === "businesses" && was.status !== now.status ? `Business: ${text(now.name, 60)} ${was.status} → ${now.status}` : key === "powers" && was.secret && !now.secret ? `Power revealed: ${text(now.name, 60)}` : `${label} updated: ${text(now.name, 60)}`);
    }
  }
  // The Warlord's Ledger (runtime/warlordsLedger.js): an enemy or a piece of turf added, struck off, or moved on.
  for (const [key, label] of [["rivals", "Blood Roll"], ["turf", "Turf"], ["gifts", "Gifts"], ["movements", "Movements"]]) {
    const diff = compare(b[key], a[key], (r) => fold(r.name));
    for (const r of diff.added) notes.push(`${label}: + ${text(r.name, 60)} (${r.status})`);
    for (const r of diff.removed) notes.push(`${label}: − ${text(r.name, 60)}`);
    for (const [was, now] of diff.changed) notes.push(was.status !== now.status ? `${label}: ${text(now.name, 60)} ${was.status} → ${now.status}` : `${label}: ${text(now.name, 60)} updated`);
  }
  const injuries = compare(b.health.injuries, a.health.injuries, (r) => fold(r.what));
  for (const r of injuries.added) notes.push(`Injured: ${text(r.what, 60)}${r.heals ? ` (heals ${r.heals})` : ""}`);
  for (const r of injuries.removed) notes.push(`Healed: ${text(r.what, 60)}`);
  // Who he is seen as: "Records changed" was all it said of it (a play-through, 2026-12-17).
  if (b.wearing !== a.wearing) notes.push(a.wearing ? `Now as ${a.identities.find((identity) => identity.id === a.wearing)?.name || "someone else"}` : "Back to himself");
  if (b.health.condition !== a.health.condition) notes.push(`Health: ${clip(a.health.condition, 80) || "well"}`);
  if (b.body !== a.body) notes.push("Body description changed");
  if (!same(b.appearance, a.appearance)) notes.push(`How you look: ${appearanceText(a) || "nothing set"}`);
  if (b.looks !== a.looks) notes.push(a.looks ? `How good-looking you are: ${a.looks} out of 10` : "How good-looking you are: not set");
  if (!same(b.settings, a.settings)) notes.push("Your settings changed");
  return notes;
};

// The rest of the sheet, which came out as a bare "Records changed": a new job, a course begun, the rent set up, cash taken, an identity made (2026-12-27).
// Apart from the notes above, because the time skip is told what changed beside his government (government.js governmentChangesSinceSkip), and it
// is told no more for these (`sheet` on the entry).
const EVERY_ONE = Object.freeze({ week: "a week", month: "a month", term: "a term", year: "a year" });
const sheetNotes = (beforeRaw, afterRaw, currency) => {
  const b = normalizeCharacter(beforeRaw);
  const a = normalizeCharacter(afterRaw);
  const notes = [];
  // `said`: what is told of one that is new, and of one that changed ("" where only something small did).
  const told = (label, was, now, { fresh = () => "", moved = () => "", kept = [] } = {}) => {
    const diff = compare(was, now, (r) => fold(r.name));
    for (const r of diff.added) notes.push(`${label}: + ${text(r.name, 60)}${fresh(r) ? `, ${fresh(r)}` : ""}${r.secret ? " (secret)" : ""}`);
    for (const r of diff.removed) notes.push(`${label}: − ${text(r.name, 60)}`);
    for (const [from, to] of diff.changed) {
      if (from.status !== to.status) notes.push(`${label}: ${text(to.name, 60)} ${from.status} → ${to.status}`);
      else if (moved(from, to)) notes.push(`${label}: ${text(to.name, 60)} ${moved(from, to)}`);
      else if (!same(without(from, kept), without(to, kept))) notes.push(`${label}: ${text(to.name, 60)} updated`);
    }
  };
  const flow = (r) => `${money(r.kind === "income" ? r.amount : -r.amount, currency)} ${EVERY_ONE[r.every] || `every ${text(r.every, 20)}`}`;
  told("Regular money", b.regular, a.regular, { fresh: flow, moved: (was, now) => (flow(was) !== flow(now) ? flow(now) : "") });
  const wage = (r) => (r.pay ? `${money(r.pay, currency)} a year` : "");
  told("Job", b.jobs, a.jobs, { fresh: (r) => [text(r.role, 60), wage(r)].filter(Boolean).join(", "), moved: (was, now) => (was.pay !== now.pay ? wage(now) || "unpaid" : "") });
  told("Studies", b.studies, a.studies, { fresh: (r) => text(r.subject, 60) });
  told("Identity", b.identities, a.identities, { kept: ["fortune", "cash"] });
  for (const now of a.identities) {
    const was = b.identities.find((one) => fold(one.name) === fold(now.name)) || { fortune: 0, cash: 0 };
    if (was.fortune !== now.fortune) notes.push(`${text(now.name, 60)}'s account: ${money(now.fortune - was.fortune, currency)}`);
    if (was.cash !== now.cash) notes.push(`${text(now.name, 60)}'s cash: ${money(now.cash - was.cash, currency)}`);
  }
  if (b.cash !== a.cash) notes.push(`Cash on you: ${money(a.cash - b.cash, currency)}`);
  // (His month so far moves with every day: said only where nothing else did, or it would read "Records changed".)
  const owed = [b, a].map((c) => c.debts?.reduce((sum, one) => sum + one.sum, 0) || 0);
  if (Math.round((owed[1] - owed[0]) * 100)) notes.push(`What you owe: ${money(owed[1] - owed[0], currency)}`);
  told("Outfits", b.outfits, a.outfits);
  told("Your AIs", b.ais, a.ais, { kept: ["memory"] });
  told("Suits", b.suits, a.suits);
  told("Places", b.places, a.places);
  if (b.born !== a.born) notes.push(a.born ? `Born ${a.born}` : "Date of birth cleared");
  if (!notes.length && !same(b.month, a.month)) notes.push("Pay and bills counted up for the 1st");
  return notes;
};

const scienceNotes = (beforeRaw, afterRaw) => {
  const b = normalizeScience(beforeRaw);
  const a = normalizeScience(afterRaw);
  const notes = [];
  const tree = compare(b.tree, a.tree, (r) => fold(r.name));
  if (tree.added.length) notes.push(`Tech tree: + ${tree.added.slice(0, 4).map((r) => text(r.name, 40)).join(", ")}${tree.added.length > 4 ? ` and ${tree.added.length - 4} more` : ""}`);
  if (tree.removed.length) notes.push(`Tech tree: − ${tree.removed.slice(0, 4).map((r) => text(r.name, 40)).join(", ")}${tree.removed.length > 4 ? ` and ${tree.removed.length - 4} more` : ""}`);
  if (tree.changed.length) notes.push(`Tech tree: ${tree.changed.length} technolog${tree.changed.length === 1 ? "y" : "ies"} edited`);
  const research = compare(b.research, a.research, (r) => fold(r.tech));
  for (const r of research.added) notes.push(`Research started: ${text(r.tech, 60)}${r.lab ? ` at ${text(r.lab, 50)}` : ""}`);
  for (const r of research.removed) notes.push(`Research ended: ${text(r.tech, 60)}`);
  for (const [was, now] of research.changed) {
    if (Math.round(Number(was.progress) || 0) !== Math.round(Number(now.progress) || 0)) notes.push(`Research: ${text(now.tech, 60)} ${Math.round(Number(was.progress) || 0)}% → ${Math.round(Number(now.progress) || 0)}%`);
    else if (!same(without(was, ["progress"]), without(now, ["progress"]))) notes.push(`Research updated: ${text(now.tech, 60)}${!was.stalled && now.stalled ? " (stalled)" : ""}`);
  }
  for (const r of compare(b.discoveries, a.discoveries, (r) => fold(r.name)).added) notes.push(`Discovery: ${text(r.name, 60)}${r.field ? ` (${text(r.field, 30)})` : ""}`);
  for (const [key, label] of [["labs", "Lab"], ["scientists", "Scientist"]]) {
    const diff = compare(b[key], a[key], (r) => fold(r.name));
    for (const r of diff.added) notes.push(`${label} added: ${text(r.name, 60)}`);
    for (const r of diff.removed) notes.push(`${label} removed: ${text(r.name, 60)}`);
    for (const [, r] of diff.changed) notes.push(`${label} updated: ${text(r.name, 60)}`);
  }
  const rivals = compare(b.rivals, a.rivals, (r) => fold(r.id || `${r.country} ${r.name}`));
  for (const r of rivals.added) notes.push(`Rival: ${text(r.country, 40)}, ${clip(r.name, 60)}`);
  if (!same(b.settings, a.settings)) notes.push("Science settings changed");
  return notes;
};
const scheduleNotes = (beforeRaw, afterRaw) => {
  const b = schedulePlan(beforeRaw);
  const a = schedulePlan(afterRaw);
  const notes = [];
  const entries = compare(b.entries, a.entries, (r) => `${r.kind} ${fold(r.what)}`);
  for (const r of entries.added) notes.push(`Schedule: + ${r.kind} ${text(r.what, 60)}${r.where ? ` (${text(r.where, 40)})` : ""}, ${text(r.every, 30)}`);
  for (const r of entries.removed) notes.push(`Schedule: − ${r.kind} ${text(r.what, 60)}`);
  for (const [was, now] of entries.changed) notes.push(`Schedule: ${now.kind} ${text(now.what, 60)}${was.active && !now.active ? " paused" : !was.active && now.active ? " resumed" : " updated"}`);
  const away = compare(b.away, a.away, (r) => `${r.date} ${fold(r.where)}`);
  for (const r of away.added) notes.push(`Away ${dayOf(r.date)}${r.until ? ` to ${dayOf(r.until)}` : ""}${r.where ? `: ${text(r.where, 50)}` : ""}`);
  for (const r of away.removed) notes.push(`Away on ${dayOf(r.date)} cancelled`);
  for (const [, r] of away.changed) notes.push(`Away on ${dayOf(r.date)} updated`);
  if (b.settings.home !== a.settings.home) notes.push(`Home: ${text(a.settings.home, 60) || "none"}`);
  // His Week Planner's plans (schedule.js): made, dropped, and what a time skip said came of them.
  const plans = compare(b.plans || [], a.plans || [], (r) => r.id);
  for (const r of plans.added) notes.push(`Plan: + ${text(r.what, 60)} (${dayOf(r.date)}${r.part ? ` ${r.part}` : ""})`);
  for (const r of plans.removed) if (r.status === "planned") notes.push(`Plan: − ${text(r.what, 60)} (${dayOf(r.date)})`);
  for (const [was, now] of plans.changed) notes.push(was.status !== now.status ? `${text(now.what, 60)} (${dayOf(now.date)}): ${now.status}${now.outcome ? `, ${text(now.outcome, 80)}` : ""}` : `Plan: ${text(now.what, 60)} (${dayOf(now.date)}) updated`);
  return notes;
};
// The inner circle and friends (runtime/circle.js): who joined or left, a new deed, and what else changed on a card.
const circleNotes = (beforeRaw, afterRaw) => {
  const b = normalizeCircle(beforeRaw);
  const a = normalizeCircle(afterRaw);
  const notes = [];
  const people = compare(b.people, a.people, (r) => fold(r.name));
  const column = (r) => ({ friend: "Friends", secret: "Secret agents", people: "People" }[r.group] || "Your circle");
  for (const r of people.added) notes.push(`${column(r)}: + ${text(r.name, 60)}`);
  for (const r of people.removed) notes.push(`${column(r)}: − ${text(r.name, 60)}`);
  for (const [was, now] of people.changed) {
    const told = notes.length;
    const fresh = newDeeds(was.deeds, now.deeds).map((d) => brief(d.text));
    if (fresh.length) notes.push(`${text(now.name, 60)}: ${fresh.join("; ")}`);
    // A time skip that left one of them at work without a word (circle.js settleCircleWork).
    if (now.quiet && now.quiet !== was.quiet) notes.push(`No word from ${text(now.name, 60)} this period`);
    // What changed, by name ("Sable: where: Republic Defence Citadel"), not a bare "updated" beside the deed.
    // (ordersPeriods is the game's count of periods its orders have stood, circle.js: never a change of his.)
    // (lastSeen moves with any line about one of the People: never a change worth its own note.)
    // (adultBefore is the game's own note that somebody was an adult, ageRight.js: never a change of his.)
    // (What they are to him, told as a move: "Clemency: talking → dating". Its history and its secrecy go with it.)
    if (was.stage !== now.stage) notes.push(`${text(now.name, 60)}: ${was.stage || "not met"} → ${now.stage || "not met"}`);
    // (What they are after, how it stands and what they owe him: a line of its own, runtime/wants.js.)
    const want = wantNote(was, now, text(now.name, 60));
    if (want) notes.push(text(want, 240));
    const stageOnly = [...WANT_KEYS, "stage", "stages", "hush", ...(was.stage !== now.stage && [was.group, now.group].every((group) => ["people", "friend"].includes(group)) ? ["group"] : [])];
    if (!same(without(was, ["deeds", "quiet", "ordersPeriods", "lastSeen", "adultBefore", ...stageOnly]), without(now, ["deeds", "quiet", "ordersPeriods", "lastSeen", "adultBefore", ...stageOnly]))) {
      const fields = Object.keys(now).filter((key) => !["deeds", "quiet", "status", "id", "ordersPeriods", "lastSeen", "adultBefore", ...stageOnly].includes(key) && !same(was[key], now[key]));
      notes.push(was.status !== now.status ? `${text(now.name, 60)} now ${now.status}`
        : fields.length === 1 && typeof now[fields[0]] === "string" && now[fields[0]] ? `${text(now.name, 60)}: ${fields[0]}: ${text(now[fields[0]], 60)}`
        : `${text(now.name, 60)} updated${fields.length ? ` (${fields.join(", ")})` : ""}`);
    }
    // Its "no word" taken off, and nothing else said of it.
    if (notes.length === told && was.quiet && !now.quiet) notes.push(`${text(now.name, 60)}: heard from again`);
  }
  return notes;
};
// His government's institutions (runtime/government.js): set up, removed, renamed, made real, changed, a deed, a silence.
const governmentNotes = (beforeRaw, afterRaw) => {
  const b = normalizeGovernment(beforeRaw);
  const a = normalizeGovernment(afterRaw);
  const notes = [];
  const diff = compare(b.institutions, a.institutions, (r) => fold(r.name));
  // A card under a new name is the same card (its id), renamed: not one set up and one removed (review, 2026-12-10).
  const renamed = diff.removed.map((was) => [was, diff.added.find((now) => now.id && now.id === was.id)]).filter(([, now]) => now);
  for (const r of diff.added) if (!renamed.some(([, now]) => now === r)) notes.push(`Government: + ${text(r.name, 60)}${r.status === "planned" ? " (planned)" : ""}`);
  for (const r of diff.removed) if (!renamed.some(([was]) => was === r)) notes.push(`Government: − ${text(r.name, 60)}`);
  for (const [was, now] of renamed) notes.push(`Government: ${text(was.name, 60)} renamed ${text(now.name, 60)}`);
  for (const [was, now] of [...diff.changed, ...renamed]) {
    const told = notes.length;
    const fresh = newDeeds(was.deeds, now.deeds).map((d) => brief(d.text));
    if (fresh.length) notes.push(`${text(now.name, 60)}: ${fresh.join("; ")}`);
    if (was.status !== now.status) notes.push(`${text(now.name, 60)} now ${now.status}`);
    if (now.quiet && now.quiet !== was.quiet) notes.push(`No word from ${text(now.name, 60)} this period`);
    if (was.founded !== now.founded) notes.push(`${text(now.name, 60)}: founded ${now.founded || "date cleared"}`);
    // Which fields changed, as the circle's say, not a bare "updated" (review, 2026-12-10).
    const fields = Object.keys(now).filter((key) => !["deeds", "quiet", "status", "founded", "id", "name"].includes(key) && !same(was[key], now[key]));
    if (fields.length) notes.push(fields.length === 1 && fields[0] === "head" && now.head ? `${text(now.name, 60)}: head: ${text(now.head, 60)}` : `${text(now.name, 60)} updated (${fields.join(", ")})`);
    if (notes.length === told && was.quiet && !now.quiet) notes.push(`${text(now.name, 60)}: heard from again`);
  }
  return notes;
};
// Where the person the player plays lives, and his own stats (runtime/person.js): a move, and each stat that moved.
const personNotes = (before, after) => {
  const was = normalizePerson(before);
  const now = normalizePerson(after);
  const notes = [];
  if (was.home !== now.home) notes.push(now.home ? (was.home ? `Moved from ${text(was.home, 60)} to ${text(now.home, 60)}` : `Lives in ${text(now.home, 60)}`) : "Home cleared");
  for (const stat of now.stats) {
    // (The new bars count in tenths, and a session at the gym is 1.3: yourStats.js.)
    const standing = (person) => (!Object.hasOwn(person.values, stat.key) ? null : person.yours && isYourBar(stat.key) ? Math.round(barValue({ person }, stat.key) * 10) / 10 : person.values[stat.key]);
    const a = standing(was), b = standing(now);
    if (a === b) continue;
    notes.push(stat.kind === "currency" && Number.isFinite(a) && Number.isFinite(b) ? `${text(stat.label, 60)}: ${money(b - a, stat.prefix || stat.suffix ? { prefix: stat.prefix || "", suffix: stat.suffix || "" } : undefined)}` : `${text(stat.label, 60)}: ${number(a)} → ${number(b)}`);
  }
  return notes;
};
// His ventures (runtime/ventures.js): started, closed, their audience moved, a release out or planned, a stage reached.
const venturesNotes = (beforeRaw, afterRaw) => {
  const b = normalizeVentures(beforeRaw);
  const a = normalizeVentures(afterRaw);
  const notes = [];
  if (!same(b.enterprise, a.enterprise)) notes.push("Business operations changed");
  const all = compare(b.ventures, a.ventures, (r) => r.id);
  for (const r of all.added) notes.push(`Ventures: + ${text(r.name, 60)}`);
  for (const r of all.removed) notes.push(`Ventures: − ${text(r.name, 60)}`);
  for (const [was, now] of all.changed) {
    const told = notes.length;
    if (was.audience !== now.audience) notes.push(`${text(now.name, 60)}: ${was.audience.toLocaleString("en-GB")} → ${now.audience.toLocaleString("en-GB")}`);
    if (was.stage !== now.stage) notes.push(`${text(now.name, 60)} now ${now.stage}`);
    if (now.sites && was.sites && was.sites !== now.sites) notes.push(`${text(now.name, 60)}: ${was.sites} → ${now.sites} locations`);
    for (const said of now.openIn || []) if (!(was.openIn || []).includes(said)) notes.push(`${text(now.name, 60)}: opens in ${text(said, 60)}`);
    const releases = compare(was.releases, now.releases, (r) => r.id);
    for (const r of releases.added) notes.push(`${text(now.name, 60)}: ${r.status === "out" ? "released" : "release planned"} ${text(r.what, 60)}`);
    for (const [old, rel] of releases.changed) if (old.status !== rel.status) notes.push(`${text(now.name, 60)}: ${text(rel.what, 60)} out${rel.result ? `, ${text(rel.result, 60)}` : ""}`);
    if (notes.length === told && !same(without(was, ["history", "earned", "idle"]), without(now, ["history", "earned", "idle"]))) notes.push(`${text(now.name, 60)} updated`);
  }
  return notes;
};
// His deals, and what he has settled (runtime/deals.js).
const DEAL_SAID = { accepted: "signed", declined: "you walked away", off: "they pulled out", ended: "ended", quiet: "went quiet", talking: "open again" };
const dealsNotes = (beforeRaw, afterRaw) => {
  const b = normalizeDeals(beforeRaw);
  const a = normalizeDeals(afterRaw);
  const notes = [];
  const all = compare(b.deals, a.deals, (r) => r.id);
  for (const r of all.added) notes.push(`Deals: + ${text(r.with, 60)}`);
  for (const r of all.removed) notes.push(`Deals: − ${text(r.with, 60)}`);
  for (const [was, now] of all.changed) {
    if (was.status !== now.status) notes.push(`Deal with ${text(now.with, 60)}: ${DEAL_SAID[now.status]}`);
    else if (now.ready && !was.ready) notes.push(`${text(now.with, 60)} said yes to your terms`);
    else if (!same(without(was, ["history", "earned", "once"]), without(now, ["history", "earned", "once"]))) notes.push(`Deal with ${text(now.with, 60)} updated`);
  }
  const offers = compare(b.offers || [], a.offers || [], (r) => r.id);
  for (const r of offers.added) notes.push(`${text(r.who, 60)} offers ${Math.round(r.money).toLocaleString("en-GB")} for ${r.kind === "whole" ? text(r.what, 60) : `${r.percent}% of ${text(r.what, 60)}`}`);
  for (const [was, now] of offers.changed) notes.push(`${text(now.who, 60)}: ${was.status !== now.status ? { accepted: "you took the offer", refused: "you said no", gone: "the offer ran out" }[now.status] || now.status : now.money > was.money ? `up to ${Math.round(now.money).toLocaleString("en-GB")}` : "that's their last word"}`);
  for (const one of a.floats || []) if (!(b.floats || []).some((was) => was.company === one.company)) notes.push(`${text(one.company, 60)} is on the stock market`);
  const press = compare(b.press, a.press, (r) => r.id);
  for (const r of press.added) notes.push(r.status === "asked" ? `${text(r.outlet, 60)} wants to interview you` : `Press: + ${text(pressTitle(r), 60)}`);
  for (const r of press.removed) notes.push(`Press: − ${text(pressTitle(r), 60)}`);
  for (const [was, now] of press.changed) if (was.status !== now.status) notes.push(`${text(pressTitle(now), 60)}: ${{ refused: "they said no", declined: "you said no", waiting: "you said yes" }[now.status] || PRESS_VERDICTS[now.verdict] || now.status}`);
  const [had, has] = [b.pressOfficer, a.pressOfficer];
  if (has && has.name !== had?.name) notes.push(`${text(has.name, 60)} is your press officer`);
  else if (had && !has) notes.push(`${text(had.name, 60)} is no longer your press officer`);
  else if (has && has.salary !== had.salary) notes.push(`${text(has.name, 60)}: ${Math.round(has.salary).toLocaleString("en-GB")} a year`);
  const settled = compare(b.decisions, a.decisions, (r) => r.id);
  for (const r of settled.added) notes.push(`Settled: ${text(r.what, 80)}`);
  for (const r of settled.removed) notes.push(`No longer settled: ${text(r.what, 80)}`);
  for (const [, now] of settled.changed) notes.push(`Settled: ${text(now.what, 80)}`);
  return notes;
};
// The units he makes and lets go (units.js).
const unitsMoved = (before, after) => {
  const was = normalizeUnits(before), now = normalizeUnits(after), all = (unit) => (unit?.made || []).reduce((sum, lot) => sum + lot.count, 0);
  return [...new Set([...now, ...was].map((unit) => unit.name))].flatMap((name) => { const by = all(now.find((unit) => unit.name === name)) - all(was.find((unit) => unit.name === name)); return by ? [`${Math.abs(by).toLocaleString("en-GB")} ${name} ${by > 0 ? "made" : "let go"}`] : []; });
};
const NOTES_OF = {
  domesticEligibility: () => ["Council eligibility confirmed"],
  domesticPolitics: () => ["Political career or office updated"],
  laws: () => ["Legislation updated"],
  // What he did for a side of a vote (votes.js), and how his country feels about its government (countrySums.js).
  gangs: gangsMoved,
  plots: plotsMoved,
  web: webMoved,
  house: houseMoved,
  taken: takenMoved, ownMarkers: markersMoved, lifeCards: cardsMoved, freight: freightMoved, schemes: schemesMoved,
  votes: votesMoved, countrySums: () => ["How the country feels about its government changed"], regions: () => ["How one part of the country is doing changed"], warOrders: () => ["Your part in a war changed"], hisUnits: unitsMoved, hisSpace: spaceMoved, spaceOwners: () => ["What others have in space changed"], spaceShared: () => [], net: netMoved, hisFormations: () => ["Your formations changed"], religions: religionsMoved,
  offices: (before, after) => Object.entries(officesMoved(before, after)).slice(0, 4).map(([country, was]) => {
    const now = after?.politicalActors?.byPolity?.[country], name = (holder) => (typeof holder === "string" ? holder : holder?.name) || "nobody";
    const office = ["headOfGovernment", "headOfState"].find((key) => name(was[key]) !== name(now?.government?.[key]));
    return office ? `${country}'s ${office === "headOfState" ? "head of state" : "head of government"}: ${name(was[office])} → ${name(now.government?.[office])}` : `Who leads ${country} changed`;
  }),
  // The storylines of his life he let go of or took up again (lifeThreads.js).
  lifeThreads: (b, a) => {
    const [was, now] = [droppedThreads(b), droppedThreads(a)];
    const among = (names, name) => names.some((one) => one.toLowerCase() === name.toLowerCase());
    return [
      ...now.filter((name) => !among(was, name)).map((name) => `Storyline let go: ${name}`),
      ...was.filter((name) => !among(now, name)).map((name) => `Storyline taken up again: ${name}`),
    ];
  },
  nature: (before, after) => Object.entries(after?.people || {}).filter(([key, row]) => JSON.stringify(row?.hand) !== JSON.stringify(before?.people?.[key]?.hand)).map(([key, row]) => (key === "you" ? "What you are like was set by you" : `What ${text(row?.shown || row?.name, 80)} is like was set by you`)),
  sceneDrive: () => ["Drive and meeting history updated"], sceneKeeps: () => ["What the last night left changed"], paths: () => ["Path orders changed"], advisorOrders: () => ["Advisor order recorded"], household: householdNotes, character: characterNotes, science: scienceNotes, schedule: scheduleNotes, circle: circleNotes, government: governmentNotes, person: personNotes, ventures: venturesNotes, deals: dealsNotes, sceneNights: () => ["Scene memories changed"], phone: (b, a) => [...(phoneContactSnapshot(b, a).length ? ["Contact state changed"] : []),
    ...phoneSentSnapshot(b, a).map(({ key, sent }) => `Sent to ${text(list(a?.threads).find((thread) => phoneContactKey(thread) === key)?.author, 60)}: ${text(sent.sent || sent.gift, 120)}`)] };

// The player's stats as one flat map of their numbers ("customStats.fortune": 1000000).
const flat = (value, prefix = "", into = {}) => {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    for (const [key, inner] of Object.entries(value)) flat(inner, prefix ? `${prefix}.${key}` : key, into);
  } else if (typeof value === "number" && Number.isFinite(value) && prefix) {
    into[prefix] = value;
  }
  return into;
};
const statMoves = (before, after, player) => {
  if (!player) return {};
  const was = flat(before?.countryStats?.[player]);
  const now = flat(after?.countryStats?.[player]);
  return Object.fromEntries([...new Set([...Object.keys(was), ...Object.keys(now)])]
    .filter((key) => was[key] !== now[key])
    .map((key) => [key, [was[key] ?? null, now[key] ?? null]]));
};
// A stat's name for the player: its own, or with its group's where its own says nothing alone ("Population total",
// "Military land"); and its number as he reads it (13,210,073, 79,543.19).
const words = (value) => String(value).replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase();
const VAGUE = new Set(["total", "land", "sea", "air", "quality", "count", "value", "level", "share", "rate"]);
const statName = (key) => {
  const parts = key.split(".");
  const name = parts.at(-1);
  const group = parts.length > 1 && parts.at(-2) !== "customStats" ? parts.at(-2) : "";
  const label = group && VAGUE.has(name) ? `${words(group)} ${words(name)}` : words(name);
  return label.replace(/\bgdp\b/g, "GDP").replace(/^./, (c) => c.toUpperCase());
};
const number = (value) => (value === null || value === undefined ? "none"
  : Number.isFinite(value) ? value.toLocaleString("en-US", { maximumFractionDigits: Math.abs(value) >= 1000 ? 0 : 2 }) : String(value));
// Never the growth engine's own bookkeeping (`continuity`: remainders, anchors, rates), which game 22's Changes tab
// showed as "Anchor Value: none → 0" (HazePURPLEx, 2026-12-10). It is still kept with the change, so an undo puts it
// back with the stats it moved.
const statNotes = (stats, fortuneStat, currency) => Object.entries(stats).filter(([key]) => !key.startsWith("continuity.")).map(([key, [was, now]]) => {
  const name = key.split(".").at(-1);
  if (name === fortuneStat && Number.isFinite(was) && Number.isFinite(now)) return `Fortune: ${money(now - was, currency)}`;
  return `${statName(key)}: ${number(was)} → ${number(now)}`;
});

// What changed in the records between two worlds: { notes, sections, stats }. Stats only where a record changed too.
export const describeRecordChanges = (before, after, { player = "" } = {}) => {
  // A contact's last-spoken date alone is no change worth an entry (the game dates it as he writes, and a report dates
  // every woman it names): a reply that moved nothing else is no "Records changed" (review, 2026-12-10).
  const compared = (key, value) => {
    const normalized = NORMALIZE[key](value);
    // (Nor the circle's note of what each person's lists said at the last sync, people.js: the game's bookkeeping.)
    if (key === "circle") return without(normalized, ["synced"]);
    // (Nor the last day an always-on power mattered, kept only so that the story is reminded of it: HazePURPLEx, 2026-12-17.)
    if (key === "character") return { ...normalized, powers: normalized.powers.map((power) => (power.always ? without(power, ["uses", "lastUsed"]) : power)) };
    // (Nor the day what he has on the Net stands at, which every skip moves: net/kept.js.)
    if (key === "net") return netSaid(value);
    // (Nor a pregnancy nobody has been told of yet: expecting.js.)
    return key === "household" ? { ...without(normalized, ["expecting"]), contacts: normalized.contacts.map((contact) => without(contact, ["lastSpoke"])) } : normalized;
  };
  const sections = RECORD_SECTIONS.filter((key) => key === "phone"
    ? phoneContactSnapshot(before?.phone, after?.phone).length + phoneSentSnapshot(before?.phone, after?.phone).length > 0
    : key === "offices" ? Object.keys(officesMoved(before, after)).length > 0
    : !same(compared(key, before?.[key]), compared(key, after?.[key])));
  const stats = sections.length ? statMoves(before, after, player) : {};
  const fortuneStat = normalizeCharacter(after?.character).settings.fortuneStat;
  const row = personStatRow(after?.person, fortuneStat);
  const currency = row && (row.prefix || row.suffix) ? { prefix: row.prefix || "", suffix: row.suffix || "" } : undefined;
  const sheet = sections.includes("character") ? sheetNotes(before?.character, after?.character, currency) : [];
  const notes = sections.flatMap((key) => [...NOTES_OF[key](sectionOf(before, key), sectionOf(after, key), ...(key === "hisSpace" ? [after] : key === "character" ? [currency] : [])), ...(key === "character" ? sheet : [])]);
  return { notes: [...notes, ...statNotes(stats, fortuneStat, currency)].slice(0, NOTES_MOST), sections, stats, sheet };
};

const newId = () => `change-${globalThis.crypto?.randomUUID?.() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}`;

// Keep the per-step receipt with the same journal entry as its undo snapshot.
// No provider text or player request is copied into this metadata.
const filingOf = value => Array.isArray(value) && value.length ? {
  filing: value.slice(0,40).map(row=>({
    id:text(row?.id,120),
    status:["saved","pending","blocked","failed"].includes(row?.status) ? row.status : "failed",
    ...(["completed","partially_completed","already_processed","pending","blocked","failed","rolled_back"].includes(row?.outcome)
      ? {outcome:row.outcome} : {}),
    ...(Number.isSafeInteger(row?.quantity) ? {quantity:row.quantity} : {}),
    ...(Number.isSafeInteger(row?.totalMinor) ? {totalMinor:row.totalMinor} : {}),
    ...(row?.recipient ? {recipient:text(row.recipient,80)} : {}),
    ...(row?.operation ? {operation:text(row.operation,32)} : {}),
    text:text(row?.text,300),
  })),
} : {};

export const normalizeRecordChanges = (value) => list(value)
  .filter((entry) => entry && typeof entry === "object" && text(entry.id, 120))
  .map((entry) => ({
    id: text(entry.id, 120),
    ...filingOf(entry.filing),
    at: text(entry.at, 40),
    date: text(entry.date, 20),
    round: Number.isSafeInteger(entry.round) ? entry.round : 0,
    source: text(entry.source, 80) || "Unknown",
    player: text(entry.player, 120),
    ...(text(entry.messageId, 160) ? { messageId: text(entry.messageId, 160) } : {}),
    notes: list(entry.notes).map((note) => text(note, 300)).filter(Boolean).slice(0, NOTES_MOST),
    ...(list(entry.sheet).length ? { sheet: list(entry.sheet).map((note) => text(note, 300)).filter(Boolean).slice(0, NOTES_MOST) } : {}),
    ...(list(entry.unsaved).length ? { unsaved: list(entry.unsaved).map((note) => text(note, 300)).filter(Boolean).slice(0, 6) } : {}),
    sections: list(entry.sections).map(sectionNow).filter((key) => RECORD_SECTIONS.includes(key)),
    stats: entry.stats && typeof entry.stats === "object" && !Array.isArray(entry.stats) ? entry.stats : {},
    ...(entry.snapshot && typeof entry.snapshot === "object" && !Array.isArray(entry.snapshot) ? { snapshot: entry.snapshot.high ? { ...entry.snapshot, taken: entry.snapshot.high } : entry.snapshot } : {}),
    ...(entry.grew && typeof entry.grew === "object" && !Array.isArray(entry.grew) ? { grew: entry.grew } : {}),
    undoable: entry.undoable !== false,
    ...(entry.undone === true ? { undone: true, undoneAt: text(entry.undoneAt, 40) } : {}),
  }))
  .slice(-RECORD_CHANGES_MOST);

// Only the newest RECORD_UNDO_MOST undoable entries keep what they need to be undone, and none that no undo can reach any more: a time skip has changed the
// same records since (undoPlanFor: that turn is rolled back instead, which brings back the save as it was). In a long game each of his orders in space kept
// a third of a megabyte, twelve of them two thirds of the save, and all of it was written again at every press.
const trimSnapshots = (entries) => {
  let kept = 0;
  // Of the entries after the one looked at: what those that can't be undone have changed, and what goes back with any that would have to go back too.
  const shut = new Set();
  return entries.slice().reverse().map((entry) => {
    const lost = !entry.undone && (!entry.undoable || entry.sections.some((key) => shut.has(key)));
    if (lost) for (const key of entry.sections) shut.add(key);
    if (!entry.snapshot) return entry;
    if (!lost && entry.undoable && !entry.undone && kept < RECORD_UNDO_MOST) {
      kept += 1;
      return entry;
    }
    const { snapshot, ...rest } = entry;
    return rest;
  }).reverse();
};

// `after` with an entry for what changed since `before`, in its records; `after` as it is where nothing did.
// The days his bars were last built on, and how he was on form, before what this built: put back with it (yourStats.js ungrown).
const lastBuilt = (before, after) => {
  const was = before?.person?.yours || {}, now = after?.person?.yours || {};
  const last = Object.fromEntries(Object.entries(now.last || {}).filter(([key, on]) => was.last?.[key] !== on).map(([key]) => [key, was.last?.[key] || ""]));
  return { ...(Object.keys(last).length ? { last } : {}), ...(same(was.form, now.form) ? {} : { form: { was: was.form || null, made: now.form || null } }) };
};
// `says`: what came of it, in the words of whatever did it. It stands where there would only be a line that says nothing.
const SAYS_NOTHING = new Set([SPACE_CHANGED, "What others have in space changed"]);
const saidIn = (notes, says) => { const more = says ? notes.filter((note) => !SAYS_NOTHING.has(note)) : notes; return says && (!notes.length || more.length < notes.length) ? [says, ...more] : notes.length ? notes : ["Records changed"]; };
const PEOPLE_LISTS = ["circle", "household", "phone"];
export const withRecordChange = (before, asGiven, { id = "", source = "", date = "", round = 0, player = "", messageId = "", undoable = true, at = "", filing = null, says = "" } = {}) => {
  if (!asGiven || typeof asGiven !== "object") return asGiven;
  const given = withDeathDays(before, asGiven, text(date, 20));
  // What it makes of the people on his lists is part of it: somebody he has now met, in the words of their card. It was worked out only as the
  // world was saved, after this had been written down, and an Undo left it as it was (BUGS.md B-510).
  const settles = undoable !== false && PEOPLE_LISTS.some((key) => given[key] !== before?.[key]) && describeRecordChanges(before, given, { player }).sections.length > 0
    && same(withPeopleInLine(before)?.circle ?? null, before?.circle ? normalizeCircle(before.circle) : null);   // (one the game has read; a file read raw is brought into line as it is saved)
  const settled = undoable === false ? given : withMetByPlans(before, settles ? withPeopleInLine(given) : given);
  // (And what follows a new leader, which is worked out as the world is saved too: gameState.js.)
  const changed = undoable !== false && Object.keys(officesMoved(before, settled)).length ? withNewLeaders(before, settled, { date: text(date, 20) }) : settled;
  // What he did builds him (growing.js); a time skip has counted its own by now. Kept apart from the records it changed, as his money is, so that
  // undoing a deal doesn't take back all else that has built him since. (Where his own stats changed as well, the snapshot of them holds it all.)
  const count = undoable === false ? { world: changed, grew: [] } : grown(before, changed, { to: text(date, 20), player: text(player, 120) }), after = count.world;
  const plain = describeRecordChanges(before, changed, { player }), apart = after !== changed && !plain.sections.includes("person");
  const { notes, sections, stats, sheet } = after === changed ? plain : apart ? { ...plain, notes: [...plain.notes, ...NOTES_OF.person(sectionOf(before, "person"), sectionOf(after, "person"))].slice(0, NOTES_MOST) } : describeRecordChanges(before, after, { player });
  if (!sections.length) return after;
  const entry = {
    id: text(id, 120) || newId(),
    ...filingOf(filing),
    at: at || new Date().toISOString(),
    date: text(date, 20),
    round: Number.isSafeInteger(round) ? round : 0,
    source: text(source, 80) || "Unknown",
    player: text(player, 120),
    ...(text(messageId, 160) ? { messageId: text(messageId, 160) } : {}),
    notes: saidIn(notes, text(says, 200)),
    ...(sheet.length ? { sheet } : {}),
    sections,
    stats,
    ...(apart ? { grew: { grew: plain.sections.includes("character") ? count.grew.filter((row) => !row.as) : count.grew, most: count.most, ...lastBuilt(changed, after) } } : {}),
    undoable: undoable !== false,
    ...(undoable !== false ? { snapshot: Object.fromEntries(sections.map((key) => [key, keptOf(key, sectionOf(before, key), sectionOf(after, key))])) } : {}),
  };
  const entries = normalizeRecordChanges(after.recordChanges).filter((row) => row.id !== entry.id);
  return { ...after, recordChanges: trimSnapshots([...entries, entry]).slice(-RECORD_CHANGES_MOST) };
};

// What a reply's lines asked for and could not be done as they were written (a plan for "some day", money out of an account he hasn't got): with what
// it saved, or an entry of its own where it saved nothing. Its own field, not a note: the time skip is told some of the notes.
export const withUnsaved = (world, unsaved, { id = "", source = "", date = "", round = 0, player = "", messageId = "" } = {}) => {
  const said = list(unsaved).map((note) => text(note, 300)).filter(Boolean).slice(0, 6), key = text(id, 120);
  if (!said.length || !key) return world;
  const entries = normalizeRecordChanges(world?.recordChanges);
  const kept = entries.some((entry) => entry.id === key) ? entries.map((entry) => (entry.id === key ? { ...entry, unsaved: said } : entry))
    : [...entries, { id: key, at: new Date().toISOString(), date: text(date, 20), round, source: text(source, 80) || "Unknown", player: text(player, 120), ...(text(messageId, 160) ? { messageId: text(messageId, 160) } : {}), notes: [], unsaved: said, sections: [], stats: {}, undoable: false }];
  return { ...world, recordChanges: kept.slice(-RECORD_CHANGES_MOST) };
};

// What a reply told and could not be filed: said under it in the history, where nothing would have been (BUGS.md B-51).
export const withNotRecorded = (world, { id = "", lines = [], at = "" } = {}) => {
  const entries = normalizeRecordChanges(world?.recordChanges);
  if (!text(id, 120) || entries.some((entry) => entry.id === id)) return world;
  const notes = list(lines).slice(0, 6).map((line) => `Not saved, as the game went back: ${text(String(line).replace(/^[^a-z]*\[[^\]]*\]\s*/i, ""), 160)}`);
  return { ...world, recordChanges: [...entries, { id: text(id, 120), at: at || new Date().toISOString(), date: "", round: 0, source: "Advisor", player: "", notes, sections: [], stats: {}, undoable: false }].slice(-RECORD_CHANGES_MOST) };
};

export const recordChangeFor = (world, { id = "", messageId = "" } = {}) => {
  const entries = normalizeRecordChanges(world?.recordChanges);
  return (id && entries.find((entry) => entry.id === id)) || (messageId && entries.findLast((entry) => entry.messageId === messageId)) || null;
};

// The entries an undo of `id` takes back: it, and every later one that changed any of the same records (or the records
// those changed), not undone already. { entries, blocked }: blocked names why it cannot be undone, where it cannot.
export const undoPlanFor = (world, id) => {
  const entries = normalizeRecordChanges(world?.recordChanges);
  const at = entries.findIndex((entry) => entry.id === id);
  if (at < 0) return { entries: [], blocked: "This change is no longer in the history." };
  const first = entries[at];
  if (first.undone) return { entries: [], blocked: "Already undone." };
  const touched = new Set(first.sections);
  // A later candidacy depends on the eligibility declaration even when it did not edit that row.
  if (touched.has("domesticEligibility")) touched.add("domesticPolitics");
  const plan = [first];
  for (const entry of entries.slice(at + 1)) {
    if (entry.undone || !entry.sections.some((key) => touched.has(key))) continue;
    plan.push(entry);
    for (const key of entry.sections) touched.add(key);
  }
  const stuck = plan.find((entry) => !entry.undoable) || plan.find((entry) => !entry.snapshot);
  if (stuck) {
    return {
      entries: plan,
      blocked: !stuck.undoable
        ? `${stuck.source === "Time skip" ? "A time skip" : stuck.source} has changed these records since${stuck.source === "Time skip" ? ": roll the turn back instead" : ""}.`
        : "This change is too old to undo.",
    };
  }
  return { entries: plan, blocked: "" };
};

// A snapshot of him with what something built taken out of it: the same parts of him.
const keptLess = (person, parts, grew) => {
  const was = ungrown({ person: { ...person, ...Object.fromEntries(Object.entries(parts).filter(([, value]) => value !== null)) } }, grew).person;
  return Object.fromEntries(Object.keys(parts).map((key) => [key, was[key] ?? null]));
};
// The world with `id` and every later change to the same records taken back: each section put back as it was before
// the earliest of them, and the player's stats they moved put back. { world, undone: [ids], blocked }.
export const undoRecordChange = (world, id, { at = "" } = {}) => {
  const plan = undoPlanFor(world, id);
  if (plan.blocked) return { world, undone: [], blocked: plan.blocked };
  let next = { ...world }, all = normalizeRecordChanges(world?.recordChanges);
  for (const entry of plan.entries.slice().reverse()) {
    for (const key of entry.sections) if (entry.snapshot?.[key]) next = key === "offices" ? withOfficesKept(next, entry.snapshot.offices) : { ...next, [key]: putBack(key, sectionOf(next, key), entry.snapshot[key], next) };
    if (entry.grew) {
      next = ungrown(next, entry.grew);
      // And out of what later changes to his stats kept of him, or undoing one of those would bring it back (BUGS.md B-420).
      const at = all.findIndex((one) => one.id === entry.id);
      all = all.map((one, index) => (index > at && one.snapshot?.person?.__parts ? { ...one, snapshot: { ...one.snapshot, person: { __parts: keptLess(next.person, one.snapshot.person.__parts, entry.grew) } } } : one));
    }
    const player = entry.player;
    if (player && next.countryStats?.[player]) {
      const stats = JSON.parse(JSON.stringify(next.countryStats[player]));
      // The change it made taken off, not the value it found put back: putting back the old value wiped every later
      // change to the same stat by entries not undone (fortune 100 → 200 here, 200 → 500 by another record; undoing
      // this gave 100, not 400) (review, 2026-12-10). The growth engine's bookkeeping (continuity.*) is no sum to
      // take from: it is put back only where nothing has moved it since.
      for (const [path, [was, made]] of Object.entries(entry.stats || {})) {
        const keys = path.split(".");
        let node = stats;
        for (const key of keys.slice(0, -1)) {
          if (!node[key] || typeof node[key] !== "object") node[key] = {};
          node = node[key];
        }
        const last = keys.at(-1);
        const current = node[last];
        const number = (value) => typeof value === "number" && Number.isFinite(value);
        if (current === made || current === undefined) {
          // Untouched since (or gone): as it was.
          if (was === null) delete node[last];
          else if (current === made || made === null) node[last] = was;
        } else if (path.startsWith("continuity.")) {
          continue;
        } else if (number(current) && number(made)) {
          node[last] = current - (made - (number(was) ? was : 0));
        }
      }
      next = { ...next, countryStats: { ...next.countryStats, [player]: stats } };
    }
  }
  // (A country's own record says what its numbers do, and no entry holds it.)
  if (plan.entries.some((entry) => entry.sections.includes("countrySums"))) next = withSumsWoundBack(next, world);
  if (plan.entries.some((entry) => entry.sections.includes("hisSpace"))) next = withLaunchesBack(next, world);
  const undone = new Set(plan.entries.map((entry) => entry.id));
  // A summary still in the world outbox belongs to its journal entry. Do
  // not replay an undelivered summary after the user has undone that entry.
  if (undone.has(next.pendingSceneCompletion?.recordChangeId)) next.pendingSceneCompletion = null;
  const when = at || new Date().toISOString();
  next.recordChanges = trimSnapshots(all.map((entry) => (undone.has(entry.id) ? { ...entry, undone: true, undoneAt: when } : entry)));
  return { world: next, undone: [...undone], blocked: "" };
};

