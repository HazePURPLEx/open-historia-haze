// Builds scenarios/Fate-Rise-to-Power-1.2-Scenario.zip (HazePURPLEx, 2026-12-24: "a Major focus should now be creating a brand new senario based on all
// these changes. 6.6 WAS BASED on stuff that has been fundametalyl changed"). The same man, women, powers and world of January 2016 as Roboticist 6.7;
// a new story, new rules (rise-to-power/world.md, advisor.md, opening.md) and a start with three strengths to pick from. 6.6 and 6.7 are only read.
//   node scripts/scenarios/rise-to-power.mjs [--to=<file>]
import fs from "node:fs";
import JSZip from "jszip";
import { yourStatRows } from "../../src/runtime/yourStats.js";
import { BREXIT } from "./rise-to-power/brexit.mjs";
import { withFamilies } from "./rise-to-power/families.mjs";
import { ratingsOf } from "./rise-to-power/ratings.mjs";
import { withTowns } from "./rise-to-power/towns.mjs";

const HERE = new URL("./rise-to-power/", import.meta.url);
const text = (name) => fs.readFileSync(new URL(name, HERE), "utf8").trim();
const FROM = "scenarios/Fate-London-Roboticist-6.7-Scenario.zip";
const TO = process.argv.find((one) => one.startsWith("--to="))?.slice(5) || "scenarios/Fate-Rise-to-Power-1.2-Scenario.zip";
const START = "2016-01-01";

const zip = await JSZip.loadAsync(fs.readFileSync(FROM));
const pack = JSON.parse(await zip.file("scenario.json").async("string"));
const world = pack.data.world;
const once = (whole, now, instead) => {
  if (whole.split(now).length !== 2) throw new Error(`Not there, or there twice: ${now.slice(0, 60)}`);
  return whole.replace(now, () => instead);
};

// --- What it's called ---
Object.assign(pack.scenario, {
  id: "fate-rise-to-power", name: "Fate: Rise to Power 1.2", heroTitle: "Fate: Rise to Power 1.2", eyebrow: "Scenario version 1.2",
  subtitle: "Eighteen, broke and furious, with a ring that remembers three lives of conquest.",
  heroSubtitle: "Britain, 1 January 2016. A drug company priced your mother's treatment out of reach and she died. Your father's heart gave out months later. The man who set the price has just been knighted. You're 18, a genius, nearly broke, and there's a ring on your finger that remembers three lives of conquest. Make them pay, then take everything else.",
  description: [
    "A life sim for adults (18+). You are Britain's lost boy genius, 18, in a rented room in Hackney with two degrees, £3,000 and a workbench. This morning you swore revenge.", "",
    "- Pick how strong you start: the genius, the ring awake, or every power at once.",
    "- Rise your own way: take it by force, arrange it from the shadows, or be loved for it. Or ignore all three.",
    "- Build robots, companies, movements and an army of your own. Stand for office, or own the people who do.",
    "- The company that priced your mother out is real: buy it, break it, expose it, or leave it.",
    "- Three voices from three past lives tempt you. They're only voices. What you do is up to you.",
    "- Three wives from those lives run the top of the world and think you're gone.",
    "- Everyone has a life of their own, and can always say no.", "",
    "Start with Play as a person, under your character's name. Then fill in the short form in your Advisor chat.",
  ].join("\n"),
});

// Country figures in pounds, as his own money is: the start asked a British eighteen-year-old and offered him dollars.
pack.data.game.economicDisplayCurrency = "GBP";

// --- The rules ---
// The women as 6.6 wrote them, word for word.
const old = world.chatRules, women = old.slice(old.indexOf("The Mirrors\nSERAPHINA"), old.indexOf("- Where each one stands is on her card")).trim();
if (!/^The Mirrors\nSERAPHINA/.test(women) || !/Weapons: blades, firearms and poisons/.test(women)) throw new Error("The women aren't where 6.7 has them.");
world.simulationRules = text("world.md");
world.chatRules = once(once(text("advisor.md"), "{{OPENING}}", text("opening.md")), "{{WOMEN}}", women);
const direction = pack.scenario.features.worldDirection;
direction.priorityRules = text("top.md");
direction.rulesSummary = text("summary.md");
// (The Mayor's, the referendum's, May's and Trump's days stay in the calendar: the game reads them for the days its own votes are counted, votes.js.)
// What Britain votes on after the referendum joins them.
direction.scriptedEvents.push(...BREXIT);
// And where each of them happens, for the map.
direction.scriptedEvents = withTowns(direction.scriptedEvents);

// The words 6.6 gives the AI for its jobs: only that the game counts the votes.
const tasks = pack.data.prompts.guidance.tasks;
for (const task of ["jumpForward", "autoJumpForward"]) tasks[task].history = once(tasks[task].history, "Elections fall on their real dates with their real winners;", "Elections fall on their real dates, and the game counts the votes;");
// (Fame is what his Public profile is called now.)
for (const task of ["jumpForward", "autoJumpForward"]) tasks[task].orders = once(tasks[task].orders, "in proportion to his Public profile", "in proportion to his Fame");
// The Bedroom's rules: the game works out the chance of a child itself.
world.household.bedroom.rules = once(world.household.bedroom.rules, " Where only narrative guidance exists, the original rough likelihood per eligible encounter is 5% unprotected or 1% protected before individual factors.", "");

// --- Him ---
const him = world.character, power = (name) => him.powers.find((one) => one.name === name) || (() => { throw new Error(`No such power: ${name}`); })();
const RING = ["Teleportation", "Bio-Adaptive Camouflage", "Plasma Swords", "Lightning", "X-ray Vision", "Null-Gravity Aura", "New Face", "Mend", "Slow Time", "Rewind", "Past Lives"];
// The ring's powers, each with a switch of its own on the Powers page, as Shield has: Off is asleep.
for (const name of RING) Object.assign(power(name), { settings: "Off, On", setting: "On" });
for (const name of ["Kinetic Engine", "Regeneration Protocol", "Fortune Thread"]) Object.assign(power(name), { settings: "Off, On", setting: "On" });
// What they do up in space, where it isn't what they do on the Earth (src/runtime/powerSpace.js).
for (const [name, space] of [["Kinetic Engine", "fly"], ["Past Lives", "lead"], ["Fortune Thread", "luck"], ["Magnetism", "liked"], ["Shield", "bubble"], ["Lightning", "leaps"], ["Slow Time", "slows"], ["Null-Gravity Aura", "floats"]]) power(name).space = space;
power("Gemini Engine").notes = "Woke with the ring, in the last night of 2015. Reads as an unusually gifted man, never inhuman.";
him.identities = [{ ...him.identities[0], cover: "A man of lightning nobody has seen yet", exposure: "unknown: nobody has heard of him", status: "dormant", fame: 0, notes: "Waiting to be used. When and where he first appears is up to the player. His fame moves with what he does as the Emperor; his own Public profile does not, until someone links them." }];
// How he looks, set as his own text has it (6'1", lean and athletic, very defined), so that training counts from the first day ("yes", HazePURPLEx, 2026-12-25; B-173).
him.appearance = { height: 185, build: "athletic", defined: "very" };
// His first enemy.
him.rivals = [{ name: "Sir Julian Marchbank", who: "Chief executive of Haverstock Pryce, knighted on New Year's Day 2016", wronged: "Set the £300,000 a year price on the one treatment that would have saved his mother, and took his bonus the year she died", status: "crossed", stages: [{ date: START, status: "crossed", why: "Knighted for services to medicine" }], allies: "The firm's lawyers and press office, and friends in government", voice: "warlord" }];

// --- The firm, and the man ---
const people = world.circle.people, delphine = people.find((one) => one.name === "Delphine Marchbank");
people.splice(people.indexOf(delphine), 0, { name: "Sir Julian Marchbank", group: "people", title: "Chief executive of Haverstock Pryce", role: "Runs the drug firm Haverstock Pryce, and set its prices", where: "Holland Park, London", standing: "hostile", born: "1960-04-11",
  notes: "Set the price that killed Lorraine and has never thought about it since. Knighted in the 2016 New Year Honours for services to medicine. Charming on a stage, bored by patients, careful with lawyers. Wants to be Lord Marchbank, and to sell the firm at the top. Married to Delphine. Doesn't know him; not met yet." });
// JAX is no human being and doesn't age, and is an adult in mind and in any form he is given ("hes immortal", HazePURPLEx, 2026-12-27; src/runtime/ages.js):
// three plain facts, so no age is ever asked for. Everybody else here is human, with a date of birth.
const jax = people.find((one) => one.name === "JAX"); if (!jax) throw new Error("JAX isn't there.");
Object.assign(jax, { human: false, ageless: true, grown: "adult" });
if (people.some((one) => one !== jax && !one.born)) throw new Error("Somebody has no date of birth.");
// Their mothers and fathers, brothers and sisters, whom they are with and their children (HazePURPLEx, 2026-12-30), for the family tree.
withFamilies(people);
// What each of them is like, and everybody in power (HazePURPLEx, 2027-01-01), in place of the dice.
world.nature = { start: ratingsOf(world) };
// (Named here and listed by the game when its market opens, marketRegistry.js: the market's own record belongs to whatever name the player picks.)
world.scenarioFirms = [{ name: "Haverstock Pryce", sector: "pharma", price: 6.4, shares: 60000000, float: 0.45, location: "London, United Kingdom" }];

// --- His bars ---
// Ten that count, his three lives and his Power control, in place of the 21 ("design a system that impacts, we don't want anything that is
// meaningless", HazePURPLEx, 2026-12-25; src/runtime/yourStats.js). Fortune, partners, wives and children are counted as before. Each begins where it
// did, in all three strengths; Trust where Reputation was. Nothing drifts by itself any more.
const was = world.person, now = new Set(yourStatRows().map((row) => row.key)), COUNTED = ["fortune", "partners", "wives", "children"];
const gone = new Set(was.stats.map((row) => row.key).filter((key) => !now.has(key) && !COUNTED.includes(key)));
// (What raised one of those raises the one in its place, and a lead that waited for one waits for the other.)
const INSTEAD = { scientificReputation: "reputation", financialCredibility: "reputation" }, instead = (key) => INSTEAD[key] || key;
world.person = { ...was, stats: [...COUNTED.map((key) => was.stats.find((row) => row.key === key)), ...yourStatRows()], values: Object.fromEntries(Object.entries(was.values).filter(([key]) => !gone.has(key))), drift: {},
  leads: was.leads.map((lead) => (INSTEAD[lead.stat] ? { ...lead, stat: instead(lead.stat), min: 60 } : lead)), yours: { began: {}, last: {}, log: [] } };
for (const tech of world.science.tree) for (const effect of tech.effects || []) effect.stat = instead(effect.stat);
if (world.person.leads.some((lead) => gone.has(lead.stat)) || world.science.tree.some((tech) => (tech.effects || []).some((effect) => !now.has(effect.stat)))) throw new Error("Something still goes by a bar that has gone.");
power("Gemini Engine").effects = once(power("Gemini Engine").effects, "stress rises ×0.5", "form rises ×2");
him.identities[0].notes = once(him.identities[0].notes, "his own Public profile does not", "his own Fame does not");

// What an eighteen-year-old in his place already has, so that nothing of his start hangs on the AI writing it.
const own = (name, category, more = {}) => ({ name, category, value: 0, quantity: 1, wearing: false, secret: false, ...more });
him.possessions.push(
  own("Birth certificate", "Documents", { location: "His room in Hackney" }), own("Passport", "Documents", { location: "His room in Hackney" }), own("National Insurance card", "Documents", { location: "His room in Hackney" }),
  own("Provisional driving licence", "Documents", { location: "His room in Hackney" }), own("Bank card", "Documents", { carried: true }),
  own("Mobile phone", "Gear", { value: 85, carried: true }), own("Laptop", "Gear", { value: 240, location: "His room in Hackney" }),
  own("Dad's watch", "Accessories", { slot: "left-wrist", looks: { piece: "leather", colour: "brown" }, location: "His room in Hackney", notes: "Martin's. Still going." }), own("Mum's photo", "Other", { location: "His room in Hackney", notes: "Lorraine, propped against the kettle." }),
  own("Half a robot", "Gear", { location: "His room in Hackney", notes: "On the workbench: a small helper he started in the autumn and never finished." }),
  own("Dark wool coat", "Wardrobe", { value: 60, slot: "coat", looks: { piece: "coat", colour: "charcoal" } }), own("Grey jumper", "Wardrobe", { value: 15, slot: "top", wearing: true, looks: { piece: "jumper", colour: "grey" } }), own("Dark jeans", "Wardrobe", { value: 25, slot: "bottoms", wearing: true, looks: { piece: "jeans", colour: "indigo" } }), own("Leather boots", "Wardrobe", { value: 35, slot: "shoes", wearing: true, looks: { piece: "boots", colour: "brown" } }),
);

// (The ring is on his finger and nobody's to see, as its own note says: "undetectable to everyone but the Mirrors".)
const ring = him.possessions.find((item) => item.wearing && item.category === "Artifacts"); if (!ring) throw new Error("6.7's ring isn't there.");
Object.assign(ring, { slot: "fingers", secret: true });

// --- The Vault, on the Moon ---
// Where it is, and the ring that opens it, by its name on his sheet (advisor.md 3.3): his to see from the first day, and nobody else's (src/runtime/space/age/vault.js).
// Under Reiner Gamma, the pale swirl on the Moon's near side that nobody has explained.
world.hisSpace = { age: { vault: { place: "moon", lng: -59, lat: 7.5, key: "Vault Ring" } } };

// --- Any year, not 2016 ---
// What is told of a husband or a power without an age or a year that only holds on the first day (his yes to the six changes, 2026-12-30).
for (const name of ["Julian Marchbank, 54", "Edmund Harcastle, 62"]) {
  const wife = people.find((one) => String(one.partner || "").startsWith(name)); if (!wife) throw new Error(`Nobody is married to ${name}.`);
  wife.partner = once(wife.partner, name, name.replace(/, \d+$/, ""));
}
const harcastle = world.household.mirrors.find((one) => /^62, shipping/.test(one.husband?.about || "")); if (!harcastle) throw new Error("6.7's Mirrors have changed.");
harcastle.husband.about = once(harcastle.husband.about, "62, ", "");
world.chatRules = once(world.chatRules, "Husband: Edmund Harcastle, 62, shipping", "Husband: Edmund Harcastle, shipping");
for (const [now, instead] of [["They cut through anything made in 2016.", "They cut through anything made in his day."], ["is one that still holds in 2016.", "is one that still holds today."]]) {
  const one = him.powers.find((entry) => String(entry.does || "").includes(now)); if (!one) throw new Error(`No power says: ${now}`);
  one.does = once(one.does, now, instead);
}

// --- The start form ---
const before = world.startForm.fields.find((field) => field.id === "start").options[0].lines;
// (His date of birth is a question of its own here, filled in as the story has it: "Yes to all 3", 2026-12-25, B-126.)
const lines = before.filter((line) => !/date: 2015-12-25/.test(line) && line !== "[CHARACTER] born set | 19 March 1997");
if (lines.length !== before.length - 2) throw new Error("6.7's start has changed.");
// (The days his parents died, as their notes have them, and that they were married: for the family tree.)
for (const [name, said] of [["Martin", "died: 2015-10-02 | partner: Lorraine {surname}, his wife"], ["Lorraine", "died: 2015-02-19"]]) {
  const at = lines.findIndex((line) => line.startsWith(`[CIRCLE] add | name: ${name} {surname} |`) && line.includes("| status: dead |"));
  if (at < 0) throw new Error("6.7's start has changed.");
  lines[at] = lines[at].replace("| status: dead |", `| status: dead | ${said} |`);
}
const off = (names) => names.map((name) => `[CHARACTER] power update | name: ${name} | setting: Off`);
world.startForm = {
  title: "Fate: Rise to Power",
  intro: "London, 1 January 2016. You are {player}, 18: a boy genius with two degrees, £3,000, a rented room in Hackney and a workbench under the window. Your mother, Lorraine, died in February because a drug firm charged £300,000 a year for the one treatment that would have saved her. Your father, Martin, followed her in October. Last night you swore to make them pay, and woke up with a ring on your finger.\n\nPick how strong you are, add anything else you want to be true, and send it. The story starts at home, this morning.",
  heading: "[NEW LIFE]",
  // The whole start is written for London: no home country is asked (his yes, 2026-12-25, B-106).
  homeSet: true,
  fields: [
    { id: "born", label: "Your date of birth", kind: "date", required: true, value: "1997-03-19", latest: "1998-01-01", hint: "The story has you at 18. Change it if you like.", lines: ["[CHARACTER] born set | {born}"], options: [] },
    { id: "strength", label: "How strong are you?", kind: "choice", required: true, hint: "The ring's powers each have a switch on your Powers page, so you can wake or rest any of them later.", lines,
      options: [
        { value: "ring", label: "The ring wakes (a good first game). Shield, Lightning, X-ray Vision, the Null-Gravity Aura and Past Lives are yours now. The rest are asleep until you wake them.", lines: off(["Teleportation", "Bio-Adaptive Camouflage", "Plasma Swords", "New Face", "Mend", "Slow Time", "Rewind"]) },
        { value: "genius", label: "The genius. Your mind, your hands, JAX and the robots you build. The ring's own powers are asleep until you wake them.", lines: off([...RING, "Shield", "Kinetic Engine", "Regeneration Protocol", "Fortune Thread"]) },
        { value: "full", label: "Full power. Everything, from the first minute.", lines: [] },
      ] },
    { id: "life", label: "Anything else?", kind: "text", required: false, hint: "A friend, a job, a skill, something about you. Leave it blank to find out as you play.", lines: [], options: [] },
  ],
  presets: [],
};

zip.file("scenario.json", JSON.stringify(pack));
const date = new Date("2016-01-01T00:00:00Z");
zip.forEach((_, file) => { file.date = date; });
fs.writeFileSync(TO, await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE", compressionOptions: { level: 9 } }));
// The game ships it too (server/bundledScenarios.js): the same files, unpacked. (Not where a trial was asked for with --to.)
if (!process.argv.some((one) => one.startsWith("--to="))) for (const [name, file] of Object.entries(zip.files)) if (!file.dir) {
  const to = `server/seed/bundled/rise-to-power/${name}`;
  fs.mkdirSync(to.slice(0, to.lastIndexOf("/")), { recursive: true });
  fs.writeFileSync(to, await file.async("nodebuffer"));
}
console.log(TO, fs.statSync(TO).size, `rules: skip ${world.simulationRules.length}, Advisor ${world.chatRules.length}`);
