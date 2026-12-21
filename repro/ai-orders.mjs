// B-5: a business that sells orders, run by an AI. node repro/ai-orders.mjs <game checkout>
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const load = (file) => import(pathToFileURL(resolve(process.argv[2] || ".", "src/runtime", file)));
const { settleVentures } = await load("ventures.js");
const { aiRoutines } = await load("ais.js");
const ai = { ais: [{ id: "ai-1", name: "Core", tier: "core", count: 1, job: { kind: "venture", venture: "Kit" } }] };
const month = (label, character) => {
  const record = { ventures: [{ id: "b", name: "Kit", kind: "business", stage: "growing", audience: 500, quality: 80, orders: 2, price: 50, staff: 10, wage: 20000, crowd: true }] };
  const { last, staff } = settleVentures(record, "2016-02-01", "2016-03-02", { routines: aiRoutines(character, ["Kit"]) }).ventures.ventures[0];
  console.log(`${label}: ${last.orders} orders served, ${last.lost} lost, revenue ${last.revenue}, staff ${staff}`);
};
month("Ten staff, no AI", {});
month("A Core runs it  ", ai);
