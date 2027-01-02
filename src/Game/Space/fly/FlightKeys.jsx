/*! Open Historia — the keys of flying, along the bottom © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// They stand there for the first seconds each time he takes the stick, also as he comes back from the map or his menus. Then only "Keys" is left, which brings them back.
import React, { useEffect, useState } from "react";

const STAYS = 20_000;
// (`weapon`: what a superweapon has to point at to do what it does, weaponCraft.js `aimsOf`.)
const DOES = { world: "The mouse steers. Hold its left button to fire at the world before you, and the right one to look round", ground: "The mouse steers. Hold its left button to strike the place your bow points to, and the right one to look round", star: "The mouse steers. Point the bow at the star and hold the left button, and hold the right one to look round", none: "The mouse steers. Hold its right button to look round" };

export default function FlightKeys({ drives, mines = false, weapon = "" }) {
  const [shown, setShown] = useState(true);
  useEffect(() => { if (!shown) return undefined; const clock = window.setTimeout(() => setShown(false), STAYS); return () => window.clearTimeout(clock); }, [shown]);
  if (!shown) return <button type="button" className="oh-flight-keys" onClick={() => setShown(true)}>Keys</button>;
  return <p className="oh-flight-keys"><kbd>W</kbd> forward <kbd>S</kbd> back <kbd>A</kbd> <kbd>D</kbd> sideways <kbd>Shift</kbd> faster {drives && <><kbd>Space</kbd> hyperdrive </>}<kbd>V</kbd> first person {mines && <><kbd>G</kbd> mine </>}<span>{weapon ? DOES[weapon] : "The mouse steers, its left button shoots. Hold the right one to look and shoot any way"}</span></p>;
}
