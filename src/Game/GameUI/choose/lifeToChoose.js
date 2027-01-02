/*! Open Historia — whether a new game asks who he is on a screen of its own © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Asked as New Game opens a scenario (libraryBar.jsx). What he chooses is kept with the Editor's people (runtime/makerKeep.js), so where those can't be
// kept, as on the website, New Game stays the form it was. Gives { sheet, date } (runtime/chooseYou.js lifeOf) or null.
import { madeLists } from "../../../runtime/makerKeep.js";

export const lifeToChoose = async (data) => {
  try {
    const [{ lifeOf }] = await Promise.all([import("../../../runtime/chooseYou.js"), madeLists.load("people")]);
    return lifeOf(data);
  } catch { return null; }
};
