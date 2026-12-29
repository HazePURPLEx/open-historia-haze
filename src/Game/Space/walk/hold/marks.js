/*! Open Historia — the pictures that what the Hurn build is worked with © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Rock and rusted plates as photographed (public/space-age/surfaces/, CC0, the ones of the pirates' hideout), and two of our own out of scripts/space-age/hold/marks.py: the relief of cast iron, and cracks.
import { createMarks } from "../marks.js";

export const { marks, ready: marksReady } = createMarks({ rockSkin: ["surfaces/rock-skin.webp", [140, 108, 78]], rockBumps: ["surfaces/rock-bumps.webp", [128, 128, 255]], deckSkin: ["surfaces/deck-skin.webp", [92, 80, 68]], relief: ["hold/relief.webp", [128, 128, 128]], cracks: ["hold/cracks.webp", [0, 0, 128]] });
