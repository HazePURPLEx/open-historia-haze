/*! Open Historia — asking any people's government: who rules, what they answer, and what moves them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For whoever wants something of a people of the sky, the player or another people:
//
//   governmentOf(id)                              { way, days, kept }: how they decide (ruled.js), or null
//   rulerOf(world, id, date)                      { id, name }: who rules on a day, met or not
//   answerFor(id, ask, date, { world, seed })     what they say to anybody. ask: { what, mood, short, toward }
//        what     "trade", "treaty", "peace", "alliance" or "war" (a war of theirs against `toward`)
//        mood     0 to 100: what they think of the other side       short   whether they go without something      toward   the other side's name, for what each voice makes of it
//        seed     a word for the dice, where there is no game to take it from
//      gives { yes, days, voices: [{ id, name, lean, yes }], from, takes }
//
// And what the player does with those of ruled.js: governOn (all of it on a day), withDeed, withAsked, withTreatyEnded. Kept in their row of age.others (others.js):
//   treaty   the day it was signed            rule.deeds   [{ on, what, voice, many }]: what was done with them, in order (ruled.js)
//   rule.asked { what, on, due, voice }        rule.no      { treaty: the day they said no }        rule.marks   what moved one voice (rule.js)
//
// Nothing here is told to the AI. Pure.
import { ruleHolds, ruleNumber } from "../../rules/numbers.js";
import { addGameDays } from "../../gameDates.js";
import { TIDEMOTHERS } from "./councilLiss.js";
import { payCredits } from "./credits.js";
import { goneWorlds } from "./gone.js";
import { highNow } from "./highOnes.js";
import { hasMet, monthsOn, moodOf, otherBy, POWERS, withMark, withOther } from "./others.js";
import { ageOf, told, withAge, withAgeOn } from "./record.js";
import { relicsOf } from "./relics.js";
import { leanOf, marksOf, ruleOf, throwOf, withRule, withVoiceMark } from "./rule.js";
import { RULED } from "./ruled.js";
import { throneOn } from "./throneHurn.js";
import { hasOf } from "./wares.js";

export const ASKS = Object.freeze(["trade", "treaty", "peace", "alliance", "war"]);
const NONE = Object.freeze([]), list = (value) => (Array.isArray(value) ? value : NONE), gov = (world, id) => ruleNumber(world, `o-gov-${id}`), yearOf = (date) => Number(date.slice(0, 4)), number = (world, id) => (what) => ruleNumber(world, `o-${id}-${what}`);
const OWN = Object.freeze({ liss: Object.freeze({ way: "votes", days: 30, kept: "stands" }), hurn: Object.freeze({ way: "one", days: 1, kept: "person" }) });
export const governmentOf = (id) => { const one = OWN[id] || RULED[id]; return one ? { way: one.way, days: one.days, kept: one.kept } : null; };

// --- As they stand -------------------------------------------------------------------------------------------------------------------------------------------------------------
// (Every game has its own dice: the word the living universe keeps for it, or the day they were met.)
const seedOf = (world, id) => ageOf(world).powers?.seed || otherBy(world, id)?.met || "";
/** How one of ruled.js stands on a day, worked out from the first year. */
export const stateOf = (world, id, date, seed = seedOf(world, id)) => {
  const one = RULED[id], n = number(world, id), deeds = list(ruleOf(world, id).deeds).filter(({ on }) => on <= date), last = yearOf(date); let state = one.begin(), at = 0;
  const dice = (y) => (...words) => throwOf(id, seed, y, ...words);
  for (let y = Math.floor(ruleNumber(world, "o-young-year")) + 1; y <= last; y += 1) { while (at < deeds.length && deeds[at].on < `${y}-01-01`) { state = one.deed(state, deeds[at], dice(y - 1), n); at += 1; } state = one.year(state, dice(y), n, y); }
  for (; at < deeds.length; at += 1) state = one.deed(state, deeds[at], dice(last), n);
  return state;
};
export const rulerOf = (world, id, date) => {
  if (id === "liss") { const now = highNow(world, "liss", "ilvane", date); return { id: "ilvane", name: now.nth ? now.name : "Ilvane" }; } if (id === "hurn") { const now = throneOn(world, date); return now ? { id: now.who || "vharenne", name: now.name } : { id: "vharenne", name: "Vharenne" }; }
  return RULED[id] ? RULED[id].who(stateOf(world, id, date)) : null;
};

// --- What they answer ---------------------------------------------------------------------------------------------------------------------------------------------------------------
const never = (one, what) => one.way === "none" || list(one.never).includes(what);
// How the voices of it come to a yes. `lean(voice)`: 0 to 100.
const settled = (way, voices, { from, takes = 0, top = "", enough = false, split = false }) => {
  const all = voices.map((one) => ({ ...one, yes: one.lean >= from })), weight = (some) => some.reduce((sum, one) => sum + one.weight, 0);
  const yes = way === "sign" || enough || (way === "votes" ? all.filter((one) => one.yes).length >= takes : way === "most" ? weight(all.filter((one) => one.yes)) * 2 > weight(all) : way === "all" ? (split ? all.some((one) => one.yes) : all.every((one) => one.yes)) : Boolean((all.find((one) => one.id === top) || all[0])?.yes));
  return { yes, voices: all };
};
export const answerFor = (id, { what, mood, short = false, toward = "" }, date, { world = {}, seed = "" } = {}) => {
  const how = governmentOf(id); if (!how || !ASKS.includes(what)) return null; const one = RULED[id] || OWN[id], state = RULED[id] ? stateOf(world, id, date, seed) : null, from = gov(world, what), own = gov(world, "own");
  if (never(one, what)) return { yes: what === "war" && id === "thrum", days: 0, voices: [], from, takes: 0 };
  const lean = (voice) => Math.max(0, Math.min(100, Math.round((what === "war" ? 100 - mood : mood) + (short ? gov(world, "short") : 0) + (["sum", "sign"].includes(how.way) ? 0 : (throwOf(id, seed, voice, toward) * 2 - 1) * own))));
  const seats = id === "liss" ? TIDEMOTHERS.map((seat) => ({ id: seat.id, name: seat.name, weight: 1 })) : id === "hurn" ? [{ id: "throne", name: "The throne", weight: 1 }] : one.voices(state, number(world, id)).filter(({ weight }) => weight > 0), takes = how.way === "votes" ? Math.round(ruleNumber(world, what === "war" ? "o-liss-war" : "o-liss-votes")) : 0;
  const done = settled(how.way, seats.map((seat) => ({ ...seat, lean: lean(seat.id) })), { from, takes, top: state ? one.who(state).id : "", split: Boolean(state?.split) });
  return { yes: done.yes, days: id === "liss" ? Math.round(ruleNumber(world, "o-liss-answer")) : how.days, voices: done.voices.map(({ id: voice, name, lean: at, yes }) => ({ id: voice, name, lean: at, yes })), from, takes };
};

// --- All of it, for the player ---------------------------------------------------------------------------------------------------------------------------------------------------------
const noneYet = "You haven't met them yet.";
const yearOn = (date) => monthsOn(date, 12), isOut = (row) => row.home;
// What they think besides what they remember: a world the player has destroyed.
const moreOf = (world, id) => (["green", "ordin"].includes(id) && goneWorlds(world).length ? [{ kind: "worlds", worth: -gov(world, "worlds") }] : []);
export const thinksOf = (world, id, date) => moodOf(world, id, date, moreOf(world, id));
/** Whether something of theirs is worked out here. */
export const isRuled = (id) => Object.hasOwn(RULED, id);
/** { mood, reasons, met, who, way, says, voices: [{ id, name, under, weight, lean, reasons, yes }], from, bars, treaty, asked, again, price, today, does: [{ …, no }] }, or null before they have met. */
export const governOn = (world, id, date) => {
  const now = isRuled(id) ? thinksOf(world, id, date) : null; if (!now) return null;
  const one = RULED[id], n = number(world, id), row = otherBy(world, id), { deeds, asked, no } = ruleOf(world, id), state = stateOf(world, id, date), who = one.who(state), from = gov(world, "treaty");
  const about = { date, news: ageOf(world).told.some(({ on }) => on > addGameDays(date, -365) && on <= date), seeds: hasOf(world, "seeds"), relic: relicsOf(world).some((each) => !isOut(each)) };
  const enough = (one.way === "seen" && state.seen >= n("things")) || (one.way === "gifts" && state.gifts >= n("gifts")), waits = one.way === "seen" ? !enough : false;
  const { voices, yes } = settled(one.way, one.voices(state, n).map((voice) => ({ ...voice, ...leanOf([{ kind: "mood", worth: now.mood }, ...marksOf(world, id, voice.id, date)]) })), { from, top: who.id, enough, split: Boolean(state.split) });
  // (What can be done once a year: with one voice as with another, so it is counted by the deed.)
  const last = (what) => list(deeds).findLast((each) => each.what === what && each.on <= date)?.on || "", does = one.does(state, n, about).map((deed) => { const free = deed.yearly && last(deed.id) ? yearOn(last(deed.id)) : "", held = deed.no?.from || (free > date ? free : ""); return { ...deed, no: typeof deed.no === "string" && deed.no ? deed.no : held ? { from: held } : "" }; });
  const again = no?.treaty && ruleHolds(world, "o-gov-again") ? monthsOn(no.treaty, Math.round(gov(world, "again"))) : "";
  return { ...now, id, date, met: row.met, who, way: one.way, kept: one.kept, days: one.days, says: one.says(state, n, about), voices, from, bars: ["kessari", "velune"].includes(id), treaty: row.treaty || "", asked: asked || null, again: again > date ? again : "", price: one.way === "sign" || id === "kessari" ? (who.id === "you" ? 0 : 1e6 * n("price")) : 0, today: id === "kessari" || (!waits && yes && !(state.shut > yearOf(date))), never: never(one, "treaty"), does, state };
};
const called = (id) => POWERS[id].name.replace(/^The /, "the "), row = (id, on, says) => ({ on, what: "rule", id, says }), tell = (world, id, on, says) => withAge(world, (age) => told(age, row(id, on, says)));
const deedDone = (world, id, deed) => withRule(world, id, ({ deeds }) => ({ deeds: [...list(deeds), deed] }));
/** The player does one of the things `does` lists: { world } or { world, problem }. `some`: how many, where there is a number to choose. */
export const withDeed = (world, player, id, what, { voice = "", some = 1 } = {}, { date }) => {
  const now = governOn(world, id, date); if (!now) return { world, problem: noneYet }; const deed = now.does.find((each) => each.id === what && (each.voice || "") === voice), much = deed?.most === undefined ? 1 : Math.floor(Number(some)) || 0;
  if (!deed) return { world, problem: "That can't be done now." }; if (deed.no) return { world, problem: deed.no.from ? `Not before ${deed.no.from}.` : deed.no }; if (deed.most !== undefined && (much < 1 || much > deed.most)) return { world, problem: deed.most ? `Choose from 1 to ${deed.most}.` : "There are none left to buy." };
  if (deed.asks) { const asks = canAsk(now); if (asks) return { world, problem: asks }; }
  const price = Math.round(deed.price?.(much) || 0), paid = price ? payCredits(world, player, price, `${deed.label}: ${called(id)}`, date) : { world }; if (paid.problem) return { world, problem: paid.problem };
  const gone = deed.relic ? relicsOf(paid.world).findLast((each) => !isOut(each)).id : ""; let next = deedDone(paid.world, id, { on: date, what, ...(gone ? { relic: gone } : {}), ...(voice ? { voice } : {}), ...(deed.most !== undefined ? { many: much } : {}) }); const months = Math.round((deed.years || 0) * 12);
  if (deed.ware) next = withAge(next, ({ wares }) => ({ wares: { ...wares, [deed.ware]: hasOf(next, deed.ware) - 1 } }));
  if (gone) next = withAge(next, ({ relics }) => { const { [gone]: _gone, ...rest } = relics; return { relics: rest }; });
  if (deed.mood) next = deed.marks ? deed.marks.reduce((to, each) => withVoiceMark(to, id, each, deed.kind, deed.mood, date, months), next) : withMark(next, id, deed.kind, deed.mood, date, months);
  if (deed.asks) next = asking(next, player, id, { date, voice: deed.asks });
  return { world: withAgeOn(next, date, () => ({})) };
};

// --- A treaty -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const canAsk = (now) => (now.never ? "Nobody can be asked." : now.state.shut > yearOf(now.date) ? `Nobody comes near you until ${now.state.shut}.` : now.treaty ? "You have a treaty with them." : now.asked ? "You have asked. They haven't answered yet." : now.again ? "They said no not long ago." : "");
const asking = (world, player, id, { date, voice = "" }) => { const next = tell(withRule(world, id, () => ({ asked: { what: "treaty", on: date, due: addGameDays(date, RULED[id].days), ...(voice ? { voice } : {}) } })), id, date, `You asked ${called(id)} for a treaty`); return RULED[id].days ? next : answered(next, id, date).world; };
const answered = (world, id, date) => {
  const now = governOn(world, id, date), { voice = "" } = now.asked, yes = voice ? now.voices.find((one) => one.id === voice)?.yes : now.today, worth = gov(world, "treaty-mood"), whom = POWERS[id].name, done = withRule(world, id, ({ no }) => ({ asked: undefined, no: yes ? undefined : { ...no, treaty: date } }));
  const signed = yes ? withOther(done, id, () => ({ treaty: date })) : done, says = yes ? `You and ${called(id)} signed a treaty` : `${whom} won't sign a treaty with you yet`, happened = row(id, date, says);
  return { world: withAge(yes && worth ? withMark(signed, id, "treaty", worth, date) : signed, (age) => told(age, happened)), happened };
};
export const withAsked = (world, player, id, { date }) => {
  const now = governOn(world, id, date); if (!now) return { world, problem: noneYet }; const no = canAsk(now); if (no) return { world, problem: no };
  const paid = now.price ? payCredits(world, player, now.price, `A treaty with ${called(id)}`, date) : { world }; if (paid.problem) return { world, problem: paid.problem };
  return { world: withAgeOn(asking(paid.world, player, id, { date }), date, () => ({})) };
};
const without = (world, id) => withOther(world, id, ({ marks }) => ({ treaty: "", marks: marks.filter(({ kind }) => kind !== "treaty") }));
export const withTreatyEnded = (world, id, { date }) => {
  const now = governOn(world, id, date); if (!now?.treaty) return { world, problem: "You have no treaty with them." }; const worth = gov(world, "ended"), months = Math.round(gov(world, "ended-years") * 12), next = without(world, id);
  return { world: withAgeOn(tell(worth && months ? withMark(next, id, "ended", -worth, date, months) : next, id, date, `You ended the treaty with ${called(id)}`), date, () => ({})) };
};

// --- Its days (parts.js) ----------------------------------------------------------------------------------------------------------------------------------------------------------------------
const PEOPLES = Object.keys(RULED), changed = (id, before, after) => {
  const was = RULED[id].who(before), is = RULED[id].who(after);
  if (id === "naiun" && Boolean(before.split) !== Boolean(after.split)) return after.split ? "The sea of the Naiun has split in two: Oressa's above, Othraun's below" : "The sea of the Naiun is one again";
  if (id === "green" && !before.ill && after.ill) return "A blight is in the wood of the green Liss"; if (id === "green" && before.ill && !after.ill && was.id === is.id) return `${is.name} healed the wood of the green Liss`;
  if (id === "violet" && before.chose !== after.chose) return "The captains of the violet Liss chose again, and chose Nyvaren";
  if (id === "velune" && before.shut !== after.shut) return "The Velune found out that your story wasn't true, and stay away from you";
  if (was.id === is.id) return "";
  return id === "kessari" ? (is.id === "you" ? "You hold the most shares of the Kessari, and the chair is yours" : `${is.name} holds the most shares of the Kessari now, and has the chair`) : id === "green" ? `${is.name} healed the wood of the green Liss, and is its queen now` : `Most of the Velune fly to ${is.name.replace(/^The /, "the ")} now`;
};
export const governmentsPart = Object.freeze({
  key: "governments",
  nextDay: ({ others }, from) => PEOPLES.flatMap((id) => { const one = others[id]; if (!one?.met) return []; const due = one.rule?.asked?.due || "", ends = RULED[id].kept === "year" && one.treaty ? yearOn(one.treaty) : ""; return [`${yearOf(from) + 1}-01-01`, one.met > from ? one.met : "", due, ends]; }).filter((day) => day > from).sort()[0] || "",
  onDay: (was, date) => {
    const happened = []; let world = was;
    for (const id of PEOPLES) {
      if (!hasMet(world, id, date)) continue; const { met, treaty } = otherBy(world, id), one = RULED[id], asked = ruleOf(world, id).asked;
      if (date.endsWith("-01-01") && met < date) {
        const before = stateOf(world, id, addGameDays(date, -1)), after = stateOf(world, id, date), says = changed(id, before, after), falls = one.who(before).id !== one.who(after).id;
        if (says) { happened.push(row(id, date, says)); world = withAge(world, (age) => told(age, happened.at(-1))); }
        if (treaty && one.kept === "half" && after.split && !before.split) world = withOther(world, id, ({ marks }) => ({ marks: marks.map((mark) => (mark.kind === "treaty" ? { ...mark, worth: Math.round(mark.worth / 2) } : mark)) }));
        if (treaty && one.kept === "person" && falls) { world = without(world, id); happened.push(row(id, date, `Your treaty with ${called(id)} is gone with whoever signed it`)); world = withAge(world, (age) => told(age, happened.at(-1))); }
      }
      if (asked?.due <= date) { const done = answered(world, id, date); world = done.world; happened.push(done.happened); }
      if (otherBy(world, id).treaty && one.kept === "year" && yearOn(otherBy(world, id).treaty) <= date) { world = without(world, id); happened.push(row(id, date, `Your year with ${called(id)} is over. You can ask again`)); world = withAge(world, (age) => told(age, happened.at(-1))); }
    }
    return happened.length ? { world, happened } : { world };
  },
  // (What the player did, for the history of changes.)
  moved: ({ others: was }, { others: now }) => PEOPLES.flatMap((id) => {
    const before = was[id] || {}, after = now[id] || {}, name = POWERS[id].name;
    return [list(after.rule?.deeds).length > list(before.rule?.deeds).length ? `${name}: what you did with them` : "", (after.rule?.asked && !before.rule?.asked) || (after.treaty && !before.treaty) ? `${name}: a treaty` : before.treaty && !after.treaty ? `${name}: the treaty ended` : ""].filter(Boolean);
  }),
});
