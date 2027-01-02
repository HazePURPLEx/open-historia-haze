/*! Open Historia — a battle on one level, seen from above: every number of it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// In lengths (6.4 m), seconds and radians. How strong a ship is, its shields, its parts and its guns are battleKinds.js's and weapons.js's, as in any other battle; what is here is only what one level asks for.
// `quicker`: a large ship goes so many times as fast as in the far battle, `nimbler`: turns so many times as quickly, at most `turns` radians a second; `grip`: how soon it goes where it points (less: it slides further).
// `apart`: how far the sides begin from each other; `gap`: from one ship of a line to the next; `line`: how far and how quickly large guns shoot beside their reach at small ships (battleKinds.js LINE has the far battle's).
// `rules`: what of a large ship's ordinary fire gets through to another's shield and bare hull (FIGHT.line and LAW.bare have the far battle's, 0.22 and 0.3): from so near nearly every shot hits.
// `keeps`: how near large ships that nobody flies go to whom they fight, small large ones and the others; `field`: how far from the middle one can go.
// `push`: how hard a hit throws a ship aside for its harm, by how long the ship is, at most `thrown`; `slows`: how soon that is over. `bump`: how quickly two sides' ships must meet for it to hurt, and `bumps`: how much, for each length a second above that.
// `rises`: how far over and under the level small ships may go (the large ones never leave it), and `climbs`: how quickly at most. `own`: the small ship he flies himself: its guns as strong as his in the far battle (FIGHT.his), its hull and shield `tough` times his Kestrel's (battleKinds.js YOURS), and a gravity well drags it but doesn't stall it; `speed` at full burn, `turn` radians a second, `grip` as above, `cone`: so far beside its bow its guns still shoot, `after`: so many small ships go for it at once, the others look for somebody else.
// It waits aboard the ship he flies until he goes over to it; once he leaves it, it flies back by itself and goes in, `near` enough to that ship's side.
// `wrecks`: so many pieces float about at the beginning, and at most `most` at once.
export const ABOVE = Object.freeze({
  quicker: 2.4, nimbler: 3.6, turns: 1.5, grip: 1.1, apart: 620, gap: 170, rules: Object.freeze({ line: 0.13, bare: 0.18 }), line: Object.freeze({ reach: 1.15, quick: 1.15 }), keeps: Object.freeze({ light: 330, heavy: 300 }), field: 1100,
  push: 0.5, thrown: 170, slows: 1.1, bump: 55, bumps: 6, wrecks: 9, most: 46,
  rises: 32, climbs: 45, own: Object.freeze({ speed: 125, turn: 1.9, grip: 3.2, cone: 0.6, tough: 2, after: 2, near: 30 }),
});
