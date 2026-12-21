// node more-shown.mjs <after.json>: the rest of what a skip left in the records (children, cults, ventures, powers, …).
import fs from "node:fs"; const w = JSON.parse(fs.readFileSync(process.argv[2], "utf8")).world;
const names = (rows) => (rows || []).map((row) => row.name).join(", ") || "none";
console.log("children:", names(w.household?.children), "| cults:", names(w.household?.cults), "| ventures:", (w.ventures?.ventures || []).map((v) => `${v.name} ${v.stage} ${v.audience}`).join(", "));
console.log("powers:", names(w.character.powers), "| identities:", names(w.character.identities), "| rivals:", names(w.character.rivals), "| builds:", (w.character.builds || []).map((b) => `${b.name} ${b.status}`).join(", ") || "none");
console.log("press officer:", w.deals?.pressOfficer?.name || "none", "| press:", (w.deals?.press || []).map((p) => `${p.outlet} ${p.status}`).join(", ") || "none", "| discoveries:", names(w.science?.discoveries?.slice(-3)), "| regular money:", names(w.character.regular));
