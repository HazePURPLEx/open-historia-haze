import { partnerDecision, resolveContact } from "./relationshipDecisions.js";
import { AIS_MOST, aisOf } from "./ais.js";
import { canLeadResearch, researchPlan, researchWork } from "./researchOrders.js";
import { withKnownTechs, foldName } from "./science.js";
import { homeAction, homeRoutine, protectedPart } from "./homeLife.js";
import { normalizeCircle } from "./circle.js";
import { foundationProject } from "./personalLife.js";
/*! Open Historia — the Advisor's standing orders, invitations, reminders and delegated work © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "JAX, keep my evenings free for family, coordinate Sophie's event and let my research team carry on. Only bring me
// decisions that need me." (the Roboticist gameplay sprint, priority 1). Everything the player tells the Advisor to do
// that outlives the reply is one record here, with a stable id, in world.advisorOrders.commitments:
//
//   protect    time kept free ("my evenings, for family"): a routine on his one calendar (schedule.entries), counted
//              night by night at each time skip; plans the Advisor makes never take it.
//   invite     an invitation to a named person for a day: a plan on the calendar and an answer that only the story, the
//              person or the player gives (awaiting until then; never accepted by the game itself).
//   reminder   a reminder, on its own or linked to another record (an hour before an invitation).
//   delegate   work handed to someone: an event a person organises, research a team or an AI carries on, a company
//              founded, a director recruited, an AI developed. The game moves it day by day by the assignee's ability.
//   policy     a standing permission ("handle routine decisions yourself"): routine work goes on without asking; only
//              what passes its limits waits for him as a decision.
//
// Each order the Advisor runs is also a typed operation (advisorOrders.operations: { id, type, ref, date }), the same id
// on a retry, for the shared scheduler. A time skip settles a period once (settled keys), so a reloaded or replayed skip
// adds nothing twice. All of it lives in advisorOrders, so the record history's undo takes back the order whole.
// Ordinary conversation never reaches here: only advisorCommands.js's parsed instructions, from the chief composer.
// Pure, and runs in bare node.
import { astronomicalYear, parseGameDate, addGameMonths, addGameDays, compareGameDates, diffGameDays, isGameDate } from "./gameDates.js";
import { normalizeSchedule, withPlan, withoutPlan, withScheduleEntry, withoutScheduleEntry } from "./schedule.js";
import { lineBody, taggedLine } from "./recordLine.js";
import { fortuneOf, withMoneyOut } from "./character.js";
import { capabilitiesOf } from "./capabilities.js";
import { policyOf, withPolicy } from "./companyDesk.js";

export const COMMITMENT_KINDS = Object.freeze(["watch", "protect", "invite", "reminder", "delegate", "policy"]);
export const COMMITMENTS_MOST = Object.freeze({ items: 160, log: 160, operations: 240, settled: 60 });
export const PARTS = Object.freeze(["morning", "afternoon", "evening", "night"]);
// The clock time a part of the day means when nobody said one: what a reminder "an hour before" counts back from.
export const PART_TIME = Object.freeze({ morning: "09:00", afternoon: "14:00", evening: "19:00", night: "22:00" });
// How many days of ordinary work each kind of delegated task takes for an assignee of usual ability (1).
export const TASK_DAYS = Object.freeze({ event: 14, recruit: 21, company: 7, research: 0, ai: 90, general: 10 });
// What an event raises a guest, in pounds, and its guests from the organiser's reach and his public profile.
export const EVENT_GIFT = 250;
export const RECRUIT_SALARY = Object.freeze({ 3: 90000, 4: 140000, 5: 220000 });
const WEEKDAYS = Object.freeze(["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]);

const list = (value) => (Array.isArray(value) ? value : []);
const oneLine = (value, most = 160) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
const fold = (value) => oneLine(value, 160).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const same = (a, b) => Boolean(fold(a)) && fold(a) === fold(b);
const pounds = (value) => "£" + Math.round(Number(value) || 0).toLocaleString("en-GB");
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

// --- Dates the player says ----------------------------------------------------------------------------------
export const weekdayOf = (date) => WEEKDAYS[((diffGameDays("2001-01-01", date) % 7) + 7) % 7];
// "today", "tomorrow", "Friday", "next Friday", "this Saturday", "2016-03-04" → a game date on or after `today`, or "".
// A bare weekday is the next one to come (today's own weekday is a week on: "for Friday" said on a Friday).
export const dayFrom = (said, today) => {
  const text = fold(said);
  if (!isGameDate(today) || !text) return "";
  if (isGameDate(oneLine(said, 20))) return oneLine(said, 20);
  if (text === "today" || text === "tonight") return today;
  if (text === "tomorrow") return addGameDays(today, 1);
  const match = text.match(/^(?:(this|next|on) )?(monday|tuesday|wednesday|thursday|friday|saturday|sunday)$/);
  if (!match) return "";
  const now = WEEKDAYS.indexOf(weekdayOf(today));
  const ahead = (WEEKDAYS.indexOf(match[2]) - now + 7) % 7 || 7;
  return addGameDays(today, ahead);
};
const clock = (time) => { const [h, m] = String(time || "").split(":").map(Number); return Number.isInteger(h) ? h * 60 + (m || 0) : null; };
const clockText = (minutes) => `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

// --- The people an order may name ------------------------------------------------------------------------------
// Everyone the records know by name, once each: the household's contacts, the Mirrors, the circle. { id, name, source }.
export const knownPeople = (world) => {
  const seen = new Map();
  const add = (row, source) => {
    const name = oneLine(row?.name, 80);
    if (!name || seen.has(fold(name))) return;
    seen.set(fold(name), { id: oneLine(row?.id, 60) || `${source}:${fold(name).replace(/ /g, "-")}`, name, source });
  };
  for (const row of list(world?.household?.contacts)) add(row, "contact");
  for (const row of list(world?.household?.mirrors)) add(row, "mirror");
  for (const row of list(world?.circle?.people)) add(row, "circle");
  return [...seen.values()];
};
// One person by what he called them: a full name, or a first or last name only one person has. { person } or
// { options } (two Sophies: he is asked which) or {} (nobody).
export const resolvePerson = (world, said) => {
  const want = fold(said).replace(/^(?:my |the )/, "");
  if (!want) return {};
  const people = knownPeople(world);
  const exact = people.filter((person) => fold(person.name) === want);
  if (exact.length === 1) return { person: exact[0] };
  const parts = people.filter((person) => fold(person.name).split(" ").includes(want) || fold(person.name).startsWith(want + " "));
  if (parts.length === 1) return { person: parts[0] };
  return parts.length > 1 ? { options: parts.map((person) => person.name) } : {};
};

// --- The record --------------------------------------------------------------------------------------------------
const normalizeItem = (raw) => {
  if (!raw || typeof raw !== "object" || !COMMITMENT_KINDS.includes(raw.kind) || !oneLine(raw.id, 80)) return null;
  return { ...raw, id: oneLine(raw.id, 80), player: oneLine(raw.player, 80), status: oneLine(raw.status, 20) || "active" };
};
export const commitmentsOf = (world, player = "") => list(world?.advisorOrders?.commitments).map(normalizeItem).filter(Boolean).filter((item) => !player || item.player === player);
export const commitmentLog = (world, player = "") => list(world?.advisorOrders?.commitmentLog).filter((row) => row && (!player || row.player === player));
const LIVE = new Set(["active", "awaiting", "accepted", "scheduled"]);
export const isLive = (item) => LIVE.has(item?.status);
const withOrders = (world, change) => ({ ...world, advisorOrders: { ...(world.advisorOrders || {}), ...change(world.advisorOrders || {}) } });
const putItem = (world, item) => withOrders(world, (orders) => {
  const items = list(orders.commitments).filter((row) => row?.id !== item.id);
  return { commitments: [...items, item].slice(-COMMITMENTS_MOST.items) };
});
const logLine = (world, row) => withOrders(world, (orders) => ({ commitmentLog: [...list(orders.commitmentLog), row].slice(-COMMITMENTS_MOST.log) }));
const operation = (world, row) => withOrders(world, (orders) => ({ operations: [...list(orders.operations).filter((op) => op?.id !== row.id), row].slice(-COMMITMENTS_MOST.operations) }));
// The record the player means by "it": the newest he made or changed.
const focusOf = (world, player) => list(world?.advisorOrders?.focus).find((row) => row?.player === player)?.ref || "";
const withFocus = (world, player, ref) => withOrders(world, (orders) => ({ focus: [...list(orders.focus).filter((row) => row?.player !== player), { player, ref }] }));

const ok = (world, text, ref = "") => ({ status: "done", world, text, ref });
const no = (text) => ({ status: "declined", text });

// Who carries out a task: a known person, an AI of his, his research team, or the Advisor itself.
const assigneeOf = (world, said, { advisor = "JAX" } = {}) => {
  const text = fold(said);
  if (!text || /^(you|yourself|jax|the advisor|advisor)$/.test(text) || same(text, advisor)) return { kind: "advisor", name: advisor };
  if (/\bresearch team\b|\bmy team\b|\blab\b/.test(text)) return { kind: "team", name: "Research team" };
  const ai = list(world?.character?.ais).find((row) => same(row?.name, said));
  if (ai) return { kind: "ai", id: ai.id, name: ai.name };
  const found = resolvePerson(world, said);
  if (found.person) return { kind: "person", id: found.person.id, name: found.person.name };
  return found.options ? { options: found.options } : null;
};
// How much faster than usual an assignee works: the Advisor and AIs by their tier, people at the usual pace, a team
// by the AIs he has put on research. Always at least the usual pace: nobody is slowed for working for him.
export const paceFor = (world, assignee) => capabilitiesOf(world).paceFor(assignee);

// --- Her answer ---------------------------------------------------------------------------------------------------
// How someone answers an invitation of his, from what the records already hold, with no model asked:
//   closeness     a partner of his or one of the Mirrors (they never stopped wanting him) says yes; his inner circle and
//                 friends say yes; someone he only knows of yes where he is the kind of man people want to be near (his
//                 looks, a power that draws people), else a polite no; someone hostile a polite no;
//   availability  already taken that day and part (another plan or invitation with her), or her notes say she works
//                 those hours: she suggests the next free day instead;
//   preference    her notes that she hates crowds, for a party or a gala: she suggests dinner instead.
// A no costs nothing between them. { answer: "accepted" | "declined" | "suggested", date, part, why }.
const CLOSE_WORDS = /\b(partner|wife|girlfriend|lover|fianc|devoted|loyal|close friend|best friend|friend|ally|warm|trusted)\b/i;
const COLD_WORDS = /\b(hostile|enemy|rival|hates him|estranged|feud)\b/i;
const DRAW = /\b(magnetism|charm|charisma|attract|people notice)\b/i;
const personRecords = (world, name) => [
  ...list(world?.household?.mirrors).filter((row) => same(row?.name, name)).map((row) => ({ ...row, kind: "mirror" })),
  ...["brides", "girlfriends", "lovers"].flatMap((key) => list(world?.household?.[key]).filter((row) => same(row?.name, name)).map((row) => ({ ...row, kind: "partner" }))),
  ...list(world?.household?.contacts).filter((row) => same(row?.name, name)).map((row) => ({ ...row, kind: "contact" })),
  ...list(world?.circle?.people).filter((row) => same(row?.name, name)).map((row) => ({ ...row, kind: "circle" })),
];
export const inviteResponse = (world, player, invite) => {
  const contacts = normalizeCircle(world.circle).people.filter(c => c.status === "active" && same(c.name, invite.person));
  const life = contacts.length === 1 && world.household?.personal?.find(r => r.id === contacts[0].id && (!r.name || same(r.name, invite.person)));
  if (life?.boundary && String(invite.what).toLowerCase().includes(life.boundary.toLowerCase())) {
    return { answer: "declined", why: "she has already declined this activity" };
  }
  const records = personRecords(world, invite.person);
  const said = records.map((row) => [row.standing, row.notes, row.role, row.title, row.group, row.met, row.loyalty].filter(Boolean).join(" ")).join(" ");
  const drawn = Number(world?.character?.looks) >= 8 || list(world?.character?.powers).some((power) => DRAW.test(`${power?.name || ""} ${power?.does || ""}`));
  const close = records.some((row) => row.kind === "mirror" || row.kind === "partner") || CLOSE_WORDS.test(said) || records.some((row) => row.group === "secret" || row.group === "inner");
  const cold = COLD_WORDS.test(said) && !close;
  const stranger = /\bnot met\b|\bhas not met\b/i.test(said);
  const plans = normalizeSchedule(world?.schedule).plans;
  const busyAt = (date, part) => (life?.busyUntil && compareGameDates(date,life.busyUntil) <= 0) || plans.some((plan) => plan.id !== invite.planId && plan.date === date && plan.part === part && plan.status === "planned" && same(plan.with, invite.person))
    || commitmentsOf(world, player).some((item) => item.kind === "invite" && item.id !== invite.id && isLive(item) && same(item.person, invite.person) && item.date === date && item.part === part)
    || (/\bworks? (?:late|nights|evenings)\b|\bnight shifts?\b/i.test(said) && ["evening", "night"].includes(part));
  const crowds = /\b(hates|avoids|can't stand) (?:crowds|parties|big events)\b/i.test(said) && /\b(party|gala|ball|club|event|reception)\b/i.test(invite.what);
  if (cold) return { answer: "declined", why: "she keeps her distance" };
  if (stranger && !drawn) return { answer: "declined", why: "she has not met you yet" };
  if (contacts.length && !resolveContact(world,invite.person))
    return {answer:"declined",why:"the name is ambiguous"};
  const responseAt = (date) => {
    if (contacts.length !== 1) return null;
    const {action} = partnerDecision(world,contacts[0],{phase:"invite",date,place:invite.what});
    if (action === "private" || action === "company")
      return {answer:"suggested",date,what:action === "private" ? "Meet in private" : "Friendly catch-up",why:"she suggested another plan"};
    if (["decline","stop","space"].includes(action) ||
        (action === "pause" && /\b(date|romantic|overnight|intimate)\b/i.test(invite.what)))
      return {answer:"declined",why:"she would rather pass"};
    return null;
  };
  if (busyAt(invite.date, invite.part) || crowds) {
    for (let ahead = 0; ahead <= 7; ahead += 1) {
      const date = addGameDays(invite.date, ahead);
      for (const part of [invite.part, "afternoon", "morning", "evening"].filter((one, at, all) => one && all.indexOf(one) === at)) {
        if ((ahead === 0 && part === invite.part) || busyAt(date, part) || protectedPart(world,date,part)) continue;
        const alternative = responseAt(date);
        if (alternative) return {...alternative,part};
        return { answer: "suggested", date, part, what: crowds ? `Dinner with ${invite.person}` : invite.what, why: crowds ? "she would rather it were just the two of you" : "she is busy then" };
      }
    }
    return { answer: "declined", why: "she is busy all week" };
  }
  const alternative = responseAt(invite.date);
  if (alternative) return {...alternative,part:invite.part};
  return { answer: "accepted", why: close ? "she was glad you asked" : stranger ? "she had wanted to meet you" : "she said yes" };
};
// Her answer filed: accepted keeps the plan; a suggestion moves it where the routine permission lets the Advisor agree
// for him (else it waits for him); declined takes it off the calendar. { world, text }.
const answered = (world, player, invite, response, date) => {
  if (response.answer === "accepted") return { world: putItem(world, { ...invite, status: "accepted", answer: "accepted", answeredOn: date, why: response.why }), text: `${invite.person} accepted (${response.why}).` };
  if (response.answer === "declined") return { world: cancelled(putItem(world, { ...invite, why: response.why }), invite, date, "declined"), text: `${invite.person} declined, kindly (${response.why}). Nothing between you has changed.` };
  const routine = commitmentsOf(world, player).some((item) => item.kind === "policy" && isLive(item));
  if (routine) {
    const plan = normalizeSchedule(world.schedule).plans.find((row) => row.id === invite.planId);
    const schedule = withPlan(world.schedule, { ...plan, id: invite.planId, date: response.date, part: response.part, what: response.what, status: "planned" });
    return { world: putItem({ ...world, schedule }, { ...invite, date: response.date, part: response.part, what: response.what, status: "accepted", answer: "accepted", answeredOn: date, moved: [...list(invite.moved), invite.date], why: `moved to a time she is free (${response.why})` }), text: `${invite.person} suggested ${response.date} (${response.part}) (${response.why}); I agreed for you, and it is in your calendar.` };
  }
  return { world: putItem(world, { ...invite, status: "awaiting", answer: "suggested", suggestion: { date: response.date, part: response.part, what: response.what }, why: response.why }), text: `${invite.person} suggested ${response.date} (${response.part}) instead (${response.why}). Say "move it to ${response.date} ${response.part}" to agree.` };
};

// --- Operations the Advisor runs ---------------------------------------------------------------------------------
// `op`: one parsed clause (advisorCommands.js). `context`: { player, date, id (stable), advisor, state } where state is
// shared by the clauses of one order (the invitation a following "remind me" belongs to, the company just founded).
export const applyCommitmentOp = (world, op, context) => {
  const { player, date, id } = context;
  const state = context.state || {};
  const stamp = { id, player, created: date, source: "Advisor", said: oneLine(op.said, 300) };
  const done = (next, text, item) => {
    let out = operation(next, { id, type: `commitment.${op.kind}`, ref: item?.id || "", date, player });
    if (item) { out = withFocus(out, player, item.id); state.last = item.id; }
    out = logLine(out, { id: `${id}-log`, player, date, ref: item?.id || "", source: "Advisor", text });
    return ok(out, text, item?.id || "");
  };
  if (op.kind === "protect") {
    const part = PARTS.includes(op.part) ? op.part : "evening";
    const every = op.every || "daily";
    const already = commitmentsOf(world, player).find((item) => item.kind === "protect" && isLive(item) && item.part === part && item.every === every);
    if (already) return no(`Your ${part}s are already kept free${already.with ? ` for ${already.with}` : ""}.`);
    const what = `${op.with ? `${op.with[0].toUpperCase()}${op.with.slice(1)}` : "Free"} ${part}`;
    const family = part === "evening" && /^(?:my )?(?:family|kids|children)$/i.test(op.with || "") && ["daily","weekdays","weekends"].includes(every);
    if (family) {
      const old = world.household?.routines?.find(r => r.kind === "family");
      const home = homeAction(world, {type:"routine",kind:"family",every,activity:old?.activity,item:old?.item}, date);
      world = { ...world, schedule:home.schedule, household:{...world.household, routines:home.household.routines} };
    }
    const entryId = family ? homeRoutine(world.schedule,"family").id : `${id}-time`;
    const schedule = family ? world.schedule : withScheduleEntry(world.schedule, { id: entryId, kind: "routine", what, with: op.with || "", every, from: date, notes: "Kept free on your order: nothing else is booked into it." });
    if (!normalizeSchedule(schedule).entries.some((entry) => entry.id === entryId)) return no("Your calendar is full. Nothing changed.");
    const item = { ...stamp, kind: "protect", status: "active", part, every, with: op.with || "", entryId };
    return done(putItem({ ...world, schedule }, item), `Done. Your ${part}s are kept free${op.with ? ` for ${op.with}` : ""} from ${date}${every === "daily" ? "" : ` (${every})`}. Nothing I arrange will go into them.`, item);
  }
  if (op.kind === "policy") {
    const already = commitmentsOf(world, player).find((item) => item.kind === "policy" && isLive(item) && item.scope === "routine");
    if (already) return done(world, "Understood. I already handle routine decisions and bring you only what needs you.", already);
    const item = { ...stamp, kind: "policy", status: "active", scope: "routine", grantee: context.advisor || "JAX" };
    state.routine = true;
    let governed = world;
    for (const company of commitmentsOf(world, player).filter((row) => row.kind === "delegate" && row.domain === "company" && isLive(row))) governed = withPolicy(governed, player, company.name, { manager: { kind: "advisor", name: context.advisor || "JAX", style: "balanced", rating: 5 } });
    return done(putItem(governed, item), "Understood. I will handle routine decisions myself and bring you only the ones that need you.", item);
  }
  if (op.kind === "invite") {
    // "Invite her": the person this order or his last one was about.
    const pronoun = /^(her|him|them)$/i.test(oneLine(op.person));
    const last = pronoun ? commitmentsOf(world, player).find((item) => item.id === (state.last || focusOf(world, player))) : null;
    const found = { ...(pronoun ? (state.person ? { person: state.person } : last?.person ? resolvePerson(world, last.person) : last?.assignee?.kind === "person" ? resolvePerson(world, last.assignee.name) : {}) : resolvePerson(world, op.person)) };
    if (pronoun && !found.person && op.message) {
      const words = fold(op.message).split(" ");
      const named = knownPeople(world).filter((person) => fold(person.name).split(" ").some((part) => part.length > 2 && words.includes(part)));
      if (named.length === 1) found.person = named[0];
    }
    if (pronoun && !found.person) return no(`Invite whom? Nothing sent.`);
    if (found.options) return no(`Which ${op.person}: ${found.options.join(" or ")}? Nothing sent.`);
    if (!found.person) return no(`I don't know anyone called ${op.person}. Nothing sent.`);
    const day = dayFrom(op.when, date);
    if (!day) return no("Which day? Nothing sent.");
    if (commitmentsOf(world, player).some((item) => item.kind === "invite" && isLive(item) && same(item.person, found.person.name) && item.date === day && (!op.part || item.part === op.part))) return no(`${found.person.name} is already invited for ${day}.`);
    const protectedParts = commitmentsOf(world, player).filter((item) => item.kind === "protect" && isLive(item)).map((item) => item.part);
    const part = op.part || (op.time ? "" : protectedParts.includes("evening") || protectedPart(world,day,"evening") ? "afternoon" : "evening");
    const name = found.person.name;
    state.person = found.person;
    const what = oneLine(op.what, 80) || `Meet ${name}`;
    const planId = `${id}-plan`;
    const schedule = withPlan(world.schedule, { id: planId, date: day, part, time: op.time || "", what, with: name, kind: "social", source: "Advisor" });
    const plan = normalizeSchedule(schedule).plans.find((row) => row.id === planId);
    if (!plan) return no("Your planner is full. Nothing sent.");
    const item = { ...stamp, kind: "invite", status: "awaiting", person: name, personId: found.person.id, date: day, part: plan.part, time: plan.time || "", what, planId, answer: "awaiting" };
    const overrides = plan.part && protectedParts.includes(plan.part);
    // Her answer, from what the records hold of her, as soon as she has it (no model asked).
    const reply = answered(putItem({ ...world, schedule }, item), player, item, inviteResponse({ ...world, schedule }, player, item), date);
    return done(reply.world, `Invitation sent to ${name} for ${what.toLowerCase().startsWith("meet ") ? "" : `${what}, `}${weekdayOf(day)[0].toUpperCase()}${weekdayOf(day).slice(1)} ${day}${plan.part ? ` (${plan.time || plan.part})` : ""}${overrides ? ", in a protected " + plan.part + " on your say-so" : ""}. ${reply.text}`, item);
  }
  if (op.kind === "watch") {
    const duplicate = commitmentsOf(world,player).some(i => i.kind === "watch" && isLive(i) &&
      i.companyId === op.companyId && i.every === op.every && i.threshold === op.threshold && i.conserve === op.conserve);
    if (duplicate) return no("That balance check is already active.");
    const item = {...stamp,kind:"watch",status:"active",companyId:op.companyId,company:op.name,
      every:op.every,threshold:op.threshold,conserve:op.conserve,
      at:op.every === "week" ? addGameDays(date,7) : addGameMonths(date,1)};
    return done(putItem(world,item), "Monitoring " + describe(item) + ". First check due " + item.at + ".",item);
  }
  if (op.kind === "reminder") {
    const about = op.ref || state.last || (op.linked ? focusOf(world, player) : "");
    const target = about ? commitmentsOf(world, player).find((item) => item.id === about) : null;
    if (op.linked && !target) return no("Remind you before what? Nothing set.");
    let at = "";
    let time = "";
    if (target) {
      const start = clock(target.time || PART_TIME[target.part] || "09:00");
      const minutes = start - (op.minutes || 60);
      const shift = Math.floor(minutes / 1440);
      at = addGameDays(target.date, shift);
      time = clockText(((minutes % 1440) + 1440) % 1440);
    } else {
      at = dayFrom(op.when, date);
      time = op.time || "09:00";
    }
    if (!isGameDate(at) || compareGameDates(at, date) < 0) return no("That reminder would already have passed. Nothing set.");
    const reminderId = target ? `${target.id}-reminder` : `${id}-reminder`;
    const label = target ? (/^meet /i.test(target.what) ? `you meet ${target.person}` : target.what) : "";
    const item = { ...stamp, id: reminderId, kind: "reminder", status: "active", at, time, about: target?.id || "", text: oneLine(op.text, 160) || label || "Reminder", before: op.minutes || 60 };
    let next = putItem(world, item);
    if (target) next = putItem(next, { ...target, reminderId });
    const minutes = op.minutes || 60;
    const ahead = minutes === 60 ? "an hour" : minutes % 1440 === 0 ? `${minutes / 1440} day${minutes === 1440 ? "" : "s"}` : minutes % 60 === 0 ? `${minutes / 60} hours` : `${minutes} minutes`;
    return done(next, `I'll remind you on ${at} at ${time}${target ? ` — ${ahead} before ${label}` : ` — ${item.text}`}.`, target ? null : item);
  }
  if (op.kind === "amend") {
    if (op.researchFocus) {
      const matches = commitmentsOf(world, player).filter(row => isLive(row) && row.domain === "research" && foldName(row.focus) === foldName(op.researchFocus));
      if (matches.length !== 1) return no("I need one matching active research order. Nothing changed.");
      return done(cancelled(world, matches[0], date, "revoked"), "Stopped the standing order for " + matches[0].focus + ". Projects already started keep their funding.", null);
    }
    const ref = op.target ? findTarget(world, player, op.target) : { item: commitmentsOf(world, player).find((item) => item.id === (state.last || focusOf(world, player))) };
    if (ref.options) return no(`Which one: ${ref.options.join(" or ")}? Nothing moved.`);
    const target = ref.item;
    if (target?.launch && target.status === "scheduled") {
      const day = dayFrom(op.when,date);
      const free = {...world,schedule:withoutPlan(world.schedule,target.eventPlanId)};
      const slot = day && freeSlot(free,player,day,op.part || target.eventPart,1);
      if (!slot || op.time || (op.part && slot.part !== op.part)) return no("Choose a free morning, afternoon or evening. Launch unchanged.");
      return bookLaunch(free,target,slot,done);
    }
    if (!target || !isLive(target) || !["invite", "reminder"].includes(target.kind)) return no("I can't find a current plan of yours to move. Nothing changed.");
    const day = dayFrom(op.when, date);
    if (!day) return no("Which day? Nothing moved.");
    if (target.kind === "reminder") {
      const moved = { ...target, at: day, time: op.time || target.time };
      return done(putItem(world, moved), `Moved the reminder to ${day} at ${moved.time}.`, moved);
    }
    const part = op.part || target.part;
    const busy = normalizeSchedule(world.schedule).plans.some((plan) => plan.id !== target.planId && plan.date === day && plan.part === part && plan.status === "planned");
    if (busy && !op.part) return no(`You already have something on ${day} ${part}. Which part of the day? Nothing moved.`);
    const schedule = withPlan(world.schedule, { ...normalizeSchedule(world.schedule).plans.find((plan) => plan.id === target.planId), id: target.planId, date: day, part, time: op.time || (op.part ? "" : target.time), status: "planned", outcome: "" });
    // A changed invitation needs a fresh answer; the reminder moves with it.
    const moved = { ...target, date: day, part, time: op.time || (op.part ? "" : target.time), status: "awaiting", answer: "awaiting", moved: [...list(target.moved), target.date] };
    let next = putItem({ ...world, schedule }, moved);
    const reminder = commitmentsOf(world, player).find((item) => item.id === target.reminderId && isLive(item));
    if (reminder) {
      const start = clock(moved.time || PART_TIME[moved.part] || "09:00") - (reminder.before || 60);
      next = putItem(next, { ...reminder, at: addGameDays(day, Math.floor(start / 1440)), time: clockText(((start % 1440) + 1440) % 1440) });
    }
    // A changed invitation is answered afresh.
    const reply = answered(next, player, moved, inviteResponse(next, player, moved), date);
    return done(reply.world, `Moved to ${weekdayOf(day)[0].toUpperCase()}${weekdayOf(day).slice(1)} ${day}${part ? ` (${part})` : ""}${reminder ? ", with your reminder" : ""}. ${reply.text}`, moved);
  }
  if (op.kind === "cancel") {
    const ref = op.target ? findTarget(world, player, op.target) : { item: commitmentsOf(world, player).find((item) => item.id === (state.last || focusOf(world, player))) };
    if (ref.options) return no(`Which one: ${ref.options.join(" or ")}? Nothing cancelled.`);
    const target = ref.item;
    if (!target || !isLive(target)) return no("There is nothing current of that to cancel.");
    return done(cancelled(world, target, date, op.revoke ? "revoked" : "cancelled"), `${op.revoke ? "Revoked" : "Cancelled"}: ${describe(target)}.${target.kind === "delegate" ? " Work already done is kept; nothing more will be done on it." : ""}`, null);
  }
  if (op.kind === "delegate") return delegateOp(world, op, { ...context, state }, stamp, done);
  return no("Unsupported instruction. Nothing executed for this step.");
};

const cancelled = (world, target, date, status = "cancelled") => {
  let next = world;
  if (target.planId) next = { ...next, schedule: withoutPlan(next.schedule, target.planId) };
  if (target.entryId) next = { ...next, schedule: withoutScheduleEntry(next.schedule, target.entryId) };
  if (target.eventPlanId && target.status !== "done") next = { ...next, schedule: withoutPlan(next.schedule, target.eventPlanId) };
  next = putItem(next, { ...target, status, ended: date });
  // Research no longer carried on once nobody is left carrying it.
  if (target.kind === "delegate" && target.domain === "research" && next.science?.settings?.carryOn && !commitmentsOf(next, target.player).some((item) => item.kind === "delegate" && item.domain === "research" && isLive(item))) {
    next = { ...next, science: { ...next.science, settings: { ...next.science.settings, carryOn: false } } };
  }
  const linked = commitmentsOf(next, target.player).find((item) => item.id === target.reminderId && isLive(item));
  return linked ? putItem(next, { ...linked, status: "cancelled", ended: date }) : next;
};

// What a record is, in a few words.
export const describe = (item) => {
  if (item.kind === "watch") return item.company + " every " + item.every + " below " + pounds(item.threshold / 100) +
    (item.conserve ? " (switch to conserve mode)" : " (alert only)");
  if (item.kind === "protect") return `${item.part}s kept free${item.with ? ` for ${item.with}` : ""}`;
  if (item.kind === "invite") return `${/^meet /i.test(item.what) ? item.what : `${item.what} with ${item.person}`} on ${item.date}${item.part ? ` (${item.part})` : ""}`;
  if (item.kind === "reminder") return `reminder on ${item.at} at ${item.time}: ${item.text}`;
  if (item.kind === "policy") return "routine decisions handled for you";
  if (item.kind === "delegate") return `${item.task} (${item.assignee?.name || "JAX"})`;
  return item.id;
};
// The record he means by a few words ("Sophie's invitation", "the dinner", "the research"): { item } or { options }.
export const findTarget = (world, player, said) => {
  const text = fold(said).replace(/\b(the|my|her|his|invitation|invite|plan|order|task|delegation|authority|permissions?|reminder)\b/g, " ").replace(/\s+/g, " ").trim();
  const wantsReminder = /\breminder\b/i.test(said);
  const live = commitmentsOf(world, player).filter(isLive).filter((item) => !wantsReminder || item.kind === "reminder");
  if (/^(?:balance check|watch|monitor)(?: for .+)?$/.test(text)) {
    const company = text.split(" for ")[1];
    const watches = live.filter(i => i.kind === "watch" && (!company || same(company,i.company)));
    return watches.length > 1 ? {options:watches.map(describe)} : {item:watches[0]};
  }
  if (text === "previous project") return {item:live.filter(i => i.kind === "delegate").at(-1)};
  if (!text) return { item: wantsReminder ? live.at(-1) : null };
  const words = text.split(" ").filter((word) => word.length > 1);
  const hits = live.filter((item) => {
    const hay = fold([item.company, item.person, item.what, item.task, item.with, item.assignee?.name, item.domain, item.text, item.part].filter(Boolean).join(" "));
    return words.every((word) => hay.split(" ").some((part) => part === word || part === word.replace(/s$/, "") || part.startsWith(word.replace(/s$/, ""))));
  });
  if (hits.length === 1) return { item: hits[0] };
  if (hits.length > 1) {
    const people = [...new Set(hits.map((item) => item.person || item.assignee?.name).filter(Boolean))];
    return people.length > 1 ? { options: hits.map(describe) } : { item: hits.at(-1) };
  }
  return {};
};

// --- Delegated work ----------------------------------------------------------------------------------------------
const delegateOp = (world, op, context, stamp, done) => {
  const { player, date, id, state } = context;
  const advisor = context.advisor || "JAX";
  const domain = op.domain;
  if (domain === "event") {
    const prior = commitmentsOf(world,player).find(i => i.id === (state.last || focusOf(world,player)));
    const previous = state.person || (prior?.personId ? {id:prior.personId,name:prior.person} :
      prior?.assignee?.kind === "person" ? prior.assignee : null);
    const pronoun = /^(her|him|them)$/i.test(op.assignee);
    if (pronoun && (!previous || !knownPeople(world).some(p => p.id === previous.id && same(p.name, previous.name))))
      return no("Who should organise it? Please give a name.");
    const who = pronoun ? {kind:"person", id:previous.id, name:previous.name} : assigneeOf(world, op.assignee, { advisor });
    if (who?.options) return no(`Which ${op.assignee}: ${who.options.join(" or ")}? Nothing arranged.`);
    if (!who || who.kind === "team") return no(`I don't know anyone called ${op.assignee}. Nothing arranged.`);
    const already = commitmentsOf(world, player).find((item) => item.kind === "delegate" && item.domain === "event" && isLive(item) && same(item.assignee?.name, who.name) && same(item.what, oneLine(op.what) || "event"));
    if (already) return no(`${who.name} is already organising the ${already.what}.`);
    if (who.kind === "person") state.person = who;
    const budget = Number(op.budget) > 0 ? Math.round(Number(op.budget)) : 0;
    const what = !oneLine(op.what) || /^(?:the )?event$/i.test(oneLine(op.what)) ? "event" : oneLine(op.what, 80);
    const item = { ...stamp, kind: "delegate", domain: "event", status: "active", assignee: who, what, task: `${who.kind === "person" ? `${who.name} organises` : "Organise"} the ${what}`, budget, progress: 0 };
    if (op.nextMonth) {
      if (list(world.character?.ais).some(ai => same(ai.name,who.name) && ai.paused)) return no(who.name + " is paused. Launch not booked.");
      if (list(world.household?.mirrors).some(m => same(m.name,who.name) && m.back === false)) return no(who.name + " is away. Launch not booked.");
      const first = addGameMonths(date,1).replace(/-\d+$/, "-01");
      const slot = freeSlot(world,player,first,"afternoon",31);
      if (!slot || slot.date.slice(0,-2) !== first.slice(0,-2)) return no("No free launch slot next month.");
      const company = op.companyId && list(world.character?.businesses).find(b => b.id === op.companyId);
      const task = company ? item.task + " for " + company.name : item.task;
      return bookLaunch(world,{...item, task, companyId:op.companyId},slot,done);
    }
    return done(putItem(world, item), `${who.name} is organising the ${item.what}${budget ? ` with a budget of ${pounds(budget)}, paid only once it is booked` : ", on her own contacts and sponsors: nothing is spent from your account"}. I'll keep it out of your protected time and tell you what she arranges.`, item);
  }
  if (domain === "research") {
    const who = assigneeOf(world, op.assignee || "research team", { advisor });
    if (who?.options || !who) return no("Who should carry the research on? Nothing changed.");
    if (!canLeadResearch(world, who)) return no("That AI is unavailable or lacks research permission.");
    const plan = op.focus && researchPlan(withKnownTechs(world.science, { world, player }), op.focus, foldName);
    if (plan?.error) return no(plan.error);
    if (plan?.done) return no("You already know " + op.focus + ".");
    const already = commitmentsOf(world, player).find((item) => item.kind === "delegate" && item.domain === "research" && isLive(item) && foldName(item.focus) === foldName(op.focus));
    if (already) return no(`${already.assignee.name} is already carrying your research on.`);
    const item = { ...stamp, kind: "delegate", domain: "research", status: "active", assignee: who, focus: plan?.name || "", ...(plan ? { goalMode:plan.mode } : {}), task: plan ? (plan.mode === "field" ? "Keep working in " : "Reach ") + plan.name : "Research carried on" };
    // The science goes on by itself from now, discovery after discovery, within each time skip (science.js carryOn).
    const science = world.science && typeof world.science === "object" ? { ...world.science, settings: { ...(world.science.settings || {}), carryOn: true } } : world.science;
    if (plan) {
      const detail = plan.mode === "tech" ? "I’ll work through its prerequisites and stop at the goal." : "I’ll keep this field moving as new work opens up.";
      return done(putItem({ ...world, science }, { ...item, detail }), "I’ve set " + plan.name + " as your research " + (plan.mode === "field" ? "focus" : "goal") + ". " + detail + " New projects use standard funding.", item);
    }
    return done(putItem({ ...world, ...(science ? { science } : {}) }, item), `${who.kind === "team" ? "Your research team carries" : `${who.name} carries`} your research on${op.focus ? ` (${op.focus})` : ""} without you: an idle lab starts the next thing it can, and every project keeps moving at each time skip.`, item);
  }
  if (domain === "ai") {
    const item = { ...stamp, kind: "delegate", domain: "ai", status: "active", assignee: { kind: "advisor", name: advisor }, task: `Develop ${oneLine(op.what, 80) || "your advanced AI"}`, what: oneLine(op.what, 80) || "your advanced AI", target: op.target || "", progress: 0 };
    if (op.researchBuild) {
      if (aisOf(world.character).length >= AIS_MOST) return no("There is no room for another AI in the Workshop.");
      item.researchBuild = true;
      item.task = "Build an Advanced AI for research";
    }
    const already = commitmentsOf(world, player).find((row) => row.kind === "delegate" && row.domain === "ai" && isLive(row));
    if (already) return no(`${already.task} is already under way (${Math.round(already.progress || 0)}%).`);
    if (item.researchBuild) return done(putItem(world, item), "I’ll build a new Advanced AI and assign it to research when it’s ready. It will help existing projects and have research permission only.", item);
    return done(putItem(world, item), `${item.task} goes on under my watch. Its progress shows at every time skip, and what it unlocks is yours the day it is done.`, item);
  }
  if (domain === "company") {
    const name = oneLine(op.name, 80) || defaultCompanyName(world, op.industry);
    if (list(world.character?.businesses).some((business) => same(business?.name, name))) return no(`You already have a business called ${name}.`);
    const item = { ...stamp, kind: "delegate", domain: "company", status: "active", assignee: { kind: "advisor", name: advisor }, industry: oneLine(op.industry, 40), name, task: `Found ${name}`, progress: 0 };
    // Registered at once (its account opens empty: no money of his moves without his say); set up over the next days.
    const business = { id: `${id}-company`, name, kind: oneLine(op.industry, 40) ? `${oneLine(op.industry, 40)} company` : "company", status: "setting up", account: true, bank: 0, stake: 100, since: date, notes: "Founded on your order by the Advisor." };
    const character = { ...(world.character || {}), businesses: [...list(world.character?.businesses), business] };
    state.company = name;
    state.companyId = business.id;
    // Run under a growth policy (it hires and markets within its own money; anything bigger waits for him), handled by the
    // Advisor where he has said to handle routine decisions.
    const routine = commitmentsOf(world, player).some((row) => row.kind === "policy" && isLive(row)) || state.routine;
    const governed = withPolicy({ ...world, character }, player, name, { mode: "grow", manager: routine ? { kind: "advisor", name: advisor, style: "balanced", rating: 5 } : { kind: "none" } });
    if (/^robotics$/i.test(op.industry)) return done(putItem(governed,{...item,companyId:business.id}),
      name + " registered. You own 100%. Funding starts factory setup.",item);
    return done(putItem(governed, { ...item, companyId: business.id }), `${name} is registered: 100% yours, its account open and empty until you fund it. It is set up and running within a week.`, item);
  }
  if (domain === "recruit") {
    const company = op.company || state.company || onlyCompany(world);
    const firm = list(world.character?.businesses).find((business) => same(business?.name, company) && business.account && !["closed", "sold"].includes(business.status));
    if (!firm) return no(`Recruit for which company? Name one of yours with an account. Nothing started.`);
    const role = (op.role || "CEO").toUpperCase();
    const plant = list(world.ventures?.enterprise?.firms).find(f=>f.id===firm.id);
    if (plant && (same(plant.appointment?.role,role) || list(plant.executives).some(d=>same(d.role,role))))
      return no("The factory already has an appointment for " + role + ".");
    if (op.companyId && (firm.id !== op.companyId || list(firm.directors).some(d => same(d.role,role))))
      return no("Check the company and vacancy before recruiting.");
    const rating = op.quality === "excellent" || op.quality === "top" || op.quality === "great" ? 5 : op.quality === "good" || op.quality === "strong" || op.quality === "experienced" ? 4 : 4;
    const style = op.style === "cautious" || op.style === "ambitious" ? op.style : "balanced";
    const already = commitmentsOf(world, player).find((item) => item.kind === "delegate" && item.domain === "recruit" && isLive(item) && same(item.company, firm.name) && item.role === role);
    if (already) return no(`A search for ${firm.name}'s ${role} is already under way.`);
    const item = { ...stamp, kind: "delegate", domain: "recruit", status: "active", assignee: { kind: "advisor", name: advisor }, company: firm.name, companyId:firm.id, vacancyOnly:Boolean(op.companyId), role, rating, style, task: `Recruit a ${role} for ${firm.name}`, progress: 0 };
    return done(putItem(world, item), `The search for ${op.quality ? `an ${op.quality}` : "a"} ${role} for ${firm.name} is on. The salary is paid by the company from the day they start; I'll appoint the best candidate under your routine authority.`, item);
  }
  return no("Unsupported delegation. Nothing changed.");
};
const onlyCompany = (world) => {
  const firms = list(world.character?.businesses).filter((business) => business?.account && !["closed", "sold"].includes(business.status));
  return firms.length === 1 ? firms[0].name : "";
};
const NAME_PARTS = Object.freeze(["Northgate", "Aldwych", "Meridian", "Halcyon", "Ashdown", "Kestrel", "Lumen", "Vantage"]);
export const defaultCompanyName = (world, industry = "") => {
  const word = oneLine(industry, 30).replace(/\b\w/g, (c) => c.toUpperCase());
  const taken = new Set(list(world?.character?.businesses).map((business) => fold(business?.name)));
  for (const part of NAME_PARTS) {
    const name = `${part} ${word || "Holdings"}`.trim();
    if (!taken.has(fold(name))) return name;
  }
  return `${word || "New"} Company ${taken.size + 1}`;
};
// A deterministic name for a recruited director: the same company and role give the same person every time.
const FIRST = Object.freeze(["Eleanor", "Marcus", "Priya", "Tobias", "Helena", "Daniel", "Amara", "Rupert", "Ines", "Callum"]);
const LAST = Object.freeze(["Whitcombe", "Adeyemi", "Hartley", "Okonkwo", "Fairfax", "Lindqvist", "Ashby", "Moreau", "Kaur", "Pemberton"]);
const hash = (text) => [...String(text)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
export const candidateFor = (item) => {
  const h = hash(`${item.company}|${item.role}|${item.id}`);
  return `${FIRST[h % FIRST.length]} ${LAST[Math.floor(h / FIRST.length) % LAST.length]}`;
};

// --- A time skip ---------------------------------------------------------------------------------------------------
// Answers the story gives: "[COMMITMENT] answer | Sophie Sterling | accepted" (or declined, or "reschedule 2016-03-12").
const COMMITMENT_TAG = taggedLine("COMMITMENT");
export const readCommitmentLines = (lines) => list(lines).map(String).flatMap((line) => line.split("\n")).map((line) => {
  const body = lineBody(COMMITMENT_TAG.exec(line)?.[1]);
  const match = body.match(/^answer\s*\|\s*([^|]+?)\s*\|\s*(accepted|declined|reschedule\s+\d{4}-\d\d-\d\d)\s*$/i);
  return match ? { person: match[1], answer: match[2].toLowerCase() } : null;
}).filter(Boolean);

// Settles the period from `from` to `to` once: answers recorded, reminders fired, delegated work moved and finished,
// protected time counted. Before the schedule is settled, so what it books (an event) is played by the same skip.
// { world, notes, report: [{ date, ref, source, text }] }.
function nextMonthlyCheck(created,to) {
  const anchor = parseGameDate(created);
  const end = parseGameDate(to);
  const months = (astronomicalYear(end.year) - astronomicalYear(anchor.year)) * 12 + end.month - anchor.month;
  const current = addGameMonths(created,months);
  return compareGameDates(current,to) > 0 ? current : addGameMonths(created,months+1);
}

export const settleCommitments = (world, from, to, { player = "", lines = [] } = {}) => {
  const key = `${player}|${from}|${to}`;
  const none = { world, notes: [], report: [] };
  if (!isGameDate(from) || !isGameDate(to) || diffGameDays(from, to) <= 0) return none;
  const items = commitmentsOf(world, player);
  if (!items.length) return none;
  if (list(world.advisorOrders?.settled).includes(key)) return none;
  // A replay may cover several smaller intervals that already settled.
  // Trim only a contiguous prefix for this player. A rewind restores receipts.
  for (const receipt of list(world.advisorOrders?.settled)) {
    if (typeof receipt !== "string" || !receipt.startsWith(player + "|")) continue;
    const [start,end] = receipt.slice(player.length + 1).split("|");
    if (!isGameDate(start) || !isGameDate(end)) continue;
    if (compareGameDates(start,from) <= 0 && compareGameDates(end,from) > 0) from=end;
    if (compareGameDates(from,to) >= 0) return none;
  }
  const days = diffGameDays(from, to);
  const caps = capabilitiesOf(world,{advisor:world.ventures?.settings?.manager || "JAX"});
  const report = [];
  const say = (date, ref, source, text) => report.push({ id: `${key}|${ref}|${report.length}`, player, date, ref, source, text });
  let next = world;
  // Answers to invitations, as the period's story gave them.
  for (const answer of readCommitmentLines(lines)) {
    const invite = commitmentsOf(next, player).find((item) => item.kind === "invite" && ["awaiting", "accepted"].includes(item.status) && (same(item.person, answer.person) || fold(item.person).split(" ").includes(fold(answer.person))));
    if (!invite) continue;
    if (answer.answer === "accepted") { next = putItem(next, { ...invite, status: "accepted", answer: "accepted" }); say(to, invite.id, invite.person, `${invite.person} accepted: ${invite.what} on ${invite.date}.`); }
    else if (answer.answer === "declined") { next = cancelled(next, invite, to, "declined"); say(to, invite.id, invite.person, `${invite.person} declined ${invite.what} on ${invite.date}. No hard feelings recorded.`); }
    else {
      const day = answer.answer.split(/\s+/)[1];
      next = putItem({ ...next, schedule: withPlan(next.schedule, { ...normalizeSchedule(next.schedule).plans.find((plan) => plan.id === invite.planId), id: invite.planId, date: day }) }, { ...invite, date: day, status: "accepted", answer: "accepted", moved: [...list(invite.moved), invite.date] });
      say(to, invite.id, invite.person, `${invite.person} asked to move ${invite.what} to ${day}; it is in your planner.`);
    }
  }
  for (const item of commitmentsOf(next, player).filter(isLive)) {
    // Only one current balance exists for a skip. No invented historical samples or catch-up loop.
    if (item.kind === "watch" && isGameDate(item.at) && compareGameDates(item.at,to) <= 0) {
      const matches = list(next.character?.businesses).filter(b => b.id === item.companyId || same(b.name,item.company));
      const firm = matches[0];
      if (matches.length !== 1 || firm.id !== item.companyId || !same(firm.name,item.company) || !firm.account ||
          firm.heldBy || firm.parent || !(firm.stake > 50) || ["closed","sold"].includes(firm.status) || !Number.isFinite(firm.bank)) {
        next = cancelled(next,item,to);
        say(to,item.id,"Advisor","Stopped checking " + item.company + ". Ownership or account changed.");
        continue;
      }
      const low = Math.round(firm.bank * 100) < item.threshold;
      const change = low && item.conserve && policyOf(next,player,firm.name).mode !== "conserve";
      if (change) next = withPolicy(next,player,firm.name,{mode:"conserve"});
      if (low) say(to,item.id,"Advisor",firm.name + " balance " + pounds(firm.bank) + " is below " +
        pounds(item.threshold / 100) + (change ? ". Switched to conserve mode." : "."));
      const at = item.every === "week" ? addGameDays(item.at,7*(1+Math.floor(diffGameDays(item.at,to)/7))) :
        nextMonthlyCheck(item.created,to);
      next = putItem(next,{...item,at,lastRun:to});
    }
    if (item.kind === "reminder" && compareGameDates(item.at, to) <= 0) {
      next = putItem(next, { ...item, status: "done", fired: item.at });
      say(item.at, item.id, "Advisor", `Reminder at ${item.time}: ${item.text}.`);
    }
    if (item.kind === "invite" && compareGameDates(item.date, to) < 0 && item.status === "awaiting") {
      next = putItem(next, { ...item, status: "lapsed", answer: "no reply recorded" });
      say(item.date, item.id, item.person, `No reply from ${item.person} was recorded for ${item.what} on ${item.date}.`);
    }
    if (item.kind === "protect") {
      const kept = keptDays(next, item, from, to);
      say(to, item.id, "Calendar", `${item.with ? `${item.with[0].toUpperCase()}${item.with.slice(1)} ` : ""}${item.part}s kept: ${kept.kept} of ${kept.of}${kept.taken.length ? `; given to your own plans on ${kept.taken.join(", ")}` : ""}.`);
      next = putItem(next, { ...item, kept: (item.kept || 0) + kept.kept, of: (item.of || 0) + kept.of });
    }
    if (item.kind === "delegate") {
      const moved = settleTask(next, item, from, to, { player, caps, say });
      next = moved.world;
    }
  }
  next = withOrders(next, (orders) => ({
    settled: [...list(orders.settled), key].slice(-COMMITMENTS_MOST.settled),
    lastSettlement: { player, from, to, report },
    commitmentLog: [...list(orders.commitmentLog), ...report.map((row) => ({ ...row, period: key }))].slice(-COMMITMENTS_MOST.log),
  }));
  return { world: next, notes: report.map((row) => row.text), report };
};

// The protected part of each day kept, or given to a plan of his own (the Advisor books nothing into it).
const keptDays = (world, item, from, to) => {
  const plans = normalizeSchedule(world.schedule).plans;
  const taken = [];
  let of = 0;
  for (let day = addGameDays(from, 1); day && compareGameDates(day, to) <= 0; day = addGameDays(day, 1)) {
    if (item.every !== "daily" && !item.every.toLowerCase().includes(weekdayOf(day).slice(0, 3))) continue;
    if (compareGameDates(day, item.created) < 0) continue;
    of += 1;
    const clash = plans.find((plan) => plan.date === day && plan.part === item.part && plan.status !== "missed" && !(item.with && same(plan.with, item.with)));
    if (clash) taken.push(day);
  }
  return { of, kept: of - taken.length, taken };
};

// The first day from `day` whose `part` is free of plans and of his protected time.
const freeSlot = (world, player, day, preferred, horizon = 21) => {
  const protectedParts = new Set(commitmentsOf(world, player).filter((item) => item.kind === "protect" && isLive(item)).map((item) => item.part));
  const plans = normalizeSchedule(world.schedule).plans;
  const order = [preferred, "afternoon", "morning", "evening"].filter((part, at, all) => part && all.indexOf(part) === at && !protectedParts.has(part));
  for (let offset = 0; offset < horizon; offset += 1) {
    const date = addGameDays(day, offset);
    for (const part of order) if (!protectedPart(world,date,part) && !plans.some((plan) => plan.date === date && plan.part === part && plan.status === "planned")) return { date, part };
  }
  return null;
};

function bookLaunch(world,item,slot,done) {
  const eventPlanId = item.eventPlanId || item.id + "-event";
  const schedule = withPlan(world.schedule, {id:eventPlanId, date:slot.date, part:slot.part,
    what:oneLine(item.task,120), with:item.assignee.name, kind:"social", source:item.assignee.name});
  if (!normalizeSchedule(schedule).plans.some(p => p.id === eventPlanId && p.date === slot.date && p.part === slot.part))
    return no("Planner could not reserve the launch.");
  const booked = {...item, launch:true, status:"scheduled", eventPlanId, eventDate:slot.date, eventPart:slot.part};
  return done(putItem({...world,schedule},booked), item.task + " on " + slot.date + " (" + slot.part + ").", booked);
}

// Project only firm recruitment into the forecast. No reminders, private reports,
// planner writes or spending should be generated to answer a forecast request.
export function forecastRecruitment(world,from,to) {
  const enterprise = world.ventures?.enterprise;
  if (!enterprise?.firms?.length || !enterprise.player || !isGameDate(from) || !isGameDate(to) || compareGameDates(from,to)>=0) return world;
  const player = enterprise.player;
  const jobs = commitmentsOf(world,player).filter(i=>i.domain==="recruit" && isLive(i) &&
    enterprise.firms.some(f=>f.id===i.companyId || same(f.name,i.company)));
  if (!jobs.length) return world;
  const caps = capabilitiesOf(world,{advisor:world.ventures?.settings?.manager || "JAX"});
  return jobs.reduce((copy,item)=>settleTask(copy,item,from,to,{player,caps,say:()=>{}}).world,world);
}

const settleTask = (world, item, from, to, { player, caps, say }) => {
  let next = world;
  const days = diffGameDays(from, to);
  // An AI paused, or gone, does nothing more on what was handed to it (runtime/aiOrders.js).
  if (item.assignee?.kind === "ai") {
    const ai = list(world.character?.ais).find((row) => row?.id === item.assignee.id);
    if (!ai || ai.paused) return { world: next };
  }
  const pace = caps.paceFor(item.assignee);
  if (item.domain === "research") {
    // Research is moved by the science settlement itself; here an idle lab is set to work, once, at the period's start.
    // Science selects the next eligible prerequisite on every pass, including inside a long skip.
    if (item.focus || researchWork(next, player).goals.length || !canLeadResearch(next, item.assignee))
      return { world: putItem(next, { ...item, lastRun: to }) };
    const started = caps.startResearch(next, item.focus, from);
    if (started.started) {
      next = started.world;
      say(from, item.id, item.assignee.name, `${item.assignee.name} started ${started.started}${started.lab ? ` in ${started.lab}` : ""}.`);
    }
    return { world: putItem(next, { ...item, lastRun: to }) };
  }
  const need = TASK_DAYS[item.domain] || TASK_DAYS.general;
  const before = Number(item.progress) || 0;
  if (item.domain === "ai") {
    const result = caps.developAi(next, item, days, pace, from);
    next = result.world;
    const updated = { ...item, progress: result.progress, target: result.target || item.target };
    if (result.blocked) {
      if (item.detail !== result.blocked) say(to, item.id, item.assignee.name, result.blocked);
      return { world: putItem(next, { ...updated, detail:result.blocked }) };
    }
    if (result.finished) {
      say(result.date || to, item.id, item.assignee.name, result.text);
      return { world: putItem(next, { ...updated, ...(result.researchAiId ? { researchAiId:result.researchAiId } : {}), status: "done", ended: result.date || to, result: result.text }) };
    }
    if (result.progress > before) say(to, item.id, item.assignee.name, `${item.what}: ${Math.round(before)}% → ${Math.round(result.progress)}%${result.eta ? `, done about ${result.eta}` : ""}.`);
    return { world: putItem(next, updated) };
  }
  const progress = clamp(before + (100 * days * pace) / need, 0, 100);
  const doneDay = progress >= 100 ? addGameDays(from, Math.max(1, Math.ceil(((100 - before) * need) / (100 * pace)))) : "";
  if (item.domain === "event") {
    if (item.status === "scheduled") {
      if (compareGameDates(item.eventDate, to) <= 0) {
        if (item.launch) {
          const plan = normalizeSchedule(next.schedule).plans.find(p => p.id === item.eventPlanId);
          const valid = plan && ["planned","done"].includes(plan.status) && plan.date === item.eventDate && plan.part === item.eventPart;
          say(item.eventDate,item.id,item.assignee.name, valid ? item.task + " reached its booked date." : "Launch booking changed or removed. Check the planner.");
          return {world:putItem(next,{...item,status:valid ? "done" : "cancelled",ended:item.eventDate,progress:valid ? 100 : 0})};
        }
        const held = { ...item, status: "done", ended: item.eventDate };
        say(item.eventDate, item.id, item.assignee.name, `${item.assignee.name}'s ${item.what} was held on ${item.eventDate}: ${item.guests} guests, ${pounds(item.raised)} raised for the cause.`);
        return { world: putItem(next, held) };
      }
      return { world: next };
    }
    if (progress < 100) {
      if (progress > before) say(to, item.id, item.assignee.name, `${item.assignee.name} is organising the ${item.what}: ${Math.round(progress)}% arranged.`);
      return { world: putItem(next, { ...item, progress }) };
    }
    const shared = foundationProject(next,item);
    const existing = shared?.plan && normalizeSchedule(next.schedule).plans.find(p => p.id === shared.plan && p.with === item.assignee.name && p.status !== "missed");
    const slot = existing || freeSlot(next, player, firstSaturdayFrom(addGameDays(doneDay, 3)), "afternoon");
    if (!slot) return {world: next};
    const reach = caps.reach;
    const guests = Math.round(60 + reach * 3);
    const raised = guests * EVENT_GIFT;
    const eventPlanId = existing?.id || `${item.id}-event`;
    if (!existing && shared?.answer !== "Passed") next = { ...next, schedule: withPlan(next.schedule, { id: eventPlanId, date: slot.date, part: slot.part, what: oneLine(`${item.assignee.name}'s ${item.what}`, 120), with: item.assignee.name, kind: "social", source: item.assignee.name }) };
    if (shared?.answer !== "Passed" && !normalizeSchedule(next.schedule).plans.some(p => p.id === eventPlanId)) return {world: next};
    // The budget he authorised, paid once, the day it is booked.
    let paid = 0;
    if (item.budget > 0 && !item.paid) {
      const funds = fortuneOf(next, player);
      if (Number.isFinite(funds) && funds >= item.budget) {
        const out = withMoneyOut(next, player, { amount: item.budget, text: `The ${item.what}, organised by ${item.assignee.name}`, date: doneDay });
        next = out.world;
        paid = out.paid || 0;
      }
    }
    const booked = { ...item, progress: 100, status: compareGameDates(slot.date, to) <= 0 ? "done" : "scheduled", eventDate: slot.date, eventPart: slot.part, eventPlanId, guests, raised, paid: item.paid || paid, booked: doneDay };
    say(doneDay, item.id, item.assignee.name, `${item.assignee.name} booked the ${item.what} for ${slot.date} (${slot.part}): ${guests} guests expected${item.budget ? `, ${pounds(paid)} of your budget spent` : ""}. It is on your calendar.`);
    if (booked.status === "done") say(slot.date, item.id, item.assignee.name, `${item.assignee.name}'s ${item.what} was held on ${slot.date}: ${guests} guests, ${pounds(raised)} raised for the cause.`);
    return { world: putItem(next, booked) };
  }
  if (item.domain === "company") {
    const firm = list(next.character?.businesses).find((business) => business?.id === item.companyId);
    if (!firm) return { world: putItem(next, { ...item, status: "cancelled", ended: to }) };
    if (progress < 100) return { world: putItem(next, { ...item, progress }) };
    if (list(next.ventures?.enterprise?.firms).some(f => f.id === firm.id)) {
      say(doneDay,item.id,item.assignee.name,firm.name + " registration complete. Production follows the factory milestones.");
      return {world:putItem(next,{...item,progress:100,status:"done",ended:doneDay})};
    }
    const businesses = list(next.character.businesses).map((business) => (business.id === firm.id && business.status === "setting up" ? { ...business, status: "running" } : business));
    say(doneDay, item.id, item.assignee.name, `${firm.name} is set up and running.`);
    return { world: putItem({ ...next, character: { ...next.character, businesses } }, { ...item, progress: 100, status: "done", ended: doneDay }) };
  }
  if (item.domain === "recruit") {
    const firm = list(next.character?.businesses).find((business) => same(business?.name, item.company));
    if (!firm || ["closed", "sold"].includes(firm.status)) return { world: putItem(next, { ...item, status: "cancelled", ended: to }) };
    if (progress < 100) return { world: putItem(next, { ...item, progress }) };
    const plant = list(next.ventures?.enterprise?.firms).find(f=>f.id===firm.id);
    const reserved = plant && (same(plant.appointment?.role,item.role) || list(plant.executives).some(d=>same(d.role,item.role)));
    if (reserved || (item.companyId && firm.id !== item.companyId) || (item.vacancyOnly &&
        (firm.heldBy || firm.parent || !(firm.stake > 50) || list(firm.directors).some(d => same(d.role,item.role)) ||
         list(next.advisorOrders?.appointments).some(a => a.firm === firm.id && same(a.op?.role,item.role))))) {
      say(doneDay,item.id,item.assignee.name,"Recruitment stopped. The company or vacancy changed.");
      return {world:putItem(next,{...item,status:"cancelled",ended:doneDay})};
    }
    const name = candidateFor(item);
    const role = item.role.toLowerCase();
    const directors = list(firm.directors).filter((director) => String(director?.role || "").toLowerCase() !== role);
    const replaced = list(firm.directors).find((director) => String(director?.role || "").toLowerCase() === role);
    const salary = RECRUIT_SALARY[item.rating] || RECRUIT_SALARY[4];
    const director = { name, role: item.role, rating: item.rating, salary, style: item.style, since: doneDay, recruited: item.id };
    const businesses = list(next.character.businesses).map((business) => (business.id === firm.id ? { ...business, directors: [...directors, director] } : business));
    say(doneDay, item.id, item.assignee.name, `${name} joined ${firm.name} as ${item.role} (rated ${item.rating} of 5, ${item.style}), at ${pounds(salary)} a year from the company${replaced ? `, replacing ${replaced.name}` : ""}.`);
    return { world: putItem({ ...next, character: { ...next.character, businesses } }, { ...item, progress: 100, status: "done", ended: doneDay, hired: name }) };
  }
  return { world: next };
};
const firstSaturdayFrom = (day) => {
  for (let offset = 0; offset < 7; offset += 1) if (weekdayOf(addGameDays(day, offset)) === "saturday") return addGameDays(day, offset);
  return day;
};

// --- What he asks about ------------------------------------------------------------------------------------------
// "What did I miss?": the records' own account of the last period (or of everything since `since`), each line with its
// date and who it comes from. Nothing private to anyone else, and nothing the records do not hold.
export const missedReport = (world, player, { since = "" } = {}) => {
  const last = world?.advisorOrders?.lastSettlement;
  const rows = since ? commitmentLog(world, player).filter((row) => row.date && compareGameDates(row.date, since) >= 0 && row.source !== "Advisor")
    : last?.player === player ? list(last.report) : [];
  const missed = normalizeSchedule(world?.schedule).plans.filter((plan) => plan.status === "missed" && (!last?.from || (compareGameDates(plan.date, last.from) > 0 && compareGameDates(plan.date, last.to) <= 0)));
  const lines = [...rows.map((row) => `${row.date} — ${row.text} (${row.source})`), ...missed.map((plan) => `${plan.date} — Missed: ${plan.what}${plan.outcome ? `: ${plan.outcome}` : ""} (Calendar)`)];
  if (!lines.length) return last?.player === player ? `Nothing you need to know about from ${last.from} to ${last.to}: everything went as planned.` : "Nothing has happened on your orders yet.";
  return `${last?.from && !since ? `From ${last.from} to ${last.to}:\n` : ""}${lines.sort().join("\n")}`;
};
// "What have I asked you to do?": every current record.
export const commitmentsReport = (world, player) => {
  const live = commitmentsOf(world, player).filter(isLive);
  if (!live.length) return "You have no standing orders with me right now.";
  return live.map((item) => `• ${describe(item)}${item.detail ? " — " + item.detail : ""}${item.kind === "invite" ? ` — ${item.answer === "accepted" ? "accepted" : "awaiting her reply"}` : ""}${item.kind === "delegate" && Number.isFinite(item.progress) && item.domain !== "research" ? ` — ${Math.round(item.progress)}%` : ""}${item.kind === "delegate" && item.eventDate ? ` — booked for ${item.eventDate}` : ""} (since ${item.created})`).join("\n");
};
// What the Advisor is told of his standing orders, a few lines at most (no model is asked to keep them).
// i18n-ignore: the model's instructions, never shown.
export const commitmentsBlock = (world, player) => {
  const live = commitmentsOf(world, player).filter(isLive).slice(-12);
  if (!live.length) return "";
  return `STANDING ORDERS (kept by the game; report them as they stand, never invent an answer or a result): ${live.map(describe).join("; ")}.`;
};
// What a time skip's story is told (only when an invitation awaits an answer in its period): who was asked, and the one
// line that records her answer. Nothing else of his orders is the story's to decide: the game settles them itself.
// i18n-ignore: the model's instructions, never shown.
export const skipCommitmentsBlock = (world, player, from, to) => {
  const waiting = commitmentsOf(world, player).filter((item) => item.kind === "invite" && item.status === "awaiting" && isGameDate(item.date) && (!isGameDate(to) || compareGameDates(item.date, to) <= 0));
  if (!waiting.length) return "";
  return `INVITATIONS AWAITING AN ANSWER: ${waiting.map((item) => `${item.person}, ${item.what} on ${item.date}${item.part ? ` (${item.part})` : ""}`).join("; ")}. Each is hers to accept, decline or move as she would. Where the period shows her answer, add one characterUpdates line: "[COMMITMENT] answer | <her name> | accepted" (or "declined", or "reschedule YYYY-MM-DD"). With no answer shown, write none.`;
};

// --- The panel's own changes (Game/GameUI/standingOrders.jsx) --------------------------------------------------------
// He cancels a record himself: as "cancel it" to the Advisor.
export const withCommitmentCancelled = (world, player, id, date) => {
  const target = commitmentsOf(world, player).find((item) => item.id === id && isLive(item));
  return target ? cancelled(world, target, date, target.kind === "delegate" || target.kind === "policy" ? "revoked" : "cancelled") : world;
};
// He records her answer himself (she told him in person): accepted keeps the plan, declined takes it off his calendar.
export const withInviteAnswer = (world, player, id, answer, date) => {
  const invite = commitmentsOf(world, player).find((item) => item.id === id && item.kind === "invite" && item.status === "awaiting");
  if (!invite || !["accepted", "declined"].includes(answer)) return world;
  const next = answer === "accepted" ? putItem(world, { ...invite, status: "accepted", answer }) : cancelled(world, invite, date, "declined");
  return logLine(next, { id: `${id}-${answer}-${date}`, player, date, ref: id, source: "You", text: `${invite.person} ${answer} ${invite.what} on ${invite.date}.` });
};
// He agrees to the day she suggested, from the panel: the plan moves there and the invitation stands.
export const withSuggestionAccepted = (world, player, id, date) => {
  const invite = commitmentsOf(world, player).find((item) => item.id === id && item.kind === "invite" && item.answer === "suggested" && item.suggestion);
  if (!invite) return world;
  const plan = normalizeSchedule(world.schedule).plans.find((row) => row.id === invite.planId);
  const schedule = withPlan(world.schedule, { ...plan, id: invite.planId, date: invite.suggestion.date, part: invite.suggestion.part, what: invite.suggestion.what || invite.what, status: "planned" });
  return putItem({ ...world, schedule }, { ...invite, date: invite.suggestion.date, part: invite.suggestion.part, what: invite.suggestion.what || invite.what, status: "accepted", answer: "accepted", answeredOn: date, moved: [...list(invite.moved), invite.date], suggestion: null });
};
