/*! Open Historia — the cards that come to him: when, and what each choice brings © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Each card, by its key (its words are texts.js's):
//
//   when(life)   what it is about, where it fits that day (life.js), else null: { who, name, job, firm, … }; `who` is somebody's id, `name` their first name
//   options      [key, { does, costs, said, needs: [bar, least], firm }]: `costs` is paid first (`said`: its label says it already); under `needs` he can't choose it;
//                `else` [bar, least, key, { does }]: at that much of a bar, or better, that comes of it instead, in the words of `key`
//   once         comes one time in a life, not once a year
//   yours        comes of something he did, and so sooner than the rest
//   day(life)    comes on its very day, and no other card in the week before
//   follows      comes only after another (effects.js later); `comes`: what it brings by itself, whatever he chooses
//   keeps        how many days it waits for him, where that is more than KEEPS (deal.js)
//
// A new one: its words in texts.js, a row here, and `node --test src/runtime/lifeCards`.
import { FIRM, GRAHAM, HARRIET, JULIAN } from "./life.js";
import { all, closer, comesLater, does, eveningWith, gain, home, knows, later, learns, life, lot, maskKnown, meets, nextCountsDouble, owesHim, owns, pay, paysBack, raise, up, wages } from "./effects.js";
import { addGameDays, addGameMonths } from "../gameDates.js";

const first = (name) => String(name).split(" ")[0];
const about = (person) => (person ? { who: person.id, name: first(person.name), full: person.name } : null);
const yes = (fits, facts = {}) => (fits ? facts : null);
const nothing = {};
const so = (...what) => ({ does: all(...what) });
// The game's own street fight (turf/ground.js): he counts for five men at the least, and a fight that is over within a day is won. So two men on a pavement
// always lose it.
const fight = () => does("fightWon");
const adult = { ages: [24, 62] };
const nextMay = (date) => { const may = `${date.slice(0, -6)}-05-19`; return may > addGameDays(date, 7) ? may : addGameMonths(may, 12); };
const RADIOS = owns("A box of radio parts", "Gear", "From the market. Good parts for the next project.");
const OFFICE = ["office", "sales", "research", "software", "adviser", "reporter"], BENCH = ["lab", "robots"];
const card = (key, when, options, more = {}) => Object.freeze({ key, when, options: Object.freeze(options), once: false, yours: false, ...more });

export const CARDS = Object.freeze([
  // --- Any scenario -----------------------------------------------------------------------------------------------------------------------------------------
  card("boiler", (he) => yes(he.rented && he.cold && he.about), [
    ["wait", nothing], ["pay", { costs: 90, said: true, ...so(comesLater(90, 30)) }], ["mend", { needs: ["intellect", 40], ...so(up("intellect"), meets({ title: "Your landlord", met: "You rent from them", owes: "you mended the boiler", ...adult })) }]]),
  card("bench", (he) => { const job = he.jobKey(BENCH, /workshop|laborator|robot|mechanic|engineer/i); return yes(job && he.since(job.started) <= 42, { job: job?.id }); }, [
    ["mend", so(up("intellect"), later("mended", 7))], ["boss", so(up("reputation"))], ["nothing", nothing]], { yours: true }),
  card("mended", (he, facts) => yes(he.jobs.some((job) => job.id === facts.job), facts), [
    ["me", so(up("reputation"))], ["him", so(meets({ drawn: "him", title: "From the next bench", met: "At work", owes: "you let him have bench four", ...adult }))], ["hard", so(life("warlord"))]], { follows: true }),
  card("courier", (he) => yes(he.about && he.evening), [["over", { ...so(fight()) }], ["police", so(up("reputation"), life("paragon"))], ["walk", nothing]]),
  card("remote", (he) => yes(he.neighbours && he.about), [
    ["soup", so(life("paragon"), meets({ drawn: "her", ages: [70, 82], title: "Lives next door", met: "She came round with a remote control", notes: "Makes soup. Has a grandson." }), later("tie", 21))], ["fix", nothing], ["out", nothing]]),
  card("tie", (he, facts) => yes(he.neighbours && he.about, { ...facts, firm: he.staffed?.id || "" }), [
    ["job", { firm: true, said: true, ...so(wages(1300, 1)) }], ["ring", { needs: ["connections", 20], ...so(meets({ drawn: "him", ages: [22, 22], title: "Your neighbour's grandson", met: "At his grandmother's table", owes: "you found him a job" })) }], ["soup", nothing]], { follows: true }),
  card("reference", (he) => yes((he.character.jobs || []).some((job) => job.status === "left")), [
    ["truth", so(up("reputation"))], ["perfect", so(meets({ drawn: "her", title: "From your old job", met: "At your old job", owes: "you said she was perfect", ...adult }))], ["silent", nothing]], { yours: true }),
  card("envelope", (he) => { const job = he.jobKey(OFFICE, /office|assistant|clerk|analyst|secretar|account/i); return yes(job && job.pay > 0 && he.since(job.started) >= 30, { job: job?.id }); }, [
    ["same", { else: ["business", 30, "sameWon", so(raise(1200))] }], ["seal", so(up("reputation"))], ["coffee", so(life("warlord"))]]),
  card("robot", (he) => yes(he.building && ["room", "studio", "flat"].includes(he.kind) && he.home && he.about), [["torch", so(up("intellect"))], ["yet", nothing], ["door", nothing]], { yours: true }),
  card("stapler", (he) => yes(he.staffed, { firm: he.staffed?.id }), [
    ["match", { said: true, ...so(wages(150), up("leadership")) }], ["ask", { costs: 80, needs: ["leadership", 40], ...so(up("reputation")) }], ["shake", nothing]], { yours: true }),
  card("drill", (he) => yes(["studio", "flat"].includes(he.kind) && he.about && he.weekday === 6), [
    ["nine", nothing], ["help", so(meets({ drawn: "him", title: "Lives upstairs", met: "Over a drill, on a Sunday", owes: "you hung his shelf", ...adult }))], ["music", so(life("warlord"))]]),
  card("parcel", (he) => yes(he.neighbours && he.about), [["round", so(meets({ drawn: "her", title: "Teaches the piano at number nine", met: "You signed for her metronome", ...adult }))], ["open", nothing], ["mat", nothing]]),
  card("cat", (he) => yes(he.home && he.neighbours && he.about), [["feed", { costs: 12, ...so(owns("A grey cat", "Other", "It has one white foot. It came in through the window.")) }], ["notice", nothing], ["out", nothing]]),
  card("twoYears", (he, _facts, kept) => yes(he.rented && !he.unpaidLately && he.since(kept[`home:${he.home.id}`]) >= 90, { home: he.home?.id }), [
    ["sign", so(home((one, date) => ({ notes: [one.notes, `The rent stays as it is until ${addGameMonths(date, 24)}.`].filter(Boolean).join(" ") })))],
    ["less", { ...so(up("business")), else: ["reputation", 40, "lessWon", so(up("business"), home((one) => ({ upkeep: Math.max(1, one.upkeep - 240) })))] }], ["leave", nothing]], { yours: true }),
  card("first", (he) => yes(he.funds > 500, {}), [
    ["lend", { costs: 100, said: true, ...so(life("paragon"), (world, told) => later(lot(`${told.facts.seed}|first|${told.date}`) < 2 / 3 ? "firstCame" : "firstWent", (date) => { const next = addGameMonths(`${date.slice(0, -2)}01`, 1); return next > addGameDays(date, 6) ? next : addGameMonths(next, 1); })(world, told)) }],
    ["present", { costs: 30, said: true }], ["no", nothing]]),
  card("firstCame", (_he, facts) => facts, [["quick", nothing], ["sandwich", nothing]], { follows: true, comes: gain(100) }),
  card("firstWent", (_he, facts) => facts, [["keep", nothing], ["when", nothing], ["silent", nothing]], { follows: true }),
  card("printerMum", (he) => yes(he.isMother, about(he.parent)), [["now", so(closer())], ["tonight", nothing], ["text", nothing]]),
  card("printerDad", (he) => yes(he.parent && !he.isMother, about(he.parent)), [["now", so(closer())], ["tonight", nothing], ["text", nothing]]),
  card("yearEight", (he) => yes(he.about), [["thanks", nothing], ["roof", so(up("charm", 1))], ["bag", so(life("warlord"))]]),
  card("piano", (he) => yes(he.friend && he.about, about(he.friend)), [["carry", so(up("fitness"), owesHim("you carried the piano"))], ["movers", { costs: 60 }], ["busy", nothing]]),
  card("wallet", (he) => yes(he.city && he.about), [["address", so(up("reputation"), life("paragon"))], ["driver", nothing], ["keep", so(gain(140))]]),
  card("rowC", (he) => yes(he.city && he.about && he.evening), [["in", so(up("charm", 1))], ["sell", so(gain(35))], ["give", so(life("paragon"))]]),
  card("cheese", (he) => yes(he.funds !== null), [["bank", so(up("reputation"))], ["wait", nothing], ["spend", so(gain(600), paysBack(50, 12, "Paying back CHEESE"))]]),
  card("volvo", (he) => yes(he.home), [
    ["write", so(later("volvoEnds", 21))], ["pay", { costs: 30, said: true }], ["look", so(meets({ drawn: "him", title: "Lives at number eleven", met: "You brought him his post", notes: "Drives a blue Volvo.", ...adult }))]]),
  card("volvoEnds", (_he, facts) => facts, [["form", nothing], ["wall", nothing], ["bin", nothing]], { follows: true }),
  card("terry", (he) => yes(he.about && he.evening), [["not", { ...so(fight()), else: ["charm", 40, "notCharm", nothing] }], ["hit", so(fight())], ["some", { costs: 20, said: true, ...so(life("architect")) }]]),
  card("oneStar", (he) => yes(he.running.length), [["answer", so(up("reputation"))], ["ring", so(up("business"))], ["down", nothing]], { yours: true }),
  // (Love: only adults, by the one answer to what somebody is, sceneGate.js; life.js asks it of everybody these are about, and of him.)
  card("jumper", (he) => yes(he.threeDates, about(he.threeDates)), [["drawer", so(closer())], ["milk", nothing], ["back", nothing]], { yours: true, love: true }),
  card("chapter", (he) => yes(he.single && he.about), [
    ["die", so(meets({ title: "Reads four chapters ahead of you", met: "In a full café, over the same book", ages: [21, 34] }))], ["wait", so(meets({ title: "Reads four chapters ahead of you", met: "In a full café, over the same book", ages: [21, 34], stage: "talking" }))], ["read", nothing]], { love: true }),
  card("busy", (he) => yes(he.neglected && he.about, about(he.neglected)), [["stay", so(eveningWith((name) => `An evening in with ${name}`))], ["off", { costs: 18 }], ["have", nothing]], { yours: true, love: true }),
  card("rye", (he) => yes(he.ex && he.about, about(he.ex)), [["hello", so(up("charm", 1))], ["bread", nothing], ["leave", nothing]], { love: true }),
  card("radios", (he) => yes(he.workbench && he.about && he.weekday === 5), [
    ["buy", { costs: 25, ...so(RADIOS), else: ["intellect", 50, "buyKnown", so(gain(90))] }], ["offer", { costs: 15, ...so(up("business"), RADIOS), else: ["intellect", 50, "offerKnown", so(up("business"), gain(90))] }], ["walk", nothing]]),
  card("pauline", (he) => yes(he.jobs.length), [["five", { costs: 5, said: true }], ["twenty", { costs: 20, said: true, ...so(up("reputation")) }], ["sign", nothing]]),
  card("profit", (he) => yes(he.profits, { firm: he.profits?.id }), [["back", so(up("business"))], ["chips", { costs: 60, ...so(up("leadership")) }], ["frame", { costs: 8 }]], { yours: true, once: true }),
  card("polling", (he) => yes(he.about && he.votes().includes(he.date)), [["vote", so(life("paragon"))], ["count", so(up("politicalInfluence"))], ["home", nothing]], { day: true }),
  card("birdcage", (he) => yes(he.war && he.about), [
    ["help", { costs: 20, ...so(up("reputation"), life("paragon")) }], ["box", { costs: 50, said: true, ...so(life("paragon")) }], ["bird", so(meets({ drawn: "him", ages: [30, 50], title: "Came out of the war with his family", met: "At the community centre", notes: "Has a bird called President." }))]]),
  card("photo", (he) => yes(he.inNews && he.about), [["bad", so(up("charm", 1))], ["sign", so(up("publicProfile"))], ["window", nothing]], { yours: true }),
  card("virus", (he) => yes(he.jax && he.about), [["jax", so(life("paragon"))], ["talk", nothing], ["hang", nothing]]),
  // --- Rise to Power ----------------------------------------------------------------------------------------------------------------------------------------
  card("yearToday", (he) => yes(he.rise && he.date === "2016-02-19" && he.about), [["go", { costs: 38 }], ["work", nothing], ["candle", nothing]], { once: true, day: true, keeps: 45 }),
  card("chemist", (he) => yes(he.rise && he.julian && he.london && he.about && he.met(GRAHAM) !== true && !he.gone(GRAHAM)), [
    ["ask", so(later("brother", 4))], ["look", so(life("architect"), learns(JULIAN, "His brother Graham has a chemist's shop in Croydon."))],
    ["bill", { costs: 24, ...so(life("paragon"), meetsGraham("You paid an old man's bill in his shop")) }]]),
  card("brother", (he, facts) => yes(he.julian && he.about && !he.gone(GRAHAM), facts), [
    ["fear", so(life("architect"), learns(JULIAN, "Afraid of being asked the same thing twice, says his brother Graham."))], ["last", so(meetsGraham("Over two teas in the back of his shop"))], ["tea", nothing]], { follows: true }),
  card("rowing", (he) => yes(he.rise && he.london && he.about && he.sessions >= 6 && he.met(HARRIET) === false, { name: first(HARRIET) }), [
    ["race", { ...so(meetsHarriet), else: ["fitness", 60.01, "raceWon", so(meetsHarriet)] }], ["show", so(meetsHarriet, nextCountsDouble())], ["nod", nothing]], { yours: true }),
  card("genius", (he) => yes(he.rise && he.he("publicProfile") > 15 && !he.inNews), [["robots", so(gain(300), up("publicProfile"))], ["mum", so(gain(300), up("publicProfile", 4))], ["no", nothing]]),
  card("dark", (he) => yes(he.rise && he.power("Lightning") && he.about && he.neighbours), [["lips", so(life("architect"))], ["back", so(does("powerTraining"))], ["curtain", nothing]]),
  card("watch", (he) => yes(he.rise && he.date === "2016-10-02" && he.has("Dad's watch")), [["wind", nothing], ["man", nothing], ["leave", nothing]], { once: true, day: true, keeps: 45 }),
  card("fridge", (he) => yes(he.rise && he.walks && he.about), [["turn", so(up("intellect"))], ["film", so(up("publicProfile"))], ["move", nothing]], { yours: true, once: true }),
  card("onTime", (he) => yes(he.rise && he.shown), [["speak", so(up("leadership"))], ["write", so(up("connections"))], ["drawings", so(up("intellect"))]], { yours: true, once: true }),
  card("jar", (he) => yes(he.rise && he.power("Kinetic Engine") && he.about && he.neighbours && /hackney/i.test(`${he.home.name} ${he.home.location}`)), [["others", so(does("powerTraining"))], ["down", nothing], ["calendar", nothing]], { yours: true }),
  card("shareholder", (he) => yes(he.rise && he.julian && he.shares && he.home), [
    ["come", so(life("architect"), later("meeting", nextMay))], ["numbers", so(up("business"))], ["bin", so(life("warlord"))]], { yours: true }),
  card("meeting", (he, facts) => yes(he.julian && he.shares && he.about, facts), [
    ["ask", so(up("publicProfile"))], ["listen", so(life("architect"), learns(JULIAN, `Two directors of ${FIRM} complain about him.`))], ["eat", nothing]], { follows: true }),
  card("outside", (he) => yes(he.rise && he.he("publicProfile") > 10 && he.about), [
    ["truth", so(life("paragon"))], ["name", so(meets({ drawn: "her", ages: [34, 52], title: "Her son has what your mum had", met: "She stopped you outside a shop", notes: "The ring can make what her son needs." }))], ["go", nothing]]),
  card("breakfast", (he) => yes(he.rise && he.julian && he.about && he.neighbours && he.weekday < 5), [
    ["end", so(life("architect"), learns(JULIAN, "Has a bad knee, a driver called Stephen and a table he always books."))], ["ring", nothing], ["off", nothing]]),
  card("barber", (he) => yes(he.rise && he.borough && he.london && he.about), [["pay", so(life("paragon"))], ["thanks", so(life("warlord"))], ["who", so(up("underworld"))]], { yours: true }),
  card("colander", (he) => yes(he.rise && he.mask && he.about, { mask: he.mask?.id }), [["good", nothing], ["elbows", so(up("charm", 1))], ["saw", so(maskKnown())]], { yours: true }),
  card("rupert", (he) => yes(he.rise && he.london && he.about && he.evening && he.weekend && he.he("connections") > 30), [
    ["be", so(up("connections"), life("architect"))], ["not", so(meets({ drawn: "her", title: "Had the list at the wrong party", met: "At a party neither of you belonged to", ...adult }))],
    ["coat", so(life("warlord"), owns("Rupert's coat", "Wardrobe", "Better than yours."))]]),
]);
// With the AI on, people of his are its to speak for, and the story it has told may have gone another way. So then none come about his mother or father, his
// friends, whom he loves or loved, Sir Julian and his own, Harriet and JAX; nor the one where money lent comes back with a card, which one skip could pass by.
export const WITHOUT_AI = new Set(["first", "printerMum", "printerDad", "piano", "jumper", "chapter", "busy", "rye", "virus", "yearToday", "chemist", "brother", "rowing", "genius", "watch", "shareholder", "meeting", "outside", "breakfast"]);
export const comesWith = (key, ai) => !ai || !WITHOUT_AI.has(key);
export const cardOf = (key) => CARDS.find((one) => one.key === key) || null;
function meetsGraham(met) { return knows(GRAHAM, { group: "people", title: "Has a chemist's shop in Croydon", role: "Sir Julian Marchbank's brother", where: "Croydon, London", born: "1963-09-25", met, standing: "warm" }); }
function meetsHarriet(world, told) { return knows(HARRIET, { met: "On the next rowing machine", standing: "warm" })(world, told); }
