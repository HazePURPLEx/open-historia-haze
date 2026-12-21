// Reproduces B-6 to B-9 of BUGS.md. No AI calls, no save touched.
//   node repro/deals-shares-press.mjs <path to a checkout of the game>
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const load = (file) => import(pathToFileURL(resolve(process.argv[2] || ".", "src/runtime", file)));
const D = await load("deals.js");
const G = await load("gameDates.js");
const I = await load("investors.js");
const K = await load("corporation.js");
const P = await load("press.js");
const T = await load("phoneChats.js");
const N = await load("phoneTexts.js");
const fortune = (world) => Math.round(world.countryStats.P.customStats.fortune * 100) / 100;
const him = (money, character = {}, rest = {}) => ({ countryStats: { P: { customStats: { fortune: money } } }, character: { settings: { fortuneStat: "fortune" }, ...character }, ventures: { ventures: [] }, deals: {}, ...rest });

console.log("B-6  a deal signed on 1 January, paid over 12 weekly skips");
for (const said of ["amount: 1000 | every: week", "amount: 1000 | every: 2 weeks", "amount: 3000 | every: quarter", "amount: 3000 | every: 3 months", "amount: 3000 | every: six months"]) {
  let world = D.fileDealReply(him(0), `[DEAL] add | with: Bupa | about: licence\n[DEAL] offer | with: Bupa | from: them | ${said}\n[DEAL] update | with: Bupa | status: accepted`, { date: "2016-01-01", player: "P" }).world;
  let day = "2016-01-01";
  for (let week = 0; week < 12; week += 1) { const to = G.addGameDays(day, 7); world = D.withDealsPaid(world, "P", day, to, {}).world; day = to; }
  console.log(`     ${said.padEnd(34)} paid ${fortune(world)}`);
}

console.log("B-7  Arc: he holds 80%, Sophie was given 20%; he floats 20%, then buys all he can");
const holders = (world) => K.shareholdersOf(world, "Arc Ltd", "Him").map((row) => `${row.who} ${row.percent}%`).join(", ");
let arc = him(50000000, { businesses: [{ id: "a", name: "Arc Ltd", kind: "company", stake: 80, value: 10000000, account: true, bank: 0, status: "running" }] }, { deals: { gifts: [{ company: "Arc Ltd", who: "Sophie", percent: 20 }] } });
arc = I.floatCompany(arc, "Arc Ltd", 20, { date: "2016-01-02", player: "P" });
console.log(`     floated: ${holders(arc)} (the company was paid for 20%)`);
arc = I.tradeShares(arc, "Arc Ltd", 100, { date: "2016-01-03", player: "P" });
console.log(`     bought:  ${holders(arc)}`);

console.log("B-8  his press officer said yes to the Daily Mail; he turns it down in chat");
let press = P.withPressOfficer(him(100000, {}, { person: { name: "T", stats: [], values: {} }, deals: { press: [{ id: "x", kind: "interview", outlet: "Daily Mail", size: "national", status: "asked", made: "2016-01-01" }] } }), { name: "Priya", salary: 40000 }, { date: "2016-01-01", player: "P" });
const answered = P.applyPressOps(press, P.readPressLines("[PRESS] decline | outlet: Daily Mail"), { date: "2016-01-02", player: "P" });
console.log(`     after [PRESS] decline: ${P.normalizePress(answered.world.deals.press).map((one) => one.status).join() || "gone"}`);

console.log("B-9  a chat with a friend whose card says only Georgia");
const chat = (id, side) => ({ id, title: side, countries: [side], messages: [{ role: "leader", speaker: side, text: "hello", date: "2016-01-05" }] });
const before = T.withChatsOnPhone({ phone: { chats: {} }, person: { name: "T" }, character: {}, circle: { people: [{ name: "Georgia", group: "people", stage: "friend" }] } }, [chat("c0", "France")], { mine: ["Him"], round: 1 }).world;
const after = T.withChatsOnPhone(before, [chat("c0", "France"), chat("c1", "Georgia")], { mine: ["Him"], round: 2 }).world;
console.log(`     her thread: ${N.normalizePhone(after.phone).threads.filter((one) => one.author.startsWith("Georgia")).map((one) => `${one.author}, country: ${one.country || "none"}`).join()}`);
