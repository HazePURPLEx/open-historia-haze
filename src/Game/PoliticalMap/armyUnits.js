/*! Open Historia — what an army on the map is made of © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The counters of a war (counters.js): "do you think counters might be better?" (HazePURPLEx, 2026-12-23 14:06). A country's army is one
// number, how good it is and how worn (warForces.js), so what it is shown as is only that number laid out as an army of its quality
// would be. The parts always come to the whole, and nothing here changes how a war goes. Whoever has units of his own there has them on
// its row (regions/film.js), each as it is. Pure.
//
//   unitsOf(armies, attacks)   [{ id, side, who, icon, name, count, condition, does, back, his }]
//     armies    a day's, of warFilm: [{ who, side, lead, thousands, quality, condition, own?, units? }]. A row with `units` is those
//               alone; one that is his `own` with none is all of one kind, for he has no tanks or aircraft but what he has made
//     attacks   [whether each side has ground it is taking]
//   folded(units, most)        the same soldiers on fewer counters, where there is no room for all
const list = (value) => (Array.isArray(value) ? value : []);

// The part of an ordinary army each is, by how good it is: a poor one is men with rifles. EVERY SIZE IS A FIRST GUESS.
const mixOf = (quality) => (quality < 30 ? [["infantry", 0.94], ["artillery", 0.06]] : quality < 42 ? [["infantry", 0.82], ["armour", 0.08], ["artillery", 0.1]]
  : quality < 60 ? [["infantry", 0.7], ["armour", 0.14], ["artillery", 0.12], ["air", 0.04]] : [["infantry", 0.62], ["armour", 0.18], ["artillery", 0.13], ["air", 0.07]]);
// i18n-ignore: said on a picture.
export const NAMES = Object.freeze({ infantry: "Infantry", armour: "Tanks", artillery: "Artillery", air: "Aircraft" });
const BEHIND = new Set(["artillery", "air"]);
// How many soldiers one counter of infantry is, the same for both sides, so that the bigger army looks it.
const EACH = [100, 250, 500, 1000, 2500, 5000, 10000, 25000, 50000, 100000, 250000, 500000], MOST = 5;
const FRIENDS = 3, LEAST = 1;
const WORN = 35;
const doing = (icon, condition, attacks) => (condition < WORN ? "worn out" : icon === "artillery" ? "firing" : icon === "air" ? "flying" : attacks ? "attacking" : "holding");
const shared = (count, n) => Array.from({ length: n }, (_, at) => Math.floor(count / n) + (at < count % n ? 1 : 0));

export const unitsOf = (armies, attacks = [true, false]) => {
  const rows = list(armies).map((army) => ({ ...army, count: Math.round((army.thousands || 0) * 1000) })), leads = rows.filter((army) => army.lead && !army.units);
  const each = EACH.find((size) => Math.max(0, ...leads.map((army) => (army.count * (army.own ? 1 : mixOf(army.quality)[0][1])) / size)) <= MOST) || EACH.at(-1);
  return [0, 1].flatMap((side) => {
    const mine = rows.filter((army) => army.side === side), about = (army, icon) => ({ side, who: army.who, icon, condition: army.condition ?? 100, does: doing(icon, army.condition ?? 100, attacks[side]), back: BEHIND.has(icon), his: false });
    const his = mine.flatMap((army) => list(army.units).map((unit) => ({ ...about(army, unit.badge || "infantry"), id: `${side}:${army.who}:${unit.id}`, name: unit.name, count: unit.count, condition: unit.condition ?? army.condition ?? 100, does: unit.does || doing("", unit.condition ?? 100, attacks[side]), back: unit.back === true, his: true, ...(unit.formation ? { formation: unit.formation, spot: unit.spot === "reserve" && unit.does !== "in reserve" ? "front" : unit.spot || "front" } : {}) })));
    const own = mine.filter((army) => army.lead && !army.units).flatMap((army) => {
      const mix = army.own ? [["infantry", 1]] : mixOf(army.quality), parts = mix.map(([icon, share]) => [icon, Math.round(army.count * share)]);
      parts[0][1] += army.count - parts.reduce((sum, [, count]) => sum + count, 0);
      return parts.flatMap(([icon, count]) => (count < LEAST ? [] : shared(count, icon === "infantry" ? Math.max(1, Math.round(count / each)) : icon === "armour" && count > each * 1.5 ? 2 : 1).map((some, at) => ({ ...about(army, icon), id: `${side}:${army.who}:${icon}:${at}`, name: army.own ? army.who : NAMES[icon], his: army.own === true, count: some }))));
    });
    // Whoever came to help, each by its own name; past the biggest few, together.
    const came = mine.filter((army) => !army.lead && !army.units && army.count >= LEAST).sort((a, b) => b.count - a.count), shown = came.slice(0, FRIENDS), rest = came.slice(FRIENDS);
    const friends = [...shown.map((army) => ({ ...about(army, "infantry"), id: `${side}:${army.who}`, name: army.who, count: army.count, came: 1 })), ...(rest.length ? [{ ...about(rest[0], "infantry"), id: `${side}:rest`, came: rest.length, name: rest.length > 1 ? `${rest.length} more friends` : rest[0].who, count: rest.reduce((sum, army) => sum + army.count, 0), condition: Math.round(rest.reduce((sum, army) => sum + (army.condition ?? 100), 0) / rest.length) }] : [])];
    // (Tanks between the infantry, not all at one end.)
    const front = own.filter((one) => !one.back), tanks = front.filter((one) => one.icon === "armour"), foot = front.filter((one) => one.icon !== "armour"), mixed = [];
    foot.forEach((one, at) => { mixed.push(one); if (tanks.length && at % Math.max(1, Math.floor(foot.length / tanks.length)) === 0) mixed.push(tanks.shift()); });
    return [...his, ...mixed, ...tanks, ...friends, ...own.filter((one) => one.back)];
  });
};

// Two in one, the smallest first: two of a kind, two who came to help, two of one army, then any two. His are never joined to anybody's,
// nor two of his with different names.
export const folded = (units, most) => {
  let left = [...units];
  while (left.length > Math.max(1, most)) {
    const all = [...left].sort((a, b) => a.count - b.count), free = all.filter((one) => !one.his), pairOf = (alike, from = free) => { for (let a = 0; a < from.length; a += 1) for (let b = a + 1; b < from.length; b += 1) if (alike(from[a], from[b])) return [from[a], from[b]]; return null; };
    const pair = pairOf((a, b) => a.who === b.who && a.icon === b.icon && a.his === b.his && (!a.his || a.name === b.name), all) || pairOf((a, b) => a.came && b.came) || pairOf((a, b) => a.who === b.who) || pairOf(() => true);
    if (!pair) break;
    const [small, big] = pair;
    // (What it is made of can't be said any more: it goes by the bigger part.)
    left = left.filter((one) => one !== small).map((one) => (one === big ? { ...big, count: big.count + small.count, ...(big.came && small.came ? { came: big.came + small.came, name: `${big.came + small.came} friends` } : { name: big.icon === small.icon ? big.name : big.who }), condition: Math.round((big.condition * big.count + small.condition * small.count) / (big.count + small.count)) } : one));
  }
  return left;
};
// "82k", "1.5k", "800", "1.2m".
export const shortly = (count) => (count >= 999500 ? `${(count / 1e6).toFixed(1).replace(/\.0$/, "")}m` : count >= 9950 ? `${Math.round(count / 1000)}k` : count >= 1000 ? `${(count / 1000).toFixed(1).replace(/\.0$/, "")}k` : String(Math.round(count)));
