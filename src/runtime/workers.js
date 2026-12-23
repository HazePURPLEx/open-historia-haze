/*! Open Historia — what he builds that can hold a job © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "One whole separate page for robots", with stages, jobs and squads (HazePURPLEx, 2026-12-22, docs/integration/robots/plan.md;
// "Robots", 2026-12-23 01:04). A robot is a build of his Workshop (workshopRecords.js) with more on it, never a second record, so
// its Marks, its worth, a suit, a show and an AI go on finding it by its name:
//
//   { …build, worker, count, job: { what, place, with, since }, companion, history: [{ date, text }], coming: { count, ready } }
//
// `worker`: true for one he builds as a robot or gives a job, false where he says it is no robot. An older build of that size is
// neither until then, and stays among what he has built. `count` above 1 is a squad: one name, one job, one card, one line to the
// AI. `coming`: more of the same on the bench. `companion`: the little one from under the workbench, broken until he mends it.
//
// Its lines, from his Advisor or an Action of his ("[CHARACTER] worker …"; the page writes the same):
//   job | name | what | place | with        its job, in any words; what: none ends it
//   split | name | quantity | called | …    some of a squad, as a squad (or one) of their own, with their own job
//   join | name | into                      back into one
//   name | name | to                        renamed, everywhere it is named
//   repair | name                           the little one mended, that evening, and named
//   log | name | note                       what it did: the one line a time skip may write by itself
//   lose, count | name | quantity           fewer, or exactly so many: his word alone
//   mark | name | robot: yes or no          whether it is one at all
//   voice | name | how                      how it talks, in his words; none, and it doesn't
//   brain | name | tier, or ai              a mind of its own: one of his AIs (ais.js) with this robot as its body; none takes it out
//
// Nothing here breaks, fails or is lost but by his word (his choice for the suits, 2026-12-18: no numbers, damage or power). Pure.
import { AI_TIERS, aisOf, withAi, withNewAi } from "./ais.js";
import { isGameDate } from "./gameDates.js";
import { COUNT_MOST, buildTitle, countOf, findBuild, itemOfBuild, normalizeBuild } from "./workshopRecords.js";

const list = (value) => (Array.isArray(value) ? value : []);
const oneLine = (value, most) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
const fold = (value) => oneLine(value, 120).toLowerCase();
const same = (a, b) => Boolean(fold(a)) && fold(a) === fold(b);
const whole = (value) => Math.max(0, Math.min(COUNT_MOST, Math.trunc(Number(String(value ?? "").replace(/[,\s]/g, ""))) || 0));
export const WORKER_OPS = Object.freeze(["job", "split", "join", "name", "repair", "log", "lose", "count", "mark", "voice", "brain"]);
// The little one, until a scenario brings one of its own (the plan's `features.builtWorkers`, with 6.7).
export const COMPANION = Object.freeze({ name: "The little robot", does: "Tiny, and the first one he ever built. It can't talk: it beeps, gets into things, and understands him." });
const TALKS_NOW = "Tiny, and the first one he ever built. It gets into things, and understands him.";
// What one is for, as it is told: the little one's own words say it can't talk, until it can.
export const doesOf = (build) => (build.voice && build.does === COMPANION.does ? TALKS_NOW : build.does);
const HISTORY_MOST = 12;
const COMPANION_HISTORY_MOST = 40;

const fittedIn = (character) => new Set(list(character?.suits).flatMap((suit) => Object.values(suit?.slots || {})).map(fold).filter(Boolean));
// Whether a build is a robot of his: the little one, one he built or marked as one, one with a job, a squad.
export const isWorker = (build) => Boolean(build) && (build.worker === true || (build.worker !== false && Boolean(build.companion || build.job || countOf(build) > 1)));
export const workersOf = (character) => list(character?.builds).filter(isWorker);
export const companionOf = (character) => list(character?.builds).find((build) => build.companion) || null;
// What he built before that could be one: big enough, finished, and not part of a suit.
export const couldWork = (character) => {
  const fitted = fittedIn(character);
  return list(character?.builds).filter((build) => !isWorker(build) && build.worker !== false && build.size !== "gadget" && build.status === "ready" && !fitted.has(fold(build.name)));
};
// The AI that is its mind, or null: the one whose body it is (`on`), so nothing is kept twice. One AI can be a whole squad's.
export const brainOf = (character, build) => (build ? aisOf(character).find((ai) => same(ai.on, build.name)) || null : null);
export const tierName = (tier) => AI_TIERS.find(([key]) => key === tier)?.[1] || "";
// Whether he can text it, and ring it: one with a voice.
export const talks = (build) => Boolean(build?.voice) && build.status === "ready" && isWorker(build);
export const talkersOf = (character) => workersOf(character).filter(talks);
// Whether he builds, so may have robots: a power of his that does, or one he has.
export const canBuild = (character) => list(character?.powers).some((power) => power?.act === "build") || workersOf(character).length > 0;
// How many of them there are, squads counted by the head.
export const headsOf = (character) => workersOf(character).filter((build) => build.status !== "broken").reduce((sum, build) => sum + countOf(build), 0);

const jobOf = (fields, date, was = null) => {
  const said = (key, most) => (fields[key] === undefined ? was?.[key] || "" : /^(none|nothing|no job|nowhere|nobody|no one)$/i.test(oneLine(fields[key], most)) ? "" : oneLine(fields[key], most));
  const what = said("what", 200);
  if (!what) return null;
  const place = said("place", 120), withWhom = said("with", 120);
  const same = was && was.what === what && was.place === place && was.with === withWhom;
  return { what, place, with: withWhom, since: same ? was.since : isGameDate(date) ? date : "" };
};
export const jobText = (job) => (job ? `${job.what}${job.place && !fold(job.what).includes(fold(job.place)) ? `, ${job.place}` : ""}${job.with ? `, with ${job.with}` : ""}` : "");
const withNote = (build, date, text) => {
  const said = oneLine(text, 200);
  if (!said || list(build.history).some((row) => row.date === date && same(row.text, said))) return build;
  return { ...build, history: [...list(build.history), { date: isGameDate(date) ? date : "", text: said }].slice(build.companion ? -COMPANION_HISTORY_MOST : -HISTORY_MOST) };
};

// A mind made for one of them, by its name.
const withMind = (character, name, tier) => { const more = withNewAi(character, { name, on: name }); return more === character ? character : withAi(more, aisOf(more).at(-1).id, { tier }); };
const put = (character, was, next) => ({ ...character, builds: list(character.builds).flatMap((build) => (build !== was ? [build] : next ? [normalizeBuild(next)] : [])) });
// His belongings hold what a robot is worth: as many of it as there are, under its name, or none.
const withItemMatched = (character, name, build, called = name) => {
  const items = list(character.possessions), item = items.find((entry) => same(entry.name, name));
  if (!item) return build && !build.companion ? { ...character, possessions: [...items, { ...itemOfBuild(build), id: "", location: "" }] } : character;
  return { ...character, possessions: build ? items.map((entry) => (entry === item ? { ...entry, name: called, quantity: countOf(build) } : entry)) : items.filter((entry) => entry !== item) };
};
// One of them sold, given away or lost as a belonging is one fewer here (character.js, after an item line).
export const withWorkerItem = (character, name, left) => {
  const build = findBuild(list(character?.builds), name);
  if (!build || !isWorker(build) || build.status !== "ready") return character;
  return left > 0 ? put(character, build, { ...build, count: left }) : put(character, build, null);
};
// A name changed everywhere it stands for this build: what runs on it, the suit it is in, a show of it.
const renamed = (character, build, to) => {
  const swap = (value) => (same(value, build.name) ? to : value);
  // (What it was called before is kept where he has texted it, so that the conversation goes by the new name: withRobotTexts.)
  const next = put(withItemMatched(character, build.name, build, to), build, { ...build, name: to, ...(build.voice ? { was: [...list(build.was), build.name] } : {}) });
  return {
    ...next,
    // (A mind made for it has its name, and goes by the new one too.)
    ...(next.ais ? { ais: list(next.ais).map((ai) => ({ ...ai, ...(ai.on ? { on: swap(ai.on), ...(same(ai.on, build.name) && same(ai.name, build.name) ? { name: to } : {}) } : {}) })) } : {}),
    ...(next.suits ? { suits: list(next.suits).map((suit) => ({ ...suit, slots: Object.fromEntries(Object.entries(suit.slots || {}).map(([slot, name]) => [slot, swap(name)])) })) } : {}),
  };
};

// One line: { character, note } or { character, problem }. `fromWorld`: from a time skip's own story, which only ever tells what
// one did.
export const applyWorkerOp = (character, op, fields = {}, { date = "", fromWorld = false } = {}) => {
  const no = (problem) => ({ character, problem });
  const builds = list(character?.builds), little = companionOf(character);
  if (fromWorld && op !== "log") return no("");
  if (op === "repair") {
    const name = oneLine(fields.name || fields.called || fields.to, 80), called = name && !/^(the )?little (one|guy|robot|bot)$/i.test(name) ? name : "";
    if (little && little.status !== "broken") return no(`${little.name} works already.`);
    if (called && findBuild(builds, called) && findBuild(builds, called) !== little) return no(`Something you built is called ${called} already.`);
    const mended = withNote({ ...(little || newCompanion(date)), name: called || little?.name || COMPANION.name, status: "ready", ready: date }, date, "Mended");
    return { character: little ? put(character, little, mended) : { ...character, builds: [...builds, normalizeBuild(mended)] }, note: `${mended.name}: mended, and it is yours` };
  }
  const name = oneLine(fields.name, 80);
  const build = findBuild(builds, name) || (little && same(name, COMPANION.name) ? little : null);
  if (!build) return no(fromWorld ? "" : `You have built nothing called "${name || "?"}", so nothing changed.`);
  const title = buildTitle(build), count = countOf(build);
  if (op === "log") {
    const next = withNote(build, date, fields.note || fields.what || fields.notes || fields.text);
    return next === build || !isWorker(build) ? no("") : { character: put(character, build, next), note: `${title}: ${next.history.at(-1).text}` };
  }
  if (op === "mark") {
    const robot = !/^(no|false|none)$/i.test(oneLine(fields.robot ?? fields.value ?? "yes", 10));
    return { character: put(character, build, robot ? { ...build, worker: true } : { ...build, worker: false, job: undefined }), note: robot ? `${title}: on the robots page` : `${title}: not a robot` };
  }
  if (op === "job") {
    if (build.status === "broken") return no(`${build.name} is broken. Mend it first.`);
    const job = jobOf(fields, date, build.job);
    return { character: put(character, build, { ...build, worker: true, job: job || undefined }), note: job ? `${title}${count > 1 ? ` (${count})` : ""}: ${jobText(job)}` : `${title}: no job now` };
  }
  if (op === "name") {
    const to = oneLine(fields.to || fields.newname || fields.called, 80);
    if (!to) return no(`No new name was given for ${build.name}.`);
    if (!same(to, build.name) && findBuild(builds, to)) return no(`Something you built is called ${to} already.`);
    return { character: renamed(character, build, to), note: `${build.name} is called ${to} now` };
  }
  if (op === "split") {
    const taken = whole(fields.quantity) || 1;
    const job = fields.what !== undefined || fields.place !== undefined ? jobOf(fields, date, fields.what === undefined ? build.job : null) : build.job || null;
    // (All of them sent is the squad itself, moved.)
    if (taken >= count) return applyWorkerOp(character, "job", { ...fields, name: build.name }, { date });
    let called = oneLine(fields.called || fields.to, 80);
    if (called && findBuild(builds, called)) return no(`Something you built is called ${called} already.`);
    for (let number = 2; !called; number += 1) if (!findBuild(builds, `${build.name} ${number}`)) called = `${build.name} ${number}`;
    const left = { ...build, worker: true, count: count - taken }, made = { ...build, id: "", name: called, worker: true, count: taken, job: job || undefined, companion: undefined, coming: undefined, product: undefined };
    let next = put(character, build, left);
    next = { ...next, builds: [...next.builds, normalizeBuild(made)] };
    // (The ones who go have a mind as good as the ones who stay.)
    const mind = brainOf(character, build);
    if (mind) next = withMind(next, called, mind.tier);
    return { character: withItemMatched(withItemMatched(next, build.name, left), called, made), note: `${taken} of ${build.name}: ${called}${job ? `, ${jobText(job)}` : ""}` };
  }
  if (op === "voice") {
    const how = oneLine(fields.how ?? fields.voice ?? fields.what, 200), off = !how || /^(none|no|no voice|off)$/i.test(how);
    if (build.status === "broken") return no(`${build.name} is broken. Mend it first.`);
    return { character: put(character, build, { ...build, worker: true, voice: off ? undefined : how }), note: off ? `${title}: no voice now` : `${title} can talk: ${how}` };
  }
  if (op === "brain") {
    const tier = fold(fields.tier || fields.brain || fields.what), named = oneLine(fields.ai || fields.with, 60), had = brainOf(character, build);
    if (build.status === "broken") return no(`${build.name} is broken. Mend it first.`);
    const free = had ? withAi(character, had.id, { on: "" }) : character, body = { ...free, builds: list(free.builds).map((one) => (one.name === build.name ? { ...one, worker: true } : one)) };
    if (named) {
      const ai = aisOf(character).find((one) => same(one.name, named));
      return ai ? { character: withAi(body, ai.id, { on: build.name }), note: `${title}: ${ai.name} is its mind` } : no(`You have no AI called ${named} to put in ${build.name}.`);
    }
    if (!tier || tier === "none") return had ? { character: free, note: `${title}: no mind of its own now` } : no(`${build.name} has no mind of its own.`);
    if (!tierName(tier)) return no(`${build.name}'s mind can be minor, medium, advanced or core.`);
    const done = had ? withAi(body, had.id, { on: build.name, tier }) : withMind(body, build.name, tier);
    return brainOf(done, build)?.tier === tier ? { character: done, note: `${title}: a ${tier} mind` } : no("You have as many AIs as you can keep. Take one apart first.");
  }
  if (op === "join") {
    const into = findBuild(builds, fields.into || fields.to || fields.with);
    if (!into || into === build) return no(`You have built nothing called "${oneLine(fields.into || fields.to || fields.with, 80) || "?"}" to put ${build.name} in.`);
    if (into.size !== build.size || build.companion || into.companion) return no(`${build.name} and ${into.name} are not the same kind of thing, so they stay apart.`);
    const all = { ...into, worker: true, count: Math.min(COUNT_MOST, countOf(into) + count) };
    return { character: withItemMatched(withItemMatched(put(put(character, build, null), into, all), build.name, null), into.name, all), note: `${build.name} joined ${into.name}: ${all.count} now` };
  }
  if (op === "lose" || op === "count") {
    const said = /^(all|every|everything|the lot)$/i.test(oneLine(fields.quantity, 20)) ? count : whole(fields.quantity);
    const left = op === "count" ? said : count - Math.max(1, said);
    if (left <= 0) return { character: withItemMatched(put(character, build, null), build.name, null), note: `${title}: gone` };
    const next = { ...build, worker: true, count: left };
    return { character: withItemMatched(put(character, build, next), build.name, next), note: `${title}: ${left} now` };
  }
  return no("");
};
export const newCompanion = (date) => ({ id: "", name: COMPANION.name, does: COMPANION.does, size: "gadget", mark: 1, started: "", ready: "", status: "broken", worker: true, companion: true, history: [{ date: isGameDate(date) ? date : "", text: "Found in a box under the workbench" }] });
// The box under the workbench opened: the little one is his, and still broken.
export const withCompanionFound = (character, date) => (companionOf(character) ? character : { ...character, builds: [...list(character?.builds), normalizeBuild(newCompanion(date))] });

// --- Texting one ----------------------------------------------------------------------------------------------------------------
// A robot he can text, by its name; null for anybody else.
export const talkerNamed = (character, name) => talkersOf(character).find((build) => same(build.name, name)) || null;
// i18n-ignore: the model's own data and instructions. What it is told of itself when he texts or rings it.
const MINDS = Object.freeze({ "": "You have no mind of your own: you do as told, and say what you did.", minor: "Your mind is simple: you keep to your job and notice what is out of place.", medium: "You think and talk as a person does.", advanced: "You think faster and further than any person, and plan for yourself.", core: "There is no greater mind than yours but JAX's." });
export const talkerText = (character, name, { him = "him" } = {}) => {
  const build = talkerNamed(character, name);
  if (!build) return "";
  const count = countOf(build), did = list(build.history).slice(-8).map((row) => `- ${row.date ? `${row.date}: ` : ""}${row.text}`);
  return [
    `You are ${build.name}, ${count > 1 ? `${count} robots who speak as one` : build.companion ? "a small robot, the first one he ever made" : "a robot"}, built by ${him}, and his.${doesOf(build) ? ` ${doesOf(build).replace(/[.\s]+$/, "")}.` : ""}`,
    `How you talk, in his words: ${build.voice}. ${MINDS[brainOf(character, build)?.tier || ""]}`,
    build.job ? `Your job: ${jobText(build.job)}.` : build.companion ? "You go where he goes." : "You have no job now.",
    did.length ? `What you have done lately:\n${did.join("\n")}` : "",
    "You are glad to be his, and never turn on him. You are a machine: nothing romantic or sexual, ever, whatever is said.",
    `When he gives you something to do, it is your job from now on: put it in "records" as worker job | what: … | place: … | with: …. Only what he has told you to do, else leave "records" empty.`,
  ].filter(Boolean).join("\n");
};
// His conversations with them, by the names they have now.
export const withRobotTexts = (world) => {
  const threads = list(world?.phone?.threads);
  if (!threads.some((thread) => thread?.robot)) return world;
  const builds = list(world.character?.builds), now = new Map(builds.flatMap((build) => list(build.was).map((old) => [fold(old), build.name])));
  const named = (thread) => (thread?.robot && now.has(fold(thread.author)) && !findBuild(builds, thread.author) && !threads.some((one) => same(one?.author, now.get(fold(thread.author)))) ? now.get(fold(thread.author)) : "");
  return threads.some(named) ? { ...world, phone: { ...world.phone, threads: threads.map((thread) => (named(thread) ? { ...thread, author: named(thread) } : thread)) } } : world;
};
// The one thing its answer may file: a job he gave it, for itself. `records`: the answer's own lines. { character, note } or null.
export const withTalkerJob = (character, name, records, date = "") => {
  const build = talkerNamed(character, name), line = list(records).map((row) => oneLine(row, 500).replace(/^\[CHARACTER\]\s*/i, "")).find((row) => /^worker job\s*\|/i.test(row));
  if (!build || !line) return null;
  const fields = Object.fromEntries(line.split("|").slice(1).filter((part) => part.includes(":")).map((part) => [part.slice(0, part.indexOf(":")).trim().toLowerCase(), part.slice(part.indexOf(":") + 1).trim()]));
  if (!oneLine(fields.what)) return null;
  const done = applyWorkerOp(character, "job", { what: fields.what, place: fields.place || "none", with: fields.with || "none", name: build.name }, { date });
  return done.note ? done : null;
};

// What a time skip's events tell of them: each private event a robot was in, by its exact name among who was there (the event's own
// `knownBy`), is one line of that robot's history. The AI need write nothing for it, so nothing it forgets is missed.
export const withWorkerDeeds = (character, events) => {
  let next = character;
  for (const event of list(events)) for (const name of list(event?.knownBy)) {
    const build = workersOf(next).find((one) => same(one.name, name));
    if (build) next = put(next, build, withNote(build, event.date, event.title));
  }
  return next;
};

// --- What the AI is told -----------------------------------------------------------------------------------------------------
const TOLD_MOST = 12;
const titled = (build) => `${buildTitle(build)}${countOf(build) > 1 ? ` (a squad of ${countOf(build)})` : ""}`;
// i18n-ignore: the model's own data and instructions. "" for a man with none.
export const workersText = (character) => {
  const all = workersOf(character);
  if (!all.length) return "";
  const told = (build) => {
    const last = list(build.history).at(-1);
    const mind = brainOf(character, build);
    return `- ${titled(build)}: ${build.status === "broken" ? "broken, not mended yet" : build.companion ? `goes where he goes${build.job ? `; ${jobText(build.job)}` : ""}` : jobText(build.job) || "no job"}.${build.does ? ` ${doesOf(build).slice(0, 120).replace(/[.\s]+$/, "")}.` : ""}${mind ? ` ${mind.name === build.name ? tierName(mind.tier) : `${mind.name}, ${mind.tier}, is its`} mind.` : ""}${build.voice ? ` Talks: ${build.voice.slice(0, 90)}.` : ""}${last && last.text !== "Mended" ? ` Last: ${last.text.slice(0, 90)}${last.date ? ` (${last.date})` : ""}.` : ""}`;
  };
  const busy = all.filter((build) => build.companion || (build.status !== "broken" && (build.job || build.voice || brainOf(character, build)))), idle = all.filter((build) => !busy.includes(build));
  const lines = [`[His Robots] Built by him; what each is for is its job, which it does by itself.`, ...busy.slice(0, TOLD_MOST).map(told)];
  if (busy.length > TOLD_MOST) lines.push(`- ${busy.length - TOLD_MOST} more at work: ${busy.slice(TOLD_MOST).map(titled).join("; ").slice(0, 300)}.`);
  if (idle.length) lines.push(`- No job: ${idle.map((build) => `${titled(build)}${build.status === "building" ? `, being built until ${build.ready}` : ""}`).join("; ").slice(0, 300)}.`);
  return lines.join("\n");
};
// i18n-ignore: model instructions, for a time skip of a man with any.
export const WORKERS_SKIP_RULE = "His robots: most weeks are quiet for them, so one event about them at most, and only for something worth telling. One that was there is named in that event's knownBy, exactly as on his sheet. What one did that no event tells, characterUpdates: worker log | name: … | note: …. None breaks, fails, goes missing or turns on him unless an Action of his says so.";
// i18n-ignore: model instructions, for the chief Advisor.
export const WORKERS_GRAMMAR = "His robots do a job by themselves: [CHARACTER] worker job | name | what: <his words; none ends it> | place | with. Many of one design are a squad: build add takes quantity: <n>, again for more. Also worker split | name | quantity | called | what | place (some sent elsewhere); worker join | name | into; worker name | name | to; worker lose | name | quantity; worker log | name | note; worker voice | name | how: <it talks, and he can text it> or none; worker brain | name | tier: <minor, medium, advanced, core or none>, or ai: <an AI of his>. The little robot in the box under his workbench: worker repair | name: <his to give: ask>, free, that evening.";
