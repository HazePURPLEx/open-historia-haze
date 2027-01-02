/*! Open Historia — whether the world map is needed yet © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A game with the flat map (PoliticalMap/) is played on that one. The world map (World.jsx, MapLibre with it) sleeps until something is seen that only it draws: the ground of the Atlas, the war room's map, or
// the card of a unit, where there are units. Once woken it stays for as long as the game is open. Any other game has it from the start.
import { useState } from "react";
import { useLibraryState } from "../../runtime/library.js";
import { playerIsPerson } from "../../runtime/groups.js";
import { getRuntimeValue } from "../../runtime/runtimeStore.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { useFlatMap } from "../PoliticalMap/store.js";
import { useWarRoom } from "./warRoomStore.js";

const isThere = (document) => Boolean(document && Object.keys(document).length);
const hasUnits = (world) => Boolean(world?.units?.length);

export const needsWorldMap = ({ can, shown, ground }, { units = false, room = false } = {}) => !can || !shown || ground || units || room;

export const useWorldMapNeeded = () => {
  const flat = useFlatMap(), opened = Boolean(useLibraryState().activeGame?.id), room = useWarRoom((now) => now.open);
  const world = useRuntimeState("world", isThere), game = useRuntimeState("game", isThere), units = useRuntimeState("world", hasUnits), [woken, setWoken] = useState(false);
  // (Until a game's own words are here nobody knows which map it has; and that he is a person reaches `flat` a moment after they do.)
  const early = opened && (!(world && game) || flat.person !== Boolean(playerIsPerson(getRuntimeValue("world"), String(getRuntimeValue("game")?.country ?? ""))));
  const now = early ? false : needsWorldMap(flat, { units, room });
  if (now && !woken) setWoken(true);
  return woken || now;
};
