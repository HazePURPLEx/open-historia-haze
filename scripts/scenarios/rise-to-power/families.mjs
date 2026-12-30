// The families of the people the scenario begins with, for the family tree (src/runtime/family/relatives.js): [relation, name, born, work or school, more].
// Everybody has parents and a brother or a sister, but for JAX, who has none, and the three Mirrors, who have only whom they are with. True to what the
// scenario already says of them: Imogen's father is an MP and a Treasury minister, Saskia's runs the family bank, Clemency's mother edits a Sunday paper,
// Harriet's father is a High Court judge and the family Cornish, Katya is from St Petersburg, Ingrid from Gothenburg, Livia born in London to Italians.
// Everyone here is made up. `until`: the day a school or a university ends, so that nobody is a student for good.
const FAMILIES = {
  "Imogen Thursfield": { rows: [
    ["mother", "Cecily Thursfield", "1961-02-14", "Runs the family's house in Shropshire"], ["father", "Sir Rupert Thursfield", "1957-10-03", "MP and junior Treasury minister"],
    ["brother", "Barnaby Thursfield", "1992-08-30", "Army officer"], ["sister", "Flora Thursfield", "1989-04-18", "Vet in Ludlow"],
  ] },
  "Saskia Lowther-Hale": { partner: "Hugo Carrington, on-off boyfriend", rows: [
    ["mother", "Annelise Lowther-Hale", "1962-11-09", "Collects modern art"], ["father", "Piers Lowther-Hale", "1955-06-18", "Runs the family's private bank, Lowther Hale"],
    ["brother", "Rafe Lowther-Hale", "1990-01-27", "Works at the family bank"], ["boyfriend", "Hugo Carrington", "1991-07-12", ""],
  ] },
  "Clemency Ashworth": { rows: [
    ["mother", "Philippa Ashworth", "1964-04-08", "Edits a national Sunday paper"], ["father", "Duncan Ashworth", "1960-12-01", "Teaches history at a London school"],
    ["brother", "Toby Ashworth", "1993-10-21", "Sound engineer"],
  ] },
  "Harriet Penrose": { rows: [
    ["mother", "Morwenna Penrose", "1960-07-16", "Keeps the family's garden in Cornwall"], ["father", "Sir Jocelyn Penrose", "1956-03-29", "High Court judge"],
    ["brother", "Jago Penrose", "1991-05-05", "Boatbuilder in Falmouth"], ["sister", "Tamsin Penrose", "1993-09-12", "Works for a coastal charity in Truro"],
  ] },
  "Sir Julian Marchbank": { rows: [
    ["mother", "Maureen Marchbank", "1934-05-02", "Retired schoolteacher"], ["father", "Kenneth Marchbank", "1930-08-19", "", { died: "2009-01-30" }],
    ["brother", "Graham Marchbank", "1963-09-25", "Runs a chemist's shop in Croydon"],
    ["daughter", "Beatrix Marchbank", "2013-08-24", "At nursery", { until: "2017-09-04", with: "Delphine Marchbank", to: "father" }], ["son", "Rufus Marchbank", "2014-11-09", "At home with his nanny", { until: "2017-09-04", with: "Delphine Marchbank", to: "father" }],
  ] },
  "Delphine Marchbank": { rows: [
    ["mother", "Judith Vasseur", "1962-06-30", "Runs a ballet school in Bath"], ["father", "Laurent Vasseur", "1958-01-22", "Plays the cello in an orchestra"],
    ["sister", "Camille Vasseur", "1992-12-11", "Physiotherapist in Bristol"],
    ["daughter", "Beatrix Marchbank", "2013-08-24", "At nursery", { until: "2017-09-04", with: "Sir Julian Marchbank", to: "mother" }], ["son", "Rufus Marchbank", "2014-11-09", "At home with his nanny", { until: "2017-09-04", with: "Sir Julian Marchbank", to: "mother" }],
  ] },
  "Seraphina Gaskell": { partner: "Astrid Kane, her girlfriend, an air ambulance pilot", notes: " Bisexual.", rows: [["girlfriend", "Astrid Kane", "1986-06-03", "Air ambulance pilot"]] },
  "Valeria Thorne": { partner: "Adrian Sloane, her boyfriend, a heart surgeon in London", rows: [["boyfriend", "Adrian Sloane", "1979-07-07", "Heart surgeon in London"]] },
  "Sophie Sterling": { rows: [
    ["husband", "Edmund Harcastle", "1953-04-02", "Shipping and commodities"],
    ["stepdaughter", "Rosalind Harcastle", "1997-06-14", "Studies history at Columbia University", { until: "2019-06-01", with: "Edmund Harcastle", to: "stepmother" }],
  ] },
  "Katya Voronova": { rows: [
    ["mother", "Irina Voronova", "1959-08-12", "Teaches the piano in St Petersburg"], ["father", "Andrei Voronov", "1955-02-23", "Retired naval engineer in St Petersburg"],
    ["sister", "Anya Voronova", "1991-03-17", "Translator in St Petersburg"],
  ] },
  "Ingrid Lindqvist": { rows: [
    ["mother", "Birgitta Lindqvist", "1955-12-13", "Teaches maths in Gothenburg"], ["father", "Lars Lindqvist", "1952-09-30", "Retired shipyard engineer in Gothenburg"],
    ["sister", "Elsa Lindqvist", "1988-01-19", "Vet near Gothenburg"], ["brother", "Nils Lindqvist", "1981-06-02", "Ferry captain"],
  ] },
  "Livia Marchetti": { rows: [
    ["mother", "Giuliana Marchetti", "1953-03-21", "Retired dressmaker in Milan"], ["father", "Carlo Marchetti", "1949-10-05", "", { died: "2011-06-14" }],
    ["sister", "Chiara Marchetti", "1985-05-28", "Restores paintings in Milan"],
  ] },
};
const idOf = (name) => `kin-${name.toLowerCase().replace(/[^a-z]+/g, "-")}`;

// Puts each family on its card. Throws where a card isn't there, or somebody human has no family.
export const withFamilies = (people) => {
  for (const [name, { partner, notes, rows }] of Object.entries(FAMILIES)) {
    const card = people.find((one) => one.name === name); if (!card) throw new Error(`Nobody is called ${name}.`);
    if (partner) { if (card.partner) throw new Error(`${name} is with somebody already.`); card.partner = partner; }
    if (notes) card.notes += notes;
    card.relatives = rows.map(([is, who, born, does, more = {}]) => ({ id: idOf(who), name: who, is, born, ...(does ? { does } : {}), ...more }));
  }
  const without = people.filter((one) => one.human !== false && !one.relatives); if (without.length) throw new Error(`No family: ${without.map((one) => one.name).join(", ")}`);
};
