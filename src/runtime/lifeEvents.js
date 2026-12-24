/*! Open Historia — a life sim's time skip: his life, his country, the world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Most events are about the players life, around him, things hes doing, lets say 50%; then the other 25% is news
// around the country he lives in; and then the final 25% or 1/2/3 events based on how long the skip which gives
// summaries of the world; but the 50% of the players isnt shown to regular people" (HazePURPLEx, 2026-12-15).
//
// In a game where the player is one person with Life-sim time skips on (Game/AI/lifeFocus.js), each event of a time
// skip is one of three kinds (`life` on the stored event):
//   life      his own life: what he does, the people around him, what happens to him. PRIVATE: known only to him, his
//             Advisor and the people who were there (`knownBy`, the exact names of his People cards); never news.
//   country   the news of the country he lives in (or is in during the skip): public.
//   world     a roundup of what happened elsewhere in the world: public; one to three a skip by its length.
// The skip is told the mix before it writes (lifeMixBlock) and counted after (lifeMixTally): what fell short is told
// to the next skip. An event the skip left unmarked is given its kind from exact data (lifeKindOf). Every place that
// shows the world's events to anyone but him reads them through publicEvents / eventsKnownTo.
//
// Pure: imports nothing.

export const LIFE_KINDS = Object.freeze(["life", "country", "world"]);
export const KNOWN_BY_MOST = 12;
export const LIFE_KIND_LABELS = Object.freeze({ life: "Your life", country: "Your country", world: "World" });

const text = (value, most = 200) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most);
const fold = (value) => text(value, 200).normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase();
const list = (value) => (Array.isArray(value) ? value : []);

// A kind as the skip or a save gives it: one of LIFE_KINDS, else "".
export const normalizeLifeKind = (value) => {
  const said = fold(value).replace(/^your\s+/, "");
  return LIFE_KINDS.includes(said) ? said : "";
};
// Who was there, each name once, as written.
export const normalizeKnownBy = (value) => {
  const seen = new Set();
  const names = [];
  for (const raw of list(value)) {
    const name = text(raw, 80);
    if (!name || seen.has(fold(name))) continue;
    seen.add(fold(name));
    names.push(name);
    if (names.length >= KNOWN_BY_MOST) break;
  }
  return names;
};

// Private: an event of his own life he did not do in front of the world (`public`: a speech, an election, a launch, a
// scandal that broke, known to everyone). Everything else (and every event saved before kinds) is public.
export const isPrivateLifeEvent = (event) => event?.life === "life" && event?.public !== true;
// The events anyone may know of: the world's, without his private life.
export const publicEvents = (events) => list(events).filter((event) => !isPrivateLifeEvent(event));
// The events one person of the world knows of: the public ones, and those of his life they were there for (by the
// exact name of their People card, case and accents aside).
export const eventsKnownTo = (events, person) => {
  const who = fold(person);
  return list(events).filter((event) => !isPrivateLifeEvent(event) || (who && normalizeKnownBy(event.knownBy).some((name) => fold(name) === who)));
};

// The kind of an event the skip left unmarked, from exact data: his (playerRelated) is his life; one whose places or
// concerns are in one of his countries (`countries`, the holders of his life's places) is his country's; the rest the
// world's. `placeCountries(event)` the countries of its places as the map finds them ([] where none).
export const lifeKindOf = (event, { countries = [], placeCountries = () => [] } = {}) => {
  const given = normalizeLifeKind(event?.life);
  if (given) return given;
  if (event?.playerRelated === true) return "life";
  const mine = new Set(list(countries).map(fold).filter(Boolean));
  let named = [];
  try { named = [...list(placeCountries(event)), ...list(event?.concerns)]; } catch { named = list(event?.concerns); }
  return named.some((name) => mine.has(fold(typeof name === "string" ? name : name?.name))) ? "country" : "world";
};

// How many world roundups a skip of `days` days has: one for up to ten days, two for up to six weeks, three beyond.
export const worldRoundupsFor = (days) => (Number(days) <= 10 ? 1 : Number(days) <= 45 ? 2 : 3);

// What a skip (or one segment of one) of `[min, max]` events over `spanDays` of a whole skip of `totalDays` should
// hold: { life, country, world, total }. Roundups by the whole skip's length, shared out by the segment's days.
// `most`: no more of his life than there is matter for (hisOwnDoing.js lifeMostFor); the rest is not made up.
export const lifeMixTargets = ({ min = 3, max = 6, spanDays = 7, totalDays = 0, most = Infinity } = {}) => {
  const total = Math.max(1, Math.round((Number(min) + Number(max)) / 2) || 1);
  const whole = Number(totalDays) > Number(spanDays) ? Number(totalDays) : Number(spanDays);
  const roundups = worldRoundupsFor(whole);
  const world = Math.min(total, Math.max(1, Math.round((roundups * Number(spanDays || whole)) / (whole || 1))));
  const rest = Math.max(0, total - world);
  const share = Math.ceil((rest * 2) / 3);
  const life = Math.max(1, Math.min(share, most));
  return { life, country: rest - share, world, total: total - (share - life) };
};

// The skip's own block: the three kinds, the numbers for this period, and what the last skip got wrong (`last`, a
// lifeMixTally's `short`). `player` his name, `country` where he lives (the first of his countries).
export const lifeMixBlock = (targets, { player = "the player", country = "", last = "" } = {}) => {
  const { life, country: home, world } = targets;
  const where = text(country, 80) || "the country he lives in";
  return [
    "[A Life-Sim Time Skip: the Mix — counted by the engine]",
    `${player} is one person, and this skip is his life. Mark every event's life: "life", "country" or "world".`,
    `- life (about ${life} of this period's events): his own life: the people around him and what they do on their own, his businesses and what he has made, and what comes to him. What he did himself is only what [What He Did This Period] lists, at the end. Write who was there in knownBy, each by the exact name of his People card ([] when he was alone). Mark these playerRelated too. A national or world development that touches him directly (a law that hits his business, a crash that wipes out his savings) is his life. His life is private unless he did it in front of the world: mark public: true on what everyone knows (a speech, an election he stands in or wins, an office he takes, an announcement, a launch, a court case, a scandal that broke); leave it out for what only those there know.`,
    `- country (about ${home}): the news of ${where}, or of the country he is in during the period, that does not involve him: its politics, economy, crime, culture and weather. Public, and never told with anything of his private life in it.`,
    `- world (exactly ${world}): ${world === 1 ? "one roundup" : `${world} roundups`} of what happened elsewhere in the world, each one event titled as a roundup that names its own days ("The world, 11 to 17 January", "Around the world in March"), so no two share a headline, whose description sums up several real developments in a sentence or two each. A roundup still carries the impacts of what it tells (a coup, a war, a treaty), as any event does.`,
    "The world's storylines and pressures under [What Is in Motion] are told inside these roundups, never in events of their own: one roundup tells several, carries a storylineUpdates record for each it moves, and lists in its concerns every country it tells of (exact names), or those records are refused. A storyline of his own country is country news; one he is part of is his life.",
    "His private life stays private: no country event, roundup, post or headline tells of what he did privately. What he did in public (marked public) is news like any other.",
    "Never make up something he did to fill his share: fill it with what the people and things of his life did on their own. Every order of his under [This Round] gets its outcome this period, in an event that lists its id in actionIds.",
    "For lasting public changes already in effect, put the result in a short headline and copy its stable subject into changeSubject. Name exactly one affected country in concerns. Reuse the subject when the situation changes or ends. Skip proposals, forecasts, private facts and roundups.",
    "This game keeps no country stats: write no polity's stats or military figures (polityChanges stats, military). Countries still change name, colour, reputation, leaders and borders as events say.",
    ...(text(last, 400) ? [`The last skip fell short: ${text(last, 400)} Keep to the mix this time.`] : []),
  ].join("\n");
};

// What a skip's events came to against its targets: { counts: { life, country, world }, short } with `short` a line
// for the next skip ("" when it kept to the mix: within one of each target, and the roundups exact).
export const lifeMixTally = (events, targets) => {
  const counts = { life: 0, country: 0, world: 0 };
  for (const event of list(events)) {
    const kind = normalizeLifeKind(event?.life);
    // (Real history's own events are asked for beside the roundups, each on its own: counted among them, a skip that wrote
    // both as it was told was called wrong at the next, "5 world roundups where exactly 2 were asked". C2, 2026-12-24.)
    if (kind && !(kind === "world" && text(event?.scriptedBeat))) counts[kind] += 1;
  }
  if (!targets) return { counts, short: "" };
  const off = [];
  // (Too few of his life is no fault: told of it, the next skip made something up for him. hisOwnDoing.js)
  if (counts.country < targets.country - 1) off.push(`${counts.country} of his country's news where about ${targets.country} were asked`);
  if (counts.world !== targets.world) off.push(`${counts.world} world roundup${counts.world === 1 ? "" : "s"} where exactly ${targets.world} ${targets.world === 1 ? "was" : "were"} asked`);
  return { counts, short: off.length ? `${off.join("; ")}.` : "" };
};

// Who each AI task speaks for, and so what of his private life its prompt may read (Game/AI/promptContext.js
// buildPromptContext eventsKnownBy). Every task of defaultPrompts.json is in one list (lifeEvents.test.js): a new task
// must be put in one before it ships, and a task in none reads the public events, as the world's do.
//   his      his own: the skip and its checks, his Advisor's, his scenes, his orders, his projects, his goals
//   world    the world's: leaders and polities, Rostra's public feed, the stats, the history summary everyone reads
//   person   one person of his life (the name passed by the caller): what they were there for
export const EVENT_KNOWLEDGE = Object.freeze({
  his: Object.freeze(["actions", "autoJumpForward", "descriptionToAction", "gameMaster", "goalProgress", "interactiveCreation", "interactiveExecutor", "interactiveSummary", "jumpForward", "projectPlan", "projects", "sceneBeat", "sceneEnd", "structureDirector", "territoryDirector", "timelineCurator", "unitDirector", "warRoom"]),
  // (The skip's world repairs write the world's events, which need nothing of his private life: worldBreadthRepair,
  // worldMotionRepair.)
  world: Object.freeze(["chatActions", "countryBriefing", "countryStatSheet", "datingProfiles", "demandCheck", "eventConsolidator", "idleDiplomacy", "intelligenceAssessment", "makerPerson", "newPerson", "placeFeed", "politicalLandscape", "phoneGroup", "pregameHistory", "rostraFeed", "spyIntercept", "worldBreadthRepair", "worldMotionRepair"]),
  person: Object.freeze(["phoneText", "rostraMessage"]),
});
// What a task's prompt may read: undefined everything (his own task), "" the public events, or the person's name.
export const eventsKnownByFor = (taskKey, person = "") => {
  if (EVENT_KNOWLEDGE.his.includes(taskKey)) return undefined;
  if (EVENT_KNOWLEDGE.person.includes(taskKey)) return text(person, 80);
  return "";
};
