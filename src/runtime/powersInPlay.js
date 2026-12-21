/*! Open Historia — his powers, used and felt © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "How can we make these powers affect the Advisor, in previous games they basically get ignored" (HazePURPLEx,
// 2026-12-16). They stood in the middle of a 19,000-character sheet, with nothing to say when one mattered. Here: what
// the Advisor reads last of all (powersLastBlock), what a time skip is told (powersSkipText), and a power he uses
// (POWER > name: what he does with it), whose part the game does itself before a word is written, so the story can only
// tell what has already happened. A power has no skill or luck to it: it works. Pure.

import { findPerson, withPerson } from "./circle.js";
import { normalizeCharacter, powerIsOff, powerLine, powerReadiness, powersToldLast } from "./character.js";
import { diffGameDays, isGameDate } from "./gameDates.js";
import { homeOf } from "./person.js";
import { normalizeSchedule, withAwayDay, withoutAwayDay } from "./schedule.js";

const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => clean(value).toLowerCase();

// --- A power he uses --------------------------------------------------------------------------------------------------
// "POWER > Teleportation: to the roof of the Shard": { power, words }, or null for anything else. The whole name as his
// sheet has it ("the" or not), the longest first, so "Shield Wall" is never read as "Shield".
export const readPowerUse = (text, character) => {
  const said = String(text ?? "").match(/^\s*POWER\s*>\s*([\s\S]+)$/i)?.[1];
  if (!said) return null;
  const powers = [...normalizeCharacter(character).powers].sort((a, b) => b.name.length - a.name.length);
  for (const power of powers) {
    for (const name of [power.name, power.name.replace(/^the /i, "")]) {
      const rest = clean(said).slice(name.length);
      if (fold(said).startsWith(fold(name)) && /^\s*(?:[:,–—-]|$|\s)/.test(rest)) return { power, words: clean(rest.replace(/^\s*[:,–—-]\s*/, "")) };
    }
  }
  return null;
};
const used = (world, power, { date, words }) => ({
  ...world,
  character: normalizeCharacter({ ...world.character, powers: normalizeCharacter(world.character).powers.map((entry) => (entry.id === power.id ? { ...entry, uses: [...entry.uses, { date, note: words }], lastUsed: "" } : entry)) }),
});
// What the game does of it, by what the power is for (`act`, character.js POWER_ACTS): { world, did: [what is now so] }.
export const applyPowerUse = (world, { power, words }, { date = "" } = {}) => {
  const did = [];
  let next = used(world, power, { date, words });
  if (power.act === "go" && isGameDate(date)) {
    const where = clean(words.replace(/^(?:to|into|back to)\s+/i, "")).slice(0, 120);
    const home = homeOf(next);
    const today = normalizeSchedule(next.schedule).away.filter((away) => away.date === date);
    let schedule = today.reduce((kept, away) => withoutAwayDay(kept, away.id), next.schedule);
    const back = !where || /^home$/i.test(where) || fold(where) === fold(home);
    if (!back) schedule = withAwayDay(schedule, { date, where, why: power.name });
    next = { ...next, schedule };
    did.push(back ? "he is home now" : `he is at ${where} now, with no journey, cost or time spent`);
  }
  if (power.act === "heal") {
    const sheet = normalizeCharacter(next.character);
    const person = findPerson(next.circle, words.replace(/^(?:on|for)\s+/i, ""), { loose: false });
    if (person) {
      if (["wounded"].includes(person.status)) next = { ...next, circle: withPerson(next.circle, { ...person, status: "active" }) };
      did.push(`${person.name} is healed`);
    } else if (!words || /^(?:me|myself|himself|him)$/i.test(words)) {
      next = { ...next, character: normalizeCharacter({ ...sheet, health: { condition: "", injuries: [] } }) };
      did.push("every injury of his is gone");
    }
  }
  if (power.act === "face") {
    const sheet = normalizeCharacter(next.character);
    const name = fold(words.replace(/^(?:as|into|become)\s+/i, ""));
    const identity = sheet.identities.find((entry) => fold(entry.name) === name && entry.status !== "burned");
    const self = /^(?:me|myself|himself|back|off)$/.test(name);
    if (identity || self) next = { ...next, character: normalizeCharacter({ ...sheet, wearing: identity?.id || "" }) };
    if (identity) did.push(`he looks and sounds like ${identity.name} now`);
    else if (self) did.push("he has his own face and voice again");
  }
  return { world: next, did };
};
// For the reply to it: the power he is using now.
export const powerUsedBlock = ({ power, words }, { did = [] } = {}) => [
  "[The Power He Is Using Now]",
  `He uses ${power.name}${words ? `: ${words}` : ""}. It works, at once and in full, as it is written: ${power.does || "as its name says"}${power.limits ? ` (${power.limits})` : ""}`,
  did.length ? `The game has already done it, so it is so from your first line: ${did.join("; ")}.` : "",
  `Never have it fail, fade, misfire, cost him strength or need a second try, and never ask whether he is sure. Tell what it does and what comes of it, in the story's own words. It is on his record already: no power use line for it. Where somebody saw it, only: [CHARACTER] power seen | name: ${power.name} | by: <their name>.`,
].filter(Boolean).join("\n");

// --- What the Advisor and a time skip are told --------------------------------------------------------------------------
// The always-on ones he wants to see at work every so often (`every`, in days) that have not plainly mattered for that long.
// One with no such number is never pressed on the story (a shield would bring a fight with it).
// The most overdue first (never shown, then the longest past its own number of days), so each takes its turn: in list
// order the same first four were named every time and Magnetism, sixth, never was ("the magnitism and attractiness and
// even the genious are barely mentioned by the advisor during convos", HazePURPLEx, 2026-12-21).
const overdue = (power, date) => (!power.lastUsed || !isGameDate(date) ? Infinity : diffGameDays(power.lastUsed, date) / power.every);
export const powersDue = (character, date) => normalizeCharacter(character).powers.filter((power) => power.always && power.every && !powerIsOff(power)
  && (!power.lastUsed || (isGameDate(date) && diffGameDays(power.lastUsed, date) >= power.every)))
  .map((power, at) => ({ power, at, by: overdue(power, date) }))
  .sort((a, b) => (b.by - a.by) || (a.power.every - b.power.every) || (a.at - b.at))
  .map(({ power }) => power);
// (One that is only for a scene is told there, character.js sceneCharacterBlock and scenePowersText; here, what it is.)
const groups = (character, date) => {
  const powers = normalizeCharacter(character).powers.filter((power) => !powerIsOff(power) && !power.scene);
  const lines = (some) => some.map((power) => powerLine(power, { date, mark: (p) => (p.secret ? " [secret]" : "") })).join("\n");
  const always = powers.filter((power) => power.always);
  const called = powers.filter((power) => !power.always);
  return [always.length ? `Always at work, without his asking:\n${lines(always)}` : "", called.length ? `There whenever he calls on them:\n${lines(called)}` : ""].filter(Boolean).join("\n");
};
// Those only for a scene, in a line each, so a name on its own is never guessed at: told nothing of The Grip, the
// Advisor took it for one of his robotics ("The Grip power seems to get confused for a robotics power lol",
// HazePURPLEx, 2026-12-17). The one he names in his message (`question`), in full.
const namedIn = (name, text) => [name, name.replace(/^the /i, "")].some((form) => ` ${fold(text).replace(/[^\p{L}\p{N}]+/gu, " ")} `.includes(` ${fold(form).replace(/[^\p{L}\p{N}]+/gu, " ").trim()} `));
export const scenePowersMeant = (character, { date = "", question = "" } = {}) => {
  const powers = normalizeCharacter(character).powers.filter((power) => power.scene);
  if (!powers.length) return "";
  const short = (power) => `- ${power.name}${power.settings ? ` (now: ${power.setting})` : ""}${power.does ? `: ${power.does.match(/^[\s\S]*?[.!?](?=\s|$)/)?.[0] || power.does}` : ""}`;
  return `For sex only. These have nothing to do with his work, robots, machines, training or fights, so never use or mention one there; when he names one, this is what he means:\n${powers.map((power) => (question && namedIn(power.name, question) ? powerLine(power, { date, mark: (p) => (p.secret ? " [secret]" : "") }) : short(power))).join("\n")}`;
};
const WORK = "Every one of them works, every time, at once and in full: no skill, stat, practice, tiredness or luck decides it.";
const SEEN = "People react only to what they plainly see or hear for themselves. Where somebody does see one at work, say so once, and they know it from then on: [CHARACTER] power seen | name: <it, exactly as above> | by: <their name>.";
// Which of them a use is filed for: those he calls on, and the always-on ones the story is reminded of (`every`), by the
// day alone. A line for every one that mattered filled his record with them (HazePURPLEx, 2026-12-17).
const filingRule = (character, line) => {
  const timed = normalizeCharacter(character).powers.filter((power) => power.always && power.every && !powerIsOff(power)).map((power) => power.name);
  return `When he calls on one, file it: ${line} | name: <it, exactly as above> | note: <what it did>.${timed.length ? ` When one of these plainly makes a difference, the same with no note: ${timed.join(", ")}.` : ""} The others always at work need no line.`;
};
// How people take him: his looks and the always-on powers that show in his company, and what beauty like that does to
// people, both sides of it ("he should be super natrually attractive ... atm NO npcs even mention it or mention his
// genious"; "the whole point of people notising his attractiness is meant to be so they are intrested in him"; "think of
// the dilemia real people face espeically really beutiful women or men, where people that are attractive sometimes get
// treated like objects ... and it sways there decsions", HazePURPLEx, 2026-12-21). Not a guess at where he is: the AI
// sees who is in the scene. Secret is that they are powers, never that nobody sees what they do. The cost is how people
// behave, never what he can do (no balancing penalties). "" with neither looks nor such powers.
const looksWords = (looks) => (looks >= 10 ? "beyond anyone people have met, the most beautiful man most of them will ever see"
  : looks >= 9 ? "breathtaking" : looks >= 8 ? "gorgeous" : looks >= 7 ? "hot" : "");
const PULL = "The pull, most of the time: it sways people's decisions without their knowing it (doors open, a rule bends, a bouncer waves him in, an investor listens longer, a stranger helps unasked, someone agrees before he has finished asking). Many want him and show it, each by who they are and their situation: a shy one blushes and lingers, a bold one flirts, asks for his number or asks him out, one who is taken is tempted and torn, a professional stays professional and is plainly affected. Some want him, some want to be seen with him, some are too dazzled to come near.";
const COST = "The cost, about one time in four: he is treated as a face, not a person. He is looked at instead of listened to, his success is put down to his looks, an expert takes him for decoration until he speaks (and is then floored), strangers stare, photograph him, comment on his body or touch his arm as if he owed them something; a man turns hostile, a partner jealous, a colleague resentful; and he can never be sure whether someone wants him or his face. It changes how people behave, never what he can do.";
const THEIRS = "Their interest is their own: they truly want him, and what they do about it is their own choice. Only adults are drawn to him this way, and anything sexual still waits for a scene she says yes to.";
export const presenceText = (character, { skip = false } = {}) => {
  const c = normalizeCharacter(character);
  const always = c.powers.filter((power) => power.always && !powerIsOff(power) && !power.scene);
  const look = looksWords(c.looks || 0);
  if (!look && !always.length) return "";
  const lines = [
    look ? `To look at he is ${look} (${c.looks} out of 10).` : "",
    always.length ? `Of his powers always at work, those that show in his company (how he looks, how he draws people in, how he thinks and works) act on everyone near him, whether he wants it or not: ${always.map((power) => `${power.name}${power.settings ? ` (now ${power.setting})` : ""}`).join(", ")}.` : "",
    "This is what beauty like his does to people, the good and the bad, as it does to the most beautiful people in real life.",
    PULL,
    COST,
  ];
  if (skip) return ["How people take him:", ...lines, "Each event this period that has people meeting him shows some of this.", "That they are powers is his secret; what they do, everyone sees.", THEIRS, "Someone who becomes drawn to him has it on their card: feels, in the circle's updates."].filter(Boolean).join(" ");
  return [
    "[How People Take Him: Every Reply]",
    ...lines,
    "Every reply in which anyone else is present, in person, on a call or on screen, shows at least one person reacting to him, and people say so in their own words from time to time. Each in their own way; never the same reaction twice running.",
    "That they are powers is his secret; what they do, everyone sees, and they take him for a man who simply is like this.",
    THEIRS,
    "When someone is drawn to him, their Inner Circle card says so, as its rules say for adding or updating someone: feels: <how they are drawn to him>.",
  ].filter(Boolean).join("\n");
};

// How people take his powers when they see one at work, know his secret, or meet what his identity has done: the
// spread of real reactions to something impossible and that powerful ("some women are attracted to the powerful guy with
// super powers, a few may be scared, some may see it a way to get revenge on others"; "Say i women sees you chain
// lighting people, some may think who shit thats a god ... he should natrually attract women of power"; then "don't
// create cults ... i want to control those ... they may text offering there selfs, as say a groupie would do",
// HazePURPLEx, 2026-12-21): awe and worship as a reaction, never a following or a cult record (his to found); those drawn
// in may reach out and offer themselves. "" for a sheet with no powers but those for a scene.
const DRAWN = "Drawn to it, the most common: thrilled, wanting to be near him, flirting harder, asking to see it again. Some reach out as a groupie would, offering themselves: a text if they have his number (in a time skip's texts, or texting him first), a message on Rostra, a note slipped to him, turning up where he is. Power draws power: women of power above all (a chief executive, a minister, an heiress, a star, a crime boss) seek him out, test him, invite him in, and want to be his equal or his.";
const WORSHIP = "Awe, for some: to them he is a god, or something more than human. They stare, whisper, pray, tell everyone they know and want to be near him, the Emperor most of all among people who have no idea who he is. No following or cult forms from it on its own: founding one is his alone to do.";
const SCARED = "Scared, some: they flinch, keep their distance, avoid being alone with him, and may tell someone or go to the police.";
const SCHEMING = "Opportunists, now and then: they see a weapon, for revenge on an ex, a boss or a rival, for protection, money or a favour; someone who knows his secret may try to bargain with it.";
const OTHERS = "Others: a believer who wants proof, a sceptic, a scientist desperate to study him, a rival who feels threatened.";
export const powerReactionsText = (character, { skip = false } = {}) => {
  const c = normalizeCharacter(character);
  if (!c.powers.some((power) => !power.scene && !powerIsOff(power))) return "";
  const head = "When someone sees one of his powers at work, knows his secret, or meets what one of his identities has done, they react as people really do to something impossible and this powerful, each by who they are:";
  const own = "Mostly drawn in or awed; fear and scheming now and then. Their interest, worship and choices are their own: nobody is controlled, and everyone who wants him or offers themselves is an adult.";
  if (skip) return ["How people take his powers:", head, DRAWN, WORSHIP, SCARED, SCHEMING, OTHERS, own, "A reaction that lasts goes on their card (feels, in the circle's updates)."].join(" ");
  return [
    "[How People Take His Powers]",
    head,
    `- ${DRAWN}`,
    `- ${WORSHIP}`,
    `- ${SCARED}`,
    `- ${SCHEMING}`,
    `- ${OTHERS}`,
    own,
    "A reaction that lasts goes on their Inner Circle card: feels: <how they take him>.",
  ].join("\n");
};

export const powersLastBlock = (character, { date = "", question = "", world = null } = {}) => {
  const c = normalizeCharacter(character);
  // (Only for a sheet that says which are always on: one without, from before, keeps its powers where they stood.)
  if (!powersToldLast(c)) return "";
  const using = readPowerUse(question, c);
  const due = powersDue(c, date).slice(0, 4);
  const seen = seenText(c);
  return [
    "[His Powers: Write by These]",
    `${WORK} They are as real in every scene as the room he is in. Before you write, look down this list for each thing that happens: where one of them would change it, it does. Show it by what happens and what he notices, never by its name.`,
    groups(c, date),
    scenePowersMeant(c, { date, question }),
    "When the reply ends on choices for him and one of these fits what he faces, one of the choices uses it, said plainly as what he would do (not named), and different ones from time to time.",
    due.length ? `These have not plainly mattered lately: ${due.map((power) => power.name).join(", ")}. Let at least one of them make a real difference in this reply, if anything in it allows.` : "",
    `${SEEN}${seen ? ` ${seen}` : ""}`,
    filingRule(c, "[CHARACTER] power use"),
    // (What the game did of it as he sent it, worked out again: the same use of the same power comes to the same.)
    using ? powerUsedBlock(using, { did: world ? applyPowerUse(world, using, { date }).did : [] }) : "",
    // Last of all: how people take him.
    presenceText(c) ? `\n${presenceText(c)}` : "",
    powerReactionsText(c) ? `\n${powerReactionsText(c)}` : "",
  ].filter(Boolean).join("\n");
};
export const seenText = (character) => {
  const known = new Map();
  for (const power of normalizeCharacter(character).powers) for (const name of power.seenBy || []) known.set(name, (known.get(name) || new Set()).add(power.name));
  return known.size ? `Who has seen them: ${[...known].map(([name, powers]) => `${name} (${[...powers].join(", ")})`).join("; ")}.` : "";
};
// Whether he may call on it now (its own limits, where he has set any).
export const canUse = (power, date) => !powerIsOff(power) && (powerReadiness(power, date)?.ready ?? true);
// What a time skip is told of them: they shape what he does and how it goes, and stay his secret. "" for a sheet that
// does not say when they matter (character.js tells that one as before).
export const powersSkipText = (character, { player = "the player", date = "" } = {}) => {
  const c = normalizeCharacter(character);
  if (!powersToldLast(c)) return "";
  const due = powersDue(c, date).slice(0, 6);
  return [
    `[What ${player} Can Do]`,
    `${WORK} They run through all he does this period: his work, his studies, a fight, an injury, a journey, a risk, the people he meets. Let each event that has him in it go as it would for a man who can do these things, shown by what happens and never by their names.`,
    groups(c, date),
    scenePowersMeant(c, { date }),
    due.length ? `These have not plainly mattered lately: ${due.map((power) => power.name).join(", ")}. Have at least one of this period's events turn on one or more of them.` : "",
    presenceText(c, { skip: true }),
    powerReactionsText(c, { skip: true }),
    `Those marked [secret] are known to him alone${seenText(c) ? `, but for those who have seen them. ${seenText(c)}` : "."} They never appear in the news, in what anyone else knows, or in an event's public account, unless an event has him use one where people plainly see it: then they react to what they saw.`,
    `In characterUpdates. ${filingRule(c, "power use")} Where an event has somebody see one at work: power seen | name: <it> | by: <who>.`,
  ].filter(Boolean).join("\n");
};
