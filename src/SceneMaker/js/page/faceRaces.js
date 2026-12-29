// The faces, sorted by race: a row of buttons over them, All first. It only sorts: any face goes on anybody, and choosing one changes nobody's race.
// `app.races`, the game's own list ({ id, name }: runtime/raceTags.js); a head's own `race` is in heads.json, and one without it is a human's. Beside them stand the
// races he has made himself (runtime/ownRaces.js), and which faces are in each of those is his to say.
import { OWN_COLOUR, RACE_NAME_MOST, ownRacesIn, raceNameTaken, raceWord, soundOwnRace } from "../../../runtime/ownRaces.js";
import { button, choice, el } from "./ui.js"; import { createKeep, newId } from "./keep.js";

/** The races there are faces of here, in the list's order, then his own: [{ id, name, own? }]. Only humans, and none of his own: nothing to sort. */
export const racesOf = (heads, races, own = []) => { const has = new Set(heads.map((h) => h.race || "human")), there = races.filter((r) => has.has(r.id)); return there.length > 1 || own.length ? [...there, ...own.map((r) => ({ ...r, own: true }))] : []; };
/** Those of one race; all of them for "", and where there is no such race. */
export const ofRace = (heads, id, races, own = []) => { const his = own.find((r) => r.id === id); return his ? heads.filter((h) => his.faces.includes(h.key)) : races.some((r) => r.id === id) ? heads.filter((h) => (h.race || "human") === id) : heads; };

export const createFaceRaces = (app) => {
  const { over } = app, again = () => app.tool === "face" && app.showTool(), keep = createKeep({ where: "races", key: "maker-races", reach: app.reach, changed: again, sound: (o) => soundOwnRace(o) });
  let on = "", picks = false, now = null, line = Promise.resolve();
  const races = app.races || [], own = () => ownRacesIn(keep.list().map(({ id, name, what }) => ({ id, name, what: JSON.stringify(what) }))), mine = () => { const kept = own().find((r) => r.id === on) || null; return kept && now?.id === kept.id ? now : kept; };
  // (`now`: the chosen one as he has just made it. What he pressed a moment ago may still be on its way to where it is kept, so the next press goes by this, and each is kept after the one before.)
  const change = (put) => { const race = mine(); if (!race) return; now = { ...race, ...put }; const what = soundOwnRace(now), { id, name } = race; again(); line = line.then(() => keep.save(id, { name }, what)).then((why) => { if (why) over.say(why, { long: 9000 }); }); };
  const colourField = (value) => el("input", { type: "color", value });
  const make = async () => {
    const got = await over.ask("A race of your own", (done) => {
      const n = el("input", { type: "text", maxLength: RACE_NAME_MOST, autocomplete: "off" }), c = colourField(OWN_COLOUR), wrong = el("p", { role: "alert" });
      return el("form", { onsubmit: (e) => { e.preventDefault(); const why = raceNameTaken(n.value, [...races, ...own()].map((r) => r.name)); if (why) { wrong.textContent = why; n.focus(); return; } done({ name: raceWord(n.value), colour: c.value }); } }, el("label", { class: "field" }, "Name", n), el("label", { class: "field" }, "Its colour", c), wrong, el("div", { class: "acts" }, el("button", { type: "submit", class: "main" }, "Make it"), button("Cancel", () => done(null), { class: "quiet" })));
    });
    if (!got) return; const id = newId("r"), why = await keep.save(id, { name: got.name }, soundOwnRace({ colour: got.colour })); if (why) { over.say(why, { long: 9000 }); return; } on = id; picks = true; again();
  };
  const drop = async (race) => { await line; now = null; const was = await keep.remove(race.id); on = ""; picks = false; again(); over.say(`${race.name} is deleted.`, { label: "Bring back", act: () => keep.save(race.id, was, was.what) }); };
  return {
    sorted: (heads) => ofRace(heads, on, races, own().map((r) => (r.id === now?.id ? now : r))), picking: () => picks && Boolean(mine()),
    row(heads) { const list = racesOf(heads, races, own()); if (on && !list.some((r) => r.id === on)) { on = ""; picks = false; } return list.length > 0 && choice("Which race", [["", "All"], ...list.map((r) => [r.id, r.name])], () => on, (id) => { on = id; picks = false; now = null; app.showTool(); }, { cls: "chips races" }); },
    // Which faces are in one of his own: every face there is, pressed in or out.
    picker(heads, pic) { const race = mine(); return el("div", { class: `tiles heads${heads.length > 8 ? " many" : ""}`, role: "group", "aria-label": "Its faces" }, heads.map((h) => { const b = el("button", { "data-key": h.key, "aria-pressed": String(race.faces.includes(h.key)), onclick: () => { const { faces } = mine(); change({ faces: faces.includes(h.key) ? faces.filter((k) => k !== h.key) : [...faces, h.key] }); } }, pic(h), el("span", {}, h.name)); return b; })); },
    // Under the faces: making one, and what can be done with the one that is chosen.
    own() {
      const race = mine(); if (!race) return button("Make a race of your own", make, { icon: "plus", class: "wide" });
      const c = colourField(race.colour); c.addEventListener("change", () => change({ colour: c.value }));
      return [picks && el("p", {}, "Press every face that is in this race."), button(picks ? "Done" : "Choose its faces", () => { picks = !picks; app.showTool(); }, { class: picks ? "main wide" : "wide" }), el("label", { class: "racecolour" }, "Its colour", c), button("Delete this race", () => drop(race), { icon: "bin", class: "wide" })];
    },
    dispose: () => keep.dispose(),
  };
};
