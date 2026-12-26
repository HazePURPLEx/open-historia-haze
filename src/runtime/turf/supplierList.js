/*! Open Historia — where his drugs come from: six people in six countries, and every figure of it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "suppliers several" (HazePURPLEx, 2026-12-26; docs/integration/suppliers/plan.md, his yes 17:11). Every drug has two of them. All the
// figures are here and nowhere else: they are first guesses, his to change. The people are made up: none is a real person. Data only.
// (The plan gave Morocco and India Viagra as well. The game has none, runtime/taking.js, so they sell the one drug each.)
//
// Out of what his dealers take of a drug, his part: with nobody (as it always was), with a deal, with a better one, and once the business is his.
export const SHARES = Object.freeze({ none: 0.5, deal: 0.6, better: 0.7, his: 0.8 });

// `lng`, `lat`: where the town is, as the map's own list doesn't have them all.
// `men`: how many stand with them, for a fight (ground.js: twice theirs divided by his, in days). `price`: what buying them out costs.
// `who`: a man or a woman, for how they are drawn. Their face is the one their name, age and country give anybody (SceneMaker/js/people/anybody.js);
// the pictures in public/suppliers are of that (tools/scene-maker-cast/suppliers.mjs), so change a name or an age and draw them again.
export const SUPPLIERS = Object.freeze([
  { id: "colombia", name: "Ximena Arbeláez", who: "her", age: 44, town: "Cartagena", lng: -75.479, lat: 10.391, country: "Colombia", drugs: ["cocaine", "mushrooms"], men: 60, price: 1200000, manner: "Warm until she is lied to. Answers a question with a question." },
  { id: "mexico", name: "Ignacio Belmar", who: "him", age: 56, town: "Veracruz", lng: -96.134, lat: 19.174, country: "Mexico", drugs: ["cocaine", "ketamine"], men: 50, price: 1000000, manner: "Old manners and a long memory. Never raises his voice." },
  { id: "netherlands", name: "Lotte Hazelhof", who: "her", age: 33, town: "Rotterdam", lng: 4.478, lat: 51.924, country: "Netherlands", drugs: ["ecstasy", "lsd", "mushrooms"], men: 20, price: 600000, manner: "Quick, dry and always on time. Runs it like any other firm." },
  { id: "albania", name: "Ilir Dragusha", who: "him", age: 39, town: "Durrës", lng: 19.456, lat: 41.324, country: "Albania", drugs: ["weed", "ecstasy", "lsd"], men: 30, price: 500000, manner: "Says little, and does what he said he would." },
  { id: "morocco", name: "Samira Benyaz", who: "her", age: 48, town: "Tangier", lng: -5.834, lat: 35.76, country: "Morocco", drugs: ["weed"], men: 25, price: 350000, manner: "Laughs easily, bargains hard, and feeds everybody first." },
  { id: "india", name: "Arjun Pillathil", who: "him", age: 51, town: "Mumbai", lng: 72.878, lat: 19.076, country: "India", drugs: ["ketamine"], men: 20, price: 300000, manner: "Precise and polite. Writes nothing down and forgets nothing." },
].map((one) => Object.freeze({ ...one, drugs: Object.freeze(one.drugs) })));

const fold = (value) => String(value ?? "").normalize("NFC").trim().toLowerCase().replace(/\s+/g, " ");
export const supplierById = (id) => SUPPLIERS.find((one) => one.id === id) || null;
export const supplierNamed = (name) => (fold(name) ? SUPPLIERS.find((one) => fold(one.name) === fold(name)) || null : null);
