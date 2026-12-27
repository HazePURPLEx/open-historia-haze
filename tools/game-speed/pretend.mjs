// What the pretend AI answers a skip with: a full month, the same one each time for the same date.
const COUNTRIES = ["United Kingdom", "France", "Germany", "Spain", "Italy", "Poland", "Ukraine", "Russia", "Turkey", "Iran", "India", "China", "Japan", "Brazil", "Mexico", "Canada", "United States", "Egypt", "Nigeria", "Kenya", "South Africa", "Australia", "Indonesia", "Pakistan"];
const FIRST = ["Amelia", "Oliver", "Isla", "George", "Ava", "Noah", "Emily", "Arthur", "Sofia", "Leo", "Freya", "Oscar", "Maya", "Theo", "Priya", "Omar", "Yuki", "Mateo", "Zara", "Ivan", "Greta", "Hugo", "Nadia", "Felix"];
const LAST = ["Ashdown", "Barrow", "Coates", "Drummond", "Ellery", "Farrow", "Garrick", "Holloway", "Ibbotson", "Jardine", "Kestrel", "Lockhart", "Merrow", "Norcott", "Oakes", "Pemberton", "Quill", "Rainsford", "Stroud", "Tarrant", "Underhill", "Vickers", "Wetherby", "Yardley"];
const WORDS = "the council agreed a plan to rebuild the harbour after months of talks while traders waited for news of prices and the minister promised jobs for the northern towns although critics said the money would run out before the winter and unions asked for a vote on the terms".split(" ");
let seed = 7;
const chance = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
const pick = (list) => list[Math.floor(chance() * list.length)];
const text = (length) => { const all = Array.from({ length }, () => pick(WORDS)).join(" "); return `${all[0].toUpperCase()}${all.slice(1)}.`; };
const before = (date, days) => { const at = new Date(`${date}T00:00:00Z`); at.setUTCDate(at.getUTCDate() - days); return at.toISOString().slice(0, 10); };

const month = (target) => {
  const events = Array.from({ length: 8 }, (_, at) => {
    const country = pick(COUNTRIES), life = ["life", "country", "world"][at % 3];
    return {
      date: before(target, Math.floor(chance() * 6)), title: `${country}: ${text(9)}`, description: `${text(70)} ${text(50)}`, digest: text(14),
      importance: at < 2 ? "major" : "minor", kind: life === "world" ? "world" : "player", tags: [pick(["Diplomacy", "Economy", "Politics", "Culture"])],
      places: [`country: ${country}`], impacts: { actionIds: [], politicalActorOps: [] }, concerns: [country], politicalClaims: "", life, knownBy: [],
      scriptedBeat: "", ...(life === "life" ? { because: "chance", public: false } : {}),
    };
  });
  const lines = Array.from({ length: 2 }, () => {
    const name = `${pick(FIRST)} ${pick(LAST)}`;
    return [`circle add | name: ${name} | group: people | role: ${pick(["neighbour", "engineer", "teacher", "shop owner", "lawyer"])} | where: ${pick(["Hackney", "Camden", "Leeds", "Paris"])} | age: ${25 + Math.floor(chance() * 40)}`,
      `text | from: ${name} | role: someone he met | says: ${text(18)}`];
  }).flat();
  return { events, stopDate: target, summary: text(40), clearActions: true, diplomaticOutreach: [], storylineUpdates: "", characterUpdates: lines, scienceUpdates: [], lawUpdates: [] };
};
const posts = (target) => ({
  posts: Array.from({ length: 10 }, () => ({ author: `${pick(FIRST)} ${pick(LAST)}`, role: "Citizen", country: pick(COUNTRIES), date: target, text: text(22), reach: pick(["leader", "official", "famous", "ordinary"]) })),
  reactions: [], follows: [], trends: [],
});
const empty = (schema) => {
  if (!schema) return null;
  if (schema.const !== undefined) return schema.const;
  if (schema.enum) return schema.enum[0];
  const either = schema.anyOf || schema.oneOf;
  if (either) return empty(either[0]);
  const type = Array.isArray(schema.type) ? schema.type[0] : schema.type;
  if (type === "object") return Object.fromEntries((schema.required || []).map((key) => [key, empty(schema.properties?.[key])]));
  return { array: [], boolean: false, number: schema.minimum ?? 0, integer: schema.minimum ?? 0, null: null }[type] ?? "Quiet";
};

export const answer = (task, target, schema) => {
  seed = [...`${task}${target}`].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) & 0x7fffffff, 7);
  if (task === "jumpForward") return month(target);
  const given = empty(schema);
  return given && Array.isArray(given.posts) ? posts(target) : given;
};
