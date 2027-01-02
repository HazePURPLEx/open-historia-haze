/*! Open Historia — made worlds: a weapon of his as the hand in a city holds it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { armLookOf } from "../../../../runtime/carriedArms.js";

export const inHand = (item) => ({ id: item.id, arm: item.arm, look: armLookOf(item) });
