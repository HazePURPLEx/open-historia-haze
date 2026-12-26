// A country's figures as its file in src/runtime/regions/ has them, from real-sources.json: { people, out of work, product a head in its own money }.
// The product goes into pounds so that all of its regions come to what the World Bank has for the country (countryFacts.js).
//   node scripts/regions/real-rows.mjs Italy
import fs from "node:fs";
import { COUNTRY_FACTS } from "../../src/runtime/regions/countryFacts.js";

const country = process.argv[2], { regions, outTo } = JSON.parse(fs.readFileSync(new URL("real-sources.json", import.meta.url), "utf8"))[country], rows = Object.entries(regions);
const people = rows.reduce((sum, [, [n]]) => sum + n, 0), mean = (at) => rows.reduce((sum, [, row]) => sum + row[at] * row[0], 0) / people, scale = (COUNTRY_FACTS[country].made * 0.7406) / mean(2);
console.log(`// ${people} people; out of work ${mean(1).toFixed(2)} (the country's own ${COUNTRY_FACTS[country].out}); ${mean(2).toFixed(0)} a head, times ${scale.toFixed(4)}`);
// (`outTo`: a country that counts by region only those registered as out of work: brought to what the labour force survey has for all of it.)
const looking = outTo ? COUNTRY_FACTS[country].out / mean(1) : 1;
for (const [name, [n, out, made]] of rows.sort((a, b) => b[1][0] - a[1][0])) console.log(`    ${/^[A-Z][a-z]+$/.test(name) ? name : JSON.stringify(name)}: { people: ${Number((n / 1e6).toFixed(n < 1e5 ? 4 : 2))}e6, out: ${Number((out * looking).toFixed(1))}, made: ${Math.round(made * scale)}, towns: "" },`);
