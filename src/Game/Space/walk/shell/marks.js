/*! Open Historia — the pictures that what the Ouranth build is worked with © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// `grown` is their own old bone (scripts/space-age/shell/marks.py), `sleepers` are they themselves, asleep, from all sides (scripts/space-age/shell/sleepers.js), the cracks are those of the Hurn's stone, and the grit of rock and of metal plates is photographed (public/space-age/surfaces/, CC0).
import { createMarks } from "../marks.js";

export const { marks, ready: marksReady } = createMarks({ grown: ["shell/grown.webp", [128, 128, 128]], sleepers: ["shell/sleepers.webp", [0, 0, 0]], cracks: ["hold/cracks.webp", [0, 0, 128]], rockSkin: ["surfaces/rock-skin.webp", [140, 108, 78]], rockBumps: ["surfaces/rock-bumps.webp", [128, 128, 255]], deckSkin: ["surfaces/deck-skin.webp", [92, 80, 68]] });
