/*! Open Historia — a country's army and its wars when it is renamed or taken © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Its armed forces (src/runtime/warForces.js) and its part in a war that plays out by itself (src/runtime/wars.js) go with a country
// to its new name. One taken has no army any more; a war it led ends by the war's own sums, as it has no land left.
export const warsOnPolityChange = (world, { how, from, to, same }) => {
  const forces = world?.forces && typeof world.forces === "object" ? world.forces : null, held = forces && Object.keys(forces).find((name) => same(name, from));
  const named = (name) => (same(name, from) ? to : name);
  const fought = how === "renamed" && Array.isArray(world?.wars) && world.wars.some((war) => war?.fight);
  if (!held && !fought) return world;
  const { [held]: army, ...others } = forces || {};
  return {
    ...world, ...(held ? { forces: how === "renamed" ? { ...others, [to]: army } : others } : {}),
    ...(fought ? { wars: world.wars.map((war) => (war?.fight ? { ...war, fight: { ...war.fight, came: (war.fight.came || []).map((one) => ({ ...one, who: named(one.who) })), news: (war.fight.news || []).map((one) => ({ ...one, who: named(one.who) })) } } : war)) } : {}),
  };
};
