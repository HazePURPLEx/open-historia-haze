/*! Open Historia — a small sign for each weapon and armor of a ship © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React from "react";

const LINE = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" };
const SIGNS = {
  rail: <><path d="M3 12h26" /><path d="M6 12c1.6-6 3.4-6 5 0s3.4 6 5 0 3.4-6 5 0 3.4 6 5 0" opacity=".7" /></>,
  swarm: <><path d="M4 17C9 15 9 6 17 6h7M4 19c7 0 9-7 17-7h7M4 21c7 0 10-3 15-3h6" /><path d="m22 3.6 3 2.4-3 2.4M26 9.6l3 2.4-3 2.4M23 15.6l3 2.4-3 2.4" /></>,
  scatter: <><path d="M4 9.5h5v5H4z" /><path d="m13 11 4-1.6M13 12.8h5M13 14l4 2.2M20 8l4-1.8M21.5 11l5-.8M21.5 14l5 1M20 17l4 2.2" /></>,
  mines: <><circle cx="16" cy="12" r="5" /><path d="M16 7V3M16 21v-4M11 12H7M25 12h-4M12.4 8.4 9.8 5.8M19.6 8.4l2.6-2.6M12.4 15.6l-2.6 2.6M19.6 15.6l2.6 2.6" /></>,
  breaker: <path d="M18 2 9 13h6l-2 9 10-12h-6.4z" />,
  torpedo: <><path d="M7 9h14c4 0 6.5 3 6.5 3S25 15 21 15H7z" /><path d="M7 9 3.5 6v12L7 15M12 9v6" /></>,
  well: <><circle cx="16" cy="12" r="3.2" fill="currentColor" /><path d="M5 14.5c-1.5-4 5-8.5 12-8.5 5 0 9 2 10 4.5M27 9.5c1.5 4-5 8.5-12 8.5-5 0-9-2-10-4.5" /></>,
  plate: <><path d="M16 2.5 26 6v6c0 5-4 8-10 10C10 20 6 17 6 12V6z" /><path d="M16 2.5V22M6 11h20" opacity=".7" /></>,
  charged: <><path d="M16 2.5 26 6v6c0 5-4 8-10 10C10 20 6 17 6 12V6z" /><path d="m17 6.5-4 6h5l-3 5.5" /></>,
  mirror: <><path d="M16 2.5 26 6v6c0 5-4 8-10 10C10 20 6 17 6 12V6z" /><path d="m11 14 7-7M13 17l8-8" /></>,
  layered: <><path d="M16 2.5 26 6v6c0 5-4 8-10 10C10 20 6 17 6 12V6z" /><path d="M16 6.5 22.5 9v3c0 3-2.5 5-6.5 6.5C12 17 9.5 15 9.5 12V9z" /></>,
  mending: <><path d="M16 2.5 26 6v6c0 5-4 8-10 10C10 20 6 17 6 12V6z" /><path d="M16 8v8M12 12h8" /></>,
};
export const WeaponSign = ({ kind }) => <svg viewBox="0 0 32 24" width="32" height="24" aria-hidden="true" {...LINE}>{SIGNS[kind]}</svg>;
