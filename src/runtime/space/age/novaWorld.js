/*! Open Historia — Nova Prime, as it is © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "its a lush paradise but empty" (HazePURPLEx, 2026-12-26). Its star is no real one, and is never on the list of the forty (stars.js): it is only ever
// found by its key, by whoever has been in the Vault (nova.js). Pure, and knows nothing of a game.
const STAR = "nova";
export const NOVA = `p:${STAR}:1`;
export const NOVA_STAR = Object.freeze({ key: STAR, name: "Nova Prime's star", ra: 19.21, dec: 31.4, ly: 100, kind: "star like the Sun", look: "yellow", bright: 1.08, heavy: 1.02, real: Object.freeze([]), hidden: true });
// `town`: where its city stands on the globe, on the land behind the bay.
export const NOVA_WORLD = Object.freeze({
  key: NOVA, name: "Nova Prime", star: STAR, n: 1, real: false, kind: "green", year: 380, warm: 281, heavy: 1.05,
  hard: 1.5, lands: "The bay", town: Object.freeze({ lng: -29, lat: -39 }), sites: Object.freeze(["The bay"]), finds: Object.freeze(["Forests down to the water, and rain most afternoons.", "Nobody. Nothing says there ever was, but for three things you left there."]),
  says: "Seas, forests, and air to breathe. Nobody lives there, and nobody ever has.", about: "About as big as the Earth. Its year is 380 days.",
  good: "flat", bars: Object.freeze([100, 97, 96, 100]), roof: false, soil: "mars", skin: "earth",
});
// The three places where he stood, one in each life. `shore`: which land it is (Game/Space/ground/novaLand.js). `spot`: where on the globe.
export const NOVA_PLACES = Object.freeze([
  Object.freeze({ key: "headland", form: "warlord", name: "The headland", spot: Object.freeze({ lng: -50.4, lat: 27.6 }), says: "The Warlord drove his sword into the rock above the sea. It has not rusted." }),
  Object.freeze({ key: "river", form: "architect", name: "The river", spot: Object.freeze({ lng: -70.2, lat: 31.2 }), says: "The Architect set seven columns in a ring, exact to a hair, and told nobody." }),
  Object.freeze({ key: "bay", form: "paragon", name: "The bay", spot: Object.freeze({ lng: -24.8, lat: -32.2 }), says: "The Paragon built a doorway on the beach, with no door to shut." }),
]);
