/*! Open Historia — what a people wants, in a line © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// On the page of each people he has met, above how they are ruled. The words are runtime/space/owners/rows.js's.
import React from "react";
import { ownerRow } from "../../../runtime/space/owners/rows.js";

export const Aim = ({ id }) => { const aim = ownerRow(`other:${id}`)?.aim; return aim ? <p><b>What they want</b><br />{`${aim}.`}</p> : null; };
