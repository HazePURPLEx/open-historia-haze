/*! Open Historia — what the scene screen shows of a night, in its words © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Between the night's sums (runtime/sceneNight.js, which work out every number) and the screen's parts (this folder), which only draw them. The words here
// are the screen's own: plain, never the story's. Pure, and runs in bare node.
import { withRestPlayed } from "../../../runtime/restOfNight.js";
import { nightOf } from "../../../runtime/sceneNight.js";
import { herOnRecord, moveAlone } from "../../../runtime/scene.js";
import { CLOSENESS_AT, CLOSENESS_LABEL, NIGHT_PACES, PACE_LABEL, CLOSENESS as HOW_CLOSE } from "../../../runtime/nightSums.js";
import { stageOf } from "../../../runtime/household.js";
import { easeOf } from "../../../runtime/sceneEase.js";
import { inchesOf, takesOf } from "../../../runtime/sizeImpact.js";

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim(), fold = (value) => clean(value).toLowerCase();
const whole = (value) => Math.round(Number(value) || 0);

export const STEPS = Object.freeze([["mood", "Setting the mood"], ["close", "Getting close"], ["together", "Together"], ["peak", "The peak"], ["after", "Afterwards"]]);
export const CLOSENESS = Object.freeze(HOW_CLOSE.map((key) => [key, CLOSENESS_LABEL[key]]));
export const PACES = Object.freeze(NIGHT_PACES.map((key) => [key, PACE_LABEL[key]]));
export const FAVOURS = Object.freeze({ him: "favours you", her: "favours her", both: "favours both" });
export const paceAt = (pace) => Math.max(0, NIGHT_PACES.indexOf(pace));
export const pastHer = (closeness, comfort) => (CLOSENESS_AT[closeness] || 0) > (Number(comfort?.at) || 0);
// Which of the right-hand side's choices fit: the first moves, together, the edge (he is at the top, and lets go or doesn't), or after a finish of his. The
// night's own step says "The peak" for hers as well, where he goes on as he was. `asked`: his moves so far: from the one below they are together, even
// before he has picked a position.
export const BED_MOVE = "Take her to bed";
export const partOf = (night, asked = []) => {
  if (night.him.at >= 100) return "edge";
  if (night.step === "after" || night.last.finish) return "after";
  return ["mood", "close"].includes(night.step) && !asked.some((move) => moveAlone(move) === BED_MOVE) ? night.step : "together";
};

// The game's own lines on her side of a beat (sceneDrive.js, which the AI has too, as "he") as he reads them: "you".
const HE_IS_YOU = [[/\bhe does\b/g, "you do"], [/\bhe leaves\b/g, "you leave"], [/\bhe's\b/g, "you've"], [/\bhe\b/g, "you"], [/\bhim\b/g, "you"], [/\bhis\b/g, "your"], [/\bthey know each other\b/g, "you know each other"]];
export const asYou = (line) => HE_IS_YOU.reduce((said, [he, you]) => said.replace(he, you), String(line || ""));

// What a move of the screen's own is called with several women there: by the name of the one it is for (his pick, or whom he is with). What is sent stays the move.
const FOR_HER = Object.freeze({ "Make her laugh": (name) => `Make ${name} laugh`, "Compliment her": (name) => `Compliment ${name}`, "Kiss her": (name) => `Kiss ${name}`, "Keep kissing her": (name) => `Keep kissing ${name}`, [BED_MOVE]: () => "Take them to bed", "Check in with her": (name) => `Check in with ${name}`, "Let her lead": (name) => `Let ${name} lead` });
export const moveSaid = (move, name = "", label = move) => (name && Object.hasOwn(FOR_HER, move) ? FOR_HER[move](name) : label);

// Every reason the last beat moved each bar, hers first, and what in it was a moment worth keeping.
export const whySaid = (last) => [["Her", last?.why?.her], ["You", last?.why?.him]].filter(([, why]) => list(why).length).map(([who, why]) => `${who}: ${why.join(", ")}.`);
export const notesOf = (night) => {
  const moments = list(night.last.moments), close = CLOSENESS_LABEL[night.spot.closeness];
  return [moments.includes("spot") ? `★ ${[night.spot.position, close].filter(Boolean).join(", ")}: her sweet spot. She'll remember it.` : "", moments.includes("lasted") ? "The first time you've lasted like that with her. She'll remember it." : ""].filter(Boolean);
};
// The two voices of the newest beat, his and hers: { name, by, says }, either of them null where it said nothing. His is called what the Bedroom's card calls it.
export const voicesOf = (beat, bedroom) => {
  const cards = list(bedroom?.voices), said = list(beat?.voices).filter((voice) => clean(voice?.text)), when = (voice) => cards.find((card) => fold(card.name) === fold(voice.by))?.when;
  const his = said.find((voice) => when(voice) === "always") || (said.length > 1 ? said[0] : null), her = said.find((voice) => voice !== his) || null;
  const one = (voice, name) => (voice ? { name, by: clean(voice.by), says: clean(voice.text).replace(/^["“”]+|["“”]+$/g, "") } : null);
  return { his: one(his, clean(his?.by)), hers: one(her, "Her voice") };
};

// A night with nothing in it yet, and one with a part missing (an old save, or somebody the sums know nothing of): every part is there to draw.
const EMPTY = { step: "mood", him: { at: 0, finishes: 0, sensitive: false }, women: [], tension: { at: 0, why: [] }, closeness: "tease", pace: "steady", position: "", comfort: { at: 0, past: false }, spot: { position: "", closeness: "", found: false, on: false, tried: 0, of: 0 }, creamer: { on: false, at: 0, stage: "" }, load: { at: 0, empty: true, rounds: 0 }, fill: {}, swallowed: {}, anal: {}, tags: [], last: { line: "" } };
export const wholeNight = (night, names = []) => {
  const made = { ...EMPTY, ...(night && typeof night === "object" ? night : {}) };
  for (const key of ["him", "tension", "comfort", "spot", "creamer", "load", "last"]) made[key] = { ...EMPTY[key], ...made[key] };
  const women = list(made.women);
  return { ...made, tension: { ...made.tension, why: list(made.tension.why) }, tags: list(made.tags), fill: made.fill || {}, swallowed: made.swallowed || {}, anal: made.anal || {}, women: women.length ? women : names.map((name) => ({ name, at: 0, finishes: 0, sensitive: false })) };
};

// "25%, pregnancy risk 17%", or why there is none; and as short as the place beside the bar, so that the two bars stand level.
const NO_RISK = Object.freeze({ condom: "you're wearing a condom, so nothing is added", pill: "she's on the pill, so there's no risk", never: "new pregnancies are set to Never", carrying: "she's already expecting", days: "it isn't one of her days, so there's no risk" });
export const fillSaid = (fill) => {
  const at = whole(fill?.at), why = NO_RISK[fill?.why] || "";
  return !at ? "Empty" : `${at}%, ${why || `pregnancy risk ${whole(fill?.risk)}%`}`;
};
export const fillShort = (fill) => { const at = whole(fill?.at); return !at ? "Empty" : NO_RISK[fill?.why] ? `${at}%, no risk` : `${at}%, risk ${whole(fill?.risk)}%`; };
export const fillWhy = (fill) => (!whole(fill?.at) && NO_RISK[fill?.why] ? `${NO_RISK[fill.why][0].toUpperCase()}${NO_RISK[fill.why].slice(1)}.` : "");

const AFTER = Object.freeze({ guilty: "She feels guilty", glowing: "She's glowing", hooked: "She's hooked" });
const times = (n) => (n === 1 ? "Once" : n === 2 ? "Twice" : `${n} times`), capital = (text) => `${text.charAt(0).toUpperCase()}${text.slice(1)}`;
const profileIn = (household, name) => list(household?.profiles).find((one) => fold(one?.name) === fold(herOnRecord(household, name))) || null;
// What a night changed, as rows of [what, said], the first empty where the second says why: from the night as it stood when he ended it, how it left each of them
// (sceneNight.js nightEnds, null where nothing passed between them), and his world before and after it was saved.
export const nightChanged = (night, ends, { before = null, after = null, inches = 0 } = {}) => {
  if (!ends) return [["Tonight", "Nothing happened between them"]];
  const n = wholeNight(night), several = n.women.length > 1, rows = [["You finished", n.him.finishes ? times(n.him.finishes) : "Not tonight"]];
  for (const woman of n.women) {
    const who = woman.name.split(" ")[0], end = ends.women[woman.name], of = (alone, among) => (several ? among : alone); if (!end) continue;
    rows.push([of("She finished", `${who} finished`), end.finishes ? times(end.finishes) : "Not tonight"], [of("Her fill bar", `${who}'s fill bar`), end.fill ? `${end.fill}%` : "Empty"], [of("Pregnancy risk", `${who}, pregnancy risk`), `${end.risk}%`]);
    if (NO_RISK[end.riskWhy]) rows.push(["", `${capital(NO_RISK[end.riskWhy])}.`]);
    if (whole(n.swallowed[woman.name])) rows.push([of("Swallowed", `${who}, swallowed`), `${whole(n.swallowed[woman.name])}%`]);
    if (whole(n.anal[woman.name])) rows.push([of("Anal", `${who}, anal`), `${whole(n.anal[woman.name])}%`]);
    if (AFTER[end.after]) rows.push([of("How it left her", `How it left ${who}`), AFTER[end.after]], ["", end.why]);
    rows.push([of("Her attraction to you", `${who}'s attraction to you`), end.to > end.from ? `${end.from} to ${end.to} of 10` : `${end.to} of 10`]);
    rows.push([of("Her sweet spot", `${who}'s sweet spot`), !end.found && !n.spot.found ? "Still hidden" : end.found ? "Found, and she'll remember" : "She remembered"]);
    if (end.lasted) rows.push(["", `The first time you've lasted like that with ${several ? who : "her"}. She'll remember it.`]);
    const was = profileIn(before?.household, woman.name), now = after ? profileIn(after.household, woman.name) : null; if (!now) continue;
    if (easeOf(now) !== easeOf(was)) rows.push([of("How used to you she is", `${who}, how used to you`), `${easeOf(was)} to ${easeOf(now)} of 100`]);
    if (takesOf(now) !== takesOf(was)) rows.push([of("She can take", `${who} can take`), inchesOf(now, inches) ? `${inchesOf(now, inches)} of your ${inches} inches` : `${takesOf(was)}% to ${takesOf(now)}%`]);
  }
  if (n.creamer.on) rows.push(["The Creamer", n.creamer.stage || "None"]);
  rows.push(["Your load", n.load.empty ? "Empty" : `${whole(n.load.at)}%`]);
  if (ends.him.emptied && ends.him.most > (n.load.most || 100)) rows.push(["", `You emptied it, so you hold more from now on: ${ends.him.most}% of what you began with.`]);
  if (after) { const was = stageOf(before?.household), now = stageOf(after.household); if (now.count !== was.count || now.tier !== was.tier) rows.push(["Stage", `${now.tier || "No stage yet"}, ${now.count}${now.next ? ` of ${now.next.from}` : ""}`]); }
  return rows;
};
// What he reads of the night's card (AI/gameplay.js endScene): the words, the counts and a new best, and none of the lines under them that the game files it by.
export const cardSaid = (text) => String(text || "").split(/^\[NIGHT REPORT\]/m)[0].trim();
// What "Play the rest of the night" comes to, said beside it before he presses it: who finishes, where he does, and the chance of a child after it, by the very
// function that settles it (runtime/restOfNight.js) and the bars' own sum.
const REST_WHERE = Object.freeze({ inside: ["inside her", "inside "], anal: ["inside her, anal", "anal, with "], swallowed: ["and she swallows", "in the mouth of "], elsewhere: ["not inside her", "not inside "] });
export const restSaid = (world, scene, { date = "" } = {}) => {
  const now = list(scene?.beats).length, then = now ? withRestPlayed(world, scene, { date }).scene : null, more = list(then?.beats).slice(now), his = more.at(-1);
  if (!his) return "The rest of the night: nothing more will happen.";
  const several = list(then.with).length > 1, first = (name) => name.split(" ")[0], theirs = more.flatMap((beat) => list(beat.came)).filter((name) => name !== "Him"), fill = nightOf(world, then, { date }).fill[his.how.whom], [alone, among] = REST_WHERE[his.how.where] || REST_WHERE.elsewhere;
  const who = !several ? "she finishes, then you do" : theirs.length === 1 ? `${first(theirs[0])} finishes, then you do` : `${theirs.slice(0, -1).map(first).join(", ")} and ${first(theirs.at(-1) || "")} finish, then you do`;
  return `The rest of the night: ${theirs.length ? who : "you finish"}, ${several ? `${among}${first(his.how.whom)}` : alone}. ${NO_RISK[fill?.why] ? `${capital(NO_RISK[fill.why])}.` : `Pregnancy risk ${whole(fill?.risk)}%.`}`;
};
