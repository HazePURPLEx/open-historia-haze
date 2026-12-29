/*! Open Historia — the pictures that what the Ordin keep is worked with © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Rock and metal plates as photographed (public/space-age/surfaces/, CC0); cracks and fibres are our own, out of scripts/space-age/hold/marks.py and scripts/space-age/shell/marks.py.
import { createMarks } from "../marks.js";

export const { marks, ready: marksReady } = createMarks({ deckSkin: ["surfaces/deck-skin.webp", [92, 80, 68]], deckBumps: ["surfaces/deck-bumps.webp", [128, 128, 255]], rockSkin: ["surfaces/rock-skin.webp", [140, 108, 78]], rockBumps: ["surfaces/rock-bumps.webp", [128, 128, 255]], cracks: ["hold/cracks.webp", [0, 0, 128]], grown: ["shell/grown.webp", [128, 128, 128]] });
