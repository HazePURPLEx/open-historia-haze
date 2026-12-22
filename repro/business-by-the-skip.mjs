// B-49: node repro/business-by-the-skip.mjs <checkout with node_modules>. A new business run by its manager, no company policy over it, 360 days, cut
// into different skips, through the same calls a skip makes (gameplay.js: companyWindows, settleCompanyPolicies, settleVentures). No AI is called.
import path from "node:path"; import { pathToFileURL } from "node:url";
const at = (file) => import(pathToFileURL(path.resolve(process.argv[2] || ".", "src/runtime", file)));
const V = await at("ventures.js"), { companyWindows, settleCompanyPolicies } = await at("companyDesk.js");
const plus = (date, n) => { const d = new Date(`${date}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const CUTS = { "1 skip of 360 days": [360], "2 of 180": [180, 180], "12 of 30": Array(12).fill(30), "51 of 7, and 3": [...Array(51).fill(7), 3], "360 of 1": Array(360).fill(1) };
for (const kind of ["cafe", "store", "security", "restaurant"]) {
  console.log(kind);
  for (const [name, cut] of Object.entries(CUTS)) {
    let date = "2016-01-01"; let world = { character: { name: "Test" }, ventures: V.normalizeVentures({ settings: { manager: "JAX" }, ventures: [{ id: "v", name: "Test", kind, stage: "launched", audience: 0, quality: 80, auto: true, marketing: "heavy", started: date, ...V.usualOf(kind) }] }) };
    for (const days of cut) {
      const stop = plus(date, days);
      for (const [from, to] of companyWindows(world, "United Kingdom", date, stop)) { const unmanaged = world.ventures; const managed = settleCompanyPolicies(world, "United Kingdom", from, to); world = { ...managed.world, ventures: V.settleVentures(managed.world.ventures, from, to, { funds: () => 1e12, unmanaged, controls: managed.controls }).ventures }; }
      date = stop;
    }
    const one = V.normalizeVentures(world.ventures).ventures[0]; console.log(`  ${name}: ${one.staff} staff, ${one.audience} customers`);
  }
}
