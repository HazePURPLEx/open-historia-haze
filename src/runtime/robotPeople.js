/*! Open Historia — his robots are never taken for people © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A robot of his can talk and be texted (workers.js), and is no person for it: no card, no contact, no girlfriend, no date, no night and
// no scene, whatever writes one (docs/agents/adult-content.md: some have a voice like a child's). So "is this a robot of his?" is asked
// here, once, by whatever could make a person or open a scene; and a world about to be kept has any such person taken out of it again.
//
// By its exact name, as every record is. Somebody who was there before a robot had their name is a person, and stays one. Pure.
import { talks, workersOf } from "./workers.js";

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => clean(value).toLowerCase();
const HOUSEHOLD = Object.freeze(["brides", "girlfriends", "lovers", "contacts", "profiles", "personal"]);
const named = (rows, key) => list(rows).some((row) => fold(row?.name) === key);

// Whether somebody of that name is on his cards or in his household.
export const personNamed = (world, name) => { const key = fold(name); return Boolean(key) && (named(world?.circle?.people, key) || HOUSEHOLD.some((rows) => named(world?.household?.[rows], key))); };
// The robot (or squad) of his that has a name and is nobody else, or null.
export const robotNamed = (world, name) => { const key = fold(name); return (key && workersOf(world?.character).find((build) => fold(build.name) === key && !personNamed(world, name))) || null; };
// Whether he can text it now.
export const robotTexting = (world, name) => { const robot = robotNamed(world, name); return Boolean(robot && talks(robot)); };

// --- His conversations with them -----------------------------------------------------------------------------------------------
const GONE = " (gone)";
// Each kept as a robot's, by its id, and going by the name it has now: renamed, split or put back by an Undo, the conversation is the same
// robot's. One he no longer has is marked so, and gives its name up.
export const withRobotTexts = (world) => {
  const threads = list(world?.phone?.threads), builds = list(world?.character?.builds);
  if (!threads.length || (!builds.length && !threads.some((thread) => thread?.robot))) return world;
  const taken = new Set(threads.map((thread) => fold(thread?.author)));
  let changed = false;
  const next = threads.map((thread) => {
    if (!thread?.author || clean(thread.country)) return thread;
    const own = thread.robot ? null : robotNamed(world, thread.author), id = thread.robot || own?.id || "";
    if (!id) return thread;
    const build = builds.find((one) => one?.id === id), author = build ? build.name : thread.author.endsWith(GONE) ? thread.author : `${thread.author}${GONE}`;
    const free = fold(author) === fold(thread.author) || !taken.has(fold(author));
    if (thread.robot === id && (thread.author === author || !free)) return thread;
    changed = true;
    taken.add(fold(author));
    return { ...thread, robot: id, ...(free ? { author } : {}) };
  });
  return changed ? { ...world, phone: { ...world.phone, threads: next } } : world;
};

// --- Nobody is made of one --------------------------------------------------------------------------------------------------------
// Record lines that would make a person of one, taken out before they are filed: { text, notes }.
const PEOPLE_LINE = /^\s*\[(?:HOUSEHOLD|CIRCLE)\]/i;
export const robotLinesOut = (world, text) => {
  if (!workersOf(world?.character).length) return { text, notes: [] };
  const out = new Set(), kept = String(text ?? "").split("\n").filter((line) => {
    if (!PEOPLE_LINE.test(line)) return true;
    const said = line.split("|").map((part) => /^\s*name\s*:\s*(.*)$/i.exec(part)?.[1]).find(Boolean), robot = said ? robotNamed(world, said) : null;
    if (robot) out.add(robot.name);
    return !robot;
  });
  return out.size ? { text: kept.join("\n"), notes: [...out].map((name) => `${name} is a robot you built, so nobody was added. If it's somebody else, give their surname too.`) } : { text, notes: [] };
};
// The world about to be kept, with nobody in it who is a robot of his and was no person `before`.
export const withoutRobotPeople = (before, after) => {
  if (!after || after === before || (after.circle === before?.circle && after.household === before?.household && after.character === before?.character)) return after;
  const robots = new Set(workersOf(after.character).map((build) => fold(build.name)).filter((name) => !personNamed(before, name)));
  if (!robots.size) return after;
  const is = (row) => robots.has(fold(row?.name)), any = (rows) => list(rows).some(is), without = (rows) => list(rows).filter((row) => !is(row));
  let next = after;
  if (any(after.circle?.people)) next = { ...next, circle: { ...after.circle, people: without(after.circle.people), ...(after.circle.synced ? { synced: Object.fromEntries(Object.entries(after.circle.synced).filter(([name]) => !robots.has(fold(name)))) } : {}) } };
  const household = after.household, lists = HOUSEHOLD.filter((rows) => any(household?.[rows])), log = ["rows", "nights"].filter((rows) => any(household?.log?.[rows]));
  if (lists.length || log.length) next = { ...next, household: { ...household, ...Object.fromEntries(lists.map((rows) => [rows, without(household[rows])])), ...(log.length ? { log: { ...household.log, ...Object.fromEntries(log.map((rows) => [rows, without(household.log[rows])])) } } : {}) } };
  return next;
};
