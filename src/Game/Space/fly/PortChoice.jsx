/*! Open Historia — where on the Earth he wants to land © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// It stands beside the picture while he is near the Earth (land/inGame.js `asks`), and he flies on as long as he likes. A press on one, or its number, takes him there (Flight.jsx).
import React from "react";

/** `ports`: port/list.js portsOn; `onPick(port)`. */
export default function PortChoice({ ports, onPick }) {
  return <section className="oh-flight-ports" aria-label="Where do you want to land?"><h2>Where do you want to land?</h2><ol>{ports.map((one, n) => <li key={one.key}>
    <button type="button" data-own={one.own ? "" : undefined} onClick={() => onPick(one)}><kbd>{n + 1}</kbd><b data-no-translate="">{one.name}</b><span>{one.under}</span></button>
  </li>)}</ol></section>;
}
