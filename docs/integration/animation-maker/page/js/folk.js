// The people he has saved: a body, what they wear, their hair and everything made for them, under a name. Any of them can be put into
// whatever he is working on, and either of the two can be put back to how they were to begin with.
import { createKeep, newId } from "./keep.js"; import { DRESSED, PLAIN } from "./body.js";
const $ = (id) => document.getElementById(id), make = (tag, set = {}) => Object.assign(document.createElement(tag), set);
export const createPeople = ({ person, dressAs, portrait, round, say, shut }) => {
  let who = "her"; const now = { him: null, her: null }, keep = createKeep({ where: "people", key: "candlelight-people", field: "person" }, () => show()), him = () => who === "him";
  const show = () => {
    for (const b of $("folkWho").children) b.setAttribute("aria-pressed", String(b.dataset.who === who)); $("folkSave").textContent = him() ? "Save him" : "Save her"; $("folkReset").textContent = him() ? "Reset him" : "Reset her"; const list = keep.list().filter((p) => p.person?.who === who); $("folkNone").hidden = list.length > 0;
    $("folkList").replaceChildren(...list.map(({ id, name, person: p }) => { const card = make("div", { className: "folk" }), b = make("button", { type: "button" }), x = make("button", { type: "button", textContent: "Delete", className: "quiet" }); if (typeof p.picture === "string" && p.picture.startsWith("data:image/")) b.append(make("img", { src: p.picture, alt: "" })); b.append(make("span", { textContent: name })); b.setAttribute("aria-label", `Use ${name}`); b.onclick = () => { dressAs(who, p); now[who] = { id, name }; $("folkName").value = name; say(`${name} is in.`); }; let sure = false; x.onclick = () => { if (!sure) { sure = true; x.textContent = "Sure?"; setTimeout(() => { sure = false; x.textContent = "Delete"; }, 3000); return; } if (now[who]?.id === id) now[who] = null; keep.remove(id); }; card.append(b, x); return card; }));
  };
  for (const b of $("folkWho").children) b.onclick = () => { who = b.dataset.who; $("folkName").value = now[who]?.name || ""; show(); };
  // The same name again saves over the one it came from; a new name is somebody new.
  $("folkForm").onsubmit = async (e) => { e.preventDefault(); const name = $("folkName").value.trim(); if (!name) { say("Give them a name first."); $("folkName").focus(); return; } const same = keep.list().find((p) => p.person?.who === who && p.name.toLowerCase() === name.toLowerCase()), id = same?.id || newId("p"), w = who; now[w] = { id, name }; const where = await keep.save(id, name, round({ who: w, ...person(w), picture: portrait(w) })); say(where ? `${name} is saved.` : "This browser wouldn't let me save them."); };
  const plain = (w) => { dressAs(w, { shape: { ...PLAIN }, wear: { ...DRESSED[w] }, extras: [] }); now[w] = null; if (w === who) $("folkName").value = ""; };
  $("folkReset").onclick = () => { plain(who); say(him() ? "He's back to default. Undo brings him back." : "She's back to default. Undo brings her back."); }; $("folkBoth").onclick = () => { plain("him"); plain("her"); say("Both back to default."); };
  void shut; show(); return { show };
};
