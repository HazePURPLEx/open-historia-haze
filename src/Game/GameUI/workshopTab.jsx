/*! Open Historia — his workshop © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What he builds (runtime/workshopRecords.js): described here or to the Advisor, its parts paid and its days counted by
// the game, improved mark by mark, and made into a product to sell on the Ventures tab. Each change is the Advisor's own
// record line (character.js `build`), so the money moves as it does for one.

import { mostOf } from "../../runtime/rules/numbers.js";
import { formatGameDateReadable } from "../../runtime/gameDates.js";
import { ARMS } from "../../runtime/carriedArms.js";
import { homeFits, HOME_KINDS, NEEDS_HOME } from "../../runtime/homeRise.js";
import { Link } from "./window/Link.jsx";
import { ShowOff } from "./press.jsx";
import React, { useState } from "react";
import { mutateWorldState } from "../../runtime/gameState.js";
import { BUILD_SIZES, buildTakes, buildTerms, buildTitle, countOf, productOf } from "../../runtime/workshopRecords.js";
import { withVenture } from "../../runtime/ventures.js";
import { atWorkshop } from "../../runtime/yourStats.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { card, field, pill as kitPill, soft } from "./window/kit.js";
import { FromResearch } from "../Space/WorthNow.jsx";

const button = kitPill();
const main = { ...button, background: "#d6a54b", border: 0, color: "#14100a" };
// Words put into a record line: a bar would end the field.
const said = (text) => String(text ?? "").replace(/[|\n]+/g, " ").trim();

const selectKnown = (world) => atWorkshop(world);
export const WorkshopTab = ({ character = null, builds, fortune, fmt, locked, busy, fileLine, date, game = null }) => {
  const [showing, setShowing] = useState("");
  const [draft, setDraft] = useState({ name: "", does: "", size: "robot", arm: "", quantity: "1" });
  const [better, setBetter] = useState({ id: "", does: "" });
  const [note, setNote] = useState("");
  // (The little robot waits on the Robots page until it is mended.)
  const made = builds.filter((build) => build.status !== "broken").reverse();
  const short = (cost) => typeof fortune === "number" && fortune < cost;
  const off = locked || busy;
  const taken = builds.some((build) => build.name.toLowerCase() === draft.name.trim().toLowerCase());
  // So many of one design are a squad (runtime/workers.js), their parts paid for each.
  const many = Math.max(1, Math.min(mostOf("m-robots"), Math.trunc(Number(draft.quantity)) || 1));
  // (Faster and cheaper with what he has discovered: runtime/techAtWork.js.)
  const known = useRuntimeState("world", selectKnown);
  const size = draft.arm ? "gadget" : draft.size, cost = buildTerms(size, known).cost * many;
  const start = async (event) => {
    event.preventDefault();
    // i18n-ignore: a record line or command, read by the game.
    if (await fileLine(`[CHARACTER] build add | name: ${said(draft.name)} | does: ${said(draft.does)} | size: ${size}${draft.arm ? ` | arm: ${draft.arm}` : ""}${many > 1 ? ` | quantity: ${many}` : ""}`)) setDraft({ name: "", does: "", size: draft.size, arm: "", quantity: "1" });
  };
  const improve = async (build) => {
    // i18n-ignore: a record line or command, read by the game.
    if (await fileLine(`[CHARACTER] build improve | name: ${said(build.name)} | does: ${said(better.does)}`)) setBetter({ id: "", does: "" });
  };
  const sell = async (build) => {
    let made = false;
    await mutateWorldState((world) => {
      const company = (world?.character?.businesses || []).find((b) => b?.account && !["sold", "closed"].includes(b.status));
      made = true;
      return {
        ...world,
        ventures: withVenture(world.ventures, { ...productOf(build, { owner: company?.name || "" }), started: date }),
        character: { ...world.character, builds: (world.character?.builds || []).map((entry) => (entry.id === build.id ? { ...entry, product: build.name } : entry)) },
      };
    }).catch((error) => setNote(String(error?.message || error)));
    if (made) setNote(`${build.name} is under Your companies now. Launch it there when you're ready to sell.`);
  };
  return (
    <>
      <form onSubmit={start} style={{ ...card, display: "grid", gap: "0.45rem", gridTemplateColumns: "minmax(0, 1fr)" }}>
        <FromResearch of={["workshop", "parts", "robots"]} />
        <div style={soft}>Describe something and build it. You pay for the parts, and a robot goes on your Robots page when it is done, anything else in your Equipment.</div>
        <input aria-label="What you call it" placeholder="What you call it" value={draft.name} onChange={(event) => setDraft((now) => ({ ...now, name: event.target.value }))} style={field} />
        <textarea aria-label="What it can do" placeholder="What it can do" value={draft.does} onChange={(event) => setDraft((now) => ({ ...now, does: event.target.value }))} style={{ ...field, minHeight: "4rem", resize: "vertical" }} />
        <div style={{ alignItems: "center", display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
          <select aria-label="Whether it is a weapon" value={draft.arm} onChange={(event) => setDraft((now) => ({ ...now, arm: event.target.value }))} style={{ ...field, maxWidth: "100%", width: "auto" }}>
            <option value="">Not a weapon</option>
            {Object.values(ARMS).map((one) => <option key={one.id} value={one.id}>{one.name}</option>)}
          </select>
          {!draft.arm && <select aria-label="How big it is" value={draft.size} onChange={(event) => setDraft((now) => ({ ...now, size: event.target.value }))} style={{ ...field, maxWidth: "100%", width: "auto" }}>
            {Object.entries(BUILD_SIZES).map(([key, size]) => <option key={key} value={key} disabled={!homeFits(character, key)}>{`${size.label}, ${buildTakes(key, known)}${homeFits(character, key) ? "" : ` (needs ${HOME_KINDS[NEEDS_HOME[key]].label.toLowerCase()})`}`}</option>)}
          </select>}
          <label style={{ ...soft, alignItems: "center", display: "inline-flex", gap: "0.35rem" }}><span>How many</span>
            <input type="number" min="1" max={mostOf("m-robots")} inputMode="numeric" value={draft.quantity} onChange={(event) => setDraft((now) => ({ ...now, quantity: event.target.value }))} style={{ ...field, width: "5rem" }} /></label>
          <span style={{ ...soft, flex: 1 }}>{`Parts: ${fmt(cost)}`}</span>
          <button type="submit" disabled={off || !draft.name.trim() || !draft.does.trim() || taken || short(cost)} style={{ ...main, opacity: off || !draft.name.trim() || !draft.does.trim() || taken || short(cost) ? 0.5 : 1 }}>Build it</button>
        </div>
        {short(cost) ? <div style={{ ...soft, color: "#f28b82" }}>You can't afford the parts yet.</div> : taken ? <div style={soft}>You have one of that name. Improve it below, or tell your Advisor how many more you want.</div> : null}
      </form>
      {note ? <div role="status" style={{ ...soft, color: "#86efac", marginBottom: "0.5rem" }}>{note}</div> : null}
      {made.length === 0 ? <div style={soft}>Nothing built yet.</div> : null}
      {made.map((build) => {
        const each = buildTerms(build.size, { next: true, ...known }), next = { ...each, cost: each.cost * countOf(build) };
        return (
          <div key={build.id} data-oh-build={build.name} style={card}>
            <div style={{ alignItems: "baseline", display: "flex", gap: "0.5rem" }}>
              <span data-no-translate style={{ flex: 1, fontSize: "1rem", fontWeight: 700 }}>{buildTitle(build)}{countOf(build) > 1 ? ` ×${countOf(build)}` : ""}</span>
              <span style={{ ...soft, color: build.status === "building" ? "#fbbf24" : "#86efac" }}>{build.status === "building" ? `Ready ${formatGameDateReadable(build.ready, "D MMM") || build.ready}` : "Ready"}</span>
            </div>
            <div data-no-translate style={{ ...soft, marginTop: "0.2rem" }}>{build.does}</div>
            {build.status === "ready" && !locked ? (better.id === build.id ? (
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginTop: "0.45rem" }}>
                <input aria-label="What's better about it" placeholder="What's better about it" value={better.does} onChange={(event) => setBetter((now) => ({ ...now, does: event.target.value }))} style={{ ...field, flex: 1, minWidth: "12rem", width: "auto" }} />
                <button type="button" disabled={off || !better.does.trim() || short(next.cost)} style={{ ...main, opacity: better.does.trim() && !short(next.cost) ? 1 : 0.5 }} onClick={() => void improve(build)}>{`Build Mark ${build.mark + 1}, ${fmt(next.cost)}`}</button>
                <button type="button" style={button} onClick={() => setBetter({ id: "", does: "" })}>Cancel</button>
              </div>
            ) : (
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginTop: "0.45rem" }}>
                <button type="button" disabled={off} style={button} onClick={() => setBetter({ id: build.id, does: "" })}>Improve it</button>
                {showing !== build.id && <button type="button" disabled={off} style={button} onClick={() => setShowing(build.id)}>Show it off</button>}
                {build.product ? <span style={soft}><span>Sold as</span> <Link to={{ kind: "company", name: build.product }}>{build.product}</Link></span> : !build.companion && <button type="button" disabled={off} style={button} onClick={() => void sell(build)}>Turn it into a product</button>}
              </div>
            )) : null}
            {showing === build.id && build.status === "ready" && !locked ? <ShowOff build={build} game={game} onClose={() => { setShowing(""); setNote(""); }} /> : null}
          </div>
        );
      })}
    </>
  );
};
