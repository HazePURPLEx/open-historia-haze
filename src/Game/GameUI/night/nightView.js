/*! Open Historia — what the scene screen shows of a night, in its words © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Between the night's sums (runtime/sceneNight.js, which work out every number) and the screen's parts (this folder), which only draw them. The words here
// are the screen's own: plain, never the story's. Pure, and runs in bare node.
import { herOnRecord } from "../../../runtime/scene.js";
import { stageOf } from "../../../runtime/household.js";
import { easeOf } from "../../../runtime/sceneEase.js";
import { inchesOf, takesOf } from "../../../runtime/sizeImpact.js";

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim(), fold = (value) => clean(value).toLowerCase();
const whole = (value) => Math.round(Number(value) || 0);

export const STEPS = Object.freeze([["mood", "Setting the mood"], ["close", "Getting close"], ["together", "Together"], ["peak", "The peak"], ["after", "Afterwards"]]);
export const CLOSENESS = Object.freeze([["tease", "Tease"], ["close", "Close"], ["all", "All in"]]);
export const PACES = Object.freeze([["gentle", "Gentle"], ["steady", "Steady"], ["hard", "Hard"], ["rough", "Rough"]]);
export const FAVOURS = Object.freeze({ him: "favours him", her: "favours her", both: "favours both" });
export const paceAt = (pace) => Math.max(0, PACES.findIndex(([key]) => key === pace));
// One step quicker or slower, never past either end.
export const paceBy = (pace, by) => PACES[Math.min(PACES.length - 1, Math.max(0, paceAt(pace) + by))][0];
// The words another part of the game has for a pace, in these four.
export const paceOf = (pace) => ({ slow: "gentle", intense: "hard" }[pace] || (PACES.some(([key]) => key === pace) ? pace : "steady"));

// Where a finish of the Bedroom's is, by its night label or what it counts as, exactly as they are written: "inside", "anal", "swallowed", else "elsewhere".
const WHERE = Object.freeze({ "cum inside (vaginal)": "inside", "cum inside": "inside", "inside her": "inside", "cum inside (anal)": "anal", "cum inside anal": "anal", "inside her (anal)": "anal", "swallowed cum": "swallowed", "cum swallow": "swallowed" });
export const whereOf = (finish) => WHERE[fold(finish?.label)] || WHERE[fold(finish?.counts)] || WHERE[fold(finish?.name)] || "elsewhere";

// The two voices of the newest beat, his and hers: { name, says }, either of them null where it said nothing. His is called what the Bedroom's card calls it.
const saysOf = (raw) => clean(typeof raw === "string" ? raw : raw?.says ?? raw?.line ?? raw?.text).replace(/^["“”']+|["“”']+$/g, "");
export const voicesOf = (beat, bedroom) => {
  const said = beat?.voices, two = Array.isArray(said) ? said : said && typeof said === "object" ? [said.his ?? said.him, said.hers ?? said.her] : [];
  const cards = list(bedroom?.voices), his = cards.find((voice) => voice.when === "always") || cards[0], her = cards.find((voice) => voice.when !== "always" && voice !== his);
  const one = (raw, name, card) => (saysOf(raw) ? { name, says: saysOf(raw), follow: card?.name || name } : null);
  return { his: one(two[0], his?.name || "His voice", his), hers: one(two[1], "Her voice", her) };
};

// A night with nothing in it yet, and one with a part missing (an old save, or somebody the sums know nothing of): every part is there to draw.
const EMPTY = { step: "mood", him: { at: 0, finishes: 0, sensitive: false }, women: [], tension: { at: 0, why: [] }, closeness: "tease", pace: "steady", position: "", comfort: { at: 0, past: false }, spot: { position: "", closeness: "", found: false, on: false, tried: 0, of: 0 }, creamer: { on: false, at: 0, stage: "" }, load: { at: 0, empty: true, rounds: 0 }, fill: {}, swallowed: {}, anal: {}, tags: [], last: { line: "" } };
export const wholeNight = (night, names = []) => {
  const made = { ...EMPTY, ...(night && typeof night === "object" ? night : {}) };
  for (const key of ["him", "tension", "comfort", "spot", "creamer", "load", "last"]) made[key] = { ...EMPTY[key], ...made[key] };
  const women = list(made.women);
  return { ...made, tension: { ...made.tension, why: list(made.tension.why) }, tags: list(made.tags), fill: made.fill || {}, swallowed: made.swallowed || {}, anal: made.anal || {}, women: women.length ? women : names.map((name) => ({ name, at: 0, finishes: 0, sensitive: false })) };
};

// "25%, pregnancy risk 17%", or why there is none.
const NO_RISK = Object.freeze({ condom: "he's wearing a condom, so it stays empty", pill: "she's on the pill, so there's no risk", never: "new pregnancies are set to Never", carrying: "she's already expecting" });
export const fillSaid = (fill) => {
  const at = whole(fill?.at), why = NO_RISK[fill?.why] || "";
  return !at ? "Empty" : `${at}%, ${why || `pregnancy risk ${whole(fill?.risk)}%`}`;
};
export const fillWhy = (fill) => (!whole(fill?.at) && NO_RISK[fill?.why] ? `${NO_RISK[fill.why][0].toUpperCase()}${NO_RISK[fill.why].slice(1)}.` : "");

const AFTER = Object.freeze({ guilty: "She feels guilty", glowing: "She's glowing", hooked: "She's hooked" });
const times = (n) => (n === 1 ? "once" : n === 2 ? "twice" : `${n} times`);
const profileIn = (household, name) => list(household?.profiles).find((one) => fold(one?.name) === fold(herOnRecord(household, name))) || null;
// What a night changed, as rows of [what, said]: from the night as it stood when he ended it, and his world before and after it was saved.
export const nightChanged = (night, { before = null, after = null, names = [], inches = 0 } = {}) => {
  const n = wholeNight(night, names), several = n.women.length > 1, rows = [["He finished", n.him.finishes ? times(n.him.finishes) : "Not tonight"]];
  for (const woman of n.women) {
    const who = woman.name.split(" ")[0], of = (she, her) => (several ? her : she), kept = after?.sceneKeeps?.women?.[woman.name], fill = n.fill[woman.name];
    rows.push([of("She finished", `${who} finished`), woman.finishes ? times(woman.finishes) : "Not tonight"]);
    rows.push([of("Her fill bar", `${who}'s fill bar`), whole(fill?.at) ? `${whole(fill.at)}%` : "Empty"]);
    rows.push([of("Pregnancy risk", `${who}, pregnancy risk`), `${whole(fill?.risk)}%`]);
    if (fill?.why && NO_RISK[fill.why]) rows.push(["", `${NO_RISK[fill.why][0].toUpperCase()}${NO_RISK[fill.why].slice(1)}.`]);
    if (whole(n.swallowed[woman.name])) rows.push([of("Swallowed", `${who}, swallowed`), `${whole(n.swallowed[woman.name])}%`]);
    if (whole(n.anal[woman.name])) rows.push([of("Anal", `${who}, anal`), `${whole(n.anal[woman.name])}%`]);
    if (AFTER[kept?.after]) rows.push([of("How it left her", `How it left ${who}`), `${AFTER[kept.after]}${kept.why ? `, ${clean(kept.why)}` : ""}`]);
    const was = profileIn(before?.household, woman.name), now = profileIn(after?.household, woman.name);
    if (after && now) {
      if (easeOf(now) !== easeOf(was)) rows.push([of("How used to you", `${who}, how used to you`), `${easeOf(was)} to ${easeOf(now)} of 100`]);
      if (takesOf(now) !== takesOf(was)) rows.push([of("She can take", `${who} can take`), inchesOf(now, inches) ? `${inchesOf(now, inches)} of your ${inches} inches` : `${takesOf(was)}% to ${takesOf(now)}%`]);
      if (now.spot && !was?.spot) rows.push([of("Her spot", `${who}'s spot`), `★ ${now.spot}`]);
    }
  }
  rows.push(["Tension", `${whole(n.tension.at)}%`]);
  if (n.creamer.on || n.creamer.stage) rows.push(["The Creamer", n.creamer.stage || "None"]);
  if (!several) rows.push(["Her sweet spot", n.spot.found ? "Found, and she'll remember" : "Still hidden"]);
  rows.push(["His load", n.load.empty ? "Empty" : `${whole(n.load.at)}%`]);
  if (after) { const was = stageOf(before?.household), now = stageOf(after.household); if (now.count !== was.count || now.tier !== was.tier) rows.push(["Stage", `${now.tier || "No stage yet"}, ${now.count}${now.next ? ` of ${now.next.from}` : ""}`]); }
  return rows;
};
