/*! Open Historia — creatures: the kinds that were looked at and kept, world by world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure. Each was looked at on its own world before it was kept; what was weak or too much like another is left out. kindOf(world, seed, plan) gives the animal. What each build is called in words: WORDS.
export const WORDS = { wader: "tall wader", giant: "heavy grazer", lurker: "low hunter", squat: "wide-mouthed squatter", slender: "slender prowler", strider: "two-legged hunter", crawler: "eight-legged climber", runner: "hoofed runner", tank: "armoured grazer", hound: "pack hunter", bird: "two-legged pecker", hopper: "leaping grazer", longneck: "long neck", stilt: "six-legged stilt walker", ox: "humped grazer", jelly: "hopping jelly", tripod: "three-legged hanger", cage: "walking cage", stem: "walking stem", drifter: "gas bag", parasol: "walking canopy", arch: "living arch", track: "crawling rocks", menhir: "walking stone", geode: "rolling boulder", shoal: "stone swarm", orbs: "living light", band: "air ribbon", hoop: "rolling hoop" };
/** { world: { place: the planet, kinds: { plan: [seed, …] } } } */
export const KEPT = {
  swamp: { place: "p:delta-pavonis:3", kinds: { wader: [9, 13, 19, 22, 24], giant: [11, 18, 10, 23, 24], lurker: [12, 9, 21, 22], squat: [10, 22, 23, 24], slender: [20, 11, 22, 23], strider: [12, 16, 21, 23], stilt: [23, 22], longneck: [22, 21], bird: [22, 23], hound: [21, 23], jelly: [1, 2, 7, 8, 10, 13, 14, 19] } },
  red: { place: "p:alpha-centauri:4", kinds: { runner: [13, 10, 20, 22, 23], tank: [9, 19, 21, 24], strider: [12, 14, 21, 23], wader: [11, 13, 21, 24], lurker: [12, 19, 21, 23], slender: [20, 14, 23, 21], hound: [22, 24], ox: [21, 24], hopper: [22, 23], bird: [21, 22], jelly: [1, 2, 4, 5, 6, 7, 11, 19] } },
  coral: { place: "p:tau-ceti:3", kinds: { runner: [2, 3, 5], wader: [1, 3, 4], giant: [2, 4, 5], squat: [1, 2, 4], strider: [2, 3, 5], ox: [2, 3, 4, 6], hopper: [1, 4, 5], stilt: [2, 4], hound: [1, 4, 5] } },
  light: { place: "p:eta-cassiopeiae:4", kinds: { wader: [2, 3, 5], hound: [2, 5, 6], slender: [1, 4, 6], bird: [1, 4, 5], longneck: [2, 6, 5], ox: [1, 4, 5], squat: [1, 2, 6], stilt: [2, 4, 5], strider: [1, 3, 6] } },
  lilies: { place: "p:trappist-1:4", kinds: { longneck: [1, 4, 6], wader: [1, 6], stilt: [1, 4, 5], lurker: [1, 2, 6], bird: [1, 2, 3], slender: [1, 2, 6], hopper: [1, 3, 6], giant: [1, 4, 6], runner: [1, 4, 5] } },
  rose: { place: "p:ross-154:3", kinds: { wader: [2, 4, 5], bird: [2, 3, 5], runner: [2, 5, 6], longneck: [2, 3, 5], stilt: [1, 4], hopper: [2, 3, 4], squat: [1, 2, 4], ox: [1, 3, 4], slender: [2, 4, 5], jelly: [1, 2, 3, 4, 5, 6, 7, 8] } },
  basalt: { place: "p:61-cygni:2", kinds: { tank: [2, 3, 5, 6], ox: [1, 2, 4, 6], lurker: [3, 4, 5], hound: [1, 3, 5, 6], giant: [1, 2, 4, 5], squat: [1, 2, 4, 6], strider: [1, 4, 5], longneck: [1, 2, 5], runner: [1, 3, 4] } },
  springs: { place: "p:procyon:4", kinds: { squat: [1, 5, 6], wader: [2, 5], lurker: [1, 2, 5], slender: [1, 2, 4], tank: [1, 2, 4, 5], bird: [1, 4, 5], strider: [1, 2, 5], runner: [1, 2, 3], stilt: [1, 3, 6] } },
  eye: { place: "p:teegardens-star:1", kinds: { giant: [2, 3, 4], ox: [2, 4, 5, 6], lurker: [1, 4, 5], squat: [1, 3, 4, 5], hound: [1, 4, 5], bird: [2, 5, 6], longneck: [2, 4, 6], slender: [2, 3, 6], runner: [1, 2] } },
  aurora: { place: "p:ross-248:4", kinds: { runner: [1, 2, 4], ox: [1, 4, 5, 6], hound: [1, 4, 6], wader: [2, 3], strider: [2, 5, 6], longneck: [3, 4], hopper: [2, 5], stilt: [1, 4, 6], slender: [2, 3, 5] } },
};
/** All that were kept on a world: [{ world, plan, seed }]. */
const listed = (world, one) => Object.entries(one?.kinds || {}).flatMap(([plan, seeds]) => seeds.map((seed) => ({ world, plan, seed })));
export const keptOn = (world) => listed(world, KEPT[world]);
/** The first of those that are like nothing on Earth (strangers.js), for the owner to judge before there are more of them. */
export const FIRST = {
  swamp: { place: KEPT.swamp.place, kinds: { orbs: [2, 3, 6], tripod: [4, 2], drifter: [1, 2], stem: [4, 1], parasol: [2, 1], cage: [3, 2], band: [1, 2], arch: [2], track: [2], menhir: [2] } },
  red: { place: KEPT.red.place, kinds: { track: [1, 3, 2], geode: [1, 3, 2], menhir: [1, 3], shoal: [1, 3], hoop: [1], arch: [2, 1], cage: [1, 2], tripod: [1], parasol: [1], orbs: [1, 2], band: [2] } },
};
export const firstOn = (world) => listed(world, FIRST[world]);
