/*! Open Historia — what is said where a game would open as the old country game: what is missing, and how to get it back © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The flat map and the main screen stand on three things: the map's own file, the record that says he is a person, and a map whose areas they know (PoliticalMap/store.js). Without one of them the old map
// and the country's screens are all there is, and this says so.
import React, { useEffect, useState } from "react";
import { mutateWorldState } from "../../../runtime/gameState.js";
import { useLibraryState } from "../../../runtime/library.js";
import { markFlatMapDrawn } from "../../../runtime/mapReadiness.js";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { loadShapesAgain } from "../../PoliticalMap/store.js";
import { oldGame, withPerson } from "./oldGame.js";
import "../../../runtime/pageGuard.css";
import "./main.css";

const Card = ({ title, children }) => <div className="oh-page-guard oh-old-game" role="alert"><b>{title}</b>{children}</div>;

// In the map's place. (Nothing waits for it to be drawn any more: runtime/mapReadiness.js.)
export function MapFileMissing() {
  const [busy, setBusy] = useState(false); useEffect(() => { markFlatMapDrawn(); }, []);
  return <><div aria-hidden="true" style={{ background: "#10161b", inset: 0, position: "fixed" }} /><Card title="The map is missing">
    <p>The file the map is drawn from could not be read: <span data-no-translate="">maps/fate-provinces.json</span>. Your game is safe, and everything but the map works.</p>
    <div><button type="button" disabled={busy} onClick={() => { setBusy(true); void loadShapesAgain(); }}>Try again</button></div>
  </Card></>;
}

const whole = (value) => value, countryOf = (game) => String(game?.country ?? "");
const SAID = new Set();
export function OldGame({ flat }) {
  const { activeGame } = useLibraryState(), world = useRuntimeState("world", whole), player = useRuntimeState("game", countryOf) || "", [shut, setShut] = useState(false), [error, setError] = useState("");
  const why = world && player ? oldGame(world, player, flat) : "", key = `${activeGame?.id}:${why}`; if (!why || shut || SAID.has(key)) return null;
  const close = () => { SAID.add(key); setShut(true); };
  const back = () => { setError(""); mutateWorldState((was) => withPerson(was, player)).catch((fault) => setError(String(fault?.message || fault))); };
  return <div className="oh-old-place"><Card title={why === "person" ? "A record is missing" : why === "country" ? "You play a country now" : "This game has a map of its own"}>
    {why === "person" && <p>This save no longer says that <span data-no-translate="">{player}</span> is a person, so it opened as the old country game. Nothing else is lost.</p>}
    {why === "country" && <p>A country is played on the old map, with the old country screens.</p>}
    {why === "map" && <p>The new map doesn't know its areas, so it is shown on the old one.</p>}
    {error && <p>{error}</p>}
    <div>{why === "person" && <button type="button" onClick={back}>Put it back</button>}<button type="button" data-quiet="" onClick={close}>Close</button></div>
  </Card></div>;
}
