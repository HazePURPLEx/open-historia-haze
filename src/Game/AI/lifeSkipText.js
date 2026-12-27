/*! Open Historia — a one-person life's time skip, without the parts for running countries © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Do 1 2 3" (HazePURPLEx, 2026-12-17), of: make skips lighter. A skip of his one man in London sent about 140,000
// characters, a quarter of them for running countries: the borders of 320 pairs of powers, how units, structures and
// projects are written, the doctrine of national statistics. At peace (gameplay.js lifeCalm) the answer's format has no
// field for most of it (gameplaySchemas.js withoutCountryGame), and the world's share asked for 35% world news beside a
// mix that gives its own numbers. Those sections are left out here, by their exact headings, and what still holds of them
// is said in a few lines. His own rules, records and people are never touched. Pure.

import { saidShort } from "./lifeOrderWords.js";

const HEADING = /^\[[A-Z][^\]\n]{2,120}\]\s*$/;
// A prompt as its sections: what stands before the first heading, then each heading with what is under it.
const sectionsOf = (text) => {
  const sections = [{ heading: "", lines: [] }];
  for (const line of String(text ?? "").split("\n")) {
    if (HEADING.test(line)) sections.push({ heading: line.trim(), lines: [line] });
    else sections.at(-1).lines.push(line);
  }
  return sections;
};
// Left out whole: each starts with these words.
const COUNTRY_ONLY = ["[The Map]", "[Polities]", "[Placing Things", "[Units and Structures]", "[Levers]", "[Every Event Carries Its Consequences]", "[How Groups Are Recorded]", "[Military Strength]", "[National statistics doctrine", "[The World's Share"];
// And, with Actions of his in the skip, the rest of the rules for running countries, which only then were sent: "Yeah do
// step 1" (HazePURPLEx, 2026-12-22), of one ordinary Action ("my uncle gives me 20000 and I buy a Mini") bringing back
// 60,000 characters of them. What an Action of his may really do to the world is told by orderPage instead.
const COUNTRY_ONLY_WITH_ORDERS = ["[Units and Structures on the Map]", "[Military Feasibility]", "[Taking Ground]", "[How Wars Are Recorded]", "[How Relations and Agreements Are Recorded]", "[Reading the Diplomatic Ledger]"];
// What is left of the old engine for running countries, in a life: a country's standing abroad for one man, where his own Public profile and each
// country's numbers (runtime/countrySums.js) have taken its place; and lines that point at rules a life is not sent.
const STANDING = "[Standing]";
const RULES_ABOVE = /^How each change is recorded \(.*\) is under HOW THE ANSWER IS RECORDED above\. (?=These are the records)/m;
const LEDGER = "[Relations and Agreements]";
const LEDGER_RULES = /^(?:The relevant slice of the ledger is under What Is in Motion above\.|Relations, agreements and client states are recorded as \[How Relations and Agreements Are Recorded\] above says\.)$/;
const BOARD_RULES = "[How the Board Is Kept]";
const LEVERS = "[Levers]";
const BOARD = "[Projects & Operations]";
const MAP = "[Game Map Description]";
const GROUPS = "[Groups]";
const DIPLOMACY = "[Diplomacy]";
// i18n-ignore: the model's instructions, never shown.
const LIFE_CHATS = `${DIPLOMACY}\nWhat was said in his chats binds the story: promises are kept unless an event gives a concrete reason they break, threats raise real tension, and what somebody said they would do they do or visibly drop. Whoever writes to him does it in their own voice, under a title that names what it is about; at most three new chats a time.`;
// The country game's opening, said for one person, and what a polity is, in what a life needs of it.
const OPENING = /^We are making an A\.I\.-powered turn-based strategy game,[^\n]*The player runs one polity; YOU simulate the rest of the world\.$/m;
const POLITY = "[What a Polity Is]";
// i18n-ignore: the model's instructions, never shown.
const LIFE_OPENING = "We are making an A.I.-powered game told as a living timeline. The player lives one person's life; YOU simulate everybody else and the rest of the world.";
const LIFE_POLITY = `${POLITY}\nA polity is a country or another body that acts in the world, and the player, one person, is written as one too. Its name is just its name, with no parentheses or descriptions added.`;
// What the block put before every skip (runtime/difficulty.js withDifficultyPriority) says of the difficulty already: which way it tilts, that the
// record and his Actions stand whatever it is. The rest of its section stays: the level's own way of judging, and the scenario's words.
const DIFFICULTY = "[Difficulty]";
const SAID_FIRST = /^The difficulty is ([^.\n]+)\. Difficulty decides how things tend to go for the player: .* each happens exactly as written, at every level\.$/;
// i18n-ignore: the model's instructions, never shown.
const difficultyLine = (line) => line.replace(SAID_FIRST, "The difficulty is $1, as the priority at the top says; it never changes the game's own accounts or geography.");
// Where six capitals lie, for placing units and events by hand: a life's events name their city, and the engine finds it.
const CITIES = "[City Coordinates]";
// Ledgers with nothing in them, and rules for wars nobody is fighting.
const emptyLedger = (section) => {
  const text = section.lines.join("\n");
  return (section.heading === "[Wars]" && /No active or ceasefire canonical wars are recorded|wars are fought without/.test(text))
    || (section.heading.startsWith("[Canonical Diplomatic State") && /No tracked bilateral relation/.test(text) && /No active\/suspended formal agreement/.test(text))
    || (section.heading === GROUPS && /No groups exist yet\./.test(text));
};

// i18n-ignore: the model's instructions, never shown.
export const LIFE_WORLD_RULES = [
  "[The World Beyond Him]",
  "His country and the rest of the world are told as news, never run. Nothing checks an event afterwards, so finish each one before the next: what its text says changed goes in that same event.",
  "• Every country is written by its full name, as [Game Map Description] has it, in every field.",
  "• A country with a new leader, government or name: impacts.polityChanges, its current name in code. A rename only where its whole way of being governed changes.",
  "• An armed movement or gang that appears, spreads or falls: impacts.groupOps.",
  "• impacts.actionIds lists the id of each of his orders the event gives its outcome; impacts.statementIds each official statement it answers.",
  "• `places` lists up to four places the event happens at, each with its kind and, for a city, its country: \"city: London, country: United Kingdom\", \"country: Poland\", \"sea: Black Sea\". A person, a company or a street is not a place on the map: leave it out.",
  "Most events change nothing of this and carry none of it. Never write an event that restates one already told, or one where nothing came of it.",
].join("\n");

// The levers an Action of his may need, word for word as the skip's own [Levers] has them (so a feature that is off, such
// as aircraft among the strikes, is off here too): buildings and what he puts in orbit, strikes and launches, groups,
// claims, institutions, and who governs.
const ORDER_LEVERS = ["• markerOps", "• strikes", "• groupOps", "• regionClaims", "• institutionLifecycleOps", "• politicalActorOps", "• On an event completing a national Political"];
// Of the shapes of a political operation, those no Action of one man needs: a state's inner blocs, traits and views.
const NOT_HIS_POLITICS = ["- create-power-bloc", "- update-power-bloc", "- set-power-bloc-influence", "- set-strategy", "- set-traits", "- set-perceptions", "- remove-perception"];
// And their names, out of the list of operations.
const NOT_HIS_NAMES = [", create / update / set-power-bloc-*", ", set-strategy, set-traits, set-perceptions / remove-perception"];
const ARGS = "Inside argsJson";
// What the answer's format does not say of the rest: ground, forces, wars and agreements, in the forms the engine reads.
// i18n-ignore: the model's instructions, never shown.
export const LIFE_ORDER_FORMS = [
  "• `at`, for a building or a force, is a phrase naming places the map knows: \"London\", \"near Kharkiv\", \"coast of Crimea\", \"off Sevastopol\" (at sea). lng and lat only for a spot no name describes, never 0,0.",
  "• unitOps: a force he raises is a spawn, with what it is made of; one he moves, or that takes losses, is named exactly as Current Military Units lists it.",
  "• Ground: taken by force is a regionControlOps control entry, basis occupation; changing hands by law, sale or treaty a regionTransfers entry with its basis. A region is \"region: <its name>\", a whole country \"country: <its name>\"; where only a city is known, write the city in regionId and who holds it now in fromCode, and the engine finds the region. An event that says ground changed hands has an entry for it. Ground given to a name that is not on the map founds that country under exactly that name; set-government on the same event gives it its government.",
  "• warUpdates, one record per line: warId~op~actorsCSV~opponentsCSV~eventNumbersCSV~note. op is start, join-a, join-b, leave, ceasefire, resume or end; at a start the actors are side A, the opponents side B, and the note opens with Title: <the war's name>. The warId is a stable id (war-france-germany-1914). Each event of its fighting carries that warId and combatants naming both sides, or the engine strips the war from it.",
  "• relationUpdates, one per line: A~B~score~status~eventNumbersCSV~summary, the new score from -100 to 100, status blank. agreementUpdates, one per line: agreementId~op~type~partiesCSV~eventNumbersCSV~title~terms~effects. op is start, update, suspend, resume, end or break; type is alliance, mutual_defense, guarantee, non_aggression, trade_economic, military_cooperation, military_access, neutrality, peace_settlement or other; effects may be {\"months\":N} or blank. These are between countries and groups: a deal of his own is a line of his records.",
  "• puppetUpdates, on the event itself, one per line: op~overlord~puppet~kind~loyalty~secrecy~~note. op is install, release, annex or revolt; kind is protectorate, satellite or client; loyalty 0-100; secrecy open or covert.",
  "eventNumbersCSV is the number of the event in this answer that makes the change, 1 for the first, never a date or an id. Leave empty what nothing changes.",
].join("\n");
const ORDER_OF_WORK = "Order inside one event: create-party first; then update, support, influence and party-leader; then form-coalition, set-government, replace-leader. A later op names what an earlier one created by that op's exact stable id.";
const orderPage = (lines) => {
  const args = lines.findIndex((line) => line.startsWith(ARGS));
  const levers = (args < 0 ? lines : lines.slice(0, args)).filter((line) => ORDER_LEVERS.some((start) => line.startsWith(start)))
    .map((line) => NOT_HIS_NAMES.reduce((said, names) => said.replace(names, ""), line));
  const shapes = args < 0 ? [] : lines.slice(args).filter((line) => line.trim() && !NOT_HIS_POLITICS.some((start) => line.startsWith(start)))
    .map((line) => (line.startsWith("Dependency order") ? ORDER_OF_WORK : line));
  return ["[How to Record What His Orders Do]", "For the events that carry out one of his orders, and only where the order does one of these. Each is a list in that event's impacts unless it says otherwise; most orders need none of them. An event that builds or puts up something lasting also has builds: true.", ...levers.map(saidShort), LIFE_ORDER_FORMS, ...shapes.map(saidShort)].join("\n");
};

// The map of it: every country by its exact name, and what each is where the game says so.
const namesOnly = (body) => {
  const paragraphs = body.join("\n").split(/\n{2,}/);
  const kept = [];
  for (const paragraph of paragraphs) {
    if (/^Borders between powers/.test(paragraph) || /^\[Game Map Description\]/.test(paragraph) || /^No countries have defining tags/m.test(paragraph)) continue;
    const listed = paragraph.match(/by exact name with the regions each holds: ([^\n]*?)(?:;\s*list_regions[^\n]*)?$/m);
    if (listed) { kept.push(`The other countries of the world, by exact name: ${listed[1].replace(/\s\(\d+\)/g, "")}`); continue; }
    if (/^Map ownership by power/.test(paragraph)) {
      const near = [...paragraph.matchAll(/^- ([^\n]+?) — \d+ regions?.*$/gm)].map((match) => match[1]);
      if (near.length) kept.push(`Where his life is: ${near.join(", ")}`);
      continue;
    }
    // (The other way it is written, for a model that can look nothing up: every region of the powers in play by name, 8,000 characters of them. A life
    // moves no ground by its name: an Action that takes some says the city, LIFE_ORDER_FORMS.)
    if (/^Map ownership \(this IS/.test(paragraph)) {
      const lines = paragraph.split("\n"), inPlay = lines.map((line) => line.match(/^- (.+?) \[\d+ regions?\]/)?.[1]).filter(Boolean);
      kept.push([inPlay.length ? `The countries in play, by exact name: ${inPlay.join(", ")}` : "", ...lines.filter((line) => /^Every other power/.test(line))].filter(Boolean).join("\n"));
      continue;
    }
    kept.push(paragraph);
  }
  return [MAP, ...kept.filter((paragraph) => paragraph.trim())].join("\n");
};
const starts = (heading, names) => names.some((name) => heading.startsWith(name));

// `orders`: he has Actions this round (gameplay.js lifeOrders).
export const lightLifePrompt = (prompt, { orders = false } = {}) => {
  const dropped = orders ? [...COUNTRY_ONLY, ...COUNTRY_ONLY_WITH_ORDERS] : COUNTRY_ONLY;
  const sections = sectionsOf(prompt);
  // (Only a prompt of the shape known here: one whose rules are his own words throughout is left as it is.)
  if (!sections.some((section) => section.heading.startsWith("[Units and Structures]") || section.heading.startsWith("[The Map]"))) return String(prompt ?? "");
  const board = sections.find((section) => section.heading.startsWith(BOARD));
  const noBoard = !board || /^The board is empty\./m.test(board.lines.join("\n"));
  const out = [];
  let told = false;
  for (const section of sections) {
    if (orders && section.heading === LEVERS) { out.push(`${orderPage(section.lines.slice(1))}\n`); continue; }
    if (starts(section.heading, dropped) || (noBoard && (section.heading.startsWith(BOARD_RULES) || section.heading.startsWith(BOARD)))) {
      if (!told) { out.push(`${LIFE_WORLD_RULES}\n`); told = true; }
      continue;
    }
    if (emptyLedger(section) || section.heading === STANDING || section.heading === CITIES) continue;
    if (section.heading === DIFFICULTY) { out.push(section.lines.map(difficultyLine).join("\n")); continue; }
    if (section.heading === POLITY) { out.push(`${LIFE_POLITY}\n`); continue; }
    if (section.heading === LEDGER) {
      const lines = section.lines.filter((line) => !LEDGER_RULES.test(line.trim()));
      if (lines.slice(1).some((line) => line.trim())) out.push(lines.join("\n"));
      continue;
    }
    if (section.heading === DIPLOMACY) { out.push(`${LIFE_CHATS}\n`); continue; }
    if (section.heading.startsWith(MAP)) { out.push(`${namesOnly(section.lines)}\n`); continue; }
    out.push(section.lines.join("\n"));
  }
  return out.join("\n").replace(OPENING, LIFE_OPENING).replace(RULES_ABOVE, "").replace(/\n{3,}/g, "\n\n");
};
