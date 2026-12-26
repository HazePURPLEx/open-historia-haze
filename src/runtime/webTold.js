/*! Open Historia — what the AI is told of the Architect's web, and the lines it files © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One text in place of two (docs/integration/the-architect/told.txt; the plan the owner is happy with, 2026-12-26): whoever is on his web
// (theWeb.js) is told here alone, and no longer among his affairs and once more in the Shadow Ledger. An affair that isn't on the web is told
// as it always was (affairs.js). With nobody on the web, nothing is told.
//
// "I'd rather the player does the seudctin manually": a time skip moves nobody who isn't his yet, and the AI never says what class she is or
// how high. Neither is a line it could file: what isn't his to file is left alone here, whatever a reply says. Pure.
import { affairStateOf, affairsOf } from "./affairs.js";
import { mentionOf, normalizeHousehold, withRecord } from "./household.js";
import { leaderOf, samePerson } from "./leadersChanged.js";
import { lineBody, taggedLine, wordLine } from "./recordLine.js";
import { areaById } from "./turf/areas.js";
import { HIS, JOBS, LEARNED, LEVELS, STEPS, WARMER, classOf, webGate, withJob, withLearned, withWebVoices, womanOf, womenOf } from "./theWeb.js";
import { TAKES_IT, atHome, coveredBy, homeOne } from "./onBoard.js";
import { FOUND_OUT, foundOut } from "./webWorks.js";

export const TOLD_MOST = 12;
const FOUND_MOST = 3, HOME_MOST = 4;
const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value, most = 240) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
const fold = (value) => clean(value).toLowerCase();
const same = (a, b) => Boolean(fold(a)) && fold(a) === fold(b);
const sentence = (text) => (text ? `${text.replace(/[.\s]+$/, "")}.` : "");
const upper = (text) => text.charAt(0).toUpperCase() + text.slice(1);

// i18n-ignore-start: told to the AI, never shown.
const DOES = { open: "She opens her door", introduce: "She is introducing him to somebody", rise: "She is going for the level above", watch: "She watches" };
const placeText = ({ country, province, area, town }) => areaById(area)?.name || town || province.split("|")[1] || country;
// The countries his women lead, by those countries' own records: she says so in place of her class, else nothing tells the AI once the vote's own
// event is old. { "<her id>": [country] }.
const leadsIn = (world) => { const out = {}, his = womenOf(world).filter((her) => her.step >= HIS); if (his.length) for (const country of Object.keys(world?.politicalActors?.byPolity || {})) { const name = leaderOf(world, country).name, her = name && his.find((one) => samePerson(one.name, name)); if (her) (out[her.id] ||= []).push(country); } return out; };
const classText = (world, her, leads) => leads?.length ? `Leads ${leads.join(" and ")}` : [classOf(world, her.class)?.name, ...(her.class && her.level ? [LEVELS[her.level].toLowerCase()] : []), placeText(her.place)].filter(Boolean).join(", ");
const withWhom = (her, lover) => {
  if (!lover?.cheatingOn) return her.card.partner ? `With ${her.card.partner}` : "";
  const tie = { engaged: "Fiancé", married: "Husband" }[lover.tie] || "Partner", knows = { knows: "knows", suspects: "suspects" }[lover.partnerKnows] || "knows nothing";
  return `${tie} ${lover.cheatingOn}${lover.partnerRole ? `, ${lover.partnerRole}` : ""}, ${knows}`;
};
const lineOf = (world, her, affair, { date, skip, leads }) => {
  const lover = affair?.lover, his = her.step >= HIS, over = lover && ["ended", "found out"].includes(lover.status), watched = her.job === "watch" ? womanOf(world, her.watches)?.name || list(world?.circle?.people).find((one) => one?.id === her.watches)?.name : "";
  return `- ${her.name}, ${his ? `his${lover?.firstNight ? ` since ${lover.firstNight}` : ""}${lover?.status === "paused" ? ", paused for now" : ""}` : `not his: ${STEPS[her.step].toLowerCase()}${over ? `; what they had is over (${lover.status})` : ""}`}. ${[
    classText(world, her, leads), withWhom(her, lover), lover?.deceiving ? `He keeps it from ${lover.deceiving}` : "",
    [lover?.meets, lover?.cover ? `cover: ${lover.cover}` : ""].filter(Boolean).join("; "), his && her.four ? "She opens her door, introduces, rises and watches for him, all at once" : his && her.job ? `${her.job === "rise" && her.into && !her.class ? `She is on her way into ${classOf(world, her.into)?.name.toLowerCase()}${her.how ? `: ${her.how}` : ""}` : DOES[her.job]}${watched ? ` ${watched}` : ""}` : "", ...affairStateOf(affair, date, { skip }),
  ].map((said) => sentence(upper(clean(said, 400)))).filter(Boolean).join(" ")}`.trim();
};

// What those at home know of it (onBoard.js), one short line each.
const HOW = { wife: "His wife", girlfriend: "His girlfriend", mirror: "His Mirror" }, STATE = { knows: "knows of them", fine: "knows of them and is fine with it", board: "is on board" }, DOES_AT_HOME = { cover: "she covers for him", introduce: "she brings him her friends", together: "she comes along when he asks" };
const homeText = (one) => { const does = Object.keys(DOES_AT_HOME).filter((part) => one.parts[part]).map((part) => DOES_AT_HOME[part]); return `${HOW[one.how]} ${one.name} ${STATE[one.knows]}${does.length ? `: ${does.join(", ")}` : ""}.`; };

// Those on his web, as one text: twelve in full, whoever `about` (his words) names first, then who leads a country, then those he was with last; the rest are a count.
export const webBlock = (world, { date = "", about = "", skip = false, most = TOLD_MOST } = {}) => {
  const women = womenOf(world);
  if (!women.length) return "";
  const affairs = new Map(affairsOf(world.household, { all: true }).map((one) => [fold(one.lover.name), one])), last = (her) => { const one = affairs.get(fold(her.name)); return one?.lastNight || her.today?.date || one?.lover.firstNight || her.on || ""; };
  const named = new Set(about ? women.filter((her) => mentionOf(about, her.name) || mentionOf(about, her.name.split(" ")[0])).map((her) => her.id) : []);
  const leads = leadsIn(world), order = [...women].sort((a, b) => Number(named.has(b.id)) - Number(named.has(a.id)) || Number(Boolean(leads[b.id])) - Number(Boolean(leads[a.id])) || last(b).localeCompare(last(a))), shown = order.slice(0, Math.max(most, named.size)), rest = order.slice(shown.length), his = rest.filter((her) => her.step >= HIS).length;
  return [
    "[The Architect's Web, Kept by the Game]",
    ...shown.map((her) => lineOf(world, her, affairs.get(fold(her.name)), { date, skip, leads: leads[her.id] })),
    rest.length ? `And ${rest.length} more${his ? `, ${his} of them his` : ""}.` : "",
    ...atHome(world).filter((one) => one.knows).slice(0, HOME_MOST).map(homeText),
    "What each feels is her own, and yes or no is hers. Nobody is told he plans it. No blackmail and no threats, on anybody: she cheats because she wants to.",
    // (What one of them has found out for him, whose words are the AI's to give: webWorks.js.)
    ...foundOut(world).slice(0, FOUND_MOST).map(({ of, key }) => `Found out for him: ${FOUND_OUT[key].replace("she", of.name)}. Say it in one line, to fit her: ${skip ? "" : "[LEDGER] "}web | name: ${of.name} | ${key}: <a few words>.`),
    skip ? SKIP_WEB_RULE : ADVISOR_WEB_RULE,
  ].filter(Boolean).join("\n");
};
export const SKIP_WEB_RULE = "Carry on those who are his as they stand, and what each does for him. Never move a woman who isn't his yet, nearer or further: he does that himself. When one changes: affair update | name: <her> | does: <open, introduce, rise or watch> | partner knows: <suspects or knows> | why: <what happened>.";
export const ADVISOR_WEB_RULE = "Help him plan it when he asks: what she might be missing, who could introduce him, what to try next. Which class she is and how high is his to say, never yours. The seducing is his: never say it has happened. File what he learns: [LEDGER] web | name: <a grown woman> | missing: <at home> | wants: <…> | likes: <…> | alone: <when>.";

// In her own chat, call or scene, while he is after her: what she is missing, wants and likes, and the one word that says how it went. "" for
// anybody else, for one who is his already (her affair's own record has the rest), and for one who fails the gate. `list`: the list of the answer
// that line goes in, where the answer has a form ("records" of a text, "kept" of a beat).
// (His wife's, a girlfriend's or a Mirror's own: what she knows; and, while he is telling her, the line that says how she takes it.)
const homeWebText = (one, into) => [
  one.knows ? `She ${STATE[one.knows].replace("them", "his other women")}.` : "",
  one.telling ? `He means to ${one.knows ? "talk with her again about" : "tell her now that there are"} other women of his, who do things for him. If he does, she answers as she truly would, and it's hers how she takes it. Only then one line${into ? ` in "${into}"` : ""}: [HER] told: <knows, fine with it or on board>.` : "",
].filter(Boolean).join(" ");
const FEELS = { 1: "", 2: "", 3: "she likes his company", 4: "she thinks about him when he isn't there" };
export const herWebText = (world, name, { date = "", list: into = "" } = {}) => {
  const home = homeOne(world, name);
  if (home) return homeWebText(home, into);
  const her = womanOf(world, name);
  if (!her || her.step >= HIS || !webGate(world, her.name, { date }).ok) return "";
  const { missing, wants, likes, alone } = her.learned;
  return [
    [her.card.partner ? `She is with ${her.card.partner}` : "", missing ? `Missing at home: ${missing}` : "", wants ? `She wants: ${wants}` : "", likes ? `She likes: ${likes}` : "", alone ? `Alone: ${alone}` : "", FEELS[her.step] ? `So far: ${FEELS[her.step]}` : ""].map(sentence).filter(Boolean).join(" "),
    `Answer as she truly would, warmer or colder by what he says. Then one line${into ? ` in "${into}"` : ""}: [HER] warmer: <${Object.keys(WARMER)[0]}, same, warmer or much warmer>.`,
  ].filter(Boolean).join(" ");
};
// i18n-ignore-end

// --- What a reply files ---------------------------------------------------------------------------------------------------------------------
const HER = taggedLine("HER"), LEDGER = taggedLine("(?:LEDGER|SHADOW LEDGER)"), AFFAIR = wordLine("(?:affair|lover)[ \\t]+update"), WEB = wordLine("web"), bare = (value) => clean(value).replace(/^["“”*_`<]+|["“”*_`>.]+$/g, "").trim();
const fieldsOf = (parts) => Object.fromEntries(parts.map((part) => [fold(part.split(":")[0]), bare(part.slice(part.indexOf(":") + 1))]).filter(([key, said]) => key && said));
// How it went, in the word her reply ends with, and how one at home took it: { word, told, reply }, the reply without that line; "" where it has none, or none of the four.
export const readWarmer = (reply) => {
  let word = "", told = "";
  const kept = String(reply ?? "").split("\n").filter((line) => { const match = line.match(HER); if (!match) return true; const body = lineBody(match[1]), takes = fold(bare(body.replace(/^told\s*:/i, ""))); if (/^told\s*:/i.test(body)) { if (Object.hasOwn(TAKES_IT, takes)) told = takes; return false; } const said = fold(bare(body.replace(/^warmer\s*:/i, ""))); if (Object.hasOwn(WARMER, said)) word = said; return false; });
  return { word, ...(told ? { told } : {}), reply: kept.join("\n").replace(/\n{3,}/g, "\n\n").trim() };
};
// The same out of a list of lines: { word, lines }, the list without it.
export const warmerIn = (lines) => { const all = list(lines).map((line) => String(line ?? "")), { word, told } = readWarmer(all.join("\n")); return { word, ...(told ? { told } : {}), lines: all.filter((line) => !HER.test(line)) }; };
// The Advisor's "[LEDGER] web | name: … | missing: …" lines, filed for whoever is on the web already and taken out of the reply:
// { world, changed, notes, reply }. Nobody is put there by one, and none sets a class, a level or how close she is.
export const fileWebReply = (world, reply, { date = "" } = {}) => {
  const notes = [], kept = [];
  // (An affair that has just begun with one of them: the Architect's.)
  let next = withWebVoices(world);
  for (const line of String(reply ?? "").split("\n")) {
    const [head, ...parts] = lineBody(line.match(LEDGER)?.[1] ?? "").split("|");
    if (!/^web\b/i.test(clean(head))) { kept.push(line); continue; }
    const said = fieldsOf(parts), her = womanOf(next, said.name), learned = Object.fromEntries(LEARNED.filter((key) => said[key]).map((key) => [key, said[key]]));
    if (!her) { if (said.name) notes.push(`${said.name}: not kept (she isn't on your web)`); continue; }
    const gate = webGate(next, her.name, { date });
    if (!gate.ok) { notes.push(`${her.name}: not kept (${gate.problem.replace(/\.$/, "").toLowerCase()})`); continue; }
    if (!Object.keys(learned).some((key) => learned[key] !== her.learned[key])) continue;
    next = withLearned(next, her.id, learned); notes.push(`What you know of ${her.name} changed`);
  }
  return { world: next, changed: next !== world, notes, reply: kept.length === String(reply ?? "").split("\n").length ? String(reply ?? "") : kept.join("\n").replace(/\n{3,}/g, "\n\n").trim() };
};
// A time skip's "affair update | name: … | does: … | partner knows: …" lines, for those of the web who are his: { world, changed, notes }.
// A partner never knows less by one than he did, and with a place to meet and a cover none begins to suspect by himself.
export const fileWebSkipLines = (world, lines, { date = "" } = {}) => {
  const notes = [];
  let next = withWebVoices(world);
  for (const raw of list(lines)) {
    // The words of what one of them has found out, and nothing else of a woman who isn't his.
    const found = String(raw).match(WEB), words = found ? fieldsOf(found[1].split("|").slice(1)) : null;
    for (const { of, key } of words ? foundOut(next) : []) if (same(of.name, words.name) && words[key] && webGate(next, of.name, { date }).ok) { next = withLearned(next, of.id, { [key]: words[key] }); notes.push(`${FOUND_OUT[key].replace("she", of.name)}: ${words[key]}`); }
    const match = String(raw).match(AFFAIR);
    if (!match) continue;
    const said = fieldsOf(match[1].split("|").slice(1)), her = womanOf(next, said.name);
    if (!her || her.step < HIS) continue;
    const does = Object.keys(JOBS).find((key) => same(said.does, key)), lover = normalizeHousehold(next.household).lovers.find((one) => same(one.name, her.name)), knows = ["suspects", "knows"].find((key) => same(said["partner knows"], key));
    if (does && does !== her.job) { const done = withJob(next, her.id, does, { date }); if (!done.problem) { next = done.world; notes.push(`${her.name}: ${JOBS[does].toLowerCase()}`); } }
    if (knows && lover?.cheatingOn && lover.partnerKnows !== "knows" && lover.partnerKnows !== knows && !(knows === "suspects" && ((lover.meets && lover.cover) || coveredBy(next)))) { next = { ...next, household: withRecord(next.household, "lovers", { id: lover.id, partnerKnows: knows }) }; notes.push(`${lover.cheatingOn} ${knows}`); }
  }
  return { world: next, changed: next !== world, notes };
};
