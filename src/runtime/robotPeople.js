/*! Open Historia — his robots are never taken for people © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A robot of his can talk and be texted (workers.js), and is no person for it: no card, no contact, no girlfriend, no date, no night and
// no scene, whatever writes one (docs/agents/fate-content.md: some have a voice like a child's). So "is this a robot of his?" is asked
// here, once, by whatever could make a person of a name or open a scene.
//
// NOTHING OF A REAL PERSON'S IS EVER TAKEN AWAY HERE. A record that would make a person of a robot is not filed (household.js and
// circle.js, `robot`); one that is kept already stays, whoever has the name now. And a name is somebody's before it is a robot's: anybody
// on his cards or anywhere in his household, those he only has nights with, a child, one who texted him before the robot was built. Pure.
import { foldName } from "./household.js";
import { isWorker, talks } from "./workers.js";
import { countOf } from "./workshopRecords.js";

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
// What a name says without a word after it in brackets: "Bolt (the little one)" is Bolt.
const plain = (name) => foldName(clean(name).replace(/\s*\([^()]*\)$/, ""));
// What one is to him, on his phone.
export const ROBOT_ROLE = "a robot he built", ROBOTS_ROLE = "robots he built";
export const roleOfRobot = (build) => (countOf(build) > 1 ? ROBOTS_ROLE : ROBOT_ROLE);
export const isRobotRole = (role) => role === ROBOT_ROLE || role === ROBOTS_ROLE;

// What marks his conversation with the computer of his ships (space/age/vesper.js): no person either, and none of his builds.
export const SHIP_COMPUTER = "ship-computer", COMPUTER = "Vesper";

const HOUSEHOLD = Object.freeze(["brides", "girlfriends", "lovers", "contacts", "profiles", "personal", "order", "children", "cults", "mirrors"]);
// The day a robot was begun, or the first there is any word of it.
const begun = (build) => [build?.started, build?.ready, ...list(build?.history).map((row) => row?.date)].filter(Boolean).sort()[0] || "";
// One who had written to him, or been written to, before there was a robot of that name (`since`): it is that person's conversation.
const wroteBefore = (thread, since) => Boolean(since) && !thread?.robot && list(thread?.messages).some((message) => message?.date && message.date < since);

// Whether somebody of that name is known to him. `since`: the day the robot of that name was begun, where it is asked for one.
export const personNamed = (world, name, since = "") => {
  const key = foldName(name), home = world?.household, is = (row) => foldName(row?.name) === key;
  if (!key) return false;
  return list(world?.circle?.people).some(is) || HOUSEHOLD.some((rows) => list(home?.[rows]).some(is)) || list(home?.cults).some((cult) => list(cult?.members).some(is))
    || [...list(home?.pregnancies), ...list(home?.children)].some((row) => foldName(row?.mother) === key) || [...list(home?.log?.rows), ...list(home?.log?.nights)].some(is)
    || list(world?.phone?.threads).some((thread) => foldName(thread?.author) === key && wroteBefore(thread, since));
};
// A robot by its name, with its Mark or without, however it is written. (One the size of a robot that he never said is one is one here
// too, unless he has said it isn't.)
const called = (build, key) => foldName(build.name) === key || foldName(`${build.name} Mark ${build.mark || 1}`) === key;
const robotLike = (build) => isWorker(build) || (Boolean(build) && build.worker !== false && ["robot", "giant", "colossus"].includes(build.size));
// The robot (or squad) of his that has a name and is nobody else, or null.
export const robotNamed = (world, name) => {
  const keys = [...new Set([foldName(name), plain(name)])].filter(Boolean);
  return list(world?.character?.builds).find((build) => robotLike(build) && keys.some((key) => called(build, key)) && ![name, ...keys].some((said) => personNamed(world, said, begun(build)))) || null;
};
// Whether he can text it now.
export const robotTexting = (world, name) => { const robot = robotNamed(world, name); return Boolean(robot && talks(robot)); };

// --- His conversations with them -----------------------------------------------------------------------------------------------
const GONE = " (gone)", ROBOT = " (robot)";
const without = (author, end) => (author.endsWith(end) ? author.slice(0, -end.length) : author);
// Each kept as a robot's, by its id, and going by the name it has now: renamed, split or put back by an Undo, the conversation is the same
// robot's. One he no longer has is marked so, and gives its name up; so does one whose name is a person's now.
export const withRobotTexts = (world) => {
  const threads = list(world?.phone?.threads), builds = list(world?.character?.builds);
  if (!threads.length || (!builds.length && !threads.some((thread) => thread?.robot))) return world;
  const taken = new Set(threads.map((thread) => foldName(thread?.author)));
  let changed = false;
  const next = threads.map((thread) => {
    if (!thread?.author || clean(thread.country)) return thread;
    // (The computer of his ships goes by what he calls her now, also where an Undo gave her the old name back.)
    if (thread.robot === SHIP_COMPUTER) {
      const author = clean(world.hisSpace?.age?.pilot?.computer) || COMPUTER; if (thread.author === author || (foldName(thread.author) !== foldName(author) && taken.has(foldName(author)))) return thread;
      changed = true; taken.add(foldName(author)); return { ...thread, author };
    }
    const own = thread.robot ? null : robotNamed(world, thread.author), id = thread.robot || own?.id || "";
    if (!id) return thread;
    const build = builds.find((one) => one?.id === id), was = without(without(thread.author, GONE), ROBOT);
    const author = !build ? `${was}${GONE}` : personNamed(world, build.name, begun(build)) ? `${build.name}${ROBOT}` : build.name, role = build ? roleOfRobot(build) : thread.role;
    const free = foldName(author) === foldName(thread.author) || !taken.has(foldName(author));
    if (thread.robot === id && thread.role === role && (thread.author === author || !free)) return thread;
    changed = true;
    if (free) taken.add(foldName(author));
    return { ...thread, robot: id, role, ...(free ? { author } : {}) };
  });
  return changed ? { ...world, phone: { ...world.phone, threads: next } } : world;
};
