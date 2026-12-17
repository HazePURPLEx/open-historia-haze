/*! Open Historia — what he can do with a Mirror in a scene that he can with nobody else © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Something that links sex / advisor / the mirrors" (HazePURPLEx, 2026-12-17). A row of moves on the scene screen while one
// of them is there: for her who suspects, letting her find out; for her who knows him, the man he was to her; for two or
// more, both at once; and for the Sovereign, all three men in one. They are moves like any he types: what she does with
// one is hers. Pure.
import { FORM_LABEL, mirrorsOf } from "./mirrors.js";
import { isSovereign } from "./mirrorsRecords.js";

const fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase();
const first = (name) => String(name ?? "").trim().split(/\s+/)[0];

// [{ label, move }] for the women in the scene; [] where none of them is a Mirror who has so much as a suspicion.
export const mirrorMoves = (world, names) => {
  const mirrors = mirrorsOf(world);
  const here = mirrors.filter((mirror) => mirror.knows !== "no" && (Array.isArray(names) ? names : []).some((name) => fold(name) === fold(mirror.name)));
  const knowing = here.filter((mirror) => mirror.knows === "yes");
  return [
    ...here.filter((mirror) => mirror.knows === "suspects").map((mirror) => ({
      label: `Let ${first(mirror.name)} find out`,
      move: `Touch ${mirror.name} the way only the man she lost ever did, and let her work out who he is`,
    })),
    ...knowing.flatMap((mirror) => [
      { label: `${first(mirror.name)}'s ${FORM_LABEL[mirror.form]}`, move: `Let the ${FORM_LABEL[mirror.form]} come all the way up, and have ${mirror.name} as the man she knew` },
      { label: `What only ${first(mirror.name)} likes`, move: `Do the one thing to ${mirror.name} that only he ever knew she likes, and tell her in her ear that he never forgot` },
    ]),
    ...(knowing.length > 1 ? [{ label: "Compare notes", move: `Have ${knowing.map((mirror) => mirror.name).join(" and ")} tell each other, while he has them, what each of their men was like in bed` }] : []),
    ...(knowing.length && isSovereign(mirrors) ? [{ label: "All three men", move: "Be the Sovereign: Warlord, Architect and Paragon in the one body, all three at once, and she feels every one of them" }] : []),
  ];
};
