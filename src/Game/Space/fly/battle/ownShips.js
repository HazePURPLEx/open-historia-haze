/*! Open Historia: which peoples come to a battle in the ships made for them in the Fate Engine © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The ships themselves: made/ships. They belong to the new worlds, so they are seen only where those are open (runtime/space/madeSwitch.js); until then a people flies what runtime/space/age/races.js has for it.
import { lissOpen, madeOpen } from "../../../../runtime/space/madeSwitch.js";
import { partyRead } from "../../../../runtime/space/age/parties.js";
import { SHIPS, shipsReady } from "../../made/ships/index.js";

// By the people's id (age/others.js): the folder of their ships, and whether they are open.
const PEOPLES = Object.freeze({ hurn: ["hurn", madeOpen], liss: ["liss", lissOpen], green: ["green-liss", lissOpen], violet: ["violet-liss", lissOpen] });
/** Which of their own ships each kind of a battle is for a party: { kind: key }, or nothing. Their great ship stands for every ship of the line, the small one for every small ship. */
export const madeLooks = (party) => { const read = partyRead(party), [folder, open] = (read?.kind === "other" && PEOPLES[read.id]) || []; return folder && open() ? { cruiser: `${folder}/great`, warship: `${folder}/great`, fighter: `${folder}/police`, raider: `${folder}/police` } : {}; };
/** Makes the shapes of them, and of the guns on them. */
export const madeReady = (parties) => shipsReady([...new Set(parties.flatMap((party) => Object.values(madeLooks(party))).flatMap((key) => [key, ...Object.values(SHIPS[key].arms || {})]))]);
