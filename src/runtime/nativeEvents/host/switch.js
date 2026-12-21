/*! Open Historia — native events: the testing switch © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Native events are off for everyone until they are released. To try them on a game: open the game with
// ?nativeEvents=on in the address once (it is remembered on this device; ?nativeEvents=off forgets it). The next time
// skip of a Roboticist game then switches that game on, from that day. Nothing else turns it on.
const KEY = "oh.nativeEvents";

export function nativeEventsSwitchOn() {
  try {
    const asked = new URLSearchParams(globalThis.location?.search ?? "").get("nativeEvents");
    if (asked === "on" || asked === "off") globalThis.localStorage?.setItem(KEY, asked);
    return globalThis.localStorage?.getItem(KEY) === "on";
  } catch {
    return false;
  }
}
