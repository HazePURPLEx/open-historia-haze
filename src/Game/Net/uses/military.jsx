/*! Open Historia — the military on the Net, on a country's card © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What each use of it says on its button (docs/integration/the-net/plan.md, "What he can do"), and what it comes to: runtime/net/military.js.
import React from "react";
import { fromDesigns } from "../../../runtime/net/military.js";
import "./uses.css";

export const says = { control: "Part of its army stands still", siphon: "Its designs, for your science", chaos: "Its units can't reach each other" };

const TOLD = { control: "In a war, only half of its army fights.", chaos: "In a war, only a quarter of its army fights, and it can't go forward." };
export const Part = ({ row, net }) => <div className="oh-net-part"><p>{row.use === "siphon" ? `With every design you have, your research goes ${Math.round((fromDesigns(net.world) - 1) * 100)}% faster.` : TOLD[row.use]}</p></div>;
