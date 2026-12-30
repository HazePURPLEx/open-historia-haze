/*! Open Historia — the stars like no other © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Nine kinds of star that aren't a plain round one (drawn by Game/Space/zoom/oddSuns.js). One real star of each stands where it really stands, and some of the
// made ones are of a kind too: always the same ones. (`jewel` is no real one's, and only the Liss have it.) A look only: worlds, prices and ships go by `bright` and `heavy`, as with any star. Pure.
//   look: { name, from: which plain looks a made star of it is among, few: how many of those are of it }
// (What is said of a real one is `says` and not `wonder`: a star with a `wonder` makes his research faster, and these are to look at.)
export const ODD_STARS = Object.freeze({
  ember: { name: "brown dwarf", from: ["red"], few: 0.12 },
  pulsar: { name: "pulsar", from: ["dead"], few: 0.25 },
  magnet: { name: "magnetar", from: ["dead"], few: 0.08 },
  hyper: { name: "red hypergiant", from: ["giant"], few: 0.1 },
  blue: { name: "blue supergiant", from: ["white"], few: 0.08 },
  spiral: { name: "star in a spiral of dust", from: ["white"], few: 0.03 },
  touching: { name: "two stars that touch", from: ["yellow", "orange"], few: 0.04 },
  // (The star of the Liss alone: farStars.js.)
  jewel: { name: "a blue star and a green one that go round each other", from: [], few: 0 },
  flat_: { name: "flattened star", from: ["white"], few: 0.08 },
});
// (Looked up on 28 December 2026: docs/integration/space-age/next/exotic.md. Right ascension in hours and declination in degrees, light years, light and weight against the Sun: nearly.)
const star = (key, name, look, ra, dec, ly, bright, heavy, says) => Object.freeze({ key, name, look, ra, dec, ly, bright, heavy, kind: ODD_STARS[look].name, says });
export const REAL_ODD = Object.freeze([
  star("luhman-16", "Luhman 16", "ember", 10.8219, -53.3194, 6.51, 0.00002, 0.034, "It never caught fire. It only glows, like a coal."),
  star("vela-pulsar", "Vela Pulsar", "pulsar", 8.5891, -45.1764, 959, 0.3, 1.4, "Heavier than the Sun, and no wider than a city."),
  star("sgr-1806-20", "SGR 1806-20", "magnet", 18.1443, -20.411, 28000, 0.3, 1.4, "Nothing known pulls harder on iron."),
  star("vy-canis-majoris", "VY Canis Majoris", "hyper", 7.3829, -25.768, 3820, 270000, 17, "In the Sun's place it would reach past Jupiter."),
  star("rigel", "Rigel", "blue", 5.2423, -8.2016, 848, 120000, 21, "It gives as much light as a hundred thousand Suns."),
  star("wr-104", "WR 104", "spiral", 18.0344, -23.628, 8400, 120000, 15, "Its dust turns round it like a wheel, wider than all our planets' paths."),
  star("w-ursae-majoris", "W Ursae Majoris", "touching", 9.7293, 55.953, 169, 1.6, 1.14, "They go round each other in eight hours, and share one skin."),
  star("achernar", "Achernar", "flat_", 1.6286, -57.2368, 139, 3500, 6, "It spins so fast that it is a third wider than it is high."),
]);
